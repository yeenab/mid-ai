import { GoogleGenAI } from "@google/genai";
import { validateEnv, getOptionalEnv } from "@/server/config/env";
import { router } from "./router";

validateEnv({
  required: ["CLERK_SECRET_KEY", "CLERK_PUBLISHABLE_KEY"],
  optional: ["GEMINI_API_KEY", "PORT"],
});

const PORT = parseInt(getOptionalEnv("PORT", "5000"));

export const ai = getOptionalEnv("GEMINI_API_KEY")
  ? new GoogleGenAI({ apiKey: getOptionalEnv("GEMINI_API_KEY")! })
  : null;

Bun.serve({
  port: PORT,
  fetch: router,
});

console.log(`✅ API running at http://localhost:${PORT}`);
if (ai) console.log(`🤖 Gemini AI enabled`);
