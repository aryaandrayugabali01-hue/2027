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

The existing production Worker `global-distribution-2027` is deployed at **version 60 (100% traffic)**. Version ID: `01e18f26-4da2-4017-b6bd-d7e030c61041`; deployment ID: `b9dca2ad-0c3d-4258-af41-bddf216f0318`; source commit: `742e31fb8c772aee2cfcabd30be1c78d39630617`. This release refreshes 19 product-image URLs, retains 8 reviewed sources, and verifies that all 27 catalog rows have distinct non-empty image URLs. Product cards and detail images use larger premium image stages, sequential backup sources, and product-specific illustrated fallbacks. The Profile **Buat Akun** button introduced in version 59 remains available and uses the existing WhatsApp/account flow. The existing D1 and `ADMIN_ID` bindings were confirmed after deployment. No database schema, payment rule, invoice workflow, or Admin permission was changed. Actual external CDN rendering on a physical Android browser remains pending.

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md), and [reward image audit v60](docs/PRODUCTION_AUDIT_REWARD_IMAGES_V60.md).

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), and [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md).

See [worker documentation](worker/README.md) and [production audit](docs/PRODUCTION_AUDIT.md).
