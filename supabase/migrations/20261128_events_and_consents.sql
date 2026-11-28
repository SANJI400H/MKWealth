-- Additive Phase 1 tables. Apply manually after review — do not drop existing website_leads.
-- RLS: deny all for anon/authenticated; service role bypasses RLS.

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  visitor_id text,
  lead_id text,
  event_id text,
  name text not null,
  page_path text,
  props jsonb not null default '{}'::jsonb
);

create index if not exists events_visitor_id_created_at_idx
  on public.events (visitor_id, created_at desc);

create index if not exists events_name_created_at_idx
  on public.events (name, created_at desc);

alter table public.events enable row level security;

create table if not exists public.consents (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  lead_id text,
  visitor_id text,
  type text not null,
  granted boolean not null,
  wording_version text not null,
  ip_hash text,
  user_agent text
);

create index if not exists consents_visitor_id_idx on public.consents (visitor_id);
create index if not exists consents_lead_id_idx on public.consents (lead_id);

alter table public.consents enable row level security;

-- No policies for anon/authenticated ⇒ no direct client access.
