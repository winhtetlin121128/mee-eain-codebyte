import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LandingSections } from "@/components/landing-sections";

export const dynamic = "force-dynamic";
export default async function Home() {
  const session = await getSession();
  if (session) redirect(session.user.role === "user" ? "/app" : `/${session.user.role}`);
  return <LandingSections />;
}
