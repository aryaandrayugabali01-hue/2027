# Production Audit — Home Welcome Modal Outer Frame Removal (Worker v110)

Date: 3 December 2026 (Asia/Jakarta)

## Scope
Remove only the outer border and raised shadow from the Home "Selamat Datang" modal wrapper. Presentation-only change.

## Source change
- Repository: `aryaandrayugabali01-hue/2027`
- Branch: `main`
- Source file: `worker/src/index.js`
- Added scoped selector: `#welcomeModal > .welcome-modal-card`
- Overrides: `border: 0`, `box-shadow: none`, and `transform: none`, each with `!important` to supersede the global `.modal-card` theme.
- Preserved modal background, rounded shape, sizing, padding, inner welcome content, input field borders, action buttons, and close-button border.
- Preserved the New Year 3D ambient animation block.

## Frozen behavior review
- No API route, HTTP method, request/response payload, validation rule, authentication condition, eligibility rule, session behavior, database schema/data operation, invoice/payment behavior, or Admin permission was changed.
- The markup and existing action IDs remain present.
- This change only overrides presentation properties on the outer welcome-modal card.

## Static checks
1. Targeted selector exists once in the production source.
2. Outer modal border is disabled.
3. Outer modal shadow is disabled.
4. The global perspective transform is reset only for the welcome modal wrapper.
5. WhatsApp and Reference ID input borders remain defined.
6. Close-button border remains defined.
7. Welcome modal markup remains present.
8. The Home 3D animation scene and decorative elements remain present.

## Production deployment
- Worker: `global-distribution-2027`
- Version: **110**
- Version ID: `1eed1f68-1566-440b-80ef-c2cbbf59eb7a`
- Deployment ID: `230309a3-191c-46fb-aa26-26174e50edb1`
- Traffic allocation: **100%**
- Source commit: `43b981b90a01c33727b7d9313aed8a2e060c23a1`
- Production domain: `kado2027.my.id` and `www.kado2027.my.id`

## Infrastructure readback
- Cloudflare confirms both domains remain attached to the existing production Worker.
- Existing D1 binding `DB` remains attached to database `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`.
- Existing `ADMIN_ID` secret-text binding remains attached.
- Compatibility date and flag remain `2026-11-30` and `nodejs_compat`.

## Verification limitation
Cloudflare deployment, 100% traffic allocation, Worker content and binding readbacks were verified. A post-deployment screenshot from the public browser and physical Android visual acceptance were not executed in this run.
