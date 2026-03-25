import { GoogleGenAI } from "@google/genai";
import express, { Express, Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import {
  authMiddleware,./server/config/env
  requireAuthMiddleware,./server/config/openapi
  getAuthFromRequest,
  getOrCreateUser,
} from "./server/auth";
import { validateEnv, getEnv, getOptionalEnv } from "./config/env";
import { openAPISpec } from "./config/openapi";
import { apiDocsTemplate, homeTemplate } from "./server/index";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env file explicitly using absolute path
dotenv.config({ path: path.join(__dirname, ".env") });

// Validate required environment variables
validateEnv({
  required: ["CLERK_SECRET_KEY", "CLERK_PUBLISHABLE_KEY"],
  optional: ["GEMINI_API_KEY", "PORT"],
});

const app: Express = express();

// Initialize Gemini API if key is provided
const geminiKey = getOptionalEnv("GEMINI_API_KEY");
const ai = geminiKey ? new GoogleGenAI({ apiKey: geminiKey }) : null;

const PORT = parseInt(getOptionalEnv("PORT", "5000"));

// Middleware
app.use(express.json());
app.use(authMiddleware);

// Landing page endpoint
app.get("/", (req: Request, res: Response) => {
  res.send(homeTemplate);
});

// OpenAPI spec endpoint
app.get("/api/spec", (req: Request, res: Response) => {
  res.json(openAPISpec);
});

// Swagger UI endpoint
app.get("/api/docs", (req: Request, res: Response) => {
  res.send(apiDocsTemplate);
});

// Routes
app.get("/api/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || "development",
  });
});

app.post("/api/upload", async (req: Request, res: Response) => {
  try {
    const auth = getAuthFromRequest(req);
    res.json({
      message: "Upload endpoint ready",
      authenticated: !!auth?.userId,
      user: auth?.userId
        ? { userId: auth.userId, sessionId: auth.sessionId }
        : null,
    });
  } catch (error) {
    res.status(500).json({ error: "Upload failed" });
  }
});

// Protected endpoint - requires authentication
app.get(
  "/api/user/profile",
  requireAuthMiddleware,
  (req: Request, res: Response) => {
    const auth = getAuthFromRequest(req);

    if (!auth?.userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    res.json({
      message: "User profile data",
      user: {
        userId: auth.userId,
        sessionId: auth.sessionId,
      },
    });
  },
);

app.get(
  "/api/me",
  requireAuthMiddleware,
  async (req: Request, res: Response) => {
    const user = await getOrCreateUser(req);
    res.json(user);
  },
);

// Catch-all route for SPA - serves index.html for all unmatched routes
app.get(/.*/, (req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, "app/dist", "index.html"));
});

// Error handling middleware
app.use((err: Error, req: Request, res: Response) => {
  console.error("Server error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ API server running at http://localhost:${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || "development"}`);
  if (ai) console.log(`🤖 Gemini AI enabled`);
});
