ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS course_logo_url text,
  ADD COLUMN IF NOT EXISTS tech_slug text,
  ADD COLUMN IF NOT EXISTS platform_logo_url text,
  ADD COLUMN IF NOT EXISTS platform_domain text;
