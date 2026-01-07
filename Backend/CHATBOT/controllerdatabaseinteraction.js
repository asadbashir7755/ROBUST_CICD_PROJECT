require("dotenv").config();
const axios = require("axios");
const { ListingItem } = require("../models");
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

  // Quick greeting
  if (isGreeting(normalized)) {
    return { reply: "👋 Hi! How can I help you today?", action: "greeting", params: {} };
  }

  try {
    // 1. Fetch data from DB
    const [listings, chatbotData] = await Promise.all([
      ListingItem.findAll({
        attributes: ['id', 'listingName', 'description', 'address', 'pricing', 'status'],
        limit: 10 // Limit to top 10 to save tokens, or you could implement smarter filtering
      }),
      ChatbotData.findOne()
    ]);

    const projectInfo = chatbotData?.projectInfo || {};
    const allFaqs = chatbotData?.faqs || [];

    // 2. Simple Keyword Filtering to reduce token usage
    const keywords = normalized.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    const relevantFaqs = allFaqs.filter(f =>
      keywords.some(k => f.question.toLowerCase().includes(k) || f.answer.toLowerCase().includes(k))
    ).slice(0, 5); // Take top 5 relevant FAQs

    // If no specific keywords matched, just take first 3 generic ones
    const finalFaqs = relevantFaqs.length > 0 ? relevantFaqs : allFaqs.slice(0, 3);

    const listingsPlain = listings.map(l => ({
      name: l.listingName,
      price: l.pricing?.pricePerNight,
      location: `${l.address?.city}, ${l.address?.state}`,
      type: l.propertyType,
      status: l.status
    }));

    // 3. Combined Moderation and AI Response Prompt
    // This saves one API call and reduces latency/rate-limit hits
    const aiPrompt = `
You are a helpful property rental assistant for "${projectInfo.title || 'Furnished Home Rentals'}".
Developer Info: ${projectInfo.developerNote || ''}

TASK:
1. Examine if the user message is inappropriate (sexual, abusive, spam). If yes, start your response with "MODERATION_BLOCKED".
2. Otherwise, provide a helpful, concise one-line answer based ONLY on the data below.

DATA:
FAQs: ${JSON.stringify(finalFaqs)}
LISTINGS (Top 10): ${JSON.stringify(listingsPlain)}

USER QUESTION:
"${normalized}"

RESPONSE FORMAT:
One helpful line. If moderation triggered, start with "MODERATION_BLOCKED".
    `.trim();

    const payload = {
      model: GROQ_MODEL,
      messages: [
        { role: "system", content: "You are a professional rental assistant. Use provided data only. Be concise." },
        { role: "user", content: aiPrompt }
      ],
      temperature: 0.5,
      max_tokens: 300
    };

    const res = await axios.post(GROQ_ENDPOINT, payload, {
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      timeout: 10000 // 10s timeout
    });

    let aiReply = res.data.choices?.[0]?.message?.content?.trim() || "";

    // Handle combined moderation signal
    if (aiReply.startsWith("MODERATION_BLOCKED")) {
      return {
        reply: "Your message was flagged. Please keep the conversation professional and related to home rentals.",
        action: "blocked",
        params: {}
      };
    }

    if (!aiReply) {
      return { reply: "I'm sorry, I couldn't process that. Could you try rephrasing?", action: "error" };
    }

    return {
      reply: singleLine(aiReply),
      action: "ai_response",
      params: { faqCount: finalFaqs.length, listingCount: listings.length }
    };

  } catch (error) {
    console.error("Chatbot logic failed:", error.message);

    // Check if it's a rate limit error (429)
    if (error.response && error.response.status === 429) {
      return {
        reply: "I'm receiving too many requests right now. Please try again in a moment.",
        action: "rate_limited"
      };
    }

    return {
      reply: "I'm having a bit of trouble connecting to my brain. Please try again later!",
      action: "error"
    };
  }
}

exports.runDynamicDbQuery = runDynamicDbQuery;