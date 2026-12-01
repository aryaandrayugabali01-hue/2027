# Production audit — persistent participant state after reload (Worker version 31)

Date: 1 December 2026

## Requirement correction

- There is no Change WhatsApp button. After validation, Home replaces the inputs with the participant identity summary.
- A successful WhatsApp validation and its user-entered Reference ID must remain visible on Home, Gifts and Profile after the participant reloads the page.
- Reference ID must remain browser-only, not a database lookup key or D1 participant field.

## Implementation

- Repository: `aryaandrayugabali01-hue/2027`, branch `main`.
- Source: `worker/src/index.js`.
- Source commit: `d239752d149aa619c27ee94c630620d4da80387e`.
- Source blob SHA: `1bd5897a3024709630b3a73ec2771e7181138a2e`.
- Worker: `global-distribution-2027`.
- Production URL: https://global-distribution-2027.premiumdigital-id.workers.dev
- Version: **31**.
- Version ID: `ddce0234-eabf-427c-9e21-e2290686463d`.
- Deployment ID: `19e8a793-76cc-449b-a3e1-ff66bfbc604a`.
- Traffic: **100%**, confirmed by Cloudflare deployment readback.
- Existing D1 binding `DB` is retained with ID `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`.
- Existing `ADMIN_ID` secret-text binding is retained.
- Compatibility date and flag remain `2026-11-30` and `nodejs_compat`.

No new Worker, repository, D1 database, schema migration, domain, DNS route or Admin credential was created.

## Browser-side session persistence

On successful WhatsApp validation, the client stores the following in browser `sessionStorage`, key `gd27_member_session_v1`:

- Opaque session token returned by `/api/validate`.
- Verified WhatsApp number.
- User-entered Reference ID.

This storage survives a page refresh/reload in the same browser tab. The Reference ID stays in the browser and is never sent to `/api/session/restore` or written to D1.

On application startup:

1. The client reads the stored token, phone and Reference ID.
2. It sends only the token to `POST /api/session/restore`.
3. The Worker hashes the token, reads the existing `claim_sessions` row and checks its expiry.
4. The Worker recalculates whether a member account exists, whether the current session passed password verification, and whether a `pending_review` or `approved` payment blocks selection.
5. If the session is valid, the client restores the verified phone and Reference ID in Home, Gifts and Profile; it keeps the Home entry form hidden. No Change WhatsApp button is present.

The server remains authoritative. Cached browser state by itself does not grant verified access or payment actions.

## Session expiry and network failure

- The existing session expiration remains 30 minutes, enforced by the Worker against `claim_sessions.expires_at`.
- An invalid or expired session returns HTTP 401. The browser clears its active token state, shows the Home input form again, and pre-fills the previous phone and Reference ID for another verification. This is session expiry recovery, not a Change WhatsApp button.
- A temporary network/server failure does not grant access. The in-memory verified state is cleared, the Home form is shown with the saved phone and Reference ID prefilled, and the saved tab token is retained so a later page reload can retry restoration.
- `sessionStorage` is tab-scoped. Closing/clearing the browser tab session can remove the stored token. This is not a permanent login across unlimited time.

## Server endpoint

`POST /api/session/restore` is read-only. It:

- Calls `getSession(env, token, false)`, including token hash and expiration checks.
- Reads whether a `member_accounts` row exists.
- Reads whether a payment for the phone is in `pending_review` or `approved` status.
- Returns the registered phone, account/password status, current-session password-verification status, selection eligibility, and remaining session time.

It does not insert, update or delete participants, member accounts, claim sessions, payments or Admin audit events. No D1 schema changes are required.

## Verification

- Embedded member JavaScript parses successfully.
- Embedded Admin JavaScript parses successfully.
- User page contains 48 unique element IDs; duplicate IDs: 0.
- All direct member-script DOM ID references resolve to page elements.
- Static assertions pass for saving state after both Home and member-modal validation, restoring at startup, server-side session/token checks, recomputing password state and payment locks, Reference ID remaining absent from backend code, and absence of a Change WhatsApp button.
- Production deployment readback confirms version 31 receives 100% traffic.
- Version upload response confirms existing `DB` and `ADMIN_ID` bindings.
- Production `GET /app.js` readback contains `gd27_member_session_v1`, `/api/session/restore` and `restoreMemberSession`, confirming the new client script is served from the production Worker.

No production participant/account/payment rows were inserted, updated or deleted for this change.

## Not yet verified end to end

- A live positive restore using an actual participant's unexpired session across an Android Chrome page refresh.
- Expired-session recovery on the physical Android device.
- Existing member password login and invoice restoration using an actual member account.
- Complete payment confirmation and Admin review flow.

The production source, deployment and served JavaScript are verified. The live cross-refresh test on the user's Android device remains the final confirmation.

## Release status

Worker version 31 is deployed at 100% traffic. The persistent state rule is implemented using tab-scoped browser storage plus server-side session restoration. The no-Change-WhatsApp-button rule is retained. Keep `kado2027.my.id` on hold until the real Android member and transaction acceptance tests are completed.