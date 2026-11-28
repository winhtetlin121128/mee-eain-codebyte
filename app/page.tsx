import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";
export default async function Home() {
  const session = await getSession();
  if (session) redirect(session.user.role === "user" ? "/app" : `/${session.user.role}`);
  return <main className="landing"><header className="public-nav"><Link className="logo" href="/" aria-label="Mee-Eain home">Mee-Eain<span className="cursor">_</span></Link><Link className="button button-primary" href="/login">Login</Link></header></main>;
}
