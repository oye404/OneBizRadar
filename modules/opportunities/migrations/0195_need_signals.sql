CREATE TABLE IF NOT EXISTS need_signals (
  id bigserial PRIMARY KEY,
  opportunity_id bigint,
  article_id text,
  problem text NOT NULL,
  user_segment text NOT NULL DEFAULT '',
  scenario text NOT NULL DEFAULT '',
  pain text NOT NULL DEFAULT '',
  evidence text NOT NULL DEFAULT '',
  strength smallint NOT NULL DEFAULT 1,
  source_name text NOT NULL DEFAULT '',
  source_url text NOT NULL DEFAULT '',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
)
