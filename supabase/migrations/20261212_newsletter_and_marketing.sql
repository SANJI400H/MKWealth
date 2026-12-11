-- Newsletter (monthly market report) with double opt-in, marketing consent on leads,
-- test-lead flag, and one view of everyone who agreed to marketing (email + retargeting lists).
-- RLS on, no policies: only the service role (server routes) can read or write.

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  email text not null,
  full_name text,
  phone text,
  -- pending: asked, not yet confirmed. subscribed: confirmed. unsubscribed: opted out.
  status text not null default 'pending'
    check (status in ('pending', 'subscribed', 'unsubscribed')),
  source text not null,
  lead_id uuid references public.website_leads (id) on delete set null,
  visitor_id text,
  -- Exact wording the person agreed to, and when, for the consent record.
  consent_text text not null,
  consent_version text not null,
  consent_country text,
  consent_user_agent text,
  attribution jsonb,
  -- sha256 of the one-time confirm token; the raw token only ever travels in the email.
  confirm_token_hash text,
  confirm_sent_at timestamptz,
  confirm_send_count integer not null default 0,
  confirmed_at timestamptz,
  -- Random, unguessable, stable per subscriber: goes in every email's unsubscribe link.
  unsubscribe_token text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  unsubscribed_at timestamptz,
  resend_contact_id text,
  is_test boolean not null default false,
  constraint newsletter_subscribers_email_lower check (email = lower(email))
);

create unique index if not exists newsletter_subscribers_email_key
  on public.newsletter_subscribers (email);
create unique index if not exists newsletter_subscribers_unsubscribe_token_key
  on public.newsletter_subscribers (unsubscribe_token);
create index if not exists newsletter_subscribers_confirm_token_hash_idx
  on public.newsletter_subscribers (confirm_token_hash);
create index if not exists newsletter_subscribers_status_idx
  on public.newsletter_subscribers (status);

alter table public.newsletter_subscribers enable row level security;

alter table public.website_leads
  add column if not exists marketing_opt_in boolean not null default false,
  add column if not exists is_test boolean not null default false;

-- Everyone who agreed to hear from Morgan: confirmed newsletter subscribers and leads who
-- ticked the market-report box. Excludes tests and anyone who unsubscribed.
-- Export from here for Meta Custom Audiences / Google Customer Match.
create or replace view public.marketing_audience
with (security_invoker = true) as
with contacts as (
  select
    s.email,
    s.full_name,
    s.phone,
    s.source,
    coalesce(s.confirmed_at, s.created_at) as opted_in_at,
    'newsletter'::text as basis
  from public.newsletter_subscribers s
  where s.status = 'subscribed' and not s.is_test
  union all
  select
    lower(l.email),
    l.full_name,
    nullif(l.phone, ''),
    l.source,
    l.submitted_at,
    'lead_opt_in'::text
  from public.website_leads l
  where l.marketing_opt_in and not l.is_test
    and not exists (
      select 1 from public.newsletter_subscribers u
      where u.email = lower(l.email) and u.status = 'unsubscribed'
    )
)
select distinct on (email)
  email, full_name, phone, source, basis, opted_in_at
from contacts
order by email, opted_in_at desc;

revoke all on public.marketing_audience from anon, authenticated;
revoke all on public.newsletter_subscribers from anon, authenticated;
