# Production audit — Member account and Profile registration flow (Worker v65)

Date: 2 December 2026

## Previous production blocker

Worker v63 logs identified the exact cause of the registration HTTP 500: Web Crypto rejected the application request for PBKDF2 with 120,000 iterations because the runtime supports no more than 100,000. Worker v64 corrected the constant and parameter guard to 100,000 and was deployed at 100% traffic.

## Additional issues found and fixed

### Profile registration entry

- The Profile registration action was hidden whenever there was no verified session.
- Opening Profile without a session immediately opened the Login dialog, covering the Profile action buttons.
- The Profile page now remains accessible for an unverified visitor and exposes both Login and **Buat Akun**.
- **Buat Akun** opens the existing identity form. The user must pass the existing active-WhatsApp validation before entering a password.
- Member status summary panels remain hidden until a valid member session exists.
- Existing behavior remains: a verified participant without an account is prompted to create one; a participant with an existing account must log in; an authenticated eligible member can select a reward and receive the existing invoice.

### Password hashing efficiency

- When the current request inserts the account row successfully, the just-computed PBKDF2 hash is already the value stored in D1. The handler now skips a second identical PBKDF2 derivation for that path.
- If the account already existed or another concurrent session won the insert race, the handler still derives and compares the submitted password against the committed account hash.
- The idempotent `ON CONFLICT(phone) DO NOTHING` behavior, PBKDF2-HMAC-SHA-256, per-account iteration storage, random 16-byte salt, constant-time comparison and session verification remain in place.
- PBKDF2 remains at **100,000** iterations, matching the verified Worker runtime limit.

### Failure message

- The generic setup error no longer incorrectly tells the participant that WhatsApp verification must be repeated. It now states that the session remains stored and the participant can retry.

## Source and deployment

- Repository: `aryaandrayugabali01-hue/2027`, branch `main`.
- Worker: `global-distribution-2027`.
- Source commit: `bcc8ecf9244e22e62ab918a679769e72bfcf47fe`.
- Existing Worker, D1 database, domain and bindings are reused.
- No new database migration or production participant/account/payment record is required for these changes.

## Static and runtime checks

- Member page HTML contains **63 unique IDs** with no duplicate IDs.
- The member script references **47 unique DOM IDs**; every reference resolves to an element in the member page.
- The password constant and upper-bound guard are both 100,000; the previous 120,000 value is absent.
- The account insert path checks D1's affected-row count before skipping the redundant hash derivation. Existing-account and concurrent-insert paths retain password comparison.
- The 100,000-iteration PBKDF2 Web Crypto derivation was executed successfully in the available Cloudflare execution runtime and returned a 32-byte SHA-256 result.
- The backend account creation, login, session restore, invoice creation and profile routes were reviewed for the three member access groups.
- A real participant password submission is still needed to confirm the final browser-to-production-D1 journey; the audit does not create an account using a placeholder password.

## Production verification required after deployment

- Cloudflare accepted Worker version **65** (version ID `12b707b6-5165-4046-8f8b-cab227d000b3`; Worker startup time 3 ms).
- Deployment ID: `1cf5507e-e2ae-4f2e-ae91-ef5c60c51d4d`; deployment readback confirms **100%** traffic on v65.
- Settings readback confirms the existing `DB` D1 binding still points to database `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`, and the `ADMIN_ID` secret-text binding remains attached.
- Post-deployment read-only D1 check: one active registered participant, zero member accounts and zero invoices. The query reports zero rows written and `changed_db: false`.
