# Owner inputs — do not invent

Open items Morgan (or Huspy counsel / ops) must supply. Components may ship empty and hide when data is missing. Last updated: 2026-11-28.

**Legal:** Privacy policy text, cookie policy, and the consent model need sign-off from Huspy compliance or counsel before treating them as launch-ready. Defaults in code are engineering scaffolding, not legal advice.

---

## Tracking and ops

- [ ] GA4 measurement ID (`NEXT_PUBLIC_GA_MEASUREMENT_ID`) — currently empty (D1)
- [ ] Microsoft Clarity project ID (`NEXT_PUBLIC_CLARITY_ID`)
- [ ] Meta Conversions API token (`META_CAPI_TOKEN`) — Pixel ID already known / env
- [ ] Cloudflare Turnstile site key + secret
- [ ] Confirm whether GTM container `GTM-KRVK73NN` remains the sole browser tag loader (prefer GA4 tags inside GTM vs dual `NEXT_PUBLIC_GA_MEASUREMENT_ID`)
- [ ] CRM webhook URL + HMAC secret (`LEAD_WEBHOOK_URL`, `LEAD_WEBHOOK_SECRET`)
- [ ] Confirm notification email (`LEAD_NOTIFY_EMAIL` already set in local env — verify production)
- [ ] Admin credentials for `/admin/leads` (or confirm reuse of client-portal auth)

## Contact and brokerage

- [ ] Public contact email (`mailto:`)
- [ ] Public phone (`tel:`)
- [ ] Office address line
- [ ] Response-time expectation copy
- [ ] Brokerage legal name
- [ ] Brokerage licence / ORN
- [ ] Morgan broker number already shown as RERA **92787** — confirm still current

## Advertising permits

- [ ] For each published **Dubai** project: Trakheesi / advertising permit number, QR image, expiry
- [ ] Confirmation of Abu Dhabi permit requirements per page type (Huspy compliance)
- [ ] Off-plan: developer registration + escrow status where applicable

## Guide series (seven films)

- [x] Titles + order (storage ids kept): 1 Introduction to UAE (`guide-01`), 2 Dubai (`guide-02`), 3 Abu Dhabi (`guide-03`), 4 Ras Al Khaimah (`guide-04`), 5 Gross Vs Net (`guide-08`), 6 How and why you should Leverage (`guide-06`), 7 Final One (`guide-07`)
- [ ] One-line descriptions and durations for each film
- [ ] Confirm “Final One” is the permanent title or supply a fuller name

## Proof

- [ ] Client outcomes (situation / action / result in numbers) with written permission
- [ ] Reviews / testimonials with permission
- [ ] Press mentions with permission
- [ ] File: `content/proof.json` stays empty until real entries exist

## Catalogue / Morgan’s view

- [ ] “Morgan’s view” copy per project (`view.summary`, who it suits / avoid, risks, exit)
- [ ] Developer sales kits: galleries, floor plans, dated payment schedules, unit mix, current price lists
- [x] Seed file saved at `content/mk-projects-seed.json` (compiled 2026-11-28)
- [ ] Verification of every flagged item in `content/mk-projects-seed.json` (esp. Lunaya price, Palm Jebel Ali counts, Ramhan counts, Dubai permits, Berkeley status copy)
- [ ] Confirm pipeline developer labels (Janu, Marsa Marina / Modon vs Aldar, etc.)
- [ ] Pipeline “coming soon” entries: what may be shown publicly

## Product rules

- [ ] Strategy session auto-approve minimum budget band (`AUTO_APPROVE_MIN_BAND`, default AED 2M–5M)
- [ ] Lead retention period (days) before anonymisation job
- [ ] `CONSENT_STRICT_ALL` / `CONSENT_IMPLIED_OUTSIDE_EU` / `VID_REQUIRES_CONSENT` preferences
- [ ] Decision: keep AI answer crawlers blocked at Cloudflare? (do not change in-repo `robots.ts` to override CF without this)

## Compliance sign-off

- [ ] Privacy policy final text
- [ ] Cookie policy final text
- [ ] Consent banner wording + versions
- [ ] Financial-claims disclaimer wording for calculators / yields
