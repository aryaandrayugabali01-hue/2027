# Production Audit — Welcome and Login Modal Layout Alignment (Worker v111)

Date: 3 December 2026 (Asia/Jakarta)

## User-supplied visual references
- Image 1: Home "Selamat datang" modal, 720 × 1612.
- Image 2: Member "Login Akun" modal, 720 × 1612.

## Findings
1. The welcome modal markup is outside the `#home` section, while its previous visual overrides were scoped under `#home #welcomeModal`. Those selectors could not match the modal.
2. The welcome modal wrapper uses the same `.modal-card` component as the member login modal.
3. The welcome content also had a nested highlighted card style, creating an additional frame inside the shared modal shell.

## Changes applied
- Removed the previous welcome-only override that stripped the shared outer `.modal-card` border and shadow.
- Changed welcome-modal selectors from `#home #welcomeModal` to `#welcomeModal`, so the rules match the actual modal placement.
- Kept the shared outer `.modal-card` shell so the welcome modal follows the same frame, surface, radius, and shadow system as the Login Akun modal.
- Removed the nested welcome-content frame using border: 0, background: transparent, and box-shadow: none.
- Preserved field borders, title, icons, CTA buttons, close button, modal markup, and the 3D Home ambience.

## Scope and behavior checks
- Source diff is confined to the existing inline CSS style block.
- No JavaScript, API route, HTTP method, request/response payload, validation rule, eligibility rule, authentication flow, session logic, database schema, or database operation changed.
- Login modal markup and styling were not edited.
- Home welcome form controls and action IDs remain present.

## Production deployment
- Existing Worker: `global-distribution-2027`
- Version: **111**
- Version ID: `d277bc97-1f25-450b-8b46-a63e20b81505`
- Deployment ID: `18857b00-bac8-4944-b725-aa89b4097a89`
- Traffic allocation: **100%**
- Source commit: `9ba3a32189e3fdd39342eca5ce7bfb7caeed5e88`

## Infrastructure readback
- Existing D1 binding `DB` remains attached.
- Existing secret-text binding `ADMIN_ID` remains attached.
- `kado2027.my.id` and `www.kado2027.my.id` remain enabled on the same production Worker.

## Verification limitation
Cloudflare deployment, 100% traffic allocation, live Worker source selector, domain attachment, and bindings were read back successfully. The public page could not be loaded by the available browser verification tool; physical Android visual acceptance remains pending.
