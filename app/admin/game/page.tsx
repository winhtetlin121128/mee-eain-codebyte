import { getDb } from "@/db"; import { games } from "@/db/schema"; import { AdminResource } from "@/components/admin-resource";
export const dynamic = "force-dynamic";
export default async function GamesPage() { const rows = await getDb().select().from(games); return <AdminResource resource="game" rows={rows} columns={["title", "description", "isActive"]} />; }
