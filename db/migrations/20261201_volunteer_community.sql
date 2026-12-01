-- Keep the production schema in sync with the volunteer course workflow and
-- shared community Q&A. These additive changes were applied to Neon production
-- on 2026-12-01. IF NOT EXISTS makes this a safe reference for other branches.

ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS submitted_by_id uuid REFERENCES public.users(id) ON DELETE SET NULL;
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS is_approved boolean NOT NULL DEFAULT true;
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS is_rejected boolean NOT NULL DEFAULT false;
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS created_at timestamp NOT NULL DEFAULT now();
ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS author_id uuid REFERENCES public.users(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS public.community_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}',
  votes integer NOT NULL DEFAULT 0,
  created_at timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS community_questions_created_idx
  ON public.community_questions (created_at);

CREATE TABLE IF NOT EXISTS public.community_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES public.community_questions(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  body text NOT NULL,
  votes integer NOT NULL DEFAULT 0,
  is_accepted boolean NOT NULL DEFAULT false,
  created_at timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS community_answers_question_created_idx
  ON public.community_answers (question_id, created_at);

CREATE TABLE IF NOT EXISTS public.community_question_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES public.community_questions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at timestamp NOT NULL DEFAULT now(),
  CONSTRAINT community_question_votes_user_question_uq UNIQUE (user_id, question_id)
);

CREATE TABLE IF NOT EXISTS public.community_answer_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  answer_id uuid NOT NULL REFERENCES public.community_answers(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at timestamp NOT NULL DEFAULT now(),
  CONSTRAINT community_answer_votes_user_answer_uq UNIQUE (user_id, answer_id)
);
