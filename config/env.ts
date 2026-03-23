import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface EnvConfig {
  required: string[];
  optional?: string[];
}

/**
 * Manually load .env file if dotenv didn't work
 */
function manualLoadEnv(): void {
  const envPath = path.join(__dirname, "..", ".env");
  
  if (!fs.existsSync(envPath)) {
    return; // .env doesn't exist, skip manual load
  }

  try {
    const envContent = fs.readFileSync(envPath, "utf-8");
    const lines = envContent.split("\n");

    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Skip empty lines and comments
      if (!trimmedLine || trimmedLine.startsWith("#")) {
        continue;
      }

      // Parse KEY=VALUE (with optional quotes)
      const match = trimmedLine.match(/^([^=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        let value = match[2].trim();

        // Remove surrounding quotes if present
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1);
        }

        // Only set if not already set (don't override existing env vars)
        if (!process.env[key] && key) {
          process.env[key] = value;
        }
      }
    }
  } catch (error) {
    console.error("Failed to manually load .env file:", error);
  }
}

/**
 * Validate required environment variables
 * Throws error if any required env vars are missing
 */
export function validateEnv(config: EnvConfig): void {
  const envPath = path.join(__dirname, "..", ".env");
  
  // Ensure .env file exists
  if (!fs.existsSync(envPath)) {
    throw new Error(
      `❌ Missing .env file at ${envPath}\n` +
      `Please copy .env.example to .env and fill in the required values:\n` +
      `${config.required.map(v => `  - ${v}`).join("\n")}`
    );
  }

  // Manually load env vars if they haven't been loaded
  manualLoadEnv();

  // Check if required environment variables are set
  const missing = config.required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      "❌ Missing required environment variables:\n" +
      missing.map(v => `  - ${v}`).join("\n") +
      "\n\nPlease set these in your .env file or as environment variables."
    );
  }

  console.log("✅ Environment validation passed");
}

/**
 * Get environment variable with type safety
 */
export function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (!value) {
    throw new Error(`Environment variable ${key} is not set`);
  }
  return value;
}

/**
 * Get optional environment variable
 */
export function getOptionalEnv(key: string, defaultValue?: string): string | undefined {
  return process.env[key] ?? defaultValue;
}
