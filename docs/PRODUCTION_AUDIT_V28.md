# Production audit follow-up — Worker version 28

Date: 1 December 2026

## Objective

Implement the three member access states specified by the project owner:

1. A participant with an active Admin-registered WhatsApp number who passes the Home check can select a gift.
2. A visitor who has not passed WhatsApp validation may browse the 27 gifts and view product details, but cannot select a gift.
3. A participant who already created an account/password can log in and see their existing invoice. Invoice history also remains available in Profile.

## Production deployment

- Repository: `aryaandrayugabali01-hue/2027`
- Branch: `main`
- Source: `worker/src/index.js`
- Source commit: `7ee7f775fd64399fb51cd7e70e747d317b11a674`
- Source blob SHA: `07c1d858c5fadccc5d0706222843e0a700679a77`
- Existing Worker: `global-distribution-2027`
- Production URL: https://global-distribution-2027.premiumdigital-id.workers.dev
- Worker version: **28**
- Version ID: `3fc4d46f-42bc-450d-ad05-2d7b7c2e5e44`
- Deployment ID: `16b56c8f-6e5b-4289-be7d-4c0cfcd5f069`
- Traffic allocation: **100%**
- Existing D1 binding: `DB` → `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`
- Existing Admin secret binding: `ADMIN_ID` → `secret_text`
- Compatibility date: `2026-11-30`; compatibility flag: `nodejs_compat`.
- Cloudflare accepted the upload with the Worker `fetch` handler and reported a 1 ms startup time.

No new repository, Worker, database, Admin binding, domain, or DNS route was created.

## Implemented behavior

### State 1 — WhatsApp verified on Home

- Home validates WhatsApp using `POST /api/validate`.
- The backend accepts only a number present and active in the Admin-managed `registered_whatsapp` table.
- A successful validation opens the Hadiah catalogue and enables selection when no `pending_review` or `approved` payment blocks it.
- If the member does not have a password yet, choosing a gift opens account creation. If a password already exists, the member must verify that password before an invoice can be created.
- An existing unpaid invoice is resumed instead of duplicated.

### State 2 — Not verified

- Hadiah remains publicly browseable, including product details.
- The selection button is disabled and reads **Verifikasi WhatsApp di Home untuk memilih**.
- The backend still requires a valid member session with password verification for invoice creation. The frontend disabled state is not the sole access control.

### State 3 — Existing password account login

- The Login flow validates the registered WhatsApp number, then verifies the existing password using the existing password endpoint.
- After successful login, the frontend calls the authenticated `POST /api/profile` endpoint and automatically opens the latest invoice when one exists.
- The Profile page provides a **Lihat Invoice** action for every invoice in the member's history.
- Historical invoices are rendered from the member-scoped server response and do not depend on the product catalogue item still being selected in current browser memory.
- The authenticated profile endpoint returns invoice ID, WhatsApp, fee, status, dates, note, reward number, reward name, category, brand, image URL and specifications for the authenticated member only.

## Preserved rules

- Reference ID remains a user-entered browser/session value and is not sent to the Worker backend, saved in D1 or displayed in Admin.
- The only payable amount remains the admin fee. Reward value is catalog information only.
- QRIS remains a display-only illustration with the disclaimer **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**.
- A `pending_review` or `approved` transaction blocks another gift selection.
- An `unpaid` invoice is resumed rather than duplicated.
- A `rejected` transaction allows a new selection and invoice.
- Admin writes remain limited to adding a WhatsApp number and approving/rejecting a transaction. Rejection requires a reason.

## Verification evidence

### Source/static checks

- Member embedded JavaScript parses successfully.
- Admin embedded JavaScript parses successfully.
- User page contains 39 unique DOM IDs, with no duplicates.
- All referenced member-script DOM IDs exist.
- Unverified selection uses `choose.disabled = !token || !canSelectGift`.
- Home validation is wired to `POST /api/validate`.
- Existing-account login verifies the password, loads profile history and opens the latest invoice when found.
- Profile history includes a **Lihat Invoice** action per transaction.
- Invoice rendering safely works without an in-memory selected product.
- Profile query reads the reward's name, category, brand, image and specifications.
- Fee-only invoice wording/amount remains in the page.
- Backend source has zero `reference_id` occurrences; Admin HTML has no Reference ID fields.
- Existing payment creation and confirmation backend gates still require a password-verified session.

### Production page and health

- Browser Rendering at 390 × 844 returned the production Home page titled **Global Distribution 2027**.
- Home includes WhatsApp and Reference ID fields before **Cek Hadiah Saya**.
- Live `/api/health` returned:
  - `ok: true`
  - `db: connected`
  - `products: 27`
  - `qris_slots: 27`
  - `qris_uploaded: 0`
  - `payment_confirmation_enabled: true`
  - `manual_payment_verification: admin`
  - `qris_display_only: true`

### Read-only D1 checks

- 27 reward rows.
- 1 active registered WhatsApp number.
- 0 member accounts.
- 0 payment rows.
- The new profile-history SQL query parses and runs successfully against the current D1 schema.
- No Reference ID values exist in the old nullable columns in either `claim_sessions` or `payments`.

No member account or payment data was inserted, updated or deleted during this deployment. Claim-session count read as 4 at the final readback. This task did not call `/api/validate` or intentionally write a claim session; the origin of the two additional session rows compared with the previous readback is unknown. All existing claim-session and payment Reference ID values remain empty.

## Not yet end-to-end certified

The current production D1 contains **zero member accounts and zero payments**. Therefore there is no real existing account/invoice pair to use for a positive password-login and invoice-restore acceptance test without creating test data. The following remain NOT TESTED end to end:

1. Positive WhatsApp validation and account creation with a real registered participant.
2. Existing-password login with a real account and opening a real invoice.
3. Clicking each Profile history invoice and confirming all invoice details.
4. Payment confirmation, Admin approval/rejection and status refresh.
5. Physical Android device behavior after the user opens the production page.

A browser-injected test that would have submitted a synthetic validation request was blocked by the security checker and was not treated as a passed test. No attempt was made to bypass that control.

## Release decision

Worker version 28 is deployed at 100% traffic. The three requested access-state behaviors are implemented in the source and protected by the server-side member-session/password checks. The Home page and health endpoint are live and verified. Keep `kado2027.my.id` on hold until a real member account/invoice and transaction are tested on Android.
