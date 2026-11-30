# Production audit — 1 December 2026

## Scope and evidence

Audit target: repository `aryaandrayugabali01-hue/2027`, branch `main`, Worker `global-distribution-2027`, D1 database `global-distribution-2027`.

Evidence read directly from the GitHub and Cloudflare APIs:

- Repository default branch: `main`; repository metadata reported size `0` before the source import.
- Before this audit, the repository exposed only `README.md` containing `# 2027`.
- GitHub repository permission for the connected primary identity: `admin=true`, `push=true`.
- Initial Worker deployment: version `8a050896-8f2b-4e18-afb7-055336de51a8` (version 9), created `2026-11-30T20:04:05.399194Z`.
- Exact initial source: 56,716 bytes, 383 lines; SHA-256 `98c0120503956bde8c60f4198584e3a21dfee14913679c53f205fe7fa6a29a5e` (matched the user-provided deployment hash).
- After source reconciliation and product-detail fix, Worker version 10 was deployed. On the user's later instruction that QRIS is display-only, versions 11–13 were deployed to the same Worker. Current active version is 13: `683731f1-e900-4afb-b121-d3597dc0b73d` at 100% traffic; deployment ID `26e0353e-1517-4b7a-8817-98030d3fc9ed`.
- Current version 13 source: 55,762 bytes; SHA-256 `8e91a08125fcf5e72f45ddbbcc8d7a0cf59522540b2f5c75a549653de924c4cf`. The hash was independently computed from GitHub `main` and a fresh Cloudflare Worker source download; they match exactly.
- Version 13 retains `DB` pointing to database ID `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`, plus `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD`.
- Existing Worker runtime variables: `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD`; values are kept in Cloudflare and not copied into source control.
- Compatibility date: `2026-11-30`; compatibility flag: `nodejs_compat`.

## Repository changes

1. Commit `bd90e75a4038e11500e841397570eb9df9d7ef49`: imported the exact production Worker source to `worker/src/index.js`. This commit is the unmodified baseline corresponding to the production hash above.
2. Commit `64d71f461cc5f815c7c2b3bab66ff98453cd0938`: fixed product details to parse the database/API field `specs_json` (rather than the nonexistent `specs` field), removed the empty specification row, and changed missing historical prices to display `Belum diketahui` instead of `Rp 0`.
3. Added `worker/wrangler.toml` and this documentation for reproducible deployment against the existing Worker and D1 resources.

The product-detail patch is committed to GitHub `main` and deployed to the existing production Worker as version 10. Fresh source download hash and binding readback both passed.

## D1 state

Read-only queries confirmed:

| Table | Rows |
|---|---:|
| `rewards` | 27 |
| `qris_assets` | 27 |
| `registered_whatsapp` | 0 |
| `member_accounts` | 0 |
| `claim_sessions` | 0 |
| `payments` | 0 |
| `admin_audit` | 0 |

Catalog checks:

- All 27 reward records have an image URL.
- All 27 reward records have non-empty specification JSON.
- Admin fee formula mismatch: 0.
- QRIS fee formula mismatch: 0.
- QRIS slot count mismatch: 0.
- Every QRIS slot has a unique `qris/NN.png` mapping.
- QRIS images uploaded: 0/27; all slots remain `placeholder`.
- The 27 invoice amounts are the admin fees only, from Rp50.000 to Rp700.000 in Rp25.000 increments.

No test participant, account, session, invoice, payment decision or audit row remains in production D1. A controlled SQL simulation inserted one temporary participant, one hashed-password-shaped test account, a session, two invoices (including nominal numbers 1 and 27), one approval, one rejection and two audit events. Ten database-flow assertions passed. A `finally` cleanup deleted every test row, and a follow-up query returned zero rows for all five test-data groups. The simulation exercised D1 query semantics, not the actual HTTP Worker handlers.

## Existing application behavior found in source

