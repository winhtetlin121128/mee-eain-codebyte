import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LandingSections } from "@/components/landing-sections";
import { getDb } from "@/db";
import { posts } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";
export default async function Home() {
  const session = await getSession();
  if (session) redirect(session.user.role === "user" ? "/app" : `/${session.user.role}`);
  const publishedPosts = await getDb().select({ id: posts.id, category: posts.category, title: posts.title, summary: posts.summary, body: posts.body, location: posts.location, startsAt: posts.startsAt, link: posts.link }).from(posts).where(eq(posts.isPublished, true)).orderBy(desc(posts.createdAt)).limit(18);
  return <LandingSections posts={publishedPosts} />;
}
