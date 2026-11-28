# Analytics — destinations, consent, taxonomy

Owner console steps (marking GA4 key events, verifying Meta CAPI) are listed at the end. Code owns everything else.

Related: `docs/AUDIT-BASELINE.md`, Phase 1 plan `docs/superpowers/plans/2026-11-28-phase-1-measure.md`.

---

## Destinations

| Destination | Env | When it loads |
|-------------|-----|----------------|
| GA4 | `NEXT_PUBLIC_GA_MEASUREMENT_ID` | After **analytics** consent; Consent Mode v2 defaults denied |
| GTM | `NEXT_PUBLIC_GTM_ID` (fallback `GTM-KRVK73NN`) | Prefer loading tags *inside* GTM after consent; if GA4 ID also set, avoid double page_view |
| Meta Pixel | `NEXT_PUBLIC_META_PIXEL_ID` (no hardcoded fallback after Phase 1) | After **marketing** consent; PageView on App Router navigations |
| Meta CAPI | `META_CAPI_TOKEN` (server) | Server-only for Lead / Schedule / Contact / ViewContent; same `event_id` as browser; no user data without marketing consent |
| Microsoft Clarity | `NEXT_PUBLIC_CLARITY_ID` | After **analytics** consent; mask all form inputs |
| First-party log | `POST /api/events` → `events` table (when DB ready) | Always (necessary for lead handling); no third-party beacons |

Single client entry: `lib/analytics` (and consent-aware loaders under `components/analytics/`).

---

## Consent Mode v2 defaults

Before any grant:

```
ad_storage=denied
analytics_storage=denied
ad_user_data=denied
ad_personalization=denied
```

On analytics accept: grant `analytics_storage`.  
On marketing accept: grant `ad_storage`, `ad_user_data`, `ad_personalization` and load Meta.

Region: `CF-IPCountry` — GB / EEA / CH require opt-in; elsewhere follow `CONSENT_IMPLIED_OUTSIDE_EU` / `CONSENT_STRICT_ALL`.

---

## Visitor identity

| Cookie | Life | Purpose |
|--------|------|---------|
| `mk_vid` | 400d, Lax, Secure | First-party visitor UUID; necessary for lead join unless `VID_REQUIRES_CONSENT=true` |
| `mk_attr` | 90d | First + last touch attribution JSON |
| Consent prefs | 6 months | Category grants + wording version |

Journey (last 30 page_views, project views, shortlist) lives in `localStorage`, not cookies.

---

## Event taxonomy

All events: snake_case; carry `visitor_id`, `page_path`, `page_type`, plus `project_slug` / `project_category` / `emirate` when relevant.

| Event | GA4 | Meta |
|-------|-----|------|
| `page_view` | yes | PageView |
| `project_view` (≥5s) | yes | ViewContent |
| `project_section_view` | yes | — |
| `gallery_open`, `floorplan_open` | yes | — |
| `currency_change` | yes | — |
| `shortlist_add`, `shortlist_remove` | yes | AddToWishlist |
| `gate_view`, `gate_submit` | yes | Lead on submit |
| `enquiry_start`, `enquiry_submit` | yes | Lead on submit |
| `whatsapp_click` | yes | Contact |
| `book_session_click` | yes | — |
| `session_request`, `session_booked` | yes | Lead; Schedule |
| `calculator_start`, `calculator_complete` | yes | — |
| `guide_lead`, `guide_video_start`, `guide_video_progress`, `guide_complete` | yes | Lead on `guide_lead` |
| `analyse_submit`, `worksheet_lead`, `newsletter_signup` | yes | Lead |
| `scroll_depth` (50, 90) | yes | — |
| `outbound_click` | yes | — |
| `form_error` | yes | — |

### GA4 key events (owner console)

Mark as key events in GA4: `session_request`, `session_booked`, `enquiry_submit`, `gate_submit`, `guide_lead`, `analyse_submit`, `worksheet_lead`, `whatsapp_click`.

---

## Owner checklist

- [ ] Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` (or confirm GA4 only via GTM)
- [ ] Set `NEXT_PUBLIC_CLARITY_ID`
- [ ] Set `META_CAPI_TOKEN` + verify Event Match Quality
- [ ] Mark key events in GA4 Admin
- [ ] Legal sign-off on consent copy (`docs/OWNER-INPUTS.md`)
