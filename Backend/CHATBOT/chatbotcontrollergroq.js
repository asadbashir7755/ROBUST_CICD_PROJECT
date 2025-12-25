require("dotenv").config();
const axios = require("axios");
const dbInteraction = require("./controllerdatabaseinteraction");
const GROQ_API_KEY = process.env.GROQ_API_KEY;

// Main handler for incoming messages
exports.sendMessageToBot = async (req, res) => {

  const { message } = req.body;

  if (!GROQ_API_KEY) {
    console.error("[GROQ] API key not configured");
    return res.status(500).json({ error: "GROQ API key not configured." });
  }

  if (!message || !message.trim()) {

    return res.status(400).json({ error: "Message is required." });
  }

  try {
    // Use DB-driven query flow with all data
    const dbResult = await dbInteraction.runDynamicDbQuery(message);

    // Handle greeting
    if (dbResult && dbResult.action === "greeting") {
      return res.json({
        reply: dbResult.reply,
        source: "greeting",
        dbAction: "greeting",
        dbParams: {}
      });
    }

    // Handle blocked content
    if (dbResult && dbResult.action === "blocked") {
      return res.json({
        reply: dbResult.reply,
        source: "moderation",
        dbAction: "blocked",
        dbParams: {}
      });
    }

    // Handle AI response
    if (dbResult && dbResult.action === "ai_response") {
      const singleLine = dbResult.reply.replace(/\r?\n+/g, " ").replace(/\s+/g, " ").trim();
      return res.json({
        reply: singleLine,
        source: "ai",
        dbAction: dbResult.action,
        dbParams: dbResult.params || {}
      });
    }

    // Fallback
    return res.json({
      reply: dbResult.reply || "Unable to process the request. Please try again.",
      source: "fallback",
      dbAction: dbResult.action || "unknown"
    });
  } catch (error) {
    if (error.response) {
      console.error(`[GROQ] API error: ${(error.response.status)} - ${JSON.stringify(error.response.data)}`);
    } else {
      console.error(`[GROQ] API error: ${error.message}`);
    }
    return res.status(500).json({ error: "Error communicating with Groq API." });
  }
};