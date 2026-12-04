CREATE TABLE IF NOT EXISTS learning_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind text NOT NULL,
  xp_earned integer NOT NULL DEFAULT 0,
  study_seconds integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS learning_activity_user_created_idx ON learning_activity(user_id, created_at);
CREATE INDEX IF NOT EXISTS learning_activity_created_idx ON learning_activity(created_at);

CREATE TABLE IF NOT EXISTS user_streaks (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  current_days integer NOT NULL DEFAULT 0,
  longest_days integer NOT NULL DEFAULT 0,
  last_claimed_on text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
