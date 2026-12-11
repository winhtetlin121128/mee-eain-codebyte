ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS profile_projects jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS profile_skills text[] NOT NULL DEFAULT ARRAY[]::text[];
