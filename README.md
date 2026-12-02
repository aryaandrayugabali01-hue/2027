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

The existing production Worker `global-distribution-2027` is deployed at **version 98 (100% traffic)**. Version ID: `3bcee669-c51f-4048-b7fd-dda447f3d234`; deployment ID: `b76d2fdf-93b9-4414-9c22-6f132fffbcb6`; source synchronization commit: `6ddbda3b08886f9444adf6159753b10b0e241e98`. Version 97's three Home Hero images remain in place. Version 98 adds a Home testimonial carousel immediately above the `ALIANSI GLOBAL` section, using all 20 names and quotations supplied in `testimoni.md`; it rotates automatically every 6.5 seconds and includes previous/next arrow controls. Existing carousel, participant data, eligibility, account, invoice/payment, QRIS, and Admin behavior remain unchanged. Cloudflare readback confirms the existing D1 `DB` and secret `ADMIN_ID` bindings remain attached. Physical Android visual acceptance remains pending.

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md), and [reward image audit v60](docs/PRODUCTION_AUDIT_REWARD_IMAGES_V60.md).

See [comprehensive audit of all requested tasks — Worker v68](docs/PRODUCTION_AUDIT_ALL_TASKS_V68.md).

See [persistent Reference ID and Home greeting audit — Worker v73](docs/PRODUCTION_AUDIT_REFERENCE_ID_HOME_GREETING_V73.md)

See [legacy Reference ID recovery audit — Worker v75](docs/PRODUCTION_AUDIT_REFERENCE_ID_RECOVERY_V75.md) and [Reference ID consistency and recovery audit — Worker v76](docs/PRODUCTION_AUDIT_REFERENCE_ID_CONSISTENCY_V76.md).

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), and [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md).

See [worker documentation](worker/README.md) and [production audit](docs/PRODUCTION_AUDIT.md).
