import { requireRole } from "@/lib/guards";
import { CommunitySharedPage } from "@/app/community-shared-page";
export const dynamic = "force-dynamic";
export default async function CommunityPage() { await requireRole("user"); return <CommunitySharedPage coursesHref="/app/dashboard/courses" leaderboardHref="/app/dashboard/ranking" profileHref="/app/dashboard/profile" achievementsHref="/app/dashboard/achievements" />; }
