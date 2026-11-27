CREATE INDEX CONCURRENTLY IF NOT EXISTS opportunities_published_idx ON opportunities (published_at DESC) WHERE visibility = 'public'
