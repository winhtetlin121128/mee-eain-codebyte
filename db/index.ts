import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { getEnv } from "@/lib/env";

let client: ReturnType<typeof drizzle<typeof schema>> | undefined;
export function getDb() {
  if (!client) client = drizzle(neon(getEnv().DATABASE_URL), { schema });
  return client;
}
