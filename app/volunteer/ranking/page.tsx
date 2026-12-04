import { WeeklyRanking } from "@/components/weekly-ranking";
import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function RankingPage() { const user = await requireRole("volunteer"); return <WeeklyRanking userId={user.id} profileHref="/volunteer/profile" />; }
