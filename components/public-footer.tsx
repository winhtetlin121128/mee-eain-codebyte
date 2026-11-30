import Link from "next/link";
import { Logo } from "@/components/ui/logo";

const footerLinks = [
  ["Home", "#guide"],
  ["Guide", "#guide"],
  ["Explore", "#explore"],
  ["About", "#about"],
  ["Pricing", "#pricing"],
] as const;

const careerAreas = [
  "Cybersecurity & Research",
  "IT & Systems",
  "Hardware & Robotics",
  "Environmental & Geospatial",
  "IT Management & Development",
];

export function PublicFooter() {
  return (
    <footer className="public-footer">
      <a className="footer-top-link" href="#guide" aria-label="Back to top">↑</a>
      <div className="footer-inner">
        <div className="footer-main">
          <div className="footer-brand">
            <Logo />
            <span className="footer-brand-tag"><i aria-hidden="true" /> LEARN · CONNECT · GROW</span>
            <p>A learning community for curious minds across Myanmar and ASEAN.</p>
          </div>

          <nav className="footer-columns" aria-label="Footer navigation">
            <section>
              <h2>QUICK LINKS</h2>
              <ul>{footerLinks.map(([label, href]) => <li key={label}><Link href={href}>{label}</Link></li>)}</ul>
            </section>
            <section>
              <h2>CAREER AREAS</h2>
              <ul>{careerAreas.map((area) => <li key={area}>{area}</li>)}</ul>
            </section>
            <section>
              <h2>GET STARTED</h2>
              <ul>
                <li><Link href="/register">Create an account</Link></li>
                <li><Link href="/login">Log in</Link></li>
              </ul>
            </section>
          </nav>
        </div>

        <div className="footer-bottom">
          <p>Copyright © {new Date().getFullYear()} Mee-Eain. All Rights Reserved.</p>
        </div>
        <div className="footer-wordmark" aria-hidden="true">MEE-EAIN</div>
      </div>
    </footer>
  );
}
