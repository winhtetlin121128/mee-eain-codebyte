import { getDb } from "@/db";
import { posts } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { Explore } from "@/components/explore";
export const dynamic = "force-dynamic";
export default async function ActivitiesPage() { const data = await getDb().select().from(posts).where(eq(posts.isPublished, true)).orderBy(desc(posts.startsAt)); return <Explore posts={data} />; }
