ALTER TABLE public.bottles
ADD COLUMN IF NOT EXISTS notification_seen_at timestamp;
