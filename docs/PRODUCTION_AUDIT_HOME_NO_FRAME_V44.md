# Production Audit — Home Outer Frame Removal

Date: 1 December 2026

## Scope

Remove the outer frame around the Home welcome section at the project owner's request. The change is presentation-only.

## Changes

- Removed the gold border, outer background panel, rounded outer frame and glow shadow from `.home-welcome-card`.
- Kept the WhatsApp and Reference ID input borders for field affordance.
- Kept the gold border around the Aliansi Global artwork.
- Preserved Home heading, input icons, gift-box CTA, Login CTA, carousel, tab navigation and existing image assets.
- Applied the no-frame treatment to desktop and mobile CSS rules.

## Eight-point verification

1. Home markup still contains `#heroCarousel` within `#home`.
2. Carousel remains before the Gifts section and follows the existing Home-only visibility behavior.
3. The welcome card outer CSS resolves to transparent background, no border, no radius and no shadow.
4. WhatsApp and Reference ID input borders remain visible.
5. Aliansi Global artwork retains its own thin gold outline.
6. Existing action IDs `homePhone`, `homeReference`, `browseGifts`, `homeIdentitySummary`, `openLogin`, and `homeMsg` remain present.
7. Admin page source and the Worker backend/API handler are byte-for-byte unchanged from the immediately preceding v43 source.
8. Cloudflare production readback confirms version 44 at 100% traffic; the existing D1 database and `ADMIN_ID` secret bindings remain attached.

## Live checks

- Mobile browser screenshot (390 × 844): Home banner and welcome form render without an outer frame.
- Production `GET /api/health`: HTTP 200, `ok=true`, `db=connected`, `products=27`, `qris_slots=27`, `qris_uploaded=0`, `qris_display_only=true`.
- Physical Android device testing and a real participant/account/payment journey were not executed.

## Deployment

- Worker: `global-distribution-2027`
- Version: **44**
- Version ID: `00d51e0f-d601-43c0-a504-6ff9f7817205`
- Deployment ID: `5b7b9bf2-1246-4637-8add-e5916c9d835e`
- Traffic allocation: **100%**
- Source blob SHA: `c5ea887dd93322a0eb3a60d970f8c2063a916ac3`
- Repository: `aryaandrayugabali01-hue/2027`, branch `main`
