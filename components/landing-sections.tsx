import { Fragment } from "react";
import Link from "next/link";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { AnimatedLandingContent } from "@/components/animated-landing-content";
import { LandingSky } from "@/components/landing-sky";
import { Explore, type ExplorePost } from "@/components/explore";
import { DeveloperTeam } from "@/components/developer-team";

const sections = [
  { id: "hero", number: "01", overline: "SEE WHAT'S OUT THERE", eyebrow: "FIND A NEW DIRECTION", before: "Follow your", accent: "curiosity." },
  { id: "about", number: "02", overline: "GROWING TOGETHER", eyebrow: "A COMMUNITY THAT GETS IT", before: "Better,", accent: "together." },
] as const;

export function LandingSections({ posts }: { posts: ExplorePost[] }) {
  return (
    <>
      <PublicNavbar />
      <main className="landing-page">
        <div className="landing-sections">
          {sections.map((section) => {
            if (section.number === "01") {
              return (
                <Fragment key={section.id}>
                  <div className="landing-scenes">
                    <LandingSky />
                    <section id={section.id} className="landing-section home-hero" aria-labelledby="home-hero-title">
                      <AnimatedLandingContent>
                        <div className="home-hero-content">
                          <span className="home-hero-tag"><i aria-hidden="true" />Youth Builder Network</span>
                          <h1 className="home-hero-title" id="home-hero-title">Explore the world of <span>Mee-Eain</span></h1>
                          <div className="home-hero-cat" role="img" aria-label="A flying cat carrying a lantern">
                            {Array.from({ length: 9 }, (_, index) => (
                              <img
                                className="home-hero-cat-frame"
                                key={index}
                                src={`/lantern-cat/lantern-cat-frame-${String(index + 1).padStart(2, "0")}.png`}
                                alt=""
                                aria-hidden="true"
                                style={{ animationDelay: `${index * -0.11}s` }}
                              />
                            ))}
                          </div>
                          <p className="home-hero-description">Learn new skills, meet fellow builders, and find your next opportunity.</p>
                          <div className="home-hero-actions">
                            <Link className="home-hero-primary" href="/register">Join the community</Link>
                            <Link className="home-hero-secondary" href="/app/activities">Explore opportunities</Link>
                          </div>
                          <p className="home-hero-note">Free to join · Events, learning, and projects</p>
                        </div>
                      </AnimatedLandingContent>
                    </section>
                    <section className="community-scene" aria-labelledby="community-scene-title">
                      <div className="community-scene-heading">
                        <p>Mee-Eain community · sample moods</p>
                        <h2 id="community-scene-title">Little feelings,<br /><span>carried together.</span></h2>
                        <span className="community-scene-caption">A place to share a little hope, gratitude, and encouragement.</span>
                      </div>
                      <img className="community-scene-landscape" src="/community-yangon-scene.png" alt="Pixel art of Sule Pagoda and downtown Yangon at night" />
                    </section>
                  </div>
                  <Explore posts={posts} variant="landing" />
                </Fragment>
              );
            }
            if (section.number === "02") {
              return (
                <Fragment key={section.id}>
                  <section id="about" className="why-mee-eain-section" aria-labelledby="why-mee-eain-title">
                    <div className="why-mee-eain-inner">
                      <p className="why-mee-eain-kicker"><span aria-hidden="true">✦</span> A place to begin</p>
                      <h2 id="why-mee-eain-title">Why <span>Mee-Eain?</span></h2>
                      <p className="why-mee-eain-intro">A good next step feels easier when you don’t have to find it alone.</p>
                      <div className="why-mee-eain-pillars">
                        <article><span aria-hidden="true">▣</span><h3>Learn by doing</h3><p>Build practical skills with lessons, projects, and small steps you can keep making.</p></article>
                        <article><span aria-hidden="true">↗</span><h3>Find your path</h3><p>Explore opportunities and discover what fits your interests and goals.</p></article>
                        <article><span aria-hidden="true">✳</span><h3>Grow together</h3><p>Meet people who share ideas, answer questions, and cheer each other on.</p></article>
                      </div>
                    </div>
                  </section>
                  <DeveloperTeam />
                  <section id="pricing" className="pricing-section" aria-labelledby="pricing-title">
                    <div className="pricing-inner">
                      <p className="pricing-kicker"><span aria-hidden="true">✦</span> A place to grow</p>
                      <h2 id="pricing-title">Choose your <span>path.</span></h2>
                      <p className="pricing-intro">Start learning and connecting with the Mee-Eain community for free.</p>
                      <div className="pricing-grid">
                        <article className="pricing-card pricing-card-free">
                          <span className="pricing-card-label">PLAYER 01 · FREE</span>
                          <h3>Free</h3>
                          <p className="pricing-price">$0 <span>/ always</span></p>
                          <p className="pricing-description">Everything you need to take your next step.</p>
                          <ul>
                            <li>Explore learning courses</li>
                            <li>Join the community</li>
                            <li>Discover opportunities</li>
                          </ul>
                          <Link className="pricing-action pricing-action-free" href="/register">Start for free <span aria-hidden="true">→</span></Link>
                        </article>
                        <article className="pricing-card pricing-card-plus">
                          <span className="pricing-card-label">NEW LEVEL · SOON</span>
                          <h3>Plus</h3>
                          <p className="pricing-price pricing-price-soon">Coming soon</p>
                          <p className="pricing-description">We’ll share the Plus plan details here when they’re ready.</p>
                          <div className="pricing-pixel-art" aria-hidden="true">
                            <ul>
                              
                            </ul>
                          </div>
                          <span className="pricing-action pricing-action-soon" aria-label="Plus plan coming soon">Coming soon</span>
                        </article>
                      </div>
                    </div>
                  </section>
                </Fragment>
              );
            }
          })}
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
