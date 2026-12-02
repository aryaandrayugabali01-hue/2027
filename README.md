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

The existing production Worker `global-distribution-2027` is deployed at **version 97 (100% traffic)**. Version ID: `0826fd6d-1766-4a8c-bf6e-6e393ae44ad3`; deployment ID: `6fca2a69-a0d7-4fbf-8e1f-9ba0a951260c`; source synchronization commit: `8dfe067dc2a3487ce0ce02a838811807a217354e`. Version 97 replaces the three Home Hero carousel images with the uploaded WebP assets `worker/assets/hero/1.webp`, `2.webp`, and `3.webp` in that order. The image assets are embedded in the existing Worker-generated Home page. The carousel markup, navigation behavior, responsive styling, existing participant data, eligibility, transaction locks, invoice/payment flow and Admin permissions remain unchanged. Cloudflare readback confirms the existing D1 `DB` and secret `ADMIN_ID` bindings remain attached. Reference ID remains persisted in `member_accounts`, and Home greeting continues to use the server-confirmed value. Physical Android visual acceptance remains pending.

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md), and [reward image audit v60](docs/PRODUCTION_AUDIT_REWARD_IMAGES_V60.md).

See [comprehensive audit of all requested tasks — Worker v68](docs/PRODUCTION_AUDIT_ALL_TASKS_V68.md).

See [persistent Reference ID and Home greeting audit — Worker v73](docs/PRODUCTION_AUDIT_REFERENCE_ID_HOME_GREETING_V73.md)

See [legacy Reference ID recovery audit — Worker v75](docs/PRODUCTION_AUDIT_REFERENCE_ID_RECOVERY_V75.md) and [Reference ID consistency and recovery audit — Worker v76](docs/PRODUCTION_AUDIT_REFERENCE_ID_CONSISTENCY_V76.md).

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), and [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md).

See [worker documentation](worker/README.md) and [production audit](docs/PRODUCTION_AUDIT.md).
