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

All 27 QRIS slots currently contain placeholders. They display **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**. Real payment confirmation stays disabled until the 27 original QRIS images have been uploaded and verified.

## Current release status

The source was imported from the deployed Worker and its SHA-256 verified. One product-detail rendering issue was corrected in GitHub `main`. That patch has not yet been deployed. Live API/browser acceptance testing and the 27 authentic QRIS images are still pending.

See [worker documentation](worker/README.md) and [production audit](docs/PRODUCTION_AUDIT.md).
