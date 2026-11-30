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


## Member eligibility, IP/city logging and Worker version 16

The project owner's latest requirements were implemented on the existing source and production Worker:

### Reward selection and payment eligibility

- The 27-item catalog remains publicly viewable without login.
- The member CTA is a login gate until a member validates a WhatsApp number and completes the account/password flow.
- Eligibility is granted to an active registered WhatsApp number or an existing member account.
- Gift selection is blocked when the member has a payment with status `pending_review` or `approved`.
- A prior `unpaid` invoice or a `rejected` payment does not permanently block selection.
- The same rule is enforced server-side. Invoice creation uses a conditional `INSERT ... SELECT ... WHERE NOT EXISTS` check to prevent a second invoice after a submitted or approved payment, including concurrent requests.
- The ID/reference typed by the member is stored as supplied and displayed in the invoice/admin. No master reference-ID directory exists in the current schema, so only the WhatsApp allow-list / existing account is eligibility-validated.

### IP address and approximate city

- At `/api/validate`, the Worker reads the visitor IP from Cloudflare's `CF-Connecting-IP` request header and location data from `request.cf.city`, `request.cf.region`, and `request.cf.country`.
- IP/city/region/country are stored in `claim_sessions` and copied into `payments` at invoice creation.
- The read-only participant table displays the latest captured IP, reference ID, estimated city/region/country and last validation time.
- Pending payment cards, payment history and invoice details in admin also show the IP and estimated location recorded for that invoice.
- The member form discloses that IP and approximate city are recorded and visible to the administrator.
- City is IP geolocation, not a physical street address. Existing sessions created before this deployment have no IP/city values and display as unavailable until the participant validates again.

### Admin permissions

- Participant data, payment history, invoice details and audit history are read-only.
- The only admin write action exposed in the admin API is `POST /api/admin/review`, restricted to approval or rejection. Rejection requires a reason.
- Admin participant creation/status changes and QRIS image upload endpoints are removed from the admin API/page.
- QRIS remains display-only and has no role in member eligibility or payment decisions.

### D1 migration and release evidence

- Migration file: `worker/migrations/0003_ip_city_tracking.sql`.
- D1 columns verified: `ip_address`, `city_name`, `region_name`, and `country_code` on both `claim_sessions` and `payments`.
- Worker version: `16`.
- Active version ID: `b5e992f7-bd6c-43cd-899b-7a6fdb4652da`.
- Deployment ID: `7ad10b81-3a3c-43a3-a5db-3052b6afe07c`.
- Traffic allocation: `100%`.
- GitHub source blob: `aaa166ba7e511dd91d2f104938f8c161c24a37bf`; a Cloudflare script download contained the exact GitHub source content.
- Existing bindings retained: `DB` (database ID unchanged), `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD`.
- Cloudflare Access remains attached to `/admin*` and `/api/admin/*`, allow policy restricted to `aryaandrayugabali01@gmail.com`, session duration 12 hours.

Read-only D1 state after deployment: 27 rewards, 1 active WhatsApp participant, 0 member accounts, 2 prior claim sessions (0 with historical IP/city, as they predate version 16), 0 invoices and 0 pending/approved payments. The existing participant rows and prior session history were preserved.

Static checks passed for Worker syntax, member/admin script syntax, unique element IDs, no missing direct element references, public catalog, member eligibility gating, atomic payment gate, IP/city capture, admin IP/city display and read-only admin permissions. Admin participant/payment SQL queries executed successfully against the existing D1 schema.

The public Worker health URL remains inaccessible to the available web inspection environment; live browser/API verification, real Cloudflare Access sign-in and Android interaction remain unconfirmed. The user should verify the new flow on Android before connecting `kado2027.my.id`.


## Final privacy notice and Worker version 17 deployment

The visitor IP/city notice is displayed in the identity form before the user submits WhatsApp validation.

- Worker version: `17`
- Active version ID: `dfb42424-56d5-4c59-9718-ca61ed96ecce`
- Deployment ID: `5543f072-aa1c-4905-ad33-010418a7b602`
- Traffic: `100%`
- GitHub source blob: `fb405cce28ef86c50165ca1695430e74d6babba4`
- Production script download contains the exact GitHub `main` source.
- Existing `DB`, `CF_ACCESS_TEAM_DOMAIN`, and `CF_ACCESS_AUD` bindings verified unchanged.
- Existing Cloudflare Access app still protects `/admin*` and `/api/admin/*`, allow email `aryaandrayugabali01@gmail.com`.

The available web inspection client could not open the public `/api/health` URL. Real Android browser flow and interactive Cloudflare Access login therefore remain user-side acceptance checks before connecting `kado2027.my.id`.


## Final admin-scope and invoice-safety deployment — Worker version 18

