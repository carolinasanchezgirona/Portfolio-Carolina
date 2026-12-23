-- Cloudflare D1 only. UTC timestamps in ISO format with milliseconds.
CREATE TABLE IF NOT EXISTS instagram_editorial_queue (
 id TEXT PRIMARY KEY NOT NULL,
 editorial_key TEXT NOT NULL UNIQUE CHECK(length(editorial_key) BETWEEN 1 AND 200),
 scheduled_at TEXT NOT NULL UNIQUE,
 caption TEXT NOT NULL CHECK(length(caption) BETWEEN 1 AND 2200),
 image_urls TEXT NOT NULL CHECK(json_valid(image_urls) AND json_type(image_urls)='array' AND json_array_length(image_urls) BETWEEN 1 AND 10),
 quality_checks TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(quality_checks) AND json_type(quality_checks)='object'),
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','queued','publishing','published','published_unverified','blocked','needs_review','cancelled')),
 container_id TEXT,
 media_id TEXT UNIQUE,
 permalink TEXT,
 error_code TEXT,
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS instagram_editorial_due_idx ON instagram_editorial_queue(status,scheduled_at);
CREATE UNIQUE INDEX IF NOT EXISTS instagram_editorial_one_unresolved_idx ON instagram_editorial_queue((1)) WHERE status IN ('publishing','needs_review','published_unverified');
