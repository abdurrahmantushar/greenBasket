import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  CLIENT_URL: z.string().url().default("http://localhost:3000"),
  BACKEND_URL: z.string().url().default("http://localhost:5000"),
  MONGODB_URI: z.string().min(1).default("mongodb://127.0.0.1:27017/greenbasket"),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().min(1).default("7d"),
  CLOUD_NAME: z.string().min(1),
  CLOUD_API_KEY: z.string().min(1),
  CLOUD_API_SECRET: z.string().min(1),
  GEMINI_API_KEY: z.string().trim().min(1, "GEMINI_API_KEY is required"),
  GEMINI_MODEL: z.string().default("gemini-3.8-flash"),
  SSLCOMMERZ_STORE_ID: z.string().optional().default(""),
  SSLCOMMERZ_STORE_PASSWORD: z.string().optional().default(""),
  SSLCOMMERZ_IS_LIVE: z.enum(["true", "false"]).default("false"),
});

export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;
