# Production audit — Persistent Reference ID and Home greeting (Worker v73)

Date: 2 December 2026

## Executive result

- Existing Worker: `global-distribution-2027`, version **73**, **100% production traffic**.
- Version ID: `da657bdf-1fa5-454c-8c96-5ee57c1eee56`.
- Deployment ID: `8000e8c5-eee4-4bf3-920c-f6f0623c684b`.
- Source commit: `0687718313b7230269edf9dadbe789271d5a45aa`.
- Existing D1: `global-distribution-2027`, ID `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`.
- Existing bindings `DB` and `ADMIN_ID` remain attached.
- D1 migration `0005_member_reference_id.sql` was applied successfully.

## Existing account behavior when checking a WhatsApp number

`POST /api/validate` continues to check the active participant allow-list and whether a member account already exists.

- Active participant with no account: `member_status=verified_no_account`. The UI prompts the participant to create a password/account.
- Active participant with an existing account and no blocking payment: `member_status=account_needs_login`. The UI message is **“Nomor WhatsApp terverifikasi dan akun ditemukan. Login untuk membuka pilihan hadiah.”** The action is **“Login untuk Memilih Hadiah”** and opens the existing-account password form. The password must match the stored account hash.
- Existing account with a `pending_review` or `approved` payment: `member_status=account_locked`. Selection is locked; the UI explains that the prior transaction is being processed and offers the catalogue view.
- Number not in the active participant allow-list: validation remains rejected and catalogue access stays view-only.

The Reference ID is display metadata. It is not used as a participant lookup key or password/authentication factor.

## Changes included in v73

1. Added nullable `member_accounts.reference_id` through migration `worker/migrations/0005_member_reference_id.sql`.
2. New account creation stores the entered Reference ID in the same D1 row as the new password hash.
3. `/api/validate`, `/api/auth/login`, and `/api/session/restore` return the saved Reference ID for the validated member account.
4. When a legacy account has an empty Reference ID, the field is populated once after the submitted existing password has been successfully verified. A wrong password cannot update this field.
5. The Home heading is now personalized from the server-returned account value. Example: Reference ID `ucok` renders **“Selamat datang Ucok”**.
6. The browser session keeps a cache copy for continuity, but the D1 member account is the persistent source of truth.

## Production checks

- Embedded member JavaScript syntax: **PASS**.
- Complete Worker module syntax: **PASS**.
- D1 migration execution: **PASS**.
- D1 schema readback confirms `member_accounts.reference_id TEXT`: **PASS**.
- D1 read-only account aggregate: 1 existing account; 1 account still has an empty Reference ID at audit time. The legacy value will be backfilled when that account next passes password verification.
- Worker version upload: **PASS**, startup time reported as 2 ms.
- Deployment readback: **PASS**, version 73 is assigned **100%** traffic.
- D1 binding points to the existing database: **PASS**.
- Secret-text binding `ADMIN_ID` remains attached: **PASS**.
- No new repository, Worker, D1 database, participant, password, invoice or payment was created by this change/audit.

## Preserved behavior

- Active WhatsApp allow-list verification.
- Three participant access groups and server-side password verification.
- Gift selection eligibility and pending/approved transaction lock.
- Invoice, admin fee, QRIS illustration disclaimer and manual Admin payment review.
- Existing 30-minute member session expiry.
- Existing Admin permissions and secret binding.

## Remaining acceptance

The Worker page and health endpoint could not be opened through the available external page-inspection tool in this execution. A physical Android browser acceptance run and a real participant sign-in/password-verification test remain **pending**. The Cloudflare control-plane readback verifies deployment/version/bindings, but it does not replace a real browser journey. The existing account's saved Reference ID remains unconfirmed until its owner completes successful password verification. Worker v75 adds the Home prompt and recovery path; see [the v75 recovery audit](PRODUCTION_AUDIT_REFERENCE_ID_RECOVERY_V75.md).
