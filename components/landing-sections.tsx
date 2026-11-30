import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { AnimatedLandingContent } from "@/components/animated-landing-content";

const sections = [
  { id: "guide", number: "01", overline: "FIND YOUR WAY", eyebrow: "A GUIDE FOR WHAT'S NEXT", before: "Start with a", accent: "step." },
  { id: "explore", number: "02", overline: "SEE WHAT'S OUT THERE", eyebrow: "FIND A NEW DIRECTION", before: "Follow your", accent: "curiosity." },
  { id: "about", number: "03", overline: "GROWING TOGETHER", eyebrow: "A COMMUNITY THAT GETS IT", before: "Better,", accent: "together." },
  { id: "welcome", number: "04", overline: "OUT HERE TOGETHER", eyebrow: "A LITTLE SPACE ON THE INTERNET", before: "Pull up a", accent: "chair." },
  { id: "pricing", number: "05", overline: "YOUR NEXT CHAPTER", eyebrow: "ROOM TO KEEP GOING", before: "Make space", accent: "for more." },
] as const;

export function LandingSections() {
  return (
    <>
      <PublicNavbar />
      <main className="landing-page">
        <div className="landing-sections">
          {sections.map((section) => {
            const TitleTag = section.number === "01" ? "h1" : "h2";
            return (
              <section
                key={section.id}
                id={section.id}
                className="landing-section"
                aria-labelledby={`${section.id}-title`}
              >
                <AnimatedLandingContent>
                  <div className="section-overline">
                    <span>{section.number}</span>
                    <span className="section-overline-rule" aria-hidden="true" />
                    <span>{section.overline}</span>
                  </div>
                  <p className="section-eyebrow">{section.eyebrow}</p>
                  <TitleTag className="section-title" id={`${section.id}-title`}>
                    {section.before} <span>{section.accent}</span>
                  </TitleTag>
                </AnimatedLandingContent>
              </section>
            );
          })}
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