- Public member page: Home, Gifts, invoice and Profile with bottom navigation.
- WhatsApp validation queries `registered_whatsapp` for an active number in the backend.
- Reference ID is not used for validation.
- Password storage uses PBKDF2-HMAC-SHA-256 with random salt and 120,000 iterations.
- Member session lifetime is 30 minutes.
- Invoice creation reads `admin_fee` from the selected reward record.
- QRIS is mapped by reward number; placeholder rendering contains the required non-payment disclaimer.
- QRIS is display-only. The health, invoice creation and payment-confirmation source paths do not query `qris_assets` and do not depend on QRIS upload count or status.
- The user invoice still displays a clearly labeled illustration: `ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN`. The upload screen is optional visual-asset management only.
- Manual payment confirmation can move an invoice into `pending_review` regardless of the QRIS image; admin review remains the authoritative decision.
- Admin API includes participant management, pending payments, payment history/details, approval/rejection, required rejection reason, audit history and QRIS image upload.
- Admin backend verifies Cloudflare Access JWT and requires `X-Admin-ID: kukuruyuk`.

## Cloudflare Access

The existing Access application was read back from Cloudflare:

- Application: `Global Distribution 2027 Admin`.
- Application ID: `1690dd46-4f09-4a4c-aea9-475e72faeae1`.
- Protected paths: `/admin*` and `/api/admin/*`.
- Policy: one exact administrator email is allowed.
- Session duration: 12 hours.
- Backend source independently validates JWT signature, issuer, audience, expiration and not-before time.

The configuration was re-read after version 13 deployment and is still intact. A real interactive browser login and a live admin request have not yet been completed.

## Pending verification / release gate

The execution environment could read Cloudflare control-plane APIs and D1, but could not make direct HTTP requests to the public Worker URL. The available web connector also did not open the Worker URL. Therefore the following remain **not verified**:

- Live HTTP response behavior for the public API endpoints.
- End-to-end member flow with a temporary registered WhatsApp number.
- Password creation and login through a real browser.
- Invoice and QRIS rendering through Android Chrome.
- Cloudflare Access interactive login and admin dashboard operation.
- Admin upload, approve/reject, and Profile synchronization using a temporary test payment.
- Cleanup after those live end-to-end tests.

The source inspection, GitHub-to-Worker hash match, read-only D1 checks and Cloudflare binding readback do not replace live HTTP/browser tests. Public Worker requests could not be executed from the current tool environment; direct Worker URL access attempts were blocked before reaching the Worker. A larger 27-invoice SQL simulation was not executed in this turn; the earlier 10/10 D1 simulation remains the completed database-flow test.

## Release recommendation

**Do not connect `kado2027.my.id` yet.** Complete live API/browser testing against the already deployed version 13. QRIS images are not a release requirement and are not part of transaction validation. The displayed placeholder remains clearly marked as not payable; payment status is managed through manual admin review.

## Catalog reconciliation confirmed by project owner

The supplied `katalog_27_pilihan_hadiah_biaya_admin_revisi.zip` and D1 record `rewards.no=16` both contain:

- Product: `Dom Pérignon Vintage 2013 Champagne 750ml`
- Category: `Minuman beralkohol`
- Brand: `Dom Pérignon`
- Reference price: Rp5.150.000
- Admin fee: Rp425.000

The project owner explicitly confirmed that **No. 16 remains Dom Pérignon**. The ZIP and D1 therefore agree with the approved selection. No. 16 is not a blocker; no product data change is required. Price remains a reference, not a guaranteed checkout price.


## Deployment verification — Worker version 10

- Latest deployment: `31d62811-746b-4811-8e05-b938ae279b65`.
- Active version: `1cc12830-90df-44d4-959f-1b5a70a60769`, 100% traffic.
- GitHub source blob: `229c0383c2ff24e2f0d6750e854c1811bd816cbc`.
- GitHub and freshly downloaded production source SHA-256: `78cb5ce392d5e0b4160ba06cd9ff364e21c0d0c34bb89eaf0acb86d787e788a3` (exact match).
- Binding readback: `DB`, `CF_ACCESS_TEAM_DOMAIN`, and `CF_ACCESS_AUD` all present; D1 database ID unchanged.
- Post-deployment D1 audit: 27 reward rows, 27 QRIS slots, 0 wrong fees, 0 wrong mappings, 0 QRIS uploads, and no test data remaining.

## Project-owner confirmation for reward 16

