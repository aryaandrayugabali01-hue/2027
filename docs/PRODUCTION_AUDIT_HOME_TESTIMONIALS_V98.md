# Production Audit — 2025–2026 Gift Recipient Testimonials Carousel

Date: 2 December 2026

## Change

- Added a testimonial carousel inside the Home section immediately above the `ALIANSI GLOBAL` heading.
- Added all 20 testimonial names and quotations from the supplied `testimoni.md` attachment.
- Added automatic rotation every 6.5 seconds and manual previous/next arrow buttons.
- Rotation pauses while the pointer is over the carousel, while it has keyboard focus, or while the document is hidden; it resumes afterward.
- Added responsive styling, visible slide counter, keyboard focus styling, and reduced-motion handling.
- The source file did not assign an individual calendar year to each testimonial; the carousel therefore labels the collection period as 2025–2026 without assigning a year per person.

## Production release

- Worker: `global-distribution-2027`
- Version: 98
- Version ID: `3bcee669-c51f-4048-b7fd-dda447f3d234`
- Deployment ID: `b76d2fdf-93b9-4414-9c22-6f132fffbcb6`
- Traffic: 100%
- Existing bindings verified: `DB` (D1), `ADMIN_ID` (secret_text)
- Source file synchronized: `worker/src/index.js`
- Source commit: `6ddbda3b08886f9444adf6159753b10b0e241e98`

## Scope

No database, participant, account, invoice, payment, QRIS, reward catalog, or Admin authorization behavior was changed.

Visual acceptance in a physical Android browser remains pending.