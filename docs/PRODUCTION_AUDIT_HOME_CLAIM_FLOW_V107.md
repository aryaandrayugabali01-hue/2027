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

Cloudflare readback confirms the deployed Worker module exactly matches the committed GitHub source (803,257 bytes; matching SHA-256). The Worker deployment, 100% traffic allocation, and existing DB/ADMIN_ID bindings are verified. Public browser rendering and physical Android Chrome visual acceptance remain pending because the audit environment could not fetch the public URL.

## Custom domain

Cloudflare readback confirms the zone `kado2027.my.id` is active and not paused. The existing Worker Domain records show both `kado2027.my.id` and `www.kado2027.my.id` enabled and attached to `global-distribution-2027` in the production environment. Both hostnames have active certificates and proxied DNS records. The zone setting `Always Use HTTPS` was found `off` during this audit and has now been changed to `on`; a fresh Cloudflare API readback confirms `on`. Public browser rendering and physical Android acceptance remain pending.


## Re-audit correction — 3 December 2026

- Found the zone setting `Always Use HTTPS` was `off` despite active custom Worker domains and active certificates.
- Corrected the Cloudflare zone setting to `on` using the zone settings API.
- Readback after update confirms `always_use_https = on`.
- DNS records for `kado2027.my.id` and `www.kado2027.my.id` are Cloudflare-proxied (`AAAA 100::`); both Worker Domain records are enabled.
- Both certificate packs are active and cover the root and www hostnames.
- Compared the full deployed Worker module against `worker/src/index.js`: exact byte-for-byte match, 803,257 bytes, SHA-256 `502ddd15818cf33aa89a5cb962f725e5aac8efb3c3fd728690cc33cc28e0987d`.
- Static re-audit confirms exactly four timeline cards, one timeline section, one ambient scene, one profile button, one primary CTA, and the profile handler routes to the existing `openWelcomeModal`.
- External public browser rendering and physical Android Chrome acceptance remain pending.
