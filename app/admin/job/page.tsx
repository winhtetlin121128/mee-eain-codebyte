import { getDb } from "@/db"; import { jobs } from "@/db/schema"; import { AdminResource } from "@/components/admin-resource";
export const dynamic = "force-dynamic";
export default async function JobsPage() { const rows = await getDb().select().from(jobs); return <AdminResource resource="job" rows={rows} columns={["title", "company", "location", "type", "isOpen"]} />; }
