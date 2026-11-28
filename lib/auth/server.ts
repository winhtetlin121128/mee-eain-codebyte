import { createNeonAuth } from "@neon/auth/next/server";

const baseUrl = process.env.NEON_AUTH_URL;
const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET ?? process.env.DATABASE_URL;

if (!baseUrl || !cookieSecret) {
  throw new Error("NEON_AUTH_URL and a server-side auth cookie secret are required.");
}

export const auth = createNeonAuth({
  baseUrl,
  cookies: { secret: cookieSecret },
});
