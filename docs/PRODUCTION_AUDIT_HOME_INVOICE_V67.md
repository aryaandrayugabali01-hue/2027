# Production audit — Home login state and Reward Activation invoice (Worker v67)

Date: 2 December 2026

## Scope
- Hide the Home **Login Akun** button after the member has successfully logged in and the password-verified session is active.
- Apply the supplied third-image reference to the invoice page using the existing product and invoice records.
- Ensure invoice history also returns the catalogue reward value as display-only data.

## Production target
- Repository: `aryaandrayugabali01-hue/2027`, branch `main`.
- Source: `worker/src/index.js`.
- Source commit: `f53bd2f9f3509e49452c9ad5e134e46df9a6ca28`.
- Worker: `global-distribution-2027`.
- Version: **67**.
- Version ID: `7ecc572f-ad0d-4c92-9a7b-272491bb54e3`.
- Deployment ID: `447dc5bd-2c22-4c8f-81f2-1a6ac0ccb66c`.
- Traffic: **100%**, confirmed by Cloudflare deployment readback.
- Existing D1 database: `global-distribution-2027`, ID `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`.

## Implementation and safeguards
- The Home login button is controlled by the same member session state as Profile. It is hidden only when a verified member session is present and `profileUnlocked` is true.
- Session restoration calls the existing member summary renderer, so the same visibility rule applies after a page refresh.
- The invoice layout now includes the Global Distribution brand panel, invoice details and barcode-style reference, dispatch metadata, member data, asset status, reward image/details, quantity, reward value, activation fee, total, QRIS illustration label, and Activate Now action.
- The invoice value is sourced from the existing reward catalogue. The new `target_value` response field is read-only presentation data and does not affect payment creation or payment review.
- Total payment remains `payments.fee` only. Reward value is displayed separately and is never added to the total.
- The existing QRIS warning remains **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**.
- Existing confirmation action IDs, API routes, account/session checks, manual Admin review, payment status transitions, D1 schema, and Admin permission remain unchanged.

## Verification
- Worker source syntax: passed.
- Embedded member JavaScript syntax: passed.
- Invoice CSS brace balance and mobile breakpoint: passed.
- One invoice section and one scoped invoice style block: confirmed.
- Existing confirmation and return-to-gifts action IDs: preserved.
- Fee-only total and separately displayed catalogue value: confirmed.
- Cloudflare uploaded version reports the `fetch` handler and startup time of 4 ms.
- Cloudflare version resources confirm both `DB` (D1) and `ADMIN_ID` (secret-text) bindings.
- Cloudflare deployment readback confirms version 67 at 100% traffic.
- No D1 migration or row mutation was performed for this visual change.

## Acceptance limitation
The public page could not be opened from the available external inspection environment. Therefore Cloudflare deployment and source checks are confirmed, but real Android viewport rendering and an authenticated member-session run still require the user's browser acceptance test.