On 1 December 2026, the production Worker was updated in place. No new Worker, database, repository, or domain was created.

### Source and deployment

- Repository: `aryaandrayugabali01-hue/2027`, branch `main`.
- Source commit: `51de87b40ad440b3908ff3cf812e26d52a40d90c`.
- Source blob for `worker/src/index.js`: `353b9732ed9114b49297c5e6898dd9a14e4d8fd0`.
- Worker: `global-distribution-2027`.
- Worker version: `18`.
- Version ID: `ef5f94d4-b992-4b46-9c89-b57999a52afe`.
- Deployment ID: `007f15f1-55c8-4391-a268-dbe8461bee26`.
- Traffic allocation: `100%`.
- A fresh Worker source download was converted to a Git blob SHA and matched the GitHub `main` source blob exactly.

### Admin permission boundary

- Restored the admin UI form and backend `POST /api/admin/whatsapp` to add a new WhatsApp number.
- Number normalization supports Indonesian local input and international country-code digits; server-side format validation and database uniqueness reject invalid or duplicate numbers.
- The number insert and `admin_audit` event are submitted in one D1 batch.
- Approval/rejection remains restricted to `POST /api/admin/review`; rejection requires a reason and the decision is recorded in `admin_audit`.
- Participant data, rewards, invoices, payments and audit history are read-only.
- Admin backend has no route for deleting/deactivating a WhatsApp number, changing rewards, or uploading/changing QRIS. The old upload data path is not used by the public QRIS route; it always serves the explicit illustration.
- The admin panel includes a read-only 27-reward catalog view.

### Member and invoice safeguards

- The location notice now explicitly says city is an IP-based estimate, not a precise physical address.
- Invoice creation returns an existing unpaid invoice for continuation rather than making a second invoice.
- The payment confirmation handler permits the same authenticated phone to resume/confirm an unpaid invoice after a fresh member session.
- A partial unique D1 index, `idx_payments_one_unpaid_per_phone`, enforces at most one unpaid invoice for each phone, including concurrent submissions.
- Pending-review and approved transactions continue to lock selection. Rejected transactions do not permanently lock the member.
- QRIS always renders `ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN` and does not influence invoice or review status.

### Cloudflare configuration verification

- Existing D1 binding `DB` still points to `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`.
- Existing `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD` values remain bound.
- Added `CF_ACCESS_ADMIN_EMAIL=aryaandrayugabali01@gmail.com`; Worker JWT verification now requires and compares this exact email claim.
- Access application `Global Distribution 2027 Admin` remains on `/admin*` and `/api/admin/*`, with an exact-email allow policy and 12-hour session.
- Compatibility date remains `2026-11-30`; `nodejs_compat` remains enabled.

### D1 readback and checks

- `rewards`: 27.
- `qris_assets`: 27 slots; uploaded image count: 0.
- `registered_whatsapp`: 1.
- `member_accounts`: 0.
- `claim_sessions`: 2.
- `payments`: 0.
- `admin_audit`: 0.
- The new partial unique unpaid-invoice index was applied and read back from `sqlite_master`.
- Pre-migration duplicate-unpaid query returned zero rows.
- Static syntax checks passed for the Worker module and both embedded member/admin scripts. Static source assertions passed for the add-phone UI/API, audit event, approval/rejection controls, required rejection reason, read-only reward view, QRIS illustration-only handler, strict Access email validation, invoice reuse, and absence of prohibited admin mutation SQL/routes.
- D1 smoke tests confirmed: temporary WhatsApp insertion succeeds, duplicate phone insertion is rejected by the unique constraint, a second `unpaid` invoice is rejected by the partial unique index, and a new `unpaid` invoice is allowed after the prior payment is `rejected`. These are database-level checks, not live HTTP handler tests.
- All temporary smoke-test rows were deleted. Post-cleanup readback found 0 test participant rows, 0 `GD27-SMOKE-*` payments and 0 matching test audit rows. Final D1 counts returned to 27 rewards, 1 participant, 0 accounts, 2 sessions, 0 payments and 0 audit entries. The pre-existing participant and sessions were preserved.

### Verification still outstanding

The available public web inspection client could not access `/api/health` on the Worker URL. The source, deployment, Access application, binding, D1 schema and row counts were verified through GitHub/Cloudflare control-plane APIs, but the following live checks remain unconfirmed: interactive Cloudflare Access login, admin UI use on Android, POST add-number success/duplicate HTTP responses, real approve/reject HTTP flows, and end-to-end member invoice resumption. Do not treat those live HTTP/browser tests as passed. The planned domain `kado2027.my.id` remains unconnected pending Android acceptance testing.


## Admin authentication simplification — Worker version 20

On 1 December 2026, the project owner clarified that the admin panel must ask only for Admin ID `kukuruyuk`, without binding to an email, Cloudflare Access identity, JWT, device, IP address or other identity condition. This supersedes the earlier Access/email requirement for admin routes.

