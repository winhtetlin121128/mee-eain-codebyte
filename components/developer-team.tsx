import type { CSSProperties } from "react";
import Image from "next/image";

const developers = [
  { id: "raiden", name: "Raiden", role: "Designer and Researcher", x: 11, y: 68, w: 17, h: 62 },
  { id: "julian", name: "Julian", role: "Lead and Full-stack Coder", x: 44, y: 56, w: 15, h: 60 },
  { id: "wintwar", name: "Wint War", role: "Tester and Frontend Coder", x: 56, y: 35, w: 12, h: 50 },
  { id: "yadanar", name: "Yadanar", role: "Researcher and Pitch", x: 72, y: 54, w: 16, h: 58 },
  { id: "shunpiti", name: "Shun Piti", role: "Researcher and Pitch", x: 91, y: 55, w: 16, h: 59 },
  { id: "mee-eain", name: "Mee-Eain", role: "Learning mascot", x: 64, y: 81, w: 18, h: 24 },
];

const teamImage = "https://mee-eain-beta.netlify.app/assets/developer-team.gif";

export function DeveloperTeam() {
  return (
    <section className="developer-team-section" id="developers" aria-labelledby="developer-team-title">
      <div className="developer-team-inner">
        <header className="developer-team-heading">
          <div>
            <p className="developer-team-kicker">Codebyte · Mee-Eain</p>
            <h2 id="developer-team-title">Meet Our Developers</h2>
          </div>
          <Image
            className="developer-team-wordmark"
            src="/codebyte-logo.png"
            alt="Codebyte"
            width={680}
            height={137}
          />
        </header>

        <div className="developer-art-stage">
          <img
            src={teamImage}
            alt="The Mee-Eain developers working together in a pixel-art studio"
            width={640}
            height={360}
            loading="lazy"
          />
          {developers.map((developer) => (
            <button
              className={`developer-hotspot${developer.id === "mee-eain" ? " developer-mascot-hotspot" : ""}`}
              key={developer.id}
              type="button"
              style={{
                "--hotspot-x": `${developer.x}%`,
                "--hotspot-y": `${developer.y}%`,
                "--hotspot-w": `${developer.w}%`,
                "--hotspot-h": `${developer.h}%`,
              } as CSSProperties}
              aria-label={`${developer.name}: ${developer.role}`}
              aria-describedby={`developer-${developer.id}-tooltip`}
            >
              <span className="developer-hotspot-label" id={`developer-${developer.id}-tooltip`} role="tooltip">
                <strong>{developer.name}</strong>
                <span>{developer.role}</span>
              </span>
            </button>
          ))}
        </div>

        <p className="developer-team-caption">
          Mee-Eain helps young people across Myanmar discover learning opportunities, build practical skills, and grow together through a supportive community. Hover over a teammate to meet them.
        </p>
      </div>
    </section>
  );
}
