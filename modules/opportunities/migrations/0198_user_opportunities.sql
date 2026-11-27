CREATE TABLE IF NOT EXISTS user_opportunities (
  user_key text NOT NULL,
  opportunity_id bigint NOT NULL,
  research_status text NOT NULL DEFAULT 'to-research',
  note text NOT NULL DEFAULT '',
  next_action text NOT NULL DEFAULT '',
  validations jsonb NOT NULL DEFAULT '[]'::jsonb,
  saved_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_key, opportunity_id)
)
