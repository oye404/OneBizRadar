CREATE TABLE IF NOT EXISTS opportunity_signals (
  opportunity_id bigint NOT NULL,
  signal_id bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (opportunity_id, signal_id)
)
