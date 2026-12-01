# Production audit — Member account registration runtime fix (Worker v64)

Date: 2 December 2026

## Finding

The production Worker v63 log for `POST /api/auth/password` at 04:42 WIB contains:

```text
NotSupportedError
Pbkdf2 failed: iteration counts above 100000 are not supported (requested 120000).
```

This confirms that WhatsApp validation succeeded, but account creation stopped at password hashing. The matching participant session was active at the request timestamp. The failed request did not create a `member_accounts` row.

## Fix

- Set `PASSWORD_ITERATIONS` to `100000`, the maximum accepted by the production Worker Web Crypto PBKDF2 implementation.
- Tightened the PBKDF2 guard so unsupported iteration values are rejected before `crypto.subtle.deriveBits`.
- The salt format, PBKDF2-HMAC-SHA-256 algorithm, account persistence, login verification, session validation, three participant access groups, reward selection and invoice/payment flow remain unchanged.
- The application stores the iteration count on each account, and the account creation query explicitly writes the constant.

## Production resources and data

- Repository: `aryaandrayugabali01-hue/2027`, branch `main`.
- Worker: `global-distribution-2027`.
- Existing D1 database: `global-distribution-2027`.
- No new Worker, D1 database, domain, or repository was created.
- Existing `DB` D1 and `ADMIN_ID` secret bindings must remain attached to the deployment.
- Pre-deployment D1 read-only checks found one active registered WhatsApp participant, zero member accounts and zero invoices. No production participant, account, session or payment records were added or changed during diagnosis.

## Verification

- Production Observability log confirms the root cause and failing route.
- Existing session expiry and registration state were checked against D1.
- Source static checks confirm the PBKDF2 constant and maximum guard are both `100000`.
- Cloudflare must accept the uploaded Worker version and deployment readback must confirm 100% traffic on v64.
- A successful end-to-end signup cannot be simulated safely without the participant's current browser session and chosen password. The participant should repeat WhatsApp verification and account creation after deployment; the resulting account row and member status can then be confirmed.

Source commit: `b6cd579815a84696cd8db31cfa0751125b2e2976`.
