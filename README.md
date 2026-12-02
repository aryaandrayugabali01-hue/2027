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

The existing production Worker `global-distribution-2027` is deployed at **version 75 (100% traffic)**. Version ID: `159c1e37-e0cb-49e1-9b32-cbbd72363646`; deployment ID: `d5a7cb72-58b6-4f9b-a8d4-9558115374dc`; source commit: `3542d8d868564109f4ecc9f3e66377a03d14148f`. Reference ID is persisted in `member_accounts` when the account password is created, then used to personalize Home (for example, **Selamat datang Ucok**). Legacy accounts with an empty ID are prompted to complete it through the existing WhatsApp validation and password-verification flow. Existing eligibility, transaction locks, invoice/payment flow and Admin permissions remain in place. Existing D1 `DB` and secret `ADMIN_ID` bindings remain attached. Physical Android acceptance and a real member password verification remain pending.

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md), and [reward image audit v60](docs/PRODUCTION_AUDIT_REWARD_IMAGES_V60.md).

See [comprehensive audit of all requested tasks — Worker v68](docs/PRODUCTION_AUDIT_ALL_TASKS_V68.md).

See [persistent Reference ID and Home greeting audit — Worker v73](docs/PRODUCTION_AUDIT_REFERENCE_ID_HOME_GREETING_V73.md)

See [legacy Reference ID recovery audit — Worker v75](docs/PRODUCTION_AUDIT_REFERENCE_ID_RECOVERY_V75.md).

See [worker documentation](worker/README.md), [production audit](docs/PRODUCTION_AUDIT.md), and [Profile registration audit v59](docs/PRODUCTION_AUDIT_PROFILE_REGISTER_V59.md).

See [worker documentation](worker/README.md) and [production audit](docs/PRODUCTION_AUDIT.md).
