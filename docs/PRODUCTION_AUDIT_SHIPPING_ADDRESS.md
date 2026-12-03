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

- 12 of 12 source, schema, deployment, binding, and access-scope checks passed.
- Worker version upload returned a successful module startup (`14 ms`).
- A complete registration and invoice transaction was not run against a real member account; that would modify a real member record. The production code, schema, active deployment, and resource bindings were read back and verified.
