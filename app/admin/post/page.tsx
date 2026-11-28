import { getDb } from "@/db"; import { posts } from "@/db/schema"; import { AdminResource } from "@/components/admin-resource";
export const dynamic = "force-dynamic";
export default async function PostsPage() { const rows = await getDb().select().from(posts); return <AdminResource resource="post" rows={rows} columns={["title", "category", "location", "isPublished"]} />; }
