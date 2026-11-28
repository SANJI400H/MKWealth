# Audit baseline — morgankaiser.com / MKWealth

Date: 2026-11-28  
Scope: read-only map of the repo before the capture / tracking / compliance / catalogue rebuild.  
Source of truth for conflicts with the rebuild brief: **follow the repo and note differences here**.

---

## 1. Stack

| Item | Value |
|------|--------|
| Next.js | 14.2.35 (App Router) |
| React | 18.3.1 |
| Output | `standalone`; `distDir` = `.next-dev` in dev, `.next` in build |
| Styling | Tailwind 3.4, paper / maroon visual language |
| Data | `@supabase/supabase-js` (service role on server) |
| Mail | Resend via HTTP `fetch` (no Resend SDK) |
| Sheets | JWT + Sheets API (`lib/lead-sheet.ts`) |
| Motion | `framer-motion` / `motion`, GSAP, HLS.js |

**Layout groups**

- `app/layout.tsx` — root (fonts, analytics, JSON-LD)
- `app/(site)/layout.tsx` — SiteNav, SiteFooter, BrandLoader
- `app/guide/` — outside `(site)` (dedicated gate UI)
- `app/desk/unlock/` — cookie unlock helper
- `app/api/` — route handlers

---

## 2. Routes

### Public pages (representative)

`/`, `/about`, `/about-huspy`, `/analyse`, `/areas`, `/areas/[slug]`, `/calculators` (+ four tools), `/case-studies`, `/developers`, `/developers/[slug]`, `/disclaimer`, `/privacy`, `/terms`, `/insights`, `/insights/[slug]`, `/invest` (+ market pages + offplan / offplan-resale / commercial / secondary + `[slug]`), `/portal`, `/desk` (redirect), `/reports`, `/resources`, `/strategy-session`, `/the-real-numbers`, `/tools`, `/true-cost`, `/video-guides`, `/videos`, `/work-with-morgan`, `/guide`.

### API (lead / gate related)

| Route | Role |
|-------|------|
| `POST /api/lead` | Generic lead (`submitLead`) |
| `POST /api/guide-lead` | Legacy lead + tools cookie |
| `POST /api/session/request` | Strategy session |
| `GET`/`POST /api/session/grant` | Approve / reject + Meet |
| `POST /api/desk/request` | Desk request |
| `GET /api/desk/grant` | Desk unlock URL |
| `POST /api/guide/request` | Guide qualification |
| `GET /api/guide/grant` | Guide approve / reject |
| `POST /api/guide/newsletter` | Newsletter consent |
| `GET /api/guide/catalog` | Gated catalogue (401 without cookie) |
| `GET /api/guide/media/*` | Gated HLS |
| `POST /api/guide/watch` | Watch events |
| `GET /api/health/leads` | Ops health |

### Redirects / middleware

- Apex → www; legacy insights → invest markets; `/credentials` → `/about#credentials`
- `/portal`, `/desk`, `/desk/unlock` → `NEXT_PUBLIC_CLIENT_PORTAL_URL` (fallback `https://client.morgankaiser.com`)
- Guide host rewrite / main-host redirect when `NEXT_PUBLIC_GUIDE_URL` is set
- `robots.ts` allows `/`, disallows `/guide`, `/desk`, `/portal`, `/api/` — **brief says Cloudflare owns robots for AI crawlers; do not fight that in code without owner decision**

---

## 3. Lead capture surfaces

| Surface | Component | Endpoint |
|---------|-----------|----------|
| Strategy session | `StrategySessionForm` | `POST /api/session/request` |
| Analyse | `AnalyseForm` | `POST /api/lead` (`analyse`) |
| True Cost | `TrueCostLeadForm` | `POST /api/lead` (`guide` / worksheet intent) — client-only unlock, no tools cookie |
| Guide qualify | `GuideQualifyFlow` | `POST /api/guide/request` |
| Guide newsletter | `GuideExperience` | `POST /api/guide/newsletter` |
| Shared primitive | `LeadForm` | `POST /api/lead` |
| Tools gate UI | `ToolsGateProvider` / `ToolsGateForm` | **exist but not mounted on pages** |
| Desk form | `DeskRequestForm` | **orphaned**; `/desk` redirects to external portal |

Homepage Contact has no form — CTAs to session / guide / WhatsApp only.

---

## 4. Lead pipeline today

**Core helper:** `submitLead` / `parseLead` in `lib/leads.ts`. There is **no** `createLead.ts` yet.

**Order today:** validate → Supabase insert (`public.website_leads`) → Resend notify → optional Google Sheet. Delivery gate often requires `saved || emailed` (`lib/leads-delivery.ts`).

