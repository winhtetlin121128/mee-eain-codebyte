"use client";

import { useMemo, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { AppIcon } from "@/components/icons";
import type { PostCategory } from "@/lib/types";

export type ExplorePost = {
  id: string;
  category: PostCategory | "scholarship";
  title: string;
  summary: string;
  body: string;
  location: string;
  startsAt: Date | null;
  link: string;
};

type ExploreFilter = "all" | Exclude<PostCategory, "announcement" | "volunteer"> | "scholarship";

export function Explore({ posts, variant = "default" }: { posts: ExplorePost[]; variant?: "default" | "landing" }) {
  const [category, setCategory] = useState<ExploreFilter>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ExplorePost | null>(null);
  const isLanding = variant === "landing";
  const categories: ExploreFilter[] = ["all", "hackathon", "webinar", "event", "meetup", "internship", ...(posts.some((post) => post.category === "scholarship") ? ["scholarship" as const] : [])];
  const Title = isLanding ? "h2" : "h1";
  const filtered = useMemo(
    () => posts.filter((post) =>
      (category === "all" || post.category === category) &&
      `${post.title} ${post.summary} ${post.location}`.toLowerCase().includes(query.trim().toLowerCase()),
    ),
    [posts, category, query],
  );

  return (
    <>
      <section className={isLanding ? "landing-explore-section" : "container"} id={isLanding ? "opportunities" : undefined} aria-labelledby={isLanding ? "landing-explore-title" : undefined}>
        <div className={isLanding ? "landing-explore-inner" : undefined}>
          <header className={isLanding ? "landing-explore-header" : "row"}>
            <div>
              <p className={isLanding ? "landing-explore-kicker" : "eyebrow"}>Community calendar</p>
              <Title className={isLanding ? "landing-explore-title" : "page-title"} id={isLanding ? "landing-explore-title" : undefined}>Explore opportunities</Title>
            </div>
            <label className={isLanding ? "landing-explore-search" : undefined}>
              <span className="sr-only">Search opportunities</span>
              <input
                className={isLanding ? "landing-explore-search-input" : "input search"}
                aria-label="Search opportunities"
                placeholder="Search events, Yangon, AI…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
          </header>

          <div className={isLanding ? "landing-explore-filters" : "row explore-filters"} aria-label="Filter opportunities by category">
            {categories.map((item) => (
              <button
                key={item}
                className={isLanding ? `landing-explore-chip${category === item ? " active" : ""}` : `chip${category === item ? " active" : ""}`}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                {item === "all" ? "All" : item[0]?.toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>

          {filtered.length ? (
            <div className={isLanding ? "landing-explore-grid" : "grid grid-3"}>
              {filtered.map((post) => (
                <article className={isLanding ? "landing-opportunity-card" : "panel event-card"} key={post.id}>
                  <span className={isLanding ? `landing-opportunity-category category-${post.category}` : "badge"}>{post.category}</span>
                  <h2 className={isLanding ? "landing-opportunity-title" : "card-title"}>{post.title}</h2>
                  <p className={isLanding ? "landing-opportunity-summary" : "muted"}>{post.summary}</p>
                  <div className={isLanding ? "landing-opportunity-footer" : "muted row"}>
                    {!isLanding && <AppIcon name="compass" className="icon" />}
                    <span>{post.location}{post.startsAt ? ` · ${new Date(post.startsAt).toLocaleDateString("en-US", { month: "numeric", day: "numeric", timeZone: "Asia/Yangon" })}` : ""}</span>
                    <button className={isLanding ? "landing-opportunity-link" : "button"} onClick={() => setSelected(post)}>
                      View details <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className={isLanding ? "landing-explore-empty" : "empty"}>No opportunities match this search.</div>
          )}
        </div>
      </section>

      {selected && (
        <Modal open title={selected.title} onClose={() => setSelected(null)}>
          <span className="badge">{selected.category}</span>
          <p>{selected.body}</p>
          <p className="muted">{selected.location}</p>
          {selected.link && selected.link !== "#" && <a className="button button-primary" href={selected.link} target="_blank" rel="noreferrer">Open opportunity ↗</a>}
        </Modal>
      )}
    </>
  );
}
