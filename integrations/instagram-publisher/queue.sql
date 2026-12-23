-- Apply only to a dedicated editorial Supabase project, never a clinical project.
create table public.instagram_editorial_queue (
  id uuid primary key default gen_random_uuid(),
  editorial_key text not null unique check (length(editorial_key) between 1 and 200),
  scheduled_at timestamptz not null unique,
  caption text not null check (length(caption) between 1 and 2200),
  image_urls text[] not null check (cardinality(image_urls) between 1 and 10),
  quality_checks jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','queued','publishing','published','published_unverified','blocked','needs_review','cancelled')),
  container_id text,
  media_id text unique,
  permalink text,
  error_code text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index instagram_editorial_due_idx on public.instagram_editorial_queue (status, scheduled_at);
alter table public.instagram_editorial_queue enable row level security;
revoke all on public.instagram_editorial_queue from public, anon, authenticated;
grant select, insert, update on public.instagram_editorial_queue to service_role;
-- Do not create anonymous or generic authenticated policies.
-- Server-only editorial producer creates a draft; it may queue only after all quality checks.
