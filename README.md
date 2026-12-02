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

The existing production Worker `global-distribution-2027` is deployed at **version 100 (100% traffic)**. Version ID: `6beab621-789b-425b-8cc7-b45e03db0538`; deployment ID: `cca4bf58-8ac5-4c91-b607-f423f5648468`; source synchronization commit: `644fa0d1470a3a3b09297ca9458024d76c24c640`. Version 100 removes the testimonial section and slide frame borders, removes the separator above the author line, and refines typography, spacing, badge and carousel controls with a restrained obsidian-and-gold luxury treatment. All 20 testimonials, the 2026 archive title, the requested introduction, `RECEIVED DEC 2026` badges, auto-rotation and previous/next controls remain in place. Existing participant, account, invoice/payment, QRIS, and Admin behavior remain unchanged. Cloudflare readback confirms the existing D1 `DB` and secret `ADMIN_ID` bindings remain attached. Browser/device visual acceptance remains pending.

See [testimonial visual refinement audit — Worker v100](docs/PRODUCTION_AUDIT_TESTIMONIAL_VISUAL_V100.md), [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md), and [reward image audit v60](docs/PRODUCTION_AUDIT_REWARD_IMAGES_V60.md).

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md), and [reward image audit v60](docs/PRODUCTION_AUDIT_REWARD_IMAGES_V60.md).

See [comprehensive audit of all requested tasks — Worker v68](docs/PRODUCTION_AUDIT_ALL_TASKS_V68.md).

See [persistent Reference ID and Home greeting audit — Worker v73](docs/PRODUCTION_AUDIT_REFERENCE_ID_HOME_GREETING_V73.md)

See [legacy Reference ID recovery audit — Worker v75](docs/PRODUCTION_AUDIT_REFERENCE_ID_RECOVERY_V75.md) and [Reference ID consistency and recovery audit — Worker v76](docs/PRODUCTION_AUDIT_REFERENCE_ID_CONSISTENCY_V76.md).

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), and [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md).

See [worker documentation](worker/README.md) and [production audit](docs/PRODUCTION_AUDIT.md).
