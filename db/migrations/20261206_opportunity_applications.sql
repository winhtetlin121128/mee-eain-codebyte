CREATE TABLE IF NOT EXISTS public.opportunity_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  opportunity_type text NOT NULL CHECK (opportunity_type IN ('scholarship', 'job')),
  opportunity_id uuid NOT NULL,
  resume_url text NOT NULL,
  portfolio_url text,
  note text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Submitted',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS opportunity_applications_user_item_uq
  ON public.opportunity_applications (user_id, opportunity_type, opportunity_id);
CREATE INDEX IF NOT EXISTS opportunity_applications_listing_created_idx
  ON public.opportunity_applications (opportunity_type, opportunity_id, created_at);