### Source and active deployment

- Repository: `aryaandrayugabali01-hue/2027`, branch `main`.
- Source commit: `a1f4b38cdec85c0dfa440d86bfba16eca2b1bd31`.
- Source blob: `51723f52c0e621fcb917008a1abe8b8997fc2629`.
- Worker version: `20`.
- Active version ID: `64ad096c-1038-44df-aab5-c46c986dedb0`.
- Deployment ID: `2f1e2ec3-d60f-417d-a5f4-9405443fd529`.
- Traffic: `100%`.
- Production source was read back from Cloudflare and its Git blob SHA-1 matched the exact blob SHA on GitHub `main`.

### Authentication change

- `/admin` no longer checks for a Cloudflare Access JWT.
- Every `/api/admin/*` route validates only the exact `X-Admin-ID` value against the Worker `ADMIN_ID` secret binding.
- The Admin ID literal was removed from public source code; Cloudflare stores it as a `secret_text` binding.
- Removed Cloudflare Access application `Global Distribution 2027 Admin` (ID `1690dd46-4f09-4a4c-aea9-475e72faeae1`), which previously protected `/admin*` and `/api/admin/*` with an email allow-list.
- Cloudflare Access application list now returns zero applications.
- Worker runtime bindings now contain only `DB` and `ADMIN_ID` (`secret_text`). No `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD`, or `CF_ACCESS_ADMIN_EMAIL` binding remains.
- The admin login interface continues to display only one field: Admin ID. A successful ID check unlocks the dashboard; the same ID is sent with administrative API requests.
- Anyone who knows the ID can access the admin panel and authorized admin API from any device/location. This is the requested access model.

### Admin functions retained

- Add a new WhatsApp number with normalization, format validation and duplicate prevention.
- Approve a pending transaction.
- Reject a pending transaction with a required reason.
- View participants, gift catalog, invoice details, transaction history and admin audit history.
- No admin API/UI operation deletes or disables participants, edits/removes rewards, or uploads/changes QRIS.

### Production configuration readback

- Existing D1 `DB` binding still points to `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`.
- `ADMIN_ID` is present as a `secret_text` Worker binding.
- `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD`, and `CF_ACCESS_ADMIN_EMAIL` are absent from Worker bindings.
- Cloudflare Access application list: 0.
- Compatibility date: `2026-11-30`; compatibility flag: `nodejs_compat`.
- D1 state remained: 27 rewards, 27 QRIS slots, 1 registered WhatsApp number, 0 member accounts, 2 sessions, 0 invoices and 0 admin audit rows.

### Verification status

GitHub/Cloudflare source identity, active 100% deployment, Worker bindings, Access application removal and D1 counts were verified through the control-plane APIs. Source/module syntax checks and embedded member/admin script syntax checks passed before deployment. Live HTTP login with the Admin ID, cross-device browser access, add-number API calls and approve/reject API calls have not been verified from this environment; these remain acceptance checks. Do not treat live HTTP/browser tests as passed.

## Pre-test repair and Worker version 21 deployment

On 1 December 2026, a full source and production configuration audit was performed before browser/API acceptance testing. The audit found critical missing backend helpers and stale Admin ID references in the previous Worker source.

### Defects found and corrected

- Six member-flow helpers were referenced but not defined: `sha256Hex`, `pbkdf2`, `constantTimeEqual`, `getSession`, `findUnpaidInvoice`, and `invoicePayload`. These affected WhatsApp validation, member password creation/login, session verification, unpaid invoice recovery, and invoice rendering.
- The WhatsApp-add and transaction-review handlers used an undeclared `ADMIN_ID` identifier even though authentication correctly read `env.ADMIN_ID`. The write handlers now consistently use the existing secret binding.
- Payment status update and admin audit insertion previously used separate D1 operations. They now execute in one D1 batch; the audit row is conditionally inserted only when the pending-payment update changes one row.
- Member UI error feedback now remains visible after the modal closes, and the startup screen distinguishes a successful readiness check from a slow connection timeout.

### Source and deployment

- Repository: `aryaandrayugabali01-hue/2027`, branch `main`.
- Source commit: `3d806f022697af2ea0b423354f4b17c2a6d508c1`.
- Source blob for `worker/src/index.js`: `aee93305ba0a96cd7c6f9dd3a9a1a77470f4ac76`.
- Cloudflare Worker: `global-distribution-2027` (existing Worker).
- Worker version: `21`.
- Version ID: `959ac465-fd52-429f-9ff6-5c2d8dcf644b`.
- Deployment ID: `545acadf-f80f-47aa-9408-076c617ab036`.
- Traffic allocation: `100%`.
- Production source was downloaded from Cloudflare and its Git blob SHA-1 matched the GitHub source blob exactly. All six helpers are present in the deployed source and no bare `ADMIN_ID` reference remains.
- Existing bindings retained: `DB` (D1 ID unchanged) and `ADMIN_ID` (`secret_text`). No Cloudflare Access/JWT/email binding was reintroduced.
- Compatibility date remains `2026-11-30`; `nodejs_compat` remains enabled.

