ALTER TABLE items
  ADD COLUMN IF NOT EXISTS price_xp integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS purchase_mode text NOT NULL DEFAULT 'both' CHECK (purchase_mode IN ('purchase', 'gift', 'both')),
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS product_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  kind text NOT NULL CHECK (kind IN ('purchase', 'gift')),
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 10),
  xp_spent integer NOT NULL DEFAULT 0 CHECK (xp_spent >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS product_transactions_actor_created_idx ON product_transactions(actor_id, created_at);
CREATE INDEX IF NOT EXISTS product_transactions_recipient_created_idx ON product_transactions(recipient_id, created_at);

INSERT INTO items (name, emoji, description, price_xp, purchase_mode, is_active)
VALUES
  ('Snowflake Ornament', '❄️', 'A little winter sparkle for your collection.', 120, 'both', true),
  ('Cozy Cocoa', '☕', 'A warm seasonal treat to send to a friend.', 80, 'both', true),
  ('Star Lantern', '🏮', 'A bright holiday keepsake for someone special.', 150, 'gift', true)
ON CONFLICT (name) DO NOTHING;
