import { getDb } from "@/db"; import { courses } from "@/db/schema"; import { AdminResource } from "@/components/admin-resource";
export const dynamic = "force-dynamic";
export default async function CoursesPage() { const rows = await getDb().select().from(courses); return <AdminResource resource="course" rows={rows} columns={["title", "level", "lessonsCount", "isPublished"]} />; }