The supplied ZIP and D1 both list `Dom Pérignon Vintage 2013 Champagne 750ml`, category `Minuman beralkohol`, brand `Dom Pérignon`, reference price Rp5.150.000 and admin fee Rp425.000. The project owner confirmed that this is the intended selection. No. 16 is therefore not a release blocker.


## QRIS scope decision and version 13 deployment

The project owner explicitly instructed that QRIS is an illustrative image only and must not influence any application workflow. Accordingly:

- QRIS uploads are optional display assets, not a release dependency.
- The invoice page always labels the illustration `ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN`.
- The admin QRIS tab is optional image management only.
- `/api/health`, `/api/payments/create`, and `/api/payments/confirm` no longer query `qris_assets`.
- Manual payment confirmation and admin review work independently of whether an image was uploaded.

Version 13 release verification:

- Active version: `683731f1-e900-4afb-b121-d3597dc0b73d`, version number 13, 100% traffic.
- Deployment ID: `26e0353e-1517-4b7a-8817-98030d3fc9ed`.
- Source SHA-256 from GitHub `main` and Cloudflare production download: `8e91a08125fcf5e72f45ddbbcc8d7a0cf59522540b2f5c75a549653de924c4cf` (exact match).
- Static source checks passed: health endpoint independent of QRIS, invoice creation independent of QRIS, confirmation endpoint independent of QRIS, no 27-upload gate, and clear display-only wording.
- Cloudflare version 13 bindings verified: `DB` (existing D1 ID unchanged), `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD`.
- Post-deployment D1 read-only check: 27 rewards, 27 QRIS visual slots, 0 uploaded images, 0 fee errors, and 0 test data rows.

## Remaining release checks

Interactive login and live API/browser tests through Android Chrome remain unverified because the public Worker URL was not accessible to the available execution environment. This is the remaining evidence gap before connecting `kado2027.my.id`; authentic QRIS images are not required.


## UX correction and Worker version 15 deployment

On 2026-12-01, the member and admin entry flows were refined in the existing Worker source:

- Added a premium dark startup/loading screen. Startup health polling is capped at five seconds so a slow connection does not leave the screen spinning indefinitely.
- Home, Hadiah and Profile tabs remain navigable. Before member validation, Hadiah and Profile display an actionable WhatsApp-validation gate rather than redirecting every tap to Home.
- After a registered active WhatsApp validates, the member can open the catalog. Profile continues to require the member password.
- The admin page now presents an Admin ID form before displaying dashboard functions. The backend returns separate errors for an incorrect Admin ID and an invalid Cloudflare Access session.
- Cloudflare Access remains the outer protection for `/admin*` and `/api/admin/*`; the API still validates both the exact Admin ID and Cloudflare Access JWT. This preserves the security model.
- Health diagnostics now report `qris_slots` and `qris_uploaded`, and explicitly return `payment_confirmation_enabled: true`. QRIS remains display-only and does not control any payment workflow.

Deployment evidence:

- Active Worker version: `15`.
- Active version ID: `f857cb59-c1ec-42ec-afb7-774a9fa9915d`.
- Deployment ID: `eb64dd77-58a1-48f3-87bb-eed951e6ec32`.
- Traffic allocation: `100%`.
- Existing bindings retained: `DB` (database ID unchanged), `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD`.
- Cloudflare Access remains attached to `/admin*` and `/api/admin/*`, allow policy restricted to `aryaandrayugabali01@gmail.com`, session duration 12 hours.

Static validation on the deployed source passed: Worker module syntax, member script syntax, admin script syntax, unique page element IDs, no missing direct element references, balanced HTML structure, Admin ID validation, Cloudflare JWT validation, and QRIS-independent confirmation logic. D1 read-only state: 27 rewards, 27 QRIS slots, 0 uploaded QRIS images, 0 active WhatsApp participants, 0 member accounts, 0 payments and 0 admin audit entries.

Live public HTTP/API execution, actual Cloudflare Access sign-in and Android browser interaction are not confirmed from this environment. The user-provided earlier health output showed `payment_confirmation_enabled: false`; the deployed source now returns `true`, but the public response still needs an on-device refresh/verification. No real QRIS images are required.
