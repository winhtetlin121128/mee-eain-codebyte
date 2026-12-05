import { WeeklyRanking } from "@/components/weekly-ranking";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function RankingPage({ searchParams }: { searchParams: Promise<{ view?: string | string[] }> }) { const user = await requireRole("user"); const params = await searchParams; const view = params.view === "all-time" ? "all-time" : "weekly"; return <WeeklyRanking userId={user.id} profileHref="/app/dashboard/achievements" showRole={false} view={view} />; }
