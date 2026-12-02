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

The existing production Worker `global-distribution-2027` is deployed at **version 107 (100% traffic)**. Version ID: `a0f78d9e-d31d-4985-9290-09cfedcf2fa9`; deployment ID: `6aa9cd12-4615-41a8-909f-d63d29bc7dbf`; source commit: `f556ffac32db041c457c5eab539e0296cea9129b`. Version 107 adds the four-stage vertical claim timeline under the Home hero/primary CTA, lightweight CSS 3D gift/fireworks ambience, and routes the upper-right profile icon to the existing Selamat Datang modal. The existing `Cek Hadiah Saya` CTA remains directly below the hero. Participant validation, account/password, session, reward eligibility, invoice/payment, database and Admin behavior remain unchanged. Cloudflare readback confirms the existing D1 `DB` and secret `ADMIN_ID` bindings remain attached. The active Cloudflare zone and Worker Domain readbacks show both `kado2027.my.id` and `www.kado2027.my.id` enabled and attached to this Worker. Both custom domains are enabled with active certificates and proxied DNS records. Cloudflare Always Use HTTPS is now enabled. Direct public browser rendering and physical Android visual acceptance remain pending.

See [testimonial visual refinement audit — Worker v100](docs/PRODUCTION_AUDIT_TESTIMONIAL_VISUAL_V100.md), [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md), and [reward image audit v60](docs/PRODUCTION_AUDIT_REWARD_IMAGES_V60.md).

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md), and [reward image audit v60](docs/PRODUCTION_AUDIT_REWARD_IMAGES_V60.md).

See [comprehensive audit of all requested tasks — Worker v68](docs/PRODUCTION_AUDIT_ALL_TASKS_V68.md).

See [persistent Reference ID and Home greeting audit — Worker v73](docs/PRODUCTION_AUDIT_REFERENCE_ID_HOME_GREETING_V73.md)

See [legacy Reference ID recovery audit — Worker v75](docs/PRODUCTION_AUDIT_REFERENCE_ID_RECOVERY_V75.md) and [Reference ID consistency and recovery audit — Worker v76](docs/PRODUCTION_AUDIT_REFERENCE_ID_CONSISTENCY_V76.md).

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), and [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md).

See [worker documentation](worker/README.md) and [production audit](docs/PRODUCTION_AUDIT.md).


See [Home claim timeline and lightweight 3D ambience audit — Worker v107](docs/PRODUCTION_AUDIT_HOME_CLAIM_FLOW_V107.md).
