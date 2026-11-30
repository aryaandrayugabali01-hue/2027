# Global Distribution 2027 Worker

Source for the existing production Worker `global-distribution-2027`.

## Existing production resources

- Worker: `global-distribution-2027`
- Production URL: https://global-distribution-2027.premiumdigital-id.workers.dev
- D1 database: `global-distribution-2027`
- D1 binding: `DB`
- Domain planned after acceptance testing: `kado2027.my.id`
- Admin application ID in the app: `kukuruyuk`

This configuration reuses the existing Worker and D1 database. It does not create a second application or database.

## Files

- `src/index.js`: active source under version control. The first import commit preserves the unmodified production script in Git history.
- `wrangler.toml`: Worker name, compatibility settings and existing D1 binding.

## Existing runtime bindings

- `DB`: the existing D1 database binding.
- `ADMIN_ID`: a `secret_text` Worker binding containing the sole admin credential `kukuruyuk`. The value is stored outside GitHub source.

No Cloudflare Access application, JWT, email allow-list, IP allow-list, or device identity is used for admin paths. Anyone who knows the Admin ID can access the panel and API from any location/device.

## User endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Member Home, gifts, invoice and Profile |
| GET | `/api/health` | Worker and D1 health summary |
| GET | `/api/rewards` | 27 reward catalog records (public display fields only) |
| POST | `/api/validate` | Validate active registered WhatsApp |
| POST | `/api/auth/password` | Create or verify member password |
| POST | `/api/payments/create` | Create an invoice using the selected reward value and admin fee |
| POST | `/api/payments/confirm` | Submit payment for manual review |
| POST | `/api/profile` | Read current member payment status |
| GET | `/qris/:giftNo` | Serve mapped QRIS image or clearly marked placeholder |

The Reference ID field is not used as a validation key.

## Admin endpoints

The `/admin` page is publicly reachable. The only authentication check is the exact `X-Admin-ID` value validated server-side against the `ADMIN_ID` Worker secret binding. No email, Cloudflare Access login, JWT, IP allow-list, or device binding is required.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin` | Admin dashboard |
| GET | `/api/admin/health` | Admin authorization health check |
| GET | `/api/admin/whatsapp` | Read/search registered WhatsApp numbers |
| POST | `/api/admin/whatsapp` | Add a new active WhatsApp number; duplicate numbers are rejected |
| GET | `/api/admin/pending` | Read transactions awaiting review |
| GET | `/api/admin/payments` | Read payment history |
| GET | `/api/admin/payments/:id` | Read invoice and payment detail |
| POST | `/api/admin/review` | Approve or reject a pending transaction |
| GET | `/api/admin/audit` | Read admin activity and decision history |

The only admin write operations are adding a WhatsApp number and approving/rejecting a pending payment. Rejection requires a non-empty reason. Both additions and payment decisions are recorded in `admin_audit`. There is no admin API for deleting/deactivating participants, changing rewards, or uploading/changing QRIS. The reward catalog is available in the panel as read-only data.

## Payment and QRIS safeguards

- Invoice total is `reward.target_value + payments.fee`. The `payments.fee` field stores the admin-fee component; the full invoice total is derived and shown separately in the member invoice, Profile, admin pending list, payment history and invoice detail.
- Fee formula: `Rp50.000 + (gift number - 1) × Rp25.000`.
- QRIS records remain fixed display slots; the Worker always returns a generated illustration. The invoice displays that illustration, and it shows the same full invoice total for context only.
- The image states: **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**.
- The QRIS image always contains the warning **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**. It does not initiate or verify payment and does not influence health, invoice creation, payment confirmation, manual admin review, or Profile status.
- Manual admin approval/rejection is the payment-verification workflow; no automatic QRIS validation or payment gateway is used.
- At most one `unpaid` invoice can exist per WhatsApp number. Repeated or concurrent invoice requests resume the existing invoice; a rejected transaction allows a new invoice.

## Security model

- Member password hash: PBKDF2-HMAC-SHA-256, 120,000 iterations, random 16-byte salt.
- Member sessions expire after 30 minutes.
- Admin endpoints require only the Admin ID `kukuruyuk`, validated by the Worker against its `ADMIN_ID` secret binding.
- No email account, Cloudflare Access session, JWT, or per-device identity is required. Any device/location can access the panel when the ID is supplied.
- The user app and admin app use same-origin requests; cross-origin requests are rejected.

## Deployment note

The `wrangler.toml` points to the existing Worker and existing D1 database. Deployments retain the `DB` binding and the existing `ADMIN_ID` secret-text binding; no Cloudflare Access variables or Access application are used for admin routes. Latest production deployment is Worker version 22 (`8d057b76-01d4-47b8-873e-b7d9cac8d243`), deployment `9b5cefa7-4fcb-4762-b263-811597f4878b`, with 100% traffic. Cloudflare readback confirms both existing bindings remain present. Versions 21–22 restore missing token/password/session and invoice helper functions, use `env.ADMIN_ID` consistently for administrative writes, make payment status updates plus audit insertion atomic, handle catalog-load failures, and restrict the public catalog response to the fields used by the member and admin displays. Live browser/API acceptance testing is still pending.


## Member navigation, startup loading and admin ID

- The first app visit shows a branded startup screen while the Worker health endpoint is checked. The loading display has a five-second upper bound.
- Hadiah and Profile tabs can be opened before member validation; they show a clear prompt to validate a registered WhatsApp number. The catalog and payment profile remain member-gated.
- The `/admin` page opens directly and asks only for Admin ID `kukuruyuk`.
- The admin API validates only the supplied Admin ID against the `ADMIN_ID` Worker secret. It has no Cloudflare Access/JWT/email requirement.
- The public health route returns product count, QRIS display-slot count, uploaded display-image count and `payment_confirmation_enabled: true`. QRIS is not used as a condition for invoice or payment review.


## Member selection eligibility

- The product catalog is public and can be browsed without login.
- The member selection action requires an active registered WhatsApp number or an existing member account.
- After validation/account login, selection is allowed only while no payment for that phone is in `pending_review` or `approved` status.
- The same eligibility condition is enforced on the server during invoice creation. An unpaid invoice or a rejected payment does not permanently block selection.
- The participant-supplied reference ID is stored/displayed; it is not checked against a master ID list because no such directory exists in the current schema.

## Visitor IP and approximate city

- The Worker captures `CF-Connecting-IP` and Cloudflare request metadata `request.cf.city`, `request.cf.region`, and `request.cf.country` during WhatsApp validation.
- The values are stored on the member session and copied to each created invoice.
- Admin participant/payment views show IP and estimated city/region/country. Historical sessions from before Worker version 16 have no location snapshot.
- IP geolocation estimates a city; it does not identify a precise street address.

## Admin permissions

- Participants, payment history, invoice details and audit history are read-only.
- Admin write endpoints are `POST /api/admin/whatsapp` to add a new active number and `POST /api/admin/review` to approve/reject a pending payment. Rejection requires a reason.
- Admin participant lists, gift catalog, invoices, payment history and audit trail are read-only. No API/UI operation can delete or toggle a participant, mutate gift data, or upload/change QRIS.
- Every phone addition and payment decision is written to `admin_audit`.
- D1 migrations `migrations/0003_ip_city_tracking.sql` and `migrations/0004_one_unpaid_invoice_per_phone.sql` add IP/location fields and enforce one unpaid invoice per phone.
