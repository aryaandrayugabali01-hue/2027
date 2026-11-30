# Production audit — 1 December 2026

## Scope and evidence

Audit target: repository `aryaandrayugabali01-hue/2027`, branch `main`, Worker `global-distribution-2027`, D1 database `global-distribution-2027`.

Evidence read directly from the GitHub and Cloudflare APIs:

- Repository default branch: `main`; repository metadata reported size `0` before the source import.
- Before this audit, the repository exposed only `README.md` containing `# 2027`.
- GitHub repository permission for the connected primary identity: `admin=true`, `push=true`.
- Initial Worker deployment: version `8a050896-8f2b-4e18-afb7-055336de51a8` (version 9), created `2026-11-30T20:04:05.399194Z`.
- Exact initial source: 56,716 bytes, 383 lines; SHA-256 `98c0120503956bde8c60f4198584e3a21dfee14913679c53f205fe7fa6a29a5e` (matched the user-provided deployment hash).
- After source reconciliation and product-detail fix, Worker version 10 `1cc12830-90df-44d4-959f-1b5a70a60769` was deployed at 100% traffic. Deployment ID: `31d62811-746b-4811-8e05-b938ae279b65`.
- Version 10 source: 56,874 bytes; SHA-256 `78cb5ce392d5e0b4160ba06cd9ff364e21c0d0c34bb89eaf0acb86d787e788a3`. This hash was independently computed from both GitHub `main` and a fresh Cloudflare Worker source download; they match exactly.
- Version 10 retains `DB` pointing to database ID `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`, plus `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD`.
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
- Confirmation endpoint returns HTTP 409 while all 27 original QRIS assets are not uploaded.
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

The configuration was re-read after version 10 deployment and is still intact. A real interactive browser login and a live admin request have not yet been completed.

## Pending verification / release gate

The execution environment could read Cloudflare control-plane APIs and D1, but could not make direct HTTP requests to the public Worker URL. The available web connector also did not open the Worker URL. Therefore the following remain **not verified**:

- Live HTTP response behavior for the public API endpoints.
- End-to-end member flow with a temporary registered WhatsApp number.
- Password creation and login through a real browser.
- Invoice and QRIS rendering through Android Chrome.
- Cloudflare Access interactive login and admin dashboard operation.
- Admin upload, approve/reject, and Profile synchronization using a temporary test payment.
- Cleanup after those live end-to-end tests.

The source inspection, GitHub-to-Worker hash match, D1 simulations and Cloudflare binding readback do not replace live HTTP/browser tests. Public Worker requests could not be executed from the current tool environment; both direct Worker URL access attempts were blocked before reaching the Worker.

## Release recommendation

**Do not connect `kado2027.my.id` yet.** First complete live API/browser testing against the already deployed version 10, then obtain and verify the 27 original QRIS images. Real payment confirmation must remain disabled until all 27 authentic QRIS files are supplied and individually checked against their mapped fee.

## Catalog reconciliation confirmed by project owner

The supplied `katalog_27_pilihan_hadiah_biaya_admin_revisi.zip` and D1 record `rewards.no=16` both contain:

- Product: `Dom Pérignon Vintage 2013 Champagne 750ml`
- Category: `Minuman beralkohol`
- Brand: `Dom Pérignon`
- Reference price: Rp5.150.000
- Admin fee: Rp425.000

The project owner explicitly confirmed that **No. 16 remains Dom Pérignon**. The ZIP and D1 therefore agree with the approved selection. The previously reported No. 16 catalog mismatch is resolved; no product data change is required. Price remains a reference, not a guaranteed checkout price.


## Deployment verification — Worker version 10

- Latest deployment: `31d62811-746b-4811-8e05-b938ae279b65`.
- Active version: `1cc12830-90df-44d4-959f-1b5a70a60769`, 100% traffic.
- GitHub source blob: `229c0383c2ff24e2f0d6750e854c1811bd816cbc`.
- GitHub and freshly downloaded production source SHA-256: `78cb5ce392d5e0b4160ba06cd9ff364e21c0d0c34bb89eaf0acb86d787e788a3` (exact match).
- Binding readback: `DB`, `CF_ACCESS_TEAM_DOMAIN`, and `CF_ACCESS_AUD` all present; D1 database ID unchanged.
- Post-deployment D1 audit: 27 reward rows, 27 QRIS slots, 0 wrong fees, 0 wrong mappings, 0 QRIS uploads, and no test data remaining.

## Project-owner confirmation for reward 16

The supplied ZIP and D1 both list `Dom Pérignon Vintage 2013 Champagne 750ml`, category `Minuman beralkohol`, brand `Dom Pérignon`, reference price Rp5.150.000 and admin fee Rp425.000. The project owner confirmed that this is the intended selection. No. 16 is therefore not a release blocker.
