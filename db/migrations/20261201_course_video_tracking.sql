ALTER TABLE courses ADD COLUMN IF NOT EXISTS video_url text;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS video_duration_seconds integer;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS watched_seconds integer NOT NULL DEFAULT 0;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS last_watched_at timestamp;