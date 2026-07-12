import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { chatbotEngine } from "./src/nlp/chatbot.js";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 8443;

app.use(express.json());

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Check if Gemini is enabled/configured
app.get("/api/config", (req, res) => {
  res.json({
    geminiConfigured: !!process.env.GEMINI_API_KEY
  });
});

// API Routes
app.get("/api/faqs", (req, res) => {
  try {
    const faqs = chatbotEngine.getAllFaqs();
    res.json(faqs);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, engine = "local" } = req.body;
    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required." });
    }

    if (engine === "gemini" && ai) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: message,
          config: {
            systemInstruction: "You are an intelligent FAQ chatbot assistant. You are answering questions related to Artificial Intelligence, Machine Learning, Python, Data Science, College Admission, and University FAQs. Provide concise, friendly, and structured responses.",
            temperature: 0.7,
          }
        });

        return res.json({
          answer: response.text || "I was unable to generate an answer.",
          category: "Gemini AI",
          matched_question: "Dynamic Query via Gemini",
          similarity_score: 1.0
        });
      } catch (geminiErr: any) {
        console.error("Gemini API Error:", geminiErr);
        // Fallback to local NLP matching if Gemini fails
      }
    }

    // Default to NLP Cosine Similarity Engine
    const result = chatbotEngine.predict(message);
    res.json({
      answer: result.answer,
      category: result.category,
      matched_question: result.question,
      similarity_score: result.similarity
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

async function startServer() {
  // Serve frontend assets
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { port: 25789 } },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});

