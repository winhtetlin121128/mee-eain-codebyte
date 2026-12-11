import { CommunitySharedPage } from "@/app/community-shared-page";
export const dynamic = "force-dynamic";
export default function CommunityPage() { return <CommunitySharedPage coursesHref="/volunteer/courses" leaderboardHref="/volunteer/ranking" profileHref="/volunteer/profile" achievementsHref="/volunteer/ranking" />; }
