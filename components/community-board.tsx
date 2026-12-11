"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { acceptCommunityAnswer, askCommunityQuestion, answerCommunityQuestion, voteCommunityAnswer, voteCommunityQuestion } from "@/lib/actions/community";
import { communityChannels, getCommunityChannel, getQuestionChannel, type CommunityChannelId } from "@/lib/community-channels";

type Person = { id: string; name: string; role: string };
type Answer = { id: string; questionId: string; authorId: string; body: string; votes: number; isAccepted: boolean; createdAt: Date };
type Question = { id: string; authorId: string; title: string; body: string; tags: string[]; votes: number; createdAt: Date };
type UpcomingEvent = { id: string; title: string; category: string; location: string; startsAt: Date | null };
type FeedTab = "top" | "newest" | "mine";
type CommunityView = "home" | CommunityChannelId;

const tabs: Array<{ id: FeedTab; label: string }> = [
  { id: "top", label: "Top Posts" },
  { id: "newest", label: "Newest" },
  { id: "mine", label: "My Posts" },
];

function getViewChannel(view: CommunityView) {
  return view === "home" ? null : getCommunityChannel(view);
}

export function CommunityBoard({ questions, answers, people, currentUserId, coursesHref, leaderboardHref, profileHref, achievementsHref, upcomingEvents }: {
  questions: Question[];
  answers: Answer[];
  people: Person[];
  currentUserId: string | null;
  coursesHref: string;
  leaderboardHref: string;
  profileHref: string;
  achievementsHref: string;
  upcomingEvents: UpcomingEvent[];
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<FeedTab>("top");
  const [view, setView] = useState<CommunityView>("home");
  const names = useMemo(() => new Map(people.map((person) => [person.id, person])), [people]);
  const answersByQuestion = useMemo(() => {
    const grouped = new Map<string, Answer[]>();
    for (const answer of answers) grouped.set(answer.questionId, [...(grouped.get(answer.questionId) ?? []), answer]);
    return grouped;
  }, [answers]);
  const orderedQuestions = useMemo(() => {
    const ordered = questions.filter((question) => activeTab !== "mine" || question.authorId === currentUserId);
    ordered.sort((left, right) => activeTab === "top"
      ? right.votes - left.votes || new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
      : new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());
    return ordered;
  }, [activeTab, currentUserId, questions]);
  const filteredQuestions = orderedQuestions.filter((question) => {
    const channel = getQuestionChannel(question.tags);
    if (view !== "home" && channel.id !== view) return false;
    const questionAnswers = answersByQuestion.get(question.id) ?? [];
    const visibleTags = question.tags.filter((tag) => !tag.startsWith("channel:"));
    const searchable = [question.title, question.body, ...visibleTags, channel.label, names.get(question.authorId)?.name ?? "", ...questionAnswers.map((answer) => answer.body)].join(" ").toLowerCase();
    return searchable.includes(search.trim().toLowerCase());
  });
  const selectedChannel = getViewChannel(view);
  const formChannel: CommunityChannelId = view === "home" ? "general" : view;
  const visibleChannels = communityChannels.filter((channel) => channel.id !== "project-showcase");

  return <div className="community-page community-workspace">
    <aside className="community-channel-sidebar" aria-label="Community navigation">
      <div className="community-sidebar-group">
        <p>Community</p>
        <button className={`community-side-link${view === "home" ? " active" : ""}`} type="button" onClick={() => setView("home")}><span>⌂</span>Home</button>
        <Link className="community-side-link" href={leaderboardHref}><span>🏆</span>Leaderboards</Link>
        <button className={`community-side-link${view === "project-showcase" ? " active" : ""}`} type="button" onClick={() => setView("project-showcase")}><span>▣</span>Project Showcase</button>
      </div>
      <div className="community-sidebar-group">
        <p>Channels</p>
        {visibleChannels.map((channel) => <button className={`community-side-link${view === channel.id ? " active" : ""}`} type="button" key={channel.id} onClick={() => setView(channel.id)}><span>{channel.icon}</span>{channel.label}</button>)}
      </div>
      <div className="community-sidebar-foot"><span className="community-online-dot" /> Community is open</div>
    </aside>

    <main className="community-main">
      <section className="community-cover" aria-labelledby="community-title">
        <div className="community-cover-mark" aria-hidden="true">✦</div>
        <div className="community-cover-copy"><p className="community-cover-kicker">Learn together</p><h1 id="community-title">Mee-Eain Community</h1><p>Share projects, ask questions, and celebrate progress.</p></div>
        <button className="button button-primary community-create-button" type="button" aria-expanded={formOpen} aria-controls="community-question-form" onClick={() => setFormOpen((open) => !open)}>{formOpen ? "Close form" : "Create a post"}<span aria-hidden="true">{formOpen ? "×" : "＋"}</span></button>
      </section>

      <div className="community-tabs" role="tablist" aria-label="Community feed views">
        {tabs.map((tab) => <button key={tab.id} className={`community-tab${activeTab === tab.id ? " active" : ""}`} type="button" role="tab" aria-selected={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}>{tab.label}</button>)}
      </div>

      <div className="community-feed-heading">
        <div><p className="community-section-kicker">{selectedChannel ? `# ${selectedChannel.label}` : "Community"}</p><h2 className="card-title">{view === "home" ? "Community feed" : selectedChannel?.label}</h2><p className="muted">{view === "project-showcase" ? "Projects and things learners have built." : "Ideas, questions, and wins from other learners."}</p></div>
        <Link className="community-explore-link" href={coursesHref}>Explore courses <span aria-hidden="true">→</span></Link>
      </div>

      {formOpen && <section className="panel community-compose" id="community-question-form">
        <h2 className="card-title">Create a community post</h2><p className="muted">Share an idea, ask for help, or tell everyone what you’re building.</p>
        <form action={askCommunityQuestion} className="stack">
          <label><span className="label">Channel</span><select className="select" name="channel" defaultValue={formChannel} key={formChannel}>{communityChannels.map((channel) => <option key={channel.id} value={channel.id}>{channel.label}</option>)}</select></label>
          <label><span className="label">Post title</span><input className="input" name="title" maxLength={180} placeholder="What would you like to share?" required /></label>
          <label><span className="label">Message</span><textarea className="textarea" name="body" minLength={10} required placeholder="Share the details with your community…" /></label>
          <label><span className="label">Tags <span className="muted">(optional)</span></span><input className="input" name="tags" placeholder="javascript, project, question" /></label>
          <button className="button button-primary" type="submit">Publish to {getCommunityChannel(formChannel).label}</button>
        </form>
      </section>}

      <div className="community-toolbar">
        <label className="community-search-wrap"><span className="sr-only">Search community posts and answers</span><input className="input community-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search posts, answers, and tags…" /></label>
        <span className="community-post-count">{filteredQuestions.length} {filteredQuestions.length === 1 ? "post" : "posts"}</span>
      </div>

      <div className="stack community-feed">
        {filteredQuestions.map((question) => {
          const author = names.get(question.authorId);
          const channel = getQuestionChannel(question.tags);
          const visibleTags = question.tags.filter((tag) => !tag.startsWith("channel:"));
          const replies = [...(answersByQuestion.get(question.id) ?? [])].sort((left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime());
          return <article className="panel community-post" key={question.id}>
            <div className="community-post-vote-rail"><form action={voteCommunityQuestion}><input type="hidden" name="questionId" value={question.id} /><button className="vote-button" aria-label="Upvote post" disabled={!currentUserId || currentUserId === question.authorId}>▲</button></form><strong>{question.votes}</strong><span>votes</span></div>
            <div className="community-post-author"><span className="community-avatar" aria-hidden="true">{(author?.name ?? "M").slice(0, 1).toUpperCase()}</span><div><strong>{author?.name ?? "Community member"}</strong><p className="muted">{new Date(question.createdAt).toLocaleString()}</p></div><span className="community-category-tag">{channel.label}</span></div>
            <div className="community-post-content">
              <h3 className="card-title community-post-title">{question.title}</h3><div className="community-error-details"><p>{question.body}</p></div>
              {!!visibleTags.length && <div className="row community-tags">{visibleTags.map((tag) => <span className="badge" key={tag}>{tag}</span>)}</div>}
              <div className="community-post-stats"><span className="muted">{replies.length} {replies.length === 1 ? "reply" : "replies"}</span></div>
              {replies.map((answer) => <div className={`community-answer ${answer.isAccepted ? "accepted" : ""}`} key={answer.id}>
                <div className="row community-answer-head"><strong>{names.get(answer.authorId)?.name ?? "Member"}{answer.isAccepted ? " · Accepted answer" : ""}</strong><div className="row"><form action={voteCommunityAnswer}><input type="hidden" name="answerId" value={answer.id} /><button className="vote-button" aria-label="Upvote reply" disabled={!currentUserId || currentUserId === answer.authorId}>▲ {answer.votes}</button></form>{currentUserId === question.authorId && !answer.isAccepted && <form action={acceptCommunityAnswer}><input type="hidden" name="answerId" value={answer.id} /><button className="button" type="submit">Accept answer</button></form>}</div></div><p style={{ whiteSpace: "pre-wrap" }}>{answer.body}</p>
              </div>)}
              <form action={answerCommunityQuestion} className="community-reply"><textarea className="textarea" name="body" placeholder="Write a helpful reply…" minLength={2} required /><input type="hidden" name="questionId" value={question.id} /><button className="button" type="submit">Reply</button></form>
            </div>
          </article>;
        })}
        {!filteredQuestions.length && <section className="panel empty">{search.trim() ? "No posts match that search. Try another phrase or tag." : activeTab === "mine" ? "Your posts will appear here after you share one." : `No posts in ${selectedChannel?.label ?? "the community"} yet. Start the conversation.`}</section>}
      </div>
    </main>

    <aside className="community-rightbar">
      <section className="community-info-card"><h2>Welcome to the Community 👋</h2><p>Share projects, ask questions, and earn badges as you help other learners.</p><div className="community-guide-row"><span>✦</span><div><strong>Say hello</strong><small>Introduce yourself in #introductions</small></div></div><div className="community-guide-row"><span>⌘</span><div><strong>Show what you build</strong><small>Share a project with the community</small></div></div><Link href={achievementsHref}>See all badges <span aria-hidden="true">→</span></Link></section>
      {upcomingEvents.length > 0 && <section className="community-info-card"><h2>Upcoming events</h2>{upcomingEvents.map((event) => <div className="community-event-row" key={event.id}><span>{event.startsAt ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "Asia/Yangon" }).format(event.startsAt) : "•"}</span><div><strong>{event.title}</strong><small>{event.location} · {event.category}</small></div></div>)}</section>}
      <section className="community-info-card community-about-card"><h2>Mee-Eain Community</h2><p>A friendly place to learn, share projects, and cheer each other on.</p><Link href={profileHref}>Set up your profile <span aria-hidden="true">→</span></Link></section>
    </aside>
  </div>;
}
