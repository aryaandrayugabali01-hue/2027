# Source update audit — member validation dialogs and identity summaries

Date: 1 December 2026

## Requested behavior

1. If member data is missing or WhatsApp is not present in the Admin-managed active participant list, show a modal explaining the issue.
2. If WhatsApp validation succeeds, show a success modal before proceeding to the gifts catalogue.
3. After successful validation, show the participant's WhatsApp and user-entered Reference ID on Home, Gifts and Profile.
4. Preserve the existing account/password, gift-selection, invoice and Admin transaction workflow.

## Source update

- Repository: aryaandrayugabali01-hue/2027
- Branch: main
- File: worker/src/index.js
- Source commit: 5fe4c91bf9414e64602c3323c65f4daac5c6fb24
- Blob SHA: fb7fe825b75723c160c250776d998bb038794b3d

## Implemented in source

- Home missing fields trigger a validation modal.
- API rejection for a non-registered/inactive WhatsApp triggers a participant-not-found modal.
- Other API/network errors trigger a data-check-failed modal.
- Successful validation changes Home from the input form to a participant summary showing WhatsApp, Reference ID and verified status.
- Successful validation opens a Selamat, Data Berhasil Diverifikasi modal. Its Lanjut ke Katalog Hadiah action closes the modal and opens the catalogue, so the user sees the success message before navigation.
- The same identity summary is shown on the Gifts and Profile screens.
- The validation dialog has a higher stacking order than the member login dialog.
- Duplicate identity information formerly embedded in Profile invoice history was removed; the new Profile summary displays it once.
- Reference ID remains browser-only. Worker backend source still has zero reference_id uses.
- The existing fee-only invoice amount, selection lock and password requirement remain in source.

## Static verification

- Member embedded JavaScript syntax: PASS.
- Admin embedded JavaScript syntax: PASS.
- User page element IDs: 48.
- Duplicate user-page IDs: 0.
- Missing direct JavaScript DOM ID references: 0.
- Source assertions for success modal, Home summary state change, Gifts summary, Profile summary, client-only Reference ID, modal stacking, duplicate-profile-summary removal and fee-only invoice: PASS.

## Deployment status

NOT DEPLOYED TO PRODUCTION YET. Cloudflare Worker version upload repeatedly returned HTTP 503 (upstream connect error, connection termination, no healthy upstream) before the upload request was accepted. No successful upload response, new Worker version ID, or deployment ID is available for this source commit.

The latest confirmed active production deployment therefore remains Worker version 28:
- Version ID: 3fc4d46f-42bc-450d-ad05-2d7b7c2e5e44
- Deployment ID: 16b56c8f-6e5b-4289-be7d-4c0cfcd5f069
- Traffic: 100%.

No D1 row, binding, Worker resource, route, or custom domain was modified as part of this source update. The existing DB and ADMIN_ID bindings are intended to be preserved at deployment.

## Next release gate

Retry Worker version upload and deployment against the existing global-distribution-2027 Worker when the Cloudflare API is responding. After deployment, confirm the active version at 100%, both existing bindings, the Home modal and the three-page member identity summary. Keep kado2027.my.id on hold until the physical Android and real member workflow checks are completed.