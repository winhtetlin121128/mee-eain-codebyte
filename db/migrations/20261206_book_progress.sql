CREATE TABLE IF NOT EXISTS book_progress (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  book_id text NOT NULL,
  read_seconds integer NOT NULL DEFAULT 0,
  xp_awarded integer NOT NULL DEFAULT 0,
  last_pulse_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS book_progress_user_book_uq
  ON book_progress (user_id, book_id);
