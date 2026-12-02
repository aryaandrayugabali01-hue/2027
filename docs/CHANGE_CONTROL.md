# Change Control — Global Distribution 2027

Effective: 1 December 2026

## System freeze

The current participant workflow, business rules, authorization rules, API behavior, database behavior and transaction state transitions are frozen as the approved baseline. All subsequent changes must be presentation-only unless the project owner explicitly authorizes a separate functional change.

## Frozen baseline

- Production Worker: `global-distribution-2027`.
- Current baseline: Worker version 31, version ID `ddce0234-eabf-427c-9e21-e2290686463d`, deployment ID `19e8a793-76cc-449b-a3e1-ff66bfbc604a`.
- Source commit: `d239752d149aa619c27ee94c630620d4da80387e`.
- Existing repository, Worker, D1 database, bindings and domain configuration remain the project baseline.

## Permitted changes

Changes are permitted only when they affect presentation and do not change system behavior:

- Visual layout, spacing, sizing, alignment, responsive behavior and visual hierarchy.
- Colors, typography, borders, shadows, icons, decorative effects and non-functional animations.
- Wording, labels, helper text, headings, descriptions, spelling, grammar and other copywriting.
- Product and decorative images, thumbnails, image cropping, image quality and non-functional illustrations.
- Presentation of existing information, provided the same underlying data and meaning remain unchanged.
- Accessibility and readability improvements that do not alter controls, eligibility or action outcomes.

## Frozen behavior

The following must remain unchanged:

- Participant flow and page-navigation sequence across Home, validation popups, Gifts, account/password, invoice and Profile.
- Home WhatsApp verification against the Admin-managed active participant list.
- Reference ID is not a participant lookup key or authentication factor. Persistence in D1 is governed by the explicit Worker v73 authorization below.
- Absence of a Change WhatsApp button after successful verification.
- Session persistence and restoration after page reload, including existing `sessionStorage` behavior and server-side session validity checks.
- Guest catalog browsing permissions and the verified-member gift-selection gate.
- Member account creation, password rules, login and password verification.
- Invoice creation, unpaid-invoice reuse, fee-only payment amount and QRIS illustration-only disclaimer.
- Payment confirmation, Admin manual review, approval/rejection, rejection reason and all payment status transitions.
- Blocking of new gift selection for `pending_review` and `approved`; retry eligibility after `rejected`.
- Member invoice history, invoice detail and restoration after login.
- Admin authentication and Admin write permissions, which remain limited to adding WhatsApp numbers and approving/rejecting payments.
- All other existing APIs, payloads, routes, database behavior, bindings, secrets, session expiry and deployment resources remain frozen; the only authorized exception is the Reference ID field/response addition documented in the Worker v73 addendum below.

## Required review before every presentation change

Before merging/deploying a UI-only change, verify that:

1. No endpoint, method, request/response payload, database schema, database write, authorization condition, payment formula or status transition was changed.
2. No button action, navigation target, validation requirement, eligibility rule or session behavior was changed.
3. Text and visual changes preserve the meaning of existing rules, amounts, statuses, disclaimers and user instructions.
4. Existing participant, payment and Admin workflows remain functionally identical to the frozen baseline.

If a requested visual/text change cannot be completed without changing behavior, pause that part and request explicit authorization before altering functionality.

## Deployment discipline

- Reuse the current repository, Worker, D1 database, bindings and production domain configuration.
- Do not create a replacement application, Worker, database, repository, identity system or payment workflow.
- Document the exact files and UI surfaces changed.
- Run source/static checks and relevant browser visual checks before production deployment.
- Record any limitation in real-device testing. Do not claim an end-to-end test passed unless it was executed.

This document governs all future implementation work unless the project owner explicitly supersedes it.

## Explicit functional change authorization — 2 December 2026 (Worker v73)

The project owner explicitly authorizes the following functional change, which supersedes the prior browser-only Reference ID rule:

- Add nullable `member_accounts.reference_id` to the existing D1 database.
- Persist the participant-entered Reference ID in the same member account record when the password is first created.
- Return the persisted Reference ID from `POST /api/validate`, `POST /api/auth/login` and `POST /api/session/restore` so Home/Profile can render a stable identity after reload or login.
- For a legacy account whose Reference ID is empty, populate it only after the submitted existing password has been successfully verified.
- Personalize the Home heading as `Selamat datang <Reference ID>`; the first character is capitalized for display (e.g. `ucok` becomes `Ucok`).

This value remains display metadata. It is not used to validate participant eligibility, identify the WhatsApp allow-list record, authenticate the account, or unlock gift selection. All other participant flow, password, payment, Admin permission, session-expiry and infrastructure rules remain frozen. The persistence and greeting are deployed on Worker v73; legacy-account completion guidance is deployed on Worker v75 at 100% production traffic. See [the v73 persistence audit](PRODUCTION_AUDIT_REFERENCE_ID_HOME_GREETING_V73.md) and [the v75 recovery audit](PRODUCTION_AUDIT_REFERENCE_ID_RECOVERY_V75.md).
