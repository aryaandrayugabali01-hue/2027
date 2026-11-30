# Production audit — 1 December 2026

## Scope and evidence

Audit target: repository `aryaandrayugabali01-hue/2027`, branch `main`, Worker `global-distribution-2027`, D1 database `global-distribution-2027`.

Evidence read directly from the GitHub and Cloudflare APIs:

- Repository default branch: `main`; repository metadata reported size `0` before the source import.
- Before this audit, the repository exposed only `README.md` containing `# 2027`.
- GitHub repository permission for the connected primary identity: `admin=true`, `push=true`.
- Worker deployment version: `8a050896-8f2b-4e18-afb7-055336de51a8` (version 9).
- Deployment created: `2026-11-30T20:04:05.399194Z`.
- Downloaded production source: 56,716 bytes, 383 lines.
- Downloaded production source SHA-256: `98c0120503956bde8c60f4198584e3a21dfee14913679c53f205fe7fa6a29a5e`; this matches the supplied deployment hash exactly.
- Worker settings and version 9 both show the existing D1 binding `DB` pointing to database ID `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`.
- Existing Worker runtime variables: `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD`; values are kept in Cloudflare and not copied into source control.
- Compatibility date: `2026-11-30`; compatibility flag: `nodejs_compat`.

## Repository changes

1. Commit `bd90e75a4038e11500e841397570eb9df9d7ef49`: imported the exact production Worker source to `worker/src/index.js`. This commit is the unmodified baseline corresponding to the production hash above.
2. Commit `64d71f461cc5f815c7c2b3bab66ff98453cd0938`: fixed product details to parse the database/API field `specs_json` (rather than the nonexistent `specs` field), removed the empty specification row, and changed missing historical prices to display `Belum diketahui` instead of `Rp 0`.
3. Added `worker/wrangler.toml` and this documentation for reproducible deployment against the existing Worker and D1 resources.

The patch is committed to GitHub `main`; it has **not** been deployed to production.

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

No test participant, account, session, invoice, payment decision or audit row was inserted during this audit.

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

The configuration is verified from API readback. A real interactive browser login and a live admin request have not yet been completed.

## Pending verification / release gate

The execution environment could read Cloudflare control-plane APIs and D1, but could not make direct HTTP requests to the public Worker URL. The available web connector also did not open the Worker URL. Therefore the following remain **not verified**:

- Live HTTP response behavior for the public API endpoints.
- End-to-end member flow with a temporary registered WhatsApp number.
- Password creation and login through a real browser.
- Invoice and QRIS rendering through Android Chrome.
- Cloudflare Access interactive login and admin dashboard operation.
- Admin upload, approve/reject, and Profile synchronization using a temporary test payment.
- Cleanup after those live end-to-end tests.

The source inspection and D1 checks do not replace those runtime tests. The patch in GitHub should not be treated as a production deployment.

## Release recommendation

**Do not connect `kado2027.my.id` yet.** First complete live API/browser testing, deploy the reviewed GitHub source to the existing Worker, verify the new deployment version and D1 binding, and obtain the 27 original QRIS images. Real payment confirmation must remain disabled until all 27 authentic QRIS files are supplied and individually checked against their mapped fee.

## Additional catalog reconciliation finding

A direct inspection of the supplied `katalog_27_pilihan_hadiah_biaya_admin_revisi.zip` and D1 record `rewards.no=16` shows both currently contain:

- `Dom Pérignon Vintage 2013 Champagne 750ml`
- Category: `Minuman beralkohol`
- Admin fee: Rp425.000

This matches the ZIP data and D1 data, but conflicts with the previously approved product revision in the project conversation, which specified **No. 16: men's fashion, One Size**. This is a catalog-content blocker, not a fee or QRIS mapping error. The database was not modified during this audit to avoid silently choosing a replacement product. Before release, the catalog source and D1 reward #16 must be reconciled to the approved One Size men's fashion item, including its correct name, brand, specification, image, category and price reference.
