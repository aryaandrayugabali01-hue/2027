# Production audit — Reference ID recovery for existing accounts (Worker v75)

Date: 2 December 2026

## Production result

- Worker: `global-distribution-2027`.
- Version: **75**, deployed to **100% production traffic**.
- Version ID: `159c1e37-e0cb-49e1-9b32-cbbd72363646`.
- Deployment ID: `d5a7cb72-58b6-4f9b-a8d4-9558115374dc`.
- Source commit: `3542d8d868564109f4ecc9f3e66377a03d14148f`.
- Existing D1 database: `global-distribution-2027`, ID `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`.
- Existing `DB` D1 and `ADMIN_ID` secret-text bindings remain attached.

## Legacy account completion

The D1 migration from v73 added `member_accounts.reference_id`. Worker v75 completes the user-facing recovery path for accounts created before that column was populated:

1. When session restoration or login sees an account with an empty saved Reference ID, Home shows the identity form again and explains that the Reference ID must be completed.
2. The participant enters the registered WhatsApp number and Reference ID, then performs the existing WhatsApp validation.
3. The existing-account password prompt appears. After the existing password is verified successfully, the backend stores the Reference ID if the field is still empty.
4. Home now uses the persistent value. Example: `ucok` becomes **Selamat datang Ucok**.

For accounts in the existing `pending_review` or `approved` transaction lock, password verification can save the Reference ID, but the gift-selection lock remains active. This does not unlock selection or change payment status.

## Checks

- Embedded member JavaScript syntax: **PASS**.
- Worker module syntax: **PASS**.
- Legacy account detection on session restore and direct login response: **PASS**.
- Home form shown when an authenticated account has an empty Reference ID: **PASS**.
- Gift CTA hidden while legacy Reference ID completion is outstanding: **PASS**.
- Help message explaining the one-time completion steps: **PASS**.
- The existing password verification endpoint performs the one-time backfill; no new authentication endpoint or table was added.
- Cloudflare version upload: **PASS** (startup time reported as 2 ms).
- Deployment readback: **PASS**, v75 assigned **100%** traffic.
- Existing D1 database and Admin secret bindings remain attached.

## Preserved behavior

Participant allow-list verification, account password rules, three member access groups, pending/approved transaction locks, invoice creation, fee-only amount, QRIS illustration disclaimer, payment confirmation, Admin review permissions, and 30-minute member session expiry remain in place.

## Remaining live acceptance

A real participant still needs to complete the existing-password check in the Android browser to populate the one legacy account's Reference ID. Physical Android visual acceptance and real sign-in/account journey were not executed by this audit. Cloudflare's deployment readback confirms the active release and bindings, not a complete mobile-browser user journey.
