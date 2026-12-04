ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS avatar_border_url text;

ALTER TABLE public.items
  ADD COLUMN IF NOT EXISTS is_profile_border boolean NOT NULL DEFAULT false;