### Static source audit

- Worker module syntax: passed.
- Embedded member page JavaScript syntax: passed.
- Embedded admin page JavaScript syntax: passed.
- All six helper functions have exactly one definition.
- No bare undeclared `ADMIN_ID` references remain; the five remaining references are to `env.ADMIN_ID`.
- Admin backend routes are defined once per endpoint. The two `/api/admin/whatsapp` branches are the intentional GET and POST methods, not duplicate route handlers.
- No duplicate HTML element IDs were found in either page.
- Repeated CSS selectors are responsive/media-query overrides for small and large viewports, not duplicated business logic.
- No admin mutation SQL/route was found for deleting or disabling participants, modifying/deleting rewards, or writing/deleting QRIS assets.
- QRIS remains a generated illustration labeled `ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN`.

### D1 integrity readback

Read-only queries against the existing production D1 database returned:

- Rewards: 27.
- QRIS slots: 27.
- Registered WhatsApp numbers: 1.
- Member accounts: 0.
- Claim sessions: 2.
- Payments: 0.
- Admin audit records: 0.
- Reward/admin-fee versus QRIS-slot fee mismatches: 0.
- Duplicate unpaid invoices per phone: 0.
- All 27 admin fees follow the approved progression starting at Rp50.000 and increasing by Rp25.000 per reward number: 0 formula errors.
- All populated total-value fields equal target value plus admin fee: 0 calculation errors.
- Reward #16 still matches the approved Dom Pérignon selection.

Pre-existing participant, invoice, reward, payment and audit records were preserved. A controlled D1 smoke test inserted two temporary participants and pending invoices, applied one approval and one rejection using the same conditional update-plus-audit batch pattern as the Worker, and verified exactly one matching audit entry for each decision. All temporary participant, payment and audit rows were then deleted; post-cleanup counts for those test identifiers were all zero.

### Verification still outstanding

The Cloudflare control plane confirms Worker version 21 is active at 100% traffic with the existing D1 and Admin ID bindings. However, live HTTP/browser acceptance tests have not yet been completed from this environment. In particular, Android verification is still required for Admin ID login, adding a new number, duplicate-number rejection, transaction approval/rejection, member WhatsApp/password login, invoice creation/recovery, and payment confirmation. These interactions must not be reported as passed until tested through the public Worker URL. The planned domain `kado2027.my.id` remains unconnected pending acceptance testing.

## Follow-up hardening and Worker version 22

After the version 21 repair, an additional source review found two cleanup opportunities in the member catalog path: catalog load rejection could escape a click handler unhandled, and the public reward endpoint returned internal pricing/source metadata not used by either interface.

- The Hadiah tab now catches catalog-load failure after showing its inline error message.
- The public `/api/rewards` response is limited to `no`, `name`, `category`, `brand`, `target_value`, `admin_fee`, `image_url`, `specs_json`, `fit`, `package_info`, and `warranty`. The fields required for the member product detail view and the read-only admin catalog remain available; unused internal source/pricing fields are no longer returned.
- The `detailRow` helper was retained because the product detail view uses it for fit, package contents and warranty. The unused `blockingStatus` state was removed.

### Version 22 source and deployment

- Source commit: `a867f3fb6ac4a730a90caa0219f075b2220f8591`.
- Source blob: `efa91574e5e24ceb57aa727d2350829c123d3039`.
- Worker version: `22`.
- Version ID: `8d057b76-01d4-47b8-873e-b7d9cac8d243`.
- Deployment ID: `9b5cefa7-4fcb-4762-b263-811597f4878b`.
- Traffic allocation: `100%`.
- Cloudflare source readback Git blob SHA-1 matches the exact GitHub source blob.
- The existing `DB` D1 binding and `ADMIN_ID` secret-text binding remain present.

### Version 22 source checks

- Worker module and both embedded page scripts parse successfully.
- All six member/session/invoice helpers and the product detail helper each have one definition.
- No undeclared bare `ADMIN_ID` references remain.
- The public catalog query contains no unused source-image, price-check, or price-delta internal fields.
- The member detail view still receives fit, package and warranty fields.
- The catalog-load event handler catches the rejected promise.

Version 22 does not modify D1 records, reward values, admin-fee values, QRIS slots, participant records, or payment history. The production D1 state and smoke-test cleanup described above remain unchanged. Live HTTP/browser acceptance testing remains pending.
