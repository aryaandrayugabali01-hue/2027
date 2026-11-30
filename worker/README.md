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

## Existing runtime variables

The current Worker has these plain-text variables configured in Cloudflare:

- `CF_ACCESS_TEAM_DOMAIN`
- `CF_ACCESS_AUD`

Keep these values configured in the existing Worker environment when deploying. They are intentionally not duplicated in this repository. After any deployment, re-check that the `DB`, `CF_ACCESS_TEAM_DOMAIN`, and `CF_ACCESS_AUD` bindings remain present.

## User endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Member Home, gifts, invoice and Profile |
| GET | `/api/health` | Worker and D1 health summary |
| GET | `/api/rewards` | 27 reward catalog records |
| POST | `/api/validate` | Validate active registered WhatsApp |
| POST | `/api/auth/password` | Create or verify member password |
| POST | `/api/payments/create` | Create invoice using the selected admin fee |
| POST | `/api/payments/confirm` | Submit payment for manual review |
| POST | `/api/profile` | Read current member payment status |
| GET | `/qris/:giftNo` | Serve mapped QRIS image or clearly marked placeholder |

The Reference ID field is not used as a validation key.

## Admin endpoints

All admin pages and API routes require Cloudflare Access on `/admin*` and `/api/admin/*`. The backend validates the Access JWT signature, issuer, audience, expiration, not-before time and exact administrator email, and requires `X-Admin-ID: kukuruyuk`.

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

- Invoice amount is the admin fee only.
- Fee formula: `Rp50.000 + (gift number - 1) × Rp25.000`.
- QRIS records remain fixed display slots; the Worker always returns a generated illustration.
- The image states: **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**.
- QRIS does not influence health, invoice creation, payment confirmation, manual admin review, or Profile status.
- Manual admin approval/rejection is the payment-verification workflow; no automatic QRIS validation or payment gateway is used.
- At most one `unpaid` invoice can exist per WhatsApp number. Repeated or concurrent invoice requests resume the existing invoice; a rejected transaction allows a new invoice.

## Security model

- Member password hash: PBKDF2-HMAC-SHA-256, 120,000 iterations, random 16-byte salt.
- Member sessions expire after 30 minutes.
- Admin Access session is configured for 12 hours.
- Admin API endpoints require a valid Cloudflare Access JWT and the `X-Admin-ID: kukuruyuk` header.
- The user app and admin app use same-origin requests; cross-origin requests are rejected.

## Deployment note

The `wrangler.toml` points to the existing Worker and existing D1 database. Keep the two existing Access variables in the Cloudflare Worker settings during deployment, then verify the Worker settings and version binding list after publishing. Latest production deployment is Worker version 17 (`dfb42424-56d5-4c59-9718-ca61ed96ecce`), deployment `5543f072-aa1c-4905-ad33-010418a7b602`, with 100% traffic. Cloudflare readback confirms the existing D1 and both Access variables remain bound. Live browser/API acceptance testing is still pending.


## Member navigation, startup loading and admin ID

- The first app visit shows a branded startup screen while the Worker health endpoint is checked. The loading display has a five-second upper bound.
- Hadiah and Profile tabs can be opened before member validation; they show a clear prompt to validate a registered WhatsApp number. The catalog and payment profile remain member-gated.
- Once Cloudflare Access has admitted the admin to `/admin`, the app asks for the Admin ID before revealing the dashboard.
- Admin API authorization still requires both the exact `X-Admin-ID: kukuruyuk` and a valid Cloudflare Access JWT. The Cloudflare Access rule continues to protect `/admin*` and `/api/admin/*`.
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
