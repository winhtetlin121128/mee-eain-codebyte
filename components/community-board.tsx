"use client";

import { useMemo, useState } from "react";
import { acceptCommunityAnswer, askCommunityQuestion, answerCommunityQuestion, voteCommunityAnswer, voteCommunityQuestion } from "@/lib/actions/community";

type Person = { id: string; name: string; role: string };
type Answer = { id: string; questionId: string; authorId: string; body: string; votes: number; isAccepted: boolean; createdAt: Date };
type Question = { id: string; authorId: string; title: string; body: string; tags: string[]; votes: number; createdAt: Date };

export function CommunityBoard({ questions, answers, people, currentUserId }: { questions: Question[]; answers: Answer[]; people: Person[]; currentUserId: string | null }) {
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const names = new Map(people.map((person) => [person.id, person]));
  const latestQuestions = useMemo(() => [...questions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [questions]);
  const filteredQuestions = latestQuestions.filter((question) => {
    const questionAnswers = answers.filter((answer) => answer.questionId === question.id);
    const searchable = [question.title, question.body, ...question.tags, names.get(question.authorId)?.name ?? "", ...questionAnswers.map((answer) => answer.body)].join(" ").toLowerCase();
    return searchable.includes(search.trim().toLowerCase());
  });

  return <>
    <p className="eyebrow">Community · questions &amp; answers</p>
    <h1 className="page-title">Community Q&amp;A</h1>
    <p className="muted">Share a coding error, search for a solution, and help each other learn.</p>

    <div className="community-toolbar">
      <label className="community-search-wrap">
        <span className="sr-only">Search community questions and error details</span>
        <input className="input community-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search questions, error details, answers, or tags…" />
      </label>
      <button className="button button-primary" type="button" aria-expanded={formOpen} aria-controls="community-question-form" onClick={() => setFormOpen((open) => !open)}>
        {formOpen ? "Close question form" : "+ Ask the community"}
      </button>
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

    <div className="community-feed-heading">
      <h2 className="card-title">Latest questions</h2>
      <span className="muted">{filteredQuestions.length} {filteredQuestions.length === 1 ? "post" : "posts"}</span>
    </div>
    <div className="stack community-feed">
      {filteredQuestions.map((question) => {
        const author = names.get(question.authorId);
        const replies = answers.filter((answer) => answer.questionId === question.id).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        return <article className="panel community-post" key={question.id}>
          <div className="community-post-author">
            <span className="community-avatar" aria-hidden="true">{(author?.name ?? "M").slice(0, 1).toUpperCase()}</span>
            <div><strong>{author?.name ?? "Community member"}</strong><p className="muted">{new Date(question.createdAt).toLocaleString()}</p></div>
          </div>
          <h3 className="card-title community-post-title">{question.title}</h3>
          <div className="community-error-details"><span className="eyebrow">Error details</span><p>{question.body}</p></div>
          {!!question.tags.length && <div className="row community-tags">{question.tags.map((tag) => <span className="badge" key={tag}>{tag}</span>)}</div>}

          <div className="community-post-stats">
            <div className="community-votes">
              <form action={voteCommunityQuestion}><input type="hidden" name="questionId" value={question.id} /><button className="vote-button" aria-label="Upvote question" disabled={!currentUserId || currentUserId === question.authorId}>▲</button></form>
              <strong>{question.votes}</strong><span>votes</span>
            </div>
            <span className="muted">{replies.length} {replies.length === 1 ? "answer" : "answers"}</span>
          </div>

          {replies.map((answer) => <div className={`community-answer ${answer.isAccepted ? "accepted" : ""}`} key={answer.id}>
            <div className="row community-answer-head"><strong>{names.get(answer.authorId)?.name ?? "Member"}{answer.isAccepted ? " · Accepted answer" : ""}</strong>
              <div className="row"><form action={voteCommunityAnswer}><input type="hidden" name="answerId" value={answer.id} /><button className="vote-button" aria-label="Upvote answer" disabled={!currentUserId || currentUserId === answer.authorId}>▲ {answer.votes}</button></form>
                {currentUserId === question.authorId && !answer.isAccepted && <form action={acceptCommunityAnswer}><input type="hidden" name="answerId" value={answer.id} /><button className="button">Accept answer</button></form>}
              </div>
            </div><p style={{ whiteSpace: "pre-wrap" }}>{answer.body}</p>
          </div>)}
          <form action={answerCommunityQuestion} className="community-reply"><input type="hidden" name="questionId" value={question.id} /><textarea className="textarea" name="body" placeholder="Write a helpful answer or solution…" minLength={2} required /><button className="button">Post answer</button></form>
        </article>;
      })}
      {!filteredQuestions.length && <section className="panel empty">{search.trim() ? "No questions match that search. Try different error details or tags." : "No questions yet. Start the conversation."}</section>}
    </div>
  </>;
}
