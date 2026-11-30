import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppIcon } from "@/components/icons";
import { PublicNavbar } from "@/components/public-navbar";

export const dynamic = "force-dynamic";
export default async function Home() {
  const session = await getSession();
  if (session) redirect(session.user.role === "user" ? "/app" : `/${session.user.role}`);
  return <main className="landing"><PublicNavbar /><div className="landing-content"><section className="landing-features" id="guide" aria-label="Ways to learn"><div className="landing-feature"><AppIcon name="courses" className="icon"/><div><strong>Learn practical skills</strong><div className="muted">Courses designed for curious minds.</div></div></div><div className="landing-feature"><AppIcon name="compass" className="icon"/><div><strong>Explore your direction</strong><div className="muted">Find opportunities that match your goals.</div></div></div><div className="landing-feature"><AppIcon name="users" className="icon"/><div><strong>Grow together</strong><div className="muted">Connect with learners and mentors.</div></div></div></section></div></main>;
}
