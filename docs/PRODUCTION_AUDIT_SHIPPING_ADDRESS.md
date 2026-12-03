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

## Verification

Deployment and D1 schema readback are recorded after migration and Worker release.
