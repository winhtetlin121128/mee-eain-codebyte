"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { acceptCommunityAnswer, askCommunityQuestion, answerCommunityQuestion, voteCommunityAnswer, voteCommunityQuestion } from "@/lib/actions/community";

type Person = { id: string; name: string; role: string };
type Answer = { id: string; questionId: string; authorId: string; body: string; votes: number; isAccepted: boolean; createdAt: Date };
type Question = { id: string; authorId: string; title: string; body: string; tags: string[]; votes: number; createdAt: Date };
type FeedTab = "top" | "newest" | "mine";

const tabs: Array<{ id: FeedTab; label: string }> = [
  { id: "top", label: "Top posts" },
  { id: "newest", label: "Newest" },
  { id: "mine", label: "My posts" },
];

export function CommunityBoard({ questions, answers, people, currentUserId, coursesHref }: { questions: Question[]; answers: Answer[]; people: Person[]; currentUserId: string | null; coursesHref: string }) {
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<FeedTab>("top");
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
    const questionAnswers = answersByQuestion.get(question.id) ?? [];
    const searchable = [question.title, question.body, ...question.tags, names.get(question.authorId)?.name ?? "", ...questionAnswers.map((answer) => answer.body)].join(" ").toLowerCase();
    return searchable.includes(search.trim().toLowerCase());
  });

  return <div className="community-page">
    <section className="community-cover" aria-labelledby="community-title">
      <div className="community-cover-mark" aria-hidden="true">✦</div>
      <div className="community-cover-copy">
        <p className="community-cover-kicker">Learn together</p>
        <h1 id="community-title">Mee-Eain Community</h1>
        <p>Share projects, ask questions, and celebrate progress.</p>
      </div>
      <button className="button button-primary community-create-button" type="button" aria-expanded={formOpen} aria-controls="community-question-form" onClick={() => setFormOpen((open) => !open)}>
        {formOpen ? "Close form" : "Ask the community"}<span aria-hidden="true">{formOpen ? "×" : "＋"}</span>
      </button>
    </section>

    <div className="community-tabs" role="tablist" aria-label="Community feed views">
      {tabs.map((tab) => <button key={tab.id} className={`community-tab${activeTab === tab.id ? " active" : ""}`} type="button" role="tab" aria-selected={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}>{tab.label}</button>)}
    </div>

    <div className="community-feed-heading">
      <div><h2 className="card-title">Community feed</h2><p className="muted">Ideas, questions, and wins from other learners.</p></div>
      <Link className="community-explore-link" href={coursesHref}>Explore courses <span aria-hidden="true">→</span></Link>
    </div>

    {formOpen && <section className="panel community-compose" id="community-question-form">
      <h2 className="card-title">Ask a question</h2>
      <p className="muted">Include the exact error, what you expected, and what you already tried.</p>
      <form action={askCommunityQuestion} className="stack">
        <label><span className="label">Question title</span><input className="input" name="title" maxLength={180} placeholder="e.g. Why does my fetch request return 404?" required /></label>
        <label><span className="label">Error and details</span><textarea className="textarea" name="body" minLength={10} required placeholder="Paste the error message and explain the context, expected result, and steps you tried." /></label>
        <label><span className="label">Tags <span className="muted">(optional)</span></span><input className="input" name="tags" placeholder="javascript, api, debugging" /></label>
        <button className="button button-primary">Post question</button>
      </form>
    </section>}

    <div className="community-toolbar">
      <label className="community-search-wrap">
        <span className="sr-only">Search community questions and error details</span>
        <input className="input community-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search questions, error details, answers, or tags…" />
      </label>
      <span className="community-post-count">{filteredQuestions.length} {filteredQuestions.length === 1 ? "post" : "posts"}</span>
    </div>

    <div className="stack community-feed">
      {filteredQuestions.map((question) => {
        const author = names.get(question.authorId);
        const replies = [...(answersByQuestion.get(question.id) ?? [])].sort((left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime());
        return <article className="panel community-post" key={question.id}>
          <div className="community-post-vote-rail">
            <form action={voteCommunityQuestion}><input type="hidden" name="questionId" value={question.id} /><button className="vote-button" aria-label="Upvote question" disabled={!currentUserId || currentUserId === question.authorId}>▲</button></form>
            <strong>{question.votes}</strong><span>votes</span>
          </div>
          <div className="community-post-author">
            <span className="community-avatar" aria-hidden="true">{(author?.name ?? "M").slice(0, 1).toUpperCase()}</span>
            <div><strong>{author?.name ?? "Community member"}</strong><p className="muted">{new Date(question.createdAt).toLocaleString()}</p></div>
            <span className="community-category-tag">{question.tags[0] ?? "General"}</span>
          </div>
          <div className="community-post-content">
            <h3 className="card-title community-post-title">{question.title}</h3>
            <div className="community-error-details"><span className="eyebrow">Question details</span><p>{question.body}</p></div>
            {!!question.tags.length && <div className="row community-tags">{question.tags.map((tag) => <span className="badge" key={tag}>{tag}</span>)}</div>}
            <div className="community-post-stats">
              <span className="muted">{replies.length} {replies.length === 1 ? "answer" : "answers"}</span>
            </div>
            {replies.map((answer) => <div className={`community-answer ${answer.isAccepted ? "accepted" : ""}`} key={answer.id}>
              <div className="row community-answer-head"><strong>{names.get(answer.authorId)?.name ?? "Member"}{answer.isAccepted ? " · Accepted answer" : ""}</strong>
                <div className="row"><form action={voteCommunityAnswer}><input type="hidden" name="answerId" value={answer.id} /><button className="vote-button" aria-label="Upvote answer" disabled={!currentUserId || currentUserId === answer.authorId}>▲ {answer.votes}</button></form>
                  {currentUserId === question.authorId && !answer.isAccepted && <form action={acceptCommunityAnswer}><input type="hidden" name="answerId" value={answer.id} /><button className="button">Accept answer</button></form>}
                </div>
              </div><p style={{ whiteSpace: "pre-wrap" }}>{answer.body}</p>
            </div>)}
            <form action={answerCommunityQuestion} className="community-reply"><textarea className="textarea" name="body" placeholder="Write a helpful answer or solution…" minLength={2} required /><input type="hidden" name="questionId" value={question.id} /><button className="button">Post answer</button></form>
          </div>
        </article>;
      })}
      {!filteredQuestions.length && <section className="panel empty">{search.trim() ? "No questions match that search. Try different error details or tags." : activeTab === "mine" ? "Your questions will appear here after you post one." : "No questions yet. Start the conversation."}</section>}
    </div>
  </div>;
}
