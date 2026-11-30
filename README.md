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
- `docs/PRODUCTION_AUDIT.md` — production source, database and Access audit evidence.

## Important payment safeguard

QRIS is display-only. The invoice shows **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**. QRIS images are optional and do not affect invoice creation, payment confirmation, admin review, or Profile status.

## Current release status

The production source is tracked in GitHub and deployed to the existing Worker as version 16 (100% traffic). The catalog is public; selection is limited to eligible unpaid members. IP and approximate city are recorded at WhatsApp validation and displayed read-only in admin. Admin write actions are restricted to approve/reject payment. Existing D1 and Cloudflare Access bindings are preserved. QRIS remains display-only. Live API/browser acceptance testing remains pending. Reward #16 is confirmed as Dom Pérignon Vintage 2013.

See [worker documentation](worker/README.md) and [production audit](docs/PRODUCTION_AUDIT.md).
