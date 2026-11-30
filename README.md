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

The production source is tracked in GitHub and deployed to the existing Worker as version 20 (100% traffic). The catalog is public; selection is limited to eligible active registered WhatsApp members or existing accounts. Admin write actions are limited to adding a WhatsApp number and approving/rejecting a pending transaction. Rewards, QRIS, participant records and history are read-only in admin; the backend exposes no delete/deactivate or reward/QRIS mutation route. Unpaid invoices resume idempotently, while a partial unique D1 index prevents concurrent duplicate unpaid invoices. IP and approximate city are captured at validation and displayed read-only. GitHub and deployed Worker source blobs match exactly. Cloudflare Access protection has been removed from admin paths by explicit project-owner instruction. The only admin authentication is the ID `kukuruyuk`, validated server-side from a Worker secret binding. Anyone who knows that ID can access admin from any device/location. Cloudflare Access protection has been removed from admin paths by project-owner instruction. The only admin authentication is the ID `kukuruyuk`, checked against a Worker secret binding. Anyone who knows that ID can access admin from any device/location. Live HTTP/browser acceptance testing remains pending. Reward #16 remains unchanged.

See [worker documentation](worker/README.md) and [production audit](docs/PRODUCTION_AUDIT.md).
