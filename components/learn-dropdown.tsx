"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const categories = [
  {
    title: "CYBERSECURITY & RESEARCH",
    roles: ["Cybersecurity Analyst", "Digital Forensics Analyst", "Penetration Tester", "Threat Intelligence Analyst", "Security Researcher", "AI Research Scientist"],
  },
  {
    title: "IT & SYSTEMS",
    roles: ["Software Quality Assurance (QA) Analyst", "IT Business Analyst", "Technology Entrepreneur", "Digital Transformation Consultant", "IT Solutions Architect", "IT Technician", "Network Technician", "Systems Administrator", "Cloud Infrastructure Engineer", "IT Field Service Engineer"],
  },
  {
    title: "HARDWARE & ROBOTICS",
    roles: ["Computer Hardware Engineer", "Robotics Engineer", "IoT Developer"],
  },
  {
    title: "ENVIRONMENTAL & GEOSPATIAL",
    roles: ["GIS Analyst", "Environmental Data Analyst", "Climate Data Scientist", "Remote Sensing Specialist", "Environmental Software Developer", "Smart Agriculture Technology Specialist", "Sustainability Technology Consultant"],
  },
  {
    title: "IT MANAGEMENT & DEVELOPMENT",
    roles: ["IT Project Coordinator", "IT Project Manager", "Database Administrator", "IT Operations Analyst", "IT Service Manager", "Quality Assurance Manager"],
  },
];

export function LearnDropdown({ onNavigate }: { onNavigate: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;

    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !dropdownRef.current?.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div className="learn-dropdown" data-open={open} ref={dropdownRef}>
      <button
        className="learn-toggle"
        type="button"
        onClick={() => { setOpen(false); onNavigate("learn"); }}
      >
        Learn
      </button>
      <button
        className="learn-menu-toggle"
        type="button"
        aria-label="Open Learn career categories"
        aria-expanded={open}
        aria-controls="learn-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="learn-chevron" aria-hidden="true" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="learn-menu"
            id="learn-menu"
            className="learn-menu"
            role="region"
            aria-label="Learn career categories"
            initial={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
            transition={{ duration: reducedMotion ? 0 : 0.18, ease: "easeOut" }}
          >
            {categories.map(({ title, roles }) => (
              <section className="learn-category" key={title}>
                <h2>{title}</h2>
                <ul>{roles.map((role) => <li key={role}>{role}</li>)}</ul>
              </section>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
