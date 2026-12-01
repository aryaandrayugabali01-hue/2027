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
- Pre-deployment and post-deployment D1 read-only checks found one active registered WhatsApp participant, zero member accounts and zero invoices. The D1 readbacks show no rows were written during diagnosis or deployment.

## Verification

- Production Observability log confirms the root cause and failing route.
- Existing session expiry and registration state were checked against D1.
- Source static checks confirm the PBKDF2 constant and maximum guard are both `100000`.
- Cloudflare accepted Worker version **64** (version ID `78edeff7-53f1-4f2b-b0c5-b54de6649a19`, upload startup time 2 ms).
- Deployment ID: `27a74111-6958-48de-a429-8c4d2440ee7e`; deployment readback confirms **100%** traffic on v64.
- Deployment settings readback confirms the existing `DB` D1 binding still points to database `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`, and the existing `ADMIN_ID` secret-text binding remains attached.
- A successful end-to-end signup has not yet been completed: it requires the participant to submit the password through their live browser session. The participant should refresh the page, run **Cek Hadiah Saya** to obtain a fresh verified session, then create the account. The resulting `member_accounts` row and account-ready state can then be confirmed.

Source commit: `b6cd579815a84696cd8db31cfa0751125b2e2976`.
