import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(3001),
  MONGODB_URI: z.string().min(1).default("mongodb://localhost:27017/inventory"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters").default("replace-with-access-secret"),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16, "JWT_REFRESH_SECRET must be at least 16 characters")
    .default("replace-with-refresh-secret"),
  ACCESS_TOKEN_EXPIRES_IN: z.string().default("15m"),
  REFRESH_TOKEN_EXPIRES_IN: z.string().default("30d"),
  CORS_ORIGIN: z.string().default("http://localhost:5173,http://localhost:5174,http://localhost:3000,http://localhost")
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const message = parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join(", ");
  throw new Error(`Invalid environment configuration: ${message}`);
}

export const env = parsed.data;
export const corsOrigins = env.CORS_ORIGIN.split(",").map((origin) => origin.trim());
