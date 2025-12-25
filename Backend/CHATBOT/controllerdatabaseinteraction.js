require("dotenv").config();
const axios = require("axios");
const ListingItem = require("../models/listingitemmodel");
const ChatbotData = require("./chatbotmodel");

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.1-8b-instant";

function singleLine(s = "") {
  return (s || "").replace(/\r?\n+/g, " ").replace(/\s+/g, " ").trim();
}

function isGreeting(text = "") {
  const greetings = ["hello", "hi", "hey", "salam", "assalamualaikum"];
  return greetings.includes((text || "").trim().toLowerCase());
}

async function runDynamicDbQuery(message) {
  if (!GROQ_API_KEY) return { reply: null, action: "no_db_action", params: {} };

  const normalized = (message || "").trim();
  if (!normalized) {
    return { reply: "Please provide a question.", action: "no_db_action", params: {} };
  }

  // Quick greeting handling (no remote call)
  if (isGreeting(normalized)) {
    return { reply: "👋 Hi! How can I help you today?", action: "greeting", params: {} };
  }

  // 1. Moderation using Groq API
  const moderationPrompt = `
You are a content moderation assistant. Analyze the following user message for any sexual, spam, abusive, or sensitive content.
If the message is inappropriate or violates community guidelines, reply ONLY with "BLOCKED".
If the message is safe, reply ONLY with "SAFE".
User message:
"${normalized}"
  `.trim();

  const moderationPayload = {
    model: GROQ_MODEL,
    messages: [
      { role: "system", content: "You are a content moderation assistant." },
      { role: "user", content: moderationPrompt }
    ],
    temperature: 0.0
  };

  // const moderationRes = await axios.post(GROQ_ENDPOINT, moderationPayload, {
  //   headers: { `Authorization: Bearer ${GROQ_API_KEY}`, "Content-Type" : "application/json" }
  // });

  const moderationRes = await axios.post(GROQ_ENDPOINT, moderationPayload, {
  headers: { 
    Authorization: `Bearer ${GROQ_API_KEY}`, 
    "Content-Type": "application/json" 
  }
});


  const moderationReply = moderationRes.data.choices?.[0]?.message?.content?.trim();
  if (moderationReply && moderationReply.toUpperCase() === "BLOCKED") {
    return {
      reply: "Your message was blocked due to inappropriate or sensitive content. Please rephrase your query.",
      action: "blocked",
      params: {}
    };
  }

  // 2. Fetch all listings from ListingItem collection
  const listings = await ListingItem.find({}, {
    listingName: 1,
    _id: 1,
    description: 1,
    address: 1,
    pricing: 1,
    propertyType: 1,
    roomType: 1,
    personCapacity: 1,
    numBedrooms: 1,
    numBeds: 1,
    numBathrooms: 1,
    amenities: 1,
    tags: 1,
    status: 1
  }).lean();

  // 3. Fetch FAQ and project info from ChatbotData collection
  const chatbotData = await ChatbotData.findOne({}, {
    projectInfo: 1,
    faqs: 1
  }).lean();

  const projectInfo = chatbotData?.projectInfo || {};
  const faqs = chatbotData?.faqs || [];

  // 4. Prepare combined context for AI
  const context = {
    projectInfo,
    faqs,
    listings
  };

  // 5. Send to Groq with full context
  const aiPrompt = `
You are a helpful property rental assistant for "${projectInfo.title || 'Furnished Home Rentals'}".

You have access to:
1. Project information and FAQs
2. Property listings database

Based on the user's question, provide a helpful and accurate answer using ONLY the data provided below.
If the question cannot be answered from the provided data, politely inform the user.
Keep responses concise and relevant.

PROJECT INFO:
${JSON.stringify(projectInfo, null, 2)}

FAQs:
${JSON.stringify(faqs, null, 2)}

AVAILABLE LISTINGS:
${JSON.stringify(listings, null, 2)}

USER QUESTION:
${normalized}

Please provide a helpful, one-line answer based on the above data.
  `.trim();

  const payload = {
    model: GROQ_MODEL,
    messages: [
      { role: "system", content: "You are a helpful property rental assistant. Answer based only on provided data." },
      { role: "user", content: aiPrompt }
    ],
    temperature: 0.7
  };

  // const res = await axios.post(GROQ_ENDPOINT, payload, {
  //   headers: { Authorization: Bearer ${GROQ_API_KEY}, "Content-Type": "application/json" }
  // });

  const res = await axios.post(GROQ_ENDPOINT, payload, {
  headers: { 
    Authorization: `Bearer ${GROQ_API_KEY}`, 
    "Content-Type": "application/json" 
  }
});

  const aiReply = res.data.choices?.[0]?.message?.content?.trim() || "";

  if (!aiReply) {
    return {
      reply: "Unable to process your question. Please try again.",
      action: "error",
      params: {}
    };
  }

  return {
    reply: singleLine(aiReply),
    action: "ai_response",
    params: { dataSource: "faq_and_listings", listingCount: listings.length, faqCount: faqs.length }
  };
}

exports.runDynamicDbQuery = runDynamicDbQuery;