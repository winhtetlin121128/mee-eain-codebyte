"use client";

import { useCallback, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { PublicNavbar } from "@/components/public-navbar";

const sections = [
  { id: "guide", number: "01", overline: "FIND YOUR WAY", eyebrow: "A GUIDE FOR WHAT'S NEXT", before: "Start with a", accent: "step." },
  { id: "learn", number: "02", overline: "MAKE YOURSELF AT HOME", eyebrow: "LEARN AT YOUR OWN PACE", before: "Make room", accent: "to grow." },
  { id: "explore", number: "03", overline: "SEE WHAT'S OUT THERE", eyebrow: "FIND A NEW DIRECTION", before: "Follow your", accent: "curiosity." },
  { id: "about", number: "04", overline: "GROWING TOGETHER", eyebrow: "A COMMUNITY THAT GETS IT", before: "Better,", accent: "together." },
  { id: "home", number: "05", overline: "OUT HERE TOGETHER", eyebrow: "A LITTLE SPACE ON THE INTERNET", before: "Pull up a", accent: "chair." },
  { id: "pricing", number: "06", overline: "YOUR NEXT CHAPTER", eyebrow: "ROOM TO KEEP GOING", before: "Make space", accent: "for more." },
] as const;

export function LandingSections() {
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const reducedMotion = useReducedMotion();

  const scrollToSection = useCallback((id: string) => {
    sectionRefs.current[id]?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
    window.history.replaceState(null, "", `#${id}`);
  }, [reducedMotion]);

  return (
    <main className="landing-page">
      <PublicNavbar onNavigate={scrollToSection} />
      <div className="landing-sections">
        {sections.map((section) => {
          const TitleTag = section.id === "home" ? "h1" : "h2";
          return (
            <section
              key={section.id}
              id={section.id}
              className="landing-section"
              aria-labelledby={`${section.id}-title`}
              ref={(node) => { sectionRefs.current[section.id] = node; }}
            >
              <div className="landing-section-content">
                <div className="section-overline">
                  <span>{section.number}</span>
                  <span className="section-overline-rule" aria-hidden="true" />
                  <span>{section.overline}</span>
                </div>
                <p className="section-eyebrow">{section.eyebrow}</p>
                <TitleTag className="section-title" id={`${section.id}-title`}>
                  {section.before} <span>{section.accent}</span>
                </TitleTag>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
