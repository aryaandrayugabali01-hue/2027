# Production change — Member shipping address

Date: 3 December 2026

## Scope

- Collect a required delivery address while a participant creates a member password.
- Save the current address to the existing `member_accounts.shipping_address` field.
- Copy the address into `payments.shipping_address` when an invoice is created.
- Show the saved address in Member Profile and on the invoice.
- Allow a member to update the current address from Profile. The update also refreshes an existing unpaid invoice snapshot; invoices submitted for review or approved keep their original address.

## Existing production resources

- Repository: `aryaandrayugabali01-hue/2027`, branch `main`.
- Worker: `global-distribution-2027`.
- Domains: `kado2027.my.id`, `www.kado2027.my.id`.
- Existing D1: `global-distribution-2027` (`b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`).
- Existing Worker and D1 resources are reused.

## Validation rules

- Address is mandatory for first-time password creation.
- Length: 15–1,000 characters.
- Server-side validation is authoritative.
- Address is scoped to the authenticated member and returned through Member Profile and invoice APIs. It is not added to Admin responses.
- Historical invoices without an address snapshot are not assumed to have had a particular delivery address.

## Production migration

- Migration: `worker/migrations/0006_shipping_address.sql`.
- D1 database: existing `global-distribution-2027`.
- Schema readback confirms `member_accounts.shipping_address` and `payments.shipping_address`.
- Both ALTER TABLE statements completed successfully.

## Production deployment

- Worker: `global-distribution-2027`.
- Version: `131` (`94326d8e-a775-4106-a733-4dd417b49e8e`).
- Deployment: `bd44e9ab-c15a-4294-85e9-38f63e5c64db`.
- Active traffic: `100%` on version 131.
- Existing `DB` D1 binding and `ADMIN_ID` secret binding are present on the deployed version.

## Verification

- 43 of 43 targeted checks passed across registration UI, password validation, authenticated API access, member persistence, Profile editing, invoice snapshots, HTML escaping, D1 schema, and production resource configuration.
- Live Cloudflare readback confirms Worker version `131` receives `100%` traffic.
- Existing D1 schema confirms both `member_accounts.shipping_address` and `payments.shipping_address`.
- Existing `DB` binding and `ADMIN_ID` secret binding are present on the deployed Worker.
- Admin response code does not expose member shipping addresses.
- Database currently contains 2 member accounts and 2 invoices; neither existing member nor invoice has a populated shipping address yet. Existing members should fill it through Profile before requesting a new invoice.
- A full browser session and real-member registration/payment transaction were not executed. Cloudflare's API execution environment blocks requests to the public site, and a real transaction would change live member/payment data. These checks are therefore source, schema, and deployment verification, not a claim of completed end-to-end browser testing.
