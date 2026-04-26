-- 20260426000005_init_analytics.sql

CREATE TABLE analytics_events (
  id          bigserial PRIMARY KEY,
  event_type  analytics_event_type NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  path        text NOT NULL,
  property_id uuid REFERENCES properties(id) ON DELETE SET NULL,
  session_id  text NOT NULL,
  user_agent  text,
  referer     text,
  country     text,
  metadata    jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX analytics_events_occurred_idx ON analytics_events (occurred_at DESC);
CREATE INDEX analytics_events_type_occurred_idx ON analytics_events (event_type, occurred_at DESC);
CREATE INDEX analytics_events_property_idx
  ON analytics_events (property_id, occurred_at DESC) WHERE property_id IS NOT NULL;
