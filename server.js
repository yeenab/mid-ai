import { GoogleGenAI } from "@google/genai";
import express from "express";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { clerkAuthMiddleware, clerkRequireAuthMiddleware, getUserFromRequest } from "./api/auth.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();

// Add Gemini API key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const PORT = process.env.PORT || 5000;

app.use(express.json());
// Apply Clerk authentication middleware
app.use(clerkAuthMiddleware);

// const { body, validationResult } = expressValidator;

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Public upload endpoint - optional auth
app.post("/api/upload", clerkAuthMiddleware, async (req, res) => {
  const user = getUserFromRequest(req);
  res.json({ 
    message: "Upload endpoint ready",
    user: user || "Anonymous"
  });
});

// Protected endpoint - requires authentication
app.get("/api/user/profile", clerkRequireAuthMiddleware, (req, res) => {
  const user = getUserFromRequest(req);
  res.json({ 
    message: "User profile data",
    user 
  });
});

// TODO: investigate using "*"
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "app/dist", "index.html"));
});

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});
