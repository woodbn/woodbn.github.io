import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "32kb" }));

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", aiConfigured: Boolean(client) });
});

app.post("/api/chat", async (req, res) => {
  const message = req.body?.message;
  if (typeof message !== "string" || !message.trim() || message.length > 4000) {
    return res.status(400).json({ reply: "Enter a message between 1 and 4000 characters." });
  }
  if (!client) {
    return res.status(503).json({ reply: "The AI assistant is not configured." });
  }
  try {
    const response = await client.responses.create({
      model: "gpt-4o-mini",
      instructions: "You are a movie assistant. Recommend movies and shows, explain ratings, and help users discover genres.",
      input: message.trim(),
    });
    res.json({ reply: response.output_text || "No recommendation was returned. Please try again." });
  } catch (error) {
    console.error("AI request failed:", error.status ?? "unknown");
    res.status(502).json({ reply: "The AI assistant is temporarily unavailable." });
  }
});

app.listen(8080, () => {
  console.log("Server running at http://localhost:8080");
});
