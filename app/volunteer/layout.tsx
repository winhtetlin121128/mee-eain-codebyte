import { requireRole } from "@/lib/guards";
export const dynamic = "force-dynamic";
export default async function VolunteerLayout({ children }: Readonly<{ children: React.ReactNode }>) { await requireRole("volunteer"); return children; }
