# Phase 1 Measure — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship consent-gated tracking, durable visitor identity/attribution, a single analytics module, first-party event logging, and docs — without redesigning capture UI or the catalogue.

**Architecture:** Client consent store + Google Consent Mode v2 gate all non-essential tags. First-party cookies `mk_vid` / `mk_attr` replace sessionStorage attribution. `lib/analytics` is the only event egress (GA4, Meta, dataLayer, Clarity hooks, `POST /api/events`). Meta CAPI is a server helper invoked from lead/event paths when token + marketing consent allow. No destructive DB changes: additive `events` + `consents` migrations only after confirmation; until then `/api/events` validates and no-ops or writes when Supabase is configured.

**Tech Stack:** Next.js 14 App Router, existing `lib/analytics.ts` / `lib/leads.ts`, Supabase service role, optional Meta CAPI fetch, Cloudflare `CF-IPCountry`.

## Global Constraints

- Keep paper / maroon / Montserrat visual language; consent UI must match, not look like a third-party CMP skin.
- No secrets in client bundles; `META_CAPI_TOKEN` server-only.
- Never invent content; privacy/cookie copy can use bracketed placeholders flagged in `docs/OWNER-INPUTS.md`.
- Do not delete routes; do not change Cloudflare robots behaviour in code.
- Optional env missing → feature off + `console.warn` in development.
- One PR for this phase only (exclude glass-tile / unrelated CSS unless already committed).
- Ask before destructive database changes; prefer additive SQL.

## File map

| Path | Responsibility |
|------|----------------|
| `lib/consent.ts` | Types, region rules, cookie read/write, Consent Mode payload |
| `lib/visitor.ts` | `mk_vid`, `mk_attr`, journey localStorage, origin hint (sessionStorage) |
| `lib/analytics/*` | Event taxonomy, `trackEvent`, page_view on navigation, third-party adapters |
| `lib/meta-capi.ts` | Server SHA-256 hash + CAPI send with `event_id` |
| `app/api/events/route.ts` | First-party event ingest |
| `components/consent/ConsentBanner.tsx` | Banner + Cookie settings reopen |
| `components/analytics/*` | GTM/GA/Meta/Clarity loaders gated by consent |
| `supabase/migrations/*_events_consents.sql` | Additive tables (after confirm) |
| `docs/ANALYTICS.md` | Already drafted; keep in sync |

---

### Task 1: Consent module + banner shell

**Files:**
- Create: `lib/consent.ts`
- Create: `components/consent/ConsentBanner.tsx`
- Create: `components/consent/CookieSettingsLink.tsx`
- Modify: `app/(site)/layout.tsx` (mount banner)
- Modify: `content/navigation.ts` or footer (Cookie settings)
- Modify: `.env.example` (`CONSENT_STRICT_ALL`, `CONSENT_IMPLIED_OUTSIDE_EU`, `VID_REQUIRES_CONSENT`)

**Interfaces:**
- Produces: `getConsent(): ConsentState`, `setConsent(partial)`, `consentAllows('analytics'|'marketing')`, `isStrictRegion(country)`, `applyGtagConsent()`
- Consumes: `CF-IPCountry` via small `GET /api/geo` or inline from middleware header on first HTML if available

- [ ] **Step 1:** Implement `lib/consent.ts` with categories `necessary | analytics | marketing`, 6-month cookie `mk_consent`, wording_version constant.
- [ ] **Step 2:** Banner: Accept all / Reject all equal prominence; Cookie settings reopens. GB/EEA/CH block non-essential until opt-in.
- [ ] **Step 3:** Before any tags, inject Consent Mode defaults denied via inline script in root layout.
- [ ] **Step 4:** Manual check: GB simulation → no gtag/fbq/clarity network until Accept.

---

### Task 2: Visitor identity and attribution cookies

**Files:**
- Create: `lib/visitor.ts`
- Modify: `components/analytics/AttributionCapture.tsx` (or replace)
- Modify: form payloads later phases; Phase 1 expose helpers only + wire session/lead forms to include `visitor_id` + full attribution when posting

**Interfaces:**
- Produces: `getOrCreateVisitorId()`, `readAttribution()`, `captureTouchFromLocation()`, `readJourney()`, `setOriginHint({ from, project })`, `consumeOriginHint()`

