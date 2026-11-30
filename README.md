# Global Distribution 2027 — Central Distribution Hub

Version-controlled source for the existing Cloudflare Worker application.

## Production target

- Worker: `global-distribution-2027`
- Worker URL: https://global-distribution-2027.premiumdigital-id.workers.dev
- Existing D1 database: `global-distribution-2027`
- Binding: `DB`
- Planned domain: `kado2027.my.id` (not connected yet)

The repository is the source-control home for the implementation. The existing Worker and D1 database remain the production resources.

## Structure

- `worker/src/index.js` — Worker application.
- `worker/wrangler.toml` — configuration targeting the existing Worker and D1 database.
- `worker/README.md` — endpoint, security, QRIS and deployment notes.
- `docs/PRODUCTION_AUDIT.md` — production source, database and security configuration audit evidence.

## Important payment safeguard

QRIS is always served as a generated illustration labeled **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**. QRIS records or uploaded image data are not part of invoice creation, payment confirmation, admin review, or Profile status.

## Current release status

The production source is tracked in GitHub and deployed to the existing Worker as version 22 (100% traffic). The public catalog contains 27 rewards; gift selection is limited to eligible active registered WhatsApp members or existing accounts. Admin write actions are limited to adding a WhatsApp number and approving/rejecting a pending transaction. Rewards, QRIS, participant records and history are read-only in admin; the backend exposes no delete/deactivate or reward/QRIS mutation route. Unpaid invoices resume idempotently, and a partial unique D1 index prevents duplicate unpaid invoices per phone. IP and approximate city are captured at validation and displayed read-only. The sole admin authentication is Admin ID `kukuruyuk`, validated server-side against the Worker `ADMIN_ID` secret binding; no email or Cloudflare Access identity is required. Anyone who knows that ID can access admin from any device/location. Versions 21–22 restore missing member authentication/invoice helpers, fix admin credential references, make transaction review plus audit logging atomic, and reduce public catalog exposure. Live HTTP/browser acceptance testing remains pending. Reward #16 remains unchanged.

See [worker documentation](worker/README.md) and [production audit](docs/PRODUCTION_AUDIT.md).
