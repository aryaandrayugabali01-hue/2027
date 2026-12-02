# Production Audit — Welcome Modal Nested Frame Fix (Worker v112)

Date: 3 December 2026

## Finding
The current live HTML places `.home-welcome-card` inside `.modal-card.welcome-modal-card`. The global `.modal-card` style supplies the shared outer modal frame. A separate inner welcome-form frame was still visible in the supplied layout and needed an explicit direct-child override.

## Visual-only fix
Updated `worker/src/index.js` with scoped selectors:
- `#welcomeModal > .welcome-modal-card > .home-welcome-card`: removes inner border, outline, radius, background and shadow.
- `#welcomeModal > .welcome-modal-card`: explicitly retains the same gold outer frame treatment used by the member login modal.

## Preserved
- WhatsApp and Reference ID input borders.
- Close button and its border.
- Buttons and their styling.
- Welcome and member-login HTML structure and event handlers.
- Existing login/authentication logic, API routes, validation, sessions, database schema/data, and Admin permissions.
- New Year 3D animation block.
- Existing D1 database binding and ADMIN_ID secret binding.

## Static checks
1. Repo source matched the active Worker module before patching.
2. Welcome modal parent/child structure verified.
3. Inner card override exists.
4. Inner border/outline are disabled.
5. Outer welcome wrapper explicitly retains gold frame.
6. Input borders remain defined.
7. Close button border remains defined.
8. Member login modal structure remains unchanged.
9. 3D animation block remains present.

## Production deployment
- Worker: `global-distribution-2027`
- Version: **112**
- Version ID: `d954b868-e595-4d15-8c91-209e836a0eb8`
- Deployment ID: `a0e5d278-c8b0-4772-8f11-2e797f205675`
- Traffic allocation: **100%**
- Source commit: `38159bb32f70ec3b4e97c39fd87aaf152086787e`

## Production readback
Cloudflare readback confirmed the active deployment ID/version at 100%, the new CSS selectors in Worker content, preserved input border rules, preserved 3D animation, and retained `DB` and `ADMIN_ID` bindings.

## Acceptance limitation
A fresh physical Android screenshot was not captured in this deployment run. Browser cache may need a hard refresh to load the updated CSS.
