# Production audit follow-up — Worker version 27

Date: 1 December 2026

## Objective

Correct the member Home flow to place the participant's WhatsApp number and Reference ID above the **Cek Hadiah Saya** action, with the following source-of-truth rule:

- WhatsApp must be present and active in the Admin-managed `registered_whatsapp` table.
- Reference ID is supplied by the user and is not a lookup key. It is held only in the current browser page state.
- Reference ID is not written to D1, read by Worker request handlers, or displayed in Admin participant/payment views.

## Production deployment

- Repository: `aryaandrayugabali01-hue/2027`
- Branch: `main`
- Source file: `worker/src/index.js`
- Git commit: `b218e4085cc8bcce23c952aa59b0738b58862ed9`
- Source blob SHA: `64d2206c426e4c14715bcad11e363c9bf350e83b`
- Existing Worker: `global-distribution-2027`
- Production URL: https://global-distribution-2027.premiumdigital-id.workers.dev
- Worker version: **27**
- Version ID: `0eddcbcf-9b7e-4ece-b78b-7d32e1de67ef`
- Deployment ID: `c47f67c2-fbf3-48b5-9c47-bb8d951bcf55`
- Traffic: **100%**
- Existing D1 binding: `DB` → `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`
- Existing Admin secret binding: `ADMIN_ID` → `secret_text`
- Compatibility date: `2026-11-30`; compatibility flag: `nodejs_compat`.
- Cloudflare upload response reports a `fetch` handler and 1 ms startup time.

No new repository, Worker, D1 database, secret binding, route, or domain was created.

## Corrected member flow

1. Home displays the WhatsApp input followed by the Reference ID input and then **Cek Hadiah Saya**.
2. Both fields are required by the Home UI. The WhatsApp value is sent to `POST /api/validate`; the Reference ID remains in client-side page state.
3. The backend normalizes the WhatsApp number and checks for an active matching entry in `registered_whatsapp`. An unregistered or inactive number is rejected with HTTP 403 and an instruction to contact Admin.
4. On success, the member catalogue opens. The user can browse the 27 catalog items without signing in; selection and invoice creation still require a verified member session and password creation/login.
5. A pending-review or approved payment continues to block another selection. An unpaid invoice is resumed rather than duplicated. A rejected payment allows a new selection/invoice.
6. The invoice continues to charge only the admin fee. Reward value remains catalog information, not an amount due. QRIS remains an illustration with the required non-payment disclaimer.

The catalogue remains browseable without member validation, as required by the prior project rule. The server-side member selection and invoice creation gates remain authoritative.

## Reference ID handling and database schema

- `USER_SCRIPT` stores the user-entered value in the page's `referenceId` variable and copies it into the visible Home/member fields.
- `POST /api/validate` does not accept or require a Reference ID.
- Session creation omits `claim_sessions.reference_id`.
- `getSession()` no longer selects `reference_id`.
- Invoice creation omits `payments.reference_id`.
- Invoice payload and member Profile response no longer select or return a Reference ID.
- Admin participant, pending-payment, history and invoice-detail endpoints/views no longer select or show a Reference ID.
- The nullable `reference_id` columns remain in the existing D1 schema as unused legacy columns. No schema migration or historical-data deletion was performed.

This keeps the supplied ID out of the database and Admin data while preserving the current invoice and member flows.

## Admin permissions retained

The existing Admin ID-only entry and server-side check against the `ADMIN_ID` secret are unchanged. Admin actions remain limited to:
- Add a new active WhatsApp number.
- Approve a pending payment.
- Reject a pending payment, with a required reason.

The Admin panel has no new capabilities for deleting/deactivating numbers, changing reward data, or uploading/editing QRIS. Participant lists and transaction history remain read-only.

## Verification performed

### Source and static checks

- Embedded member JavaScript parses successfully.
- Embedded Admin JavaScript parses successfully.
- Home contains `homePhone` and `homeReference`.
- Home CTA is wired to `checkHome()`.
- Home form places the WhatsApp field, Reference ID field, and CTA in the required order in source.
- User page has 39 unique DOM IDs; no duplicate IDs.
- All direct member-script DOM ID references resolve to an element.
- Server portion of Worker source contains zero `reference_id` references.
- Admin page source contains zero `reference_id` / `ID Referensi` references.
- Active-whitelist enforcement is present in `/api/validate`.
- Admin add-number and payment-review endpoints remain defined.
- Fee-only invoice calculation and payment eligibility locks remain in the source.

### Cloudflare control-plane and D1 readback

The latest deployment readback shows version 27 at 100% traffic. Worker settings retain the same D1 and Admin secret bindings. Read-only D1 results after deployment:

| Check | Result |
|---|---:|
| Reward catalog | 27 |
| Active registered WhatsApp entries | 1 |
| Claim sessions | 2 |
| Member accounts | 0 |
| Payments | 0 |
| Non-empty legacy session Reference IDs | 0 |
| Non-empty legacy payment Reference IDs | 0 |

No D1 rows were inserted, updated, or deleted during this source/deployment change.

### Browser rendering

A Cloudflare Browser Rendering mobile-viewport HTML response (390 × 844) returned the production Home page with the expected page title, `homePhone`, `homeReference`, and **Cek Hadiah Saya** button. The markup order is WhatsApp field → Reference ID field → CTA.

The live `/api/health` endpoint returned `ok: true`, `db: connected`, `products: 27`, `qris_slots: 27`, `qris_uploaded: 0`, `payment_confirmation_enabled: true`, `manual_payment_verification: admin`, and `qris_display_only: true`.

A subsequent extra browser-rendering request was rate-limited; no screenshot proof is recorded in this follow-up.

## Remaining acceptance tests

The following are **NOT TESTED** by this deployment follow-up:

1. Positive check using an Admin-registered WhatsApp on a real participant session.
2. Rejection using an unregistered/inactive WhatsApp number in the rendered member flow.
3. Member password creation and existing-password login.
4. Gift selection and fee-only invoice creation.
5. Resume of an existing unpaid invoice.
6. Payment confirmation to `pending_review`.
7. Admin approval/rejection and matching member status history.
8. Pending/approved selection lock and rejected re-selection.
9. Admin ID access from more than one physical device.
10. Startup and full-screen behavior on the user's physical Android device.

Current D1 has one active registered WhatsApp, zero member accounts and zero payments. No synthetic test participant or payment was added to production during this task. Consequently, positive end-to-end member/password/payment certification remains pending.

## Release decision

The corrected Home markup, server-side WhatsApp whitelist and Reference ID handling are deployed on Worker version 27. The existing admin-fee-only invoice and admin permission rules are preserved. Keep `kado2027.my.id` on hold until the positive member and transaction acceptance tests and a physical Android check are completed.