- [ ] **Step 1:** `mk_vid` UUID v4, 400 days, Secure, SameSite=Lax; respect `VID_REQUIRES_CONSENT`.
- [ ] **Step 2:** `mk_attr` first/last touch with utm_*, click ids, external referrer, landing_page, timestamps.
- [ ] **Step 3:** Journey in localStorage (30 page_views, project_slug counts, shortlist stub).
- [ ] **Step 4:** Remove reliance on sessionStorage-only `mk_attribution` for new writes (migrate once if present).

---

### Task 3: Unified analytics module + route page_view

**Files:**
- Replace/extend: `lib/analytics.ts` → keep exports, expand taxonomy
- Create: `components/analytics/AnalyticsProvider.tsx` (pathname listener)
- Modify: `components/analytics/GoogleAnalytics.tsx`, `GoogleTagManager.tsx`, `MetaPixel.tsx`
- Create: `components/analytics/Clarity.tsx`
- Modify: `app/layout.tsx` — loaders only after consent; remove Meta hardcoded fallback in `site-config`
- Modify: `lib/site-config.ts` — Meta ID env-only (empty = off)

**Interfaces:**
- Produces: `trackEvent(name, props)`, `trackPageView()`, shared `event_id` generator
- Meta noscript only inside true `<noscript>` and never as a live `<img>` when JS runs (D6)

- [ ] **Step 1:** Expand event union to Phase 1 taxonomy (page_view, scroll_depth, whatsapp_click, etc.).
- [ ] **Step 2:** Gate GA/GTM/Meta/Clarity on consent; fire page_view on App Router navigations.
- [ ] **Step 3:** Clarity mask forms; load after analytics consent only.
- [ ] **Step 4:** `POST /api/events` from `trackEvent` (beacon/fetch keepalive).

---

### Task 4: First-party events API + optional tables

**Files:**
- Create: `app/api/events/route.ts`
- Create: `supabase/migrations/YYYYMMDD_events_and_consents.sql` (additive)
- Document ask-before-apply in PR body

**Interfaces:**
- `POST { visitor_id, name, props, page_path, event_id?, consent? }`
- Zod validate; rate-limit lightly; insert `events` when table exists else 202 + log

- [ ] **Step 1:** Zod schema + handler.
- [ ] **Step 2:** Additive SQL for `events` and `consents` (RLS deny anon).
- [ ] **Step 3:** Consent banner grants also POST consent rows when possible.

---

### Task 5: Meta CAPI helper (scaffold)

**Files:**
- Create: `lib/meta-capi.ts`
- Wire from existing lead notify path for Lead-class events when token present (non-blocking)

**Interfaces:**
- `sendMetaCapiEvent({ eventName, eventId, eventSourceUrl, userData?, customData? })`
- Hash email/phone SHA-256; skip PII if no marketing consent flag on payload

- [ ] **Step 1:** Implement helper; no-op without `META_CAPI_TOKEN`.
- [ ] **Step 2:** Call from `submitLead` success path with matching `event_id` if client sent one.

---

### Task 6: Docs, env, PR

**Files:**
- Update: `.env.example`, `Dockerfile` ARG list, `deploy.yml` PUBLIC_BUILD_ARGS as needed
- Keep: `docs/ANALYTICS.md`, `docs/AUDIT-BASELINE.md`, `docs/OWNER-INPUTS.md`
- Update OWNER-INPUTS with any new gaps found during build

- [ ] **Step 1:** Env comments for all Phase 1 keys; app builds with all optional missing.
- [ ] **Step 2:** Smoke: local home load, consent reject → no third-party; accept → tags load.
- [ ] **Step 3:** Open PR titled `feat: phase 1 measure — consent, identity, analytics`.

---

## Out of scope for this PR

Phases 2–7 (createLead rewrite, Turnstile, enquiry UI, catalogue seed, unified gate, full privacy pages, Playwright suite). Floating WhatsApp / project sticky CTAs wait for Phase 3.

## Blockers

- `mk-projects-seed.json` missing → Phase 4 only.
- Owner must supply GA4 / Clarity / CAPI tokens for live verification.
