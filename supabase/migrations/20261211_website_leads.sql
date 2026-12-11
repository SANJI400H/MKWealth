-- public.website_leads: every lead the website captures (lib/leads.ts).
-- Matches the live table as of 2026-12-11, so this is a no-op on production apart from
-- the RLS, grant and index statements, which are all safe to re-run.
-- Written only by the Next.js server with the service role key, which bypasses RLS.
-- Browser roles get no grants and no policies, so they can neither read nor write it.
-- (Not to be confused with public.leads, the CRM table.)

create extension if not exists "pgcrypto";

create table if not exists public.website_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  phone text not null,
  email text not null,
  source text not null,
  intent text,
  country text,
  property_name text,
  purchase_price text,
  expected_rent text,
  market_type text,
  objective text,
  timeline text,
  notes text,
  budget_range text,
  property_type text,
  market text,
  financing text,
  existing_uae_property text,
  content_source text,
  calculator_snapshot jsonb,
  attribution jsonb,
  lead_score_hint text,
  status text not null default 'new',
  submitted_at timestamptz
);

create index if not exists website_leads_email_source_idx
  on public.website_leads (email, source, submitted_at desc);

create index if not exists website_leads_status_idx
  on public.website_leads (status, created_at desc);

alter table public.website_leads enable row level security;

revoke all on table public.website_leads from anon, authenticated;

comment on table public.website_leads is
  'Website lead capture. Server-only (service role); no browser access.';
