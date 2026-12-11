ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS logo_url text;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS domain text;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS region text NOT NULL DEFAULT 'Global';
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS work_mode text NOT NULL DEFAULT 'Remote';
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS required_skills text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS recommended_level text NOT NULL DEFAULT 'Beginner';
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS deadline text NOT NULL DEFAULT 'Rolling';
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'Open Now';
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS apply_url text NOT NULL DEFAULT '#';
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '';
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS compensation_or_stipend text NOT NULL DEFAULT 'Not listed';
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS application_steps jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
CREATE INDEX IF NOT EXISTS jobs_open_created_idx ON public.jobs (is_open, created_at);
CREATE TABLE IF NOT EXISTS public.scholarships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  organization text NOT NULL,
  logo_url text,
  domain text,
  location text NOT NULL DEFAULT 'Global',
  region text NOT NULL DEFAULT 'Global',
  degree_level text NOT NULL DEFAULT 'Any',
  funding_type text NOT NULL DEFAULT 'Tuition Waiver',
  it_relevance text NOT NULL DEFAULT '',
  tags text[] NOT NULL DEFAULT '{}',
  required_skills text[] NOT NULL DEFAULT '{}',
  recommended_level text NOT NULL DEFAULT 'Beginner',
  deadline text NOT NULL DEFAULT 'Check official site',
  status text NOT NULL DEFAULT 'Open Now',
  apply_url text NOT NULL,
  description text NOT NULL DEFAULT '',
  what_to_improve text[] NOT NULL DEFAULT '{}',
  application_steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  featured boolean NOT NULL DEFAULT false,
  is_open boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS scholarships_title_organization_uq ON public.scholarships (title, organization);
CREATE INDEX IF NOT EXISTS scholarships_open_created_idx ON public.scholarships (is_open, created_at);
CREATE TABLE IF NOT EXISTS public.opportunity_checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  opportunity_type text NOT NULL CHECK (opportunity_type IN ('scholarship', 'job')),
  opportunity_id uuid NOT NULL,
  completed_steps integer[] NOT NULL DEFAULT '{}',
  storage_key text NOT NULL DEFAULT 'mee_eain_scholarship_checklist',
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS opportunity_checklists_user_item_uq ON public.opportunity_checklists (user_id, opportunity_type, opportunity_id);
CREATE INDEX IF NOT EXISTS opportunity_checklists_user_updated_idx ON public.opportunity_checklists (user_id, updated_at);