**Conflicts with rebuild brief**

| Brief expectation | Repo reality |
|-------------------|--------------|
| `createLead` single handler | Use / refactor `submitLead`; thin wrappers already exist per route |
| New tables `leads`, `lead_attribution`, … | Live table is **`website_leads`**. Checked-in migration `supabase/migrations/20260914_create_leads.sql` creates `public.leads` — **stale vs app**. Ask before destructive DB changes; prefer additive migrations. |
| Score only on server | Client still sends `leadScoreHint` (D5) |
| Session `source` from project | Session form hardcodes `strategy-session` (D4) |
| Guide manual approve | `/api/guide/request` **always auto-approves** and sets `mk_guide_access` today; `GUIDE_AUTO_APPROVE` env is not the live gate |

---

## 5. Analytics and attribution today

**Loaded in root layout**

- GTM (`GTM-KRVK73NN` hardcoded fallback) + noscript — local work; may be uncommitted relative to `main`
- GA4 only if `NEXT_PUBLIC_GA_MEASUREMENT_ID` set (currently empty → D1)
- Meta Pixel with hardcoded fallback `2233994833807604`
- `AttributionCapture` → `sessionStorage` key `mk_attribution` (D2)

**`lib/analytics.ts`:** fires `gtag`, `dataLayer.push`, Meta `Lead` / `Schedule` for named events. No Consent Mode v2. No Clarity. No first-party `/api/events`. No Meta CAPI.

**D6 note:** `MetaPixel` wraps the tracking pixel in `<noscript>`. Brief still wants confirmation that the image never requests when JS runs; keep as a Phase 1 check.

**Consent:** none. Pixels load on first paint (D7).

---

## 6. Env and secrets

Documented in `.env.example`. Tracking-related public keys: `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`.

Hardcoded fallbacks in `site-config` / config: Meta Pixel, GTM, portal URL, WhatsApp, booking URL, site URL. Brief asks to **remove Meta hardcoded fallback** — Phase 1.

Missing vs brief (to add as optional, feature-off when absent): `META_CAPI_TOKEN`, `NEXT_PUBLIC_CLARITY_ID`, Turnstile keys, `LEAD_WEBHOOK_*`, consent flags, `AUTO_APPROVE_MIN_BAND`, etc.

---

## 7. Catalogue / content

- Invest catalogue: `content/invest-catalogue.ts` (typed TS, not MDX/DB)
- Areas / developers / guide qualify / private guides / video guides: under `content/`
- Images under `public/images/` (~91MB mix of jpg/png/webp); many UI alts empty (D19)
- Seed now at `content/mk-projects-seed.json` (22 catalogue + 27 pipeline; pipeline `publish: false`). Import in Phase 4; do not invent nulls.

---

## 8. Gates

| Gate | Cookie | Status |
|------|--------|--------|
| Guide | `mk_guide_access` (HttpOnly, lead-bound) | Enforced on catalogue/media APIs — **keep** |
| Tools | `mk_tools_access` | API can set; calculators currently ungated in UI |
| Desk | `mk_desk_access` | Bypassed by external portal redirect |

Unified unlock (brief §5.4) does not exist yet.

---

## 9. Privacy / contact

- `/privacy` — three short paragraphs; counsel note in source (D9)
- No `/cookies`, no consent banner, no form marketing opt-in (except guide newsletter checkbox)
- No public mailto / tel in footer; WhatsApp primarily via config (D14)

---

## 10. Defect map vs brief (D1–D22)

Confirmed in code or live behaviour as described in the rebuild brief, with nuances above for D6, guide auto-approve, and `website_leads` naming. Orphaned IA (D15), thin project pages (D21), BrandLoader hero delay (D18), and sticky pill-nav (D17) are UX/content phases, not Measure.

---

## 11. Delivery implications

1. **Phase 1 (Measure)** can proceed without DB schema changes beyond optional `events` / `consents` tables — ask before creating them; until then first-party `/api/events` can buffer or no-op when unset.
2. **Phase 2** must extend `website_leads` (or migrate carefully) rather than assuming greenfield `leads`.
3. One PR per phase as specified.
4. Do not invent guide titles, permits, proof, or Morgan’s view copy — track in `docs/OWNER-INPUTS.md`.
5. Seed file missing → Phase 4 blocked until `mk-projects-seed.json` is provided.

---

## 12. Uncommitted local context (as of audit)

Likely present alongside this work: Services / Invest glass tile CSS, GTM component, and related env/deploy wiring. Phase PRs should not silently mix unrelated glass-tile CSS with Measure unless intentional.
