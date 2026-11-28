import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().url().or(z.literal("")),
  NEON_AUTH_URL: z.string().url(),
  NEON_AUTH_JWKS_URL: z.string().url(),
  APP_URL: z.string().url(),
});

export function getEnv() {
  const parsed = schema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
    NEON_AUTH_URL: process.env.NEON_AUTH_URL,
    NEON_AUTH_JWKS_URL: process.env.NEON_AUTH_JWKS_URL,
    APP_URL: process.env.APP_URL,
  });
  if (!parsed.success) throw new Error(`Missing or invalid environment settings: ${parsed.error.issues.map((issue) => issue.path.join(".")).join(", ")}. Copy .env.example to .env.local and fill in the values.`);
  if (!parsed.data.DATABASE_URL) throw new Error("DATABASE_URL is required for database operations. Add your Neon pooled connection string to .env.local.");
  return parsed.data;
}
