import { getOptionalEnv } from "@/server/config/env";
import { GoogleGenAI } from "@google/genai";

const geminiKey = getOptionalEnv("GEMINI_API_KEY");
const ai = geminiKey ? new GoogleGenAI({ apiKey: geminiKey }) : null;

const PORT = parseInt(getOptionalEnv("PORT", "5000"));

export const homeTemplate = `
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
          <a href="http://localhost:5000" class="link-btn" target="_blank">💻 Frontend Application</a>
        </div>
        
        <div class="status">
          <p><span class="status-icon">✅</span> <span class="status-green">API is running</span></p>
          <p>Available at: <strong>http://localhost:${PORT}</strong></p>
          ${ai ? '<p><span class="status-icon">🤖</span> Gemini AI is enabled</p>' : ""}
        </div>
      </div>
    </body>
    </html>
  `;

  export const apiDocsTemplate = `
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
`;