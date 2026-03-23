// TODO: detach logic in separate dirs aka controllers to simplify server entry file

import { GoogleGenAI } from "@google/genai";
import express, { Express, Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { authMiddleware, requireAuthMiddleware, getAuthFromRequest } from "./api/auth";
import { validateEnv, getEnv, getOptionalEnv } from "./config/env";
import { openAPISpec } from "./config/openapi";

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
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Papier-AI API</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .container {
          max-width: 600px;
          width: 100%;
          background: white;
          border-radius: 12px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          padding: 40px;
          text-align: center;
        }
        h1 {
          color: #333;
          margin-bottom: 10px;
          font-size: 2.5em;
        }
        .subtitle {
          color: #666;
          margin-bottom: 30px;
          font-size: 1.1em;
        }
        .links {
          display: grid;
          gap: 15px;
          margin-top: 30px;
        }
        .link-btn {
          display: inline-block;
          padding: 15px 30px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-decoration: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 1.05em;
          transition: transform 0.2s, box-shadow 0.2s;
          border: none;
          cursor: pointer;
        }
        .link-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
        }
        .status {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #eee;
          color: #666;
          font-size: 0.9em;
        }
        .status-green {
          color: #10b981;
          font-weight: 600;
        }
        .status-icon {
          margin-right: 5px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>PapierAI API</h1>
     
        <p class="subtitle">AI-powered file processing and analysis</p>
        
        <div class="links">
          <a href="/api/docs" class="link-btn">📚 API Documentation (Swagger UI)</a>
          <a href="/api/spec" class="link-btn">📋 OpenAPI Specification</a>
          <a href="http://localhost:3001" class="link-btn" target="_blank">💻 Frontend Application</a>
        </div>
        
        <div class="status">
          <p><span class="status-icon">✅</span> <span class="status-green">API is running</span></p>
          <p>Available at: <strong>http://localhost:${PORT}</strong></p>
          ${ai ? '<p><span class="status-icon">🤖</span> Gemini AI is enabled</p>' : ''}
        </div>
      </div>
    </body>
    </html>
  `);
});

// OpenAPI spec endpoint
app.get("/api/spec", (req: Request, res: Response) => {
  res.json(openAPISpec);
});

// Swagger UI endpoint
app.get("/api/docs", (req: Request, res: Response) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Papier-AI API - Swagger UI</title>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@3/swagger-ui.css">
      <style>
        body { margin: 0; padding: 0; }
        .topbar { 
          background-color: #fafafa;
          padding: 10px 20px;
          border-bottom: 1px solid #eee;
        }
        .topbar a {
          color: #667eea;
          text-decoration: none;
          font-weight: 600;
          margin-right: 20px;
        }
      </style>
    </head>
    <body>
      <div class="topbar">
        <span style="font-size: 14px; color: #666;">Papier-AI API Documentation</span>
        <a href="/">← Back to home</a>
      </div>
      <div id="swagger-ui"></div>
      <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@3/swagger-ui-bundle.js"></script>
      <script>
        SwaggerUIBundle({
          url: "/api/spec",
          dom_id: '#swagger-ui',
          presets: [
            SwaggerUIBundle.presets.apis,
            SwaggerUIBundle.SwaggerUIStandalonePreset
          ],
          layout: "BaseLayout",
          deepLinking: true
        })
      </script>
    </body>
    </html>
  `);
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
      user: auth?.userId ? { userId: auth.userId, sessionId: auth.sessionId } : null
    });
  } catch (error) {
    res.status(500).json({ error: "Upload failed" });
  }
});

// Protected endpoint - requires authentication
app.get("/api/user/profile", requireAuthMiddleware, (req: Request, res: Response) => {
  const auth = getAuthFromRequest(req);
  
  if (!auth?.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  res.json({ 
    message: "User profile data",
    user: { 
      userId: auth.userId,
      sessionId: auth.sessionId
    }
  });
});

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
