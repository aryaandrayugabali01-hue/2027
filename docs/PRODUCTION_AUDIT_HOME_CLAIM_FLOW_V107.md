# Production Audit — Home Claim Timeline and 3D Ambience (Worker v107)

Date: 3 December 2026 (Asia/Jakarta)

## Production target

- Repository: `aryaandrayugabali01-hue/2027`
- Branch: `main`
- Source file: `worker/src/index.js`
- Source commit: `f556ffac32db041c457c5eab539e0296cea9129b`
- Existing Worker: `global-distribution-2027`
- Worker URL: https://global-distribution-2027.premiumdigital-id.workers.dev
- Worker version: `107`
- Version ID: `a0f78d9e-d31d-4985-9290-09cfedcf2fa9`
- Deployment ID: `6aa9cd12-4615-41a8-909f-d63d29bc7dbf`
- Traffic allocation: `100%`

## Implemented presentation changes

1. Added a four-stage vertical claim timeline immediately after the main Home call-to-action/modal markup and before the testimonial archive:
   - Member registration with an Alliance Provider partner.
   - WhatsApp and Reference ID confirmation using the existing Welcome modal.
   - Existing account registration/login and selection of one reward from the 27-item catalog.
   - Invoice instructions, manual Admin review of payment confirmation, and status review in Profile.
2. Added a namespaced, lightweight CSS 3D decorative background: floating gift boxes, subtle stars and fireworks. It uses CSS animation rather than Three.js/WebGL or an additional JavaScript render loop.
3. Kept the existing `Cek Hadiah Saya` primary CTA directly beneath the hero.
4. Repositioned the profile icon at the far upper-right of the header and changed its existing click target to the Home `Selamat Datang` modal.

## Frozen behavior preserved

- No API route, HTTP method, request/response payload, database schema or database data was changed.
- No member validation, account/password, session, reward eligibility, invoice, payment or Admin permission logic was changed.
- The current D1 database binding `DB` remains attached.
- The existing `ADMIN_ID` secret-text binding remains attached.
- Worker compatibility date remains `2026-11-30` with `nodejs_compat`.

## Deployment readback

Cloudflare API readback after deployment confirmed:
- Latest deployment is `6aa9cd12-4615-41a8-909f-d63d29bc7dbf`.
- Version `a0f78d9e-d31d-4985-9290-09cfedcf2fa9` receives 100% of traffic.
- Bindings include `DB` (D1 database `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`) and `ADMIN_ID` (secret_text).

Static source checks before commit confirmed:
- Four timeline cards are present.
- Timeline is placed before the testimonial archive.
- The Home primary CTA is preserved.
- Header profile button has `aria-controls="welcomeModal"`, the welcome-modal label, and the click handler calls the existing `openWelcomeModal` function.
- No Three.js dependency was added.

## Verification limitation

A direct public browser fetch could not be completed from the audit execution environment because external DNS resolution failed. Cloudflare deployment and configuration readbacks succeeded, but physical Android Chrome visual acceptance remains pending.

## Custom domain

Cloudflare readback confirms the zone `kado2027.my.id` is active and not paused. The existing Worker Domain records show both `kado2027.my.id` and `www.kado2027.my.id` enabled and attached to `global-distribution-2027` in the production environment. Both records have certificate IDs assigned. A public browser fetch could not be completed from the audit environment because DNS resolution failed, so visitor-side HTTPS rendering and physical Android acceptance remain pending.
