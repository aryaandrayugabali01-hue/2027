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
- Reference ID handling: user-entered browser-side display data, not a participant lookup key or D1 field.
- Absence of a Change WhatsApp button after successful verification.
- Session persistence and restoration after page reload, including existing `sessionStorage` behavior and server-side session validity checks.
- Guest catalog browsing permissions and the verified-member gift-selection gate.
- Member account creation, password rules, login and password verification.
- Invoice creation, unpaid-invoice reuse, fee-only payment amount and QRIS illustration-only disclaimer.
- Payment confirmation, Admin manual review, approval/rejection, rejection reason and all payment status transitions.
- Blocking of new gift selection for `pending_review` and `approved`; retry eligibility after `rejected`.
- Member invoice history, invoice detail and restoration after login.
- Admin authentication and Admin write permissions, which remain limited to adding WhatsApp numbers and approving/rejecting payments.
- Existing APIs, API payload contracts, routes, database schema, D1 queries that alter business behavior, bindings, secrets, session expiry and deployment resources.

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