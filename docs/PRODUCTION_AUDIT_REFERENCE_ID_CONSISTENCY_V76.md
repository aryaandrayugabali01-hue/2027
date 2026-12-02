# Production audit — Reference ID consistency and legacy recovery (Worker v76)

Date: 2 December 2026

## Production release

- Worker: `global-distribution-2027`
- URL: https://global-distribution-2027.premiumdigital-id.workers.dev
- Version: **76**, deployed to **100% production traffic**
- Version ID: `0e110da7-f4dc-409f-a9f3-bc869a3c00d7`
- Deployment ID: `dde0a608-424b-4ec7-a93d-e1d83b89e6b5`
- Source commit: `8393baf35bed86d5ef5522da34c68797853b4738`
- Existing D1 database: `global-distribution-2027`, ID `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`

## Root cause confirmed

Worker v75 correctly returned an empty `reference_id` from the database for a legacy account that had not yet completed its one-time Reference ID recovery. However, the browser restored `saved.referenceId` from `sessionStorage` as a fallback and then used that cached value for the Home greeting.

This caused two contradictory states on one screen: the greeting treated the cached value as a saved identity (for example, “Selamat datang Xbw”), while the recovery notice correctly reported that the database field was still empty. The server-side check was correct; the client combined a pending value with a persisted value.

## Fix released

1. Separate `referenceId` (confirmed by the server) from `pendingReferenceId` (a temporary recovery value held in the browser).
2. Home greeting now uses only the server-confirmed value. A legacy account with an empty database field temporarily shows “Selamat datang” until its Reference ID has been saved.
3. The pending Reference ID is preserved in the recovery form and submitted together with the existing password. A successful password step is accepted only when the server returns a non-empty saved Reference ID.
4. New-account creation continues to use the participant-entered Reference ID. Existing-account recovery still requires the existing password; the change does not bypass authentication.
5. When the ID is successfully persisted, the app updates the greeting to the saved ID (for example, “Selamat datang Xbw”).

## Verification

- Embedded member JavaScript syntax: **PASS**.
- Worker module syntax: **PASS**.
- Static state checks for separate persisted/pending IDs: **PASS**.
- Password endpoint payload includes the pending ID for legacy recovery: **PASS**.
- Client refuses to mark Reference ID recovery complete without a saved ID in the API response: **PASS**.
- Worker v76 upload: **PASS**; reported startup time **2 ms**.
- Production deployment readback: **PASS**; version 76 receives **100%** traffic.
- Cloudflare settings readback: **PASS**; existing D1 binding `DB` and Admin secret binding `ADMIN_ID` remain attached.

## Preserved behavior

No D1 schema or migration was changed. The existing database, Worker, participant validation, password hashing, 30-minute session policy, member eligibility, pending/approved transaction locks, reward catalog, invoice and payment-confirmation flow, and Admin permissions remain unchanged.

## Remaining acceptance test

A physical Android browser test and a real existing-member password verification have not been performed from this audit. The account shown in the supplied screenshot still needs to complete its one-time recovery in the app: check the registered WhatsApp number and Reference ID, then enter the existing password. Once the server confirms the saved ID, Home will display the personalized greeting. The live deployment and resource bindings are verified; this does not substitute for that real participant test.
