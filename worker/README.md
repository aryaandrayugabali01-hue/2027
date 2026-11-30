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

All admin pages and API routes require Cloudflare Access. The backend additionally validates the Access JWT signature, issuer, audience, expiration and (when configured) email claim, and requires the application Admin ID header.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin` | Admin dashboard |
| GET / POST | `/api/admin/whatsapp` | Search/list and register WhatsApp |
| PATCH | `/api/admin/whatsapp/:id` | Activate or deactivate a participant |
| GET | `/api/admin/health` | Admin authorization health check |
| GET | `/api/admin/pending` | Payments awaiting review |
| GET | `/api/admin/payments` | Payment history |
| GET | `/api/admin/payments/:id` | Invoice and payment detail |
| POST | `/api/admin/review` | Approve or reject a payment |
| GET | `/api/admin/audit` | Admin decision history |
| GET | `/api/admin/qris` | 27-slot QRIS mapping status |
| POST | `/api/admin/qris/:giftNo` | Upload an image for one mapped QRIS slot |

A rejection requires a non-empty reason. Review decisions are written to `admin_audit`.

## Payment and QRIS safeguards

- Invoice amount is the admin fee only.
- Fee formula: `Rp50.000 + (gift number - 1) × Rp25.000`.
- QRIS assets map gift number to a fixed fee and file key `qris/NN.png`.
- Placeholder QRIS images state: **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**.
- QRIS images are display-only and optional. They do not influence health, invoice creation, payment confirmation, manual admin review, or Profile status.
- Invoice pages always show the label **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**.
- Manual admin approval/rejection is the payment-verification workflow; no automatic QRIS validation or payment gateway is used.

## Security model

- Member password hash: PBKDF2-HMAC-SHA-256, 120,000 iterations, random 16-byte salt.
- Member sessions expire after 30 minutes.
- Admin Access session is configured for 12 hours.
- Admin API endpoints require a valid Cloudflare Access JWT and the `X-Admin-ID: kukuruyuk` header.
- The user app and admin app use same-origin requests; cross-origin requests are rejected.

## Deployment note

The `wrangler.toml` points to the existing Worker and existing D1 database. Keep the two existing Access variables in the Cloudflare Worker settings during deployment, then verify the Worker settings and version binding list after publishing. Latest production deployment is Worker version 16 (`b5e992f7-bd6c-43cd-899b-7a6fdb4652da`), deployment `7ad10b81-3a3c-43a3-a5db-3052b6afe07c`, with 100% traffic. Cloudflare readback confirms the existing D1 and both Access variables remain bound. Live browser/API acceptance testing is still pending.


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
- The only admin write endpoint is `POST /api/admin/review` for approve/reject. Reject requires a reason.
- Admin UI/API no longer provides participant create/toggle or QRIS upload controls.
- D1 migration `migrations/0003_ip_city_tracking.sql` adds IP and location fields to sessions and payments.
