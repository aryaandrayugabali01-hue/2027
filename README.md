# Global Distribution 2027 — Central Distribution Hub

Version-controlled source for the existing Cloudflare Worker application.

## Production target

- Worker: `global-distribution-2027`
- Worker URL: https://global-distribution-2027.premiumdigital-id.workers.dev
- Existing D1 database: `global-distribution-2027`
- Binding: `DB`
- Production custom domains: `kado2027.my.id` and `www.kado2027.my.id` (both enabled and attached to `global-distribution-2027`)

The repository is the source-control home for the implementation. The existing Worker and D1 database remain the production resources.

## Structure

- `worker/src/index.js` — Worker application.
- `worker/wrangler.toml` — configuration targeting the existing Worker and D1 database.
- `worker/README.md` — endpoint, security, QRIS and deployment notes.
- `docs/PRODUCTION_AUDIT.md` — production source, database and security configuration audit evidence.

## Important payment safeguard

QRIS is always served as a generated illustration labeled **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**. QRIS records or uploaded image data are not part of invoice creation, payment confirmation, admin review, or Profile status.

## Current release status

The existing production Worker `global-distribution-2027` is deployed at **version 109 (100% traffic)**. Version ID: `0920f79f-5eb1-4f52-90a2-b1cd81730849`; deployment ID: `a961f61b-8501-4442-a509-03eb5ca821cc`. Version 109 completes the Home 3D ambience using CSS-animated gift boxes, two floating trumpets, two particle-firework bursts, 16 confetti pieces, and a starfield with pointer/scroll parallax. Mobile presentation reduces visual density and supports `prefers-reduced-motion`. The primary `Cek Hadiah Saya` CTA, upper-right profile icon and `Selamat Datang` modal, four-stage timeline, participant validation, account/session, reward eligibility, invoice/payment, Admin, API and D1 behavior remain unchanged. The existing D1 `DB` and `ADMIN_ID` bindings remain attached. No Three.js or WebGL dependency was added. Public browser rendering and physical Android acceptance remain pending.

See [testimonial visual refinement audit — Worker v100](docs/PRODUCTION_AUDIT_TESTIMONIAL_VISUAL_V100.md), [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md), and [reward image audit v60](docs/PRODUCTION_AUDIT_REWARD_IMAGES_V60.md).

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md), and [reward image audit v60](docs/PRODUCTION_AUDIT_REWARD_IMAGES_V60.md).

See [comprehensive audit of all requested tasks — Worker v68](docs/PRODUCTION_AUDIT_ALL_TASKS_V68.md).

See [persistent Reference ID and Home greeting audit — Worker v73](docs/PRODUCTION_AUDIT_REFERENCE_ID_HOME_GREETING_V73.md)

See [legacy Reference ID recovery audit — Worker v75](docs/PRODUCTION_AUDIT_REFERENCE_ID_RECOVERY_V75.md) and [Reference ID consistency and recovery audit — Worker v76](docs/PRODUCTION_AUDIT_REFERENCE_ID_CONSISTENCY_V76.md).

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), and [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md).

See [worker documentation](worker/README.md) and [production audit](docs/PRODUCTION_AUDIT.md).


See [Home claim timeline and lightweight 3D ambience audit — Worker v107](docs/PRODUCTION_AUDIT_HOME_CLAIM_FLOW_V107.md).
