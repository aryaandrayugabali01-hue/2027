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

The existing production Worker `global-distribution-2027` is deployed at **version 59 (100% traffic)**. Version ID: `8a521cdc-9e1f-4789-92ea-09fa25179c85`; deployment ID: `3b9febe4-3db9-4743-b7b9-673424d4053b`; source commit: `90397f138d0d463081fc0f9ed6fc3785008432f5`. This release adds a **Buat Akun** button below **Login** on Profile, reusing the existing WhatsApp validation and password-creation flow. It also corrects the account-creation retry button label. Existing D1 and `ADMIN_ID` bindings were confirmed after the version upload. The catalog remains 27 rewards; invoice, payment review, and Admin permissions remain on the existing workflow. Static source checks pass. Live HTTP acceptance and a real Android signup/login/payment test remain unverified.

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), and [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md).

See [worker documentation](worker/README.md) and [production audit](docs/PRODUCTION_AUDIT.md).
