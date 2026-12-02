# Global Distribution 2027 Worker

Source for the existing production Worker `global-distribution-2027`.

## Existing production resources

- Worker: `global-distribution-2027`
- Production URL: https://global-distribution-2027.premiumdigital-id.workers.dev
- D1 database: `global-distribution-2027`
- D1 binding: `DB`
- Active Cloudflare Worker domains: `kado2027.my.id` and `www.kado2027.my.id` (both enabled on production service)
- Admin application ID in the app: `kukuruyuk`

This configuration reuses the existing Worker and D1 database. It does not create a second application or database.

## Change control and frozen workflow

The approved application workflow and business/system behavior are frozen at Worker version 31. Future work is limited to presentation-only changes: layout, spacing, responsive styling, colors, typography, icons, decorative graphics, product imagery, copywriting, labels, wording and accessibility/readability improvements that preserve behavior. Participant flow, validation, selection eligibility, accounts/passwords, session restoration, APIs, database behavior, invoice/payment rules, status transitions and Admin permissions must remain unchanged unless the project owner explicitly authorizes a functional change. See [docs/CHANGE_CONTROL.md](../docs/CHANGE_CONTROL.md) for the binding change-control rules.

## Files

- `src/index.js`: active source under version control. The first import commit preserves the unmodified production script in Git history.
- `wrangler.toml`: Worker name, compatibility settings and existing D1 binding.

## Existing runtime bindings

- `DB`: the existing D1 database binding.
- `ADMIN_ID`: a `secret_text` Worker binding containing the sole admin credential `kukuruyuk`. The value is stored outside GitHub source.

No Cloudflare Access application, JWT, email allow-list, IP allow-list, or device identity is used for admin paths. Anyone who knows the Admin ID can access the panel and API from any location/device.

## User endpoints

The member HTML loads its application logic from same-origin `GET /app.js` (served as `application/javascript`; same-origin is allowed by the page CSP). The boot overlay is dismissed on the first animation frame after `/app.js` starts. A valid CSS animation independently hides it after a 1.5-second delay plus 0.18-second animation (about 1.68 seconds after the page styles are parsed), even if JavaScript never starts.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Member Home, gifts, invoice and Profile |
| GET | `/api/health` | Worker and D1 health summary |
| GET | `/api/rewards` | 27 reward catalog records (public display fields only) |
| POST | `/api/validate` | Validate active registered WhatsApp |
| POST | `/api/auth/password` | Create or verify member password |
| POST | `/api/payments/create` | Create an invoice using only the selected admin fee |
| POST | `/api/payments/confirm` | Submit payment for manual review |
| POST | `/api/profile` | Read current member payment status |
| GET | `/qris/:giftNo` | Serve mapped QRIS image or clearly marked placeholder |

The Reference ID is not used as a validation key. Worker v73 stores it as account display metadata in `member_accounts.reference_id` at password creation and returns it to Home/Profile after validation, login and session restoration.

## Admin endpoints

The `/admin` page is publicly reachable. The only authentication check is the exact `X-Admin-ID` value validated server-side against the `ADMIN_ID` Worker secret binding. No email, Cloudflare Access login, JWT, IP allow-list, or device binding is required.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/admin` | Admin dashboard |
| GET | `/api/admin/health` | Admin authorization health check |
| GET | `/api/admin/whatsapp` | Read/search registered WhatsApp numbers |
| POST | `/api/admin/whatsapp` | Add a new active WhatsApp number; duplicate numbers are rejected |
| GET | `/api/admin/pending` | Read transactions awaiting review |
| GET | `/api/admin/payments` | Read payment history |
| GET | `/api/admin/payments/:id` | Read invoice and payment detail |
| POST | `/api/admin/review` | Approve or reject a pending transaction |
| GET | `/api/admin/audit` | Read admin activity and decision history |

The only admin write operations are adding a WhatsApp number and approving/rejecting a pending payment. Rejection requires a non-empty reason. Both additions and payment decisions are recorded in `admin_audit`. There is no admin API for deleting/deactivating participants, changing rewards, or uploading/changing QRIS. The reward catalog is available in the panel as read-only data.

## Payment and QRIS safeguards

- The only amount payable on an invoice is `payments.fee` (biaya admin). Reward value is catalog information only and is never added to the invoice, member Profile payment amount, Admin payment views or QRIS illustration.
- Fee formula: `Rp50.000 + (gift number - 1) × Rp25.000`.
- QRIS records remain fixed display slots; the Worker always returns a generated illustration. The invoice displays that illustration with the admin-fee amount only and the warning **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**.
- The image states: **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**.
- The QRIS image always contains the warning **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**. It does not initiate or verify payment and does not influence health, invoice creation, payment confirmation, manual admin review, or Profile status.
- Manual admin approval/rejection is the payment-verification workflow; no automatic QRIS validation or payment gateway is used.
- At most one `unpaid` invoice can exist per WhatsApp number. Repeated or concurrent invoice requests resume the existing invoice; a rejected transaction allows a new invoice.

## Security model

- Member password hash: PBKDF2-HMAC-SHA-256, 100,000 iterations, random 16-byte salt.
- Member sessions expire after 30 minutes.
- Admin endpoints require only the Admin ID `kukuruyuk`, validated by the Worker against its `ADMIN_ID` secret binding.
- No email account, Cloudflare Access session, JWT, or per-device identity is required. Any device/location can access the panel when the ID is supplied.
- The user app and admin app use same-origin requests; cross-origin requests are rejected.

## Deployment note

The `wrangler.toml` targets the existing Worker and D1 database. The v63 identifiers below are a historical checkpoint; the current production release and readback are documented in the latest release section at the end of this file. Cloudflare confirms the existing D1 binding `DB` (database ID `b99f76d4-e2e5-4284-a2c1-a5ae1184d4de`) and secret-text binding `ADMIN_ID` remain attached.

Version 60 refreshes product imagery for 19 of the 27 catalog rewards, retains 8 existing sources, and reads back 27/27 non-empty image URLs with 27 unique URLs. The frontend serves the current D1 image URL directly, tries a per-product backup URL for the updated products if the primary image fails, and then renders a product-specific SVG visual with brand, product name and category. Product cards and detail images use a larger, premium image stage. No endpoint, API payload, table, schema, payment rule, invoice workflow, or Admin permission was changed. External CDN rendering could not be verified from the audit execution environment; physical Android browser acceptance remains pending.

Version 59 added the Profile **Buat Akun** action below **Login**, reusing existing WhatsApp validation and password creation, hiding the two Profile entry actions after successful login, and fixing the registration retry label. Versions 26–31 contain the earlier splash, member validation, invoice and session-restoration changes described below. The member session remains server-validated and expires after 30 minutes. Reference ID was browser-only in the earlier versions; Worker v73 persists it in the member account for stable Home greeting.

## Member navigation, startup loading and admin ID

- The first app visit shows a branded startup screen briefly. Health and catalog requests run in the background and do not block the Home screen. JavaScript dismisses the overlay immediately; CSS provides an independent approximately 1.68-second fail-safe.
- Hadiah and Profile tabs can be opened before member validation; they show a clear prompt to validate a registered WhatsApp number. The catalog and payment profile remain member-gated.
- The `/admin` page opens directly and asks only for Admin ID `kukuruyuk`.
- The admin API validates only the supplied Admin ID against the `ADMIN_ID` Worker secret. It has no Cloudflare Access/JWT/email requirement.
- The public health route returns product count, QRIS display-slot count, uploaded display-image count and `payment_confirmation_enabled: true`. QRIS is not used as a condition for invoice or payment review.


## Member selection eligibility

- The product catalog is public and can be browsed without login.
- The member selection action requires an active WhatsApp number present in `registered_whatsapp`, the Admin-managed participant list. An existing account without an active registered WhatsApp entry cannot bypass this whitelist.
- After validation/account login, selection is allowed only while no payment for that phone is in `pending_review` or `approved` status.
- The same eligibility condition is enforced on the server during invoice creation. An unpaid invoice or a rejected payment does not permanently block selection.
- The participant-supplied Reference ID is used only as a display label, not as a validation key or account authentication factor. Worker v73 saves it in `member_accounts.reference_id` when the password is created and returns it from validation, login and session restoration. A legacy account with an empty field is backfilled only after a successful password verification. The value is not displayed in Admin.

## Visitor IP and approximate city

- The Worker captures `CF-Connecting-IP` and Cloudflare request metadata `request.cf.city`, `request.cf.region`, and `request.cf.country` during WhatsApp validation.
- The values are stored on the member session and copied to each created invoice.
- Admin participant/payment views show IP and estimated city/region/country. Historical sessions from before Worker version 16 have no location snapshot.
- IP geolocation estimates a city; it does not identify a precise street address.

## Admin permissions

- Participants, payment history, invoice details and audit history are read-only.
- Admin write endpoints are `POST /api/admin/whatsapp` to add a new active number and `POST /api/admin/review` to approve/reject a pending payment. Rejection requires a reason.
- Admin participant lists, gift catalog, invoices, payment history and audit trail are read-only. No API/UI operation can delete or toggle a participant, mutate gift data, or upload/change QRIS.
- Every phone addition and payment decision is written to `admin_audit`.
- D1 migrations `migrations/0003_ip_city_tracking.sql`, `migrations/0004_one_unpaid_invoice_per_phone.sql` and `migrations/0005_member_reference_id.sql` add IP/location fields, enforce one unpaid invoice per phone and persist the member Reference ID.


## Member access states (Worker version 28)

1. A visitor without WhatsApp validation can open the Hadiah tab, view all 27 products and inspect product details. The product-selection action is disabled and directs the visitor to Home verification.
2. A participant whose WhatsApp number is active in the Admin-managed `registered_whatsapp` table can validate on Home. The catalogue then enables product selection. If no password exists, the participant creates one before an invoice is created; an existing account must verify its password before the invoice is created.
3. An existing member can log in using the registered WhatsApp number and password. After successful password verification, the app loads the member's payment history and automatically opens the latest invoice when one exists. Profile also exposes **Lihat Invoice** for each history entry. The invoice can render from the server-returned invoice/product data and does not depend on a currently selected catalogue item.

The backend continues to enforce account password verification for invoice creation and payment confirmation. A pending-review or approved payment blocks a new selection; an unpaid invoice is resumed; a rejected transaction can be followed by a new invoice. The member history endpoint returns the reward name, category, brand, image, specifications and fee for the authenticated member's invoices only. It does not return the participant's Reference ID.

## Member validation feedback and cross-page identity display — Worker version 29

- Missing Home data and failed WhatsApp registration checks display a clear modal.
- Successful WhatsApp validation displays a **Selamat, Data Berhasil Diverifikasi** modal before the user opens the Gifts catalogue.
- Home replaces the verification inputs with the verified WhatsApp and Reference ID summary.
- The same member summary is displayed on Gifts and Profile.
- At version 29 Reference ID was browser-only; this historical behavior was superseded by Worker v73, which persists the value in the member account.
- Production mobile HTML rendering confirms the new modal, Home summary, Gifts summary and Profile summary are present.
- Member and Admin scripts parse successfully; 48 unique DOM IDs are present with no missing direct script references.
- Cloudflare version upload succeeded with the existing D1 and Admin bindings. The deployment was submitted for 100% traffic. A subsequent control-plane readback hit intermittent 503 errors, so the exact traffic allocation was not independently re-read.
- Positive member validation/login/payment testing and physical Android testing remain pending.


## Verified member state after page reload (Worker version 31)

- On successful Home/member validation, the browser stores the opaque session token, verified phone and a session cache copy of Reference ID in `sessionStorage` under `gd27_member_session_v1`.
- `sessionStorage` is scoped to the browser tab and survives refresh/reload. The persistent Reference ID source is now `member_accounts.reference_id` in D1; the browser copy is only a continuity fallback.
- On page startup, the app posts the saved token to `POST /api/session/restore`. The Worker validates the hashed token and 30-minute expiry, then returns the phone, account/password state, saved Reference ID, password-verification state and current pending/approved selection lock.
- The app rebuilds the Home, Gifts and Profile member state from the restored server-validated session and saved account Reference ID. The Home heading uses the saved value, e.g. **Selamat datang Ucok**. The Home input form remains hidden while the session is valid. There is no Change WhatsApp button.
- If the server says the session expired or is invalid, the app clears the active token state and returns to the initial Home input form, prefilled with the previous phone and Reference ID so the participant can verify again. A temporary network failure does not grant member access; the saved token remains in tab storage for retry on a later reload, and the previous phone/Reference ID remain prefilled.
- The `/api/session/restore` endpoint is read-only. It returns the account Reference ID but does not create or modify participant, account, session, invoice or payment rows.
- The member session remains time-limited by the existing 30-minute server expiry. Clearing the browser tab/session storage also removes the browser-held session token; this is not an indefinite remembered login.


## Presentation-only UI update — Worker version 32

- Production version: `32` (`5e1bb2ac-1bda-426b-b12e-41b7aa1079be`), deployment `71416df4-688d-46c0-a68c-c2daf1426366`, with 100% traffic confirmed by Cloudflare deployment readback.
- Source commit: `d993672fa2683bad077c129fcee550dd03b88109`.
- Approved UI-only changes: Home tagline and validation feedback; catalog title and eligible-member CTA; Shipping Order-style invoice with the label **Biaya Admin Aktivasi**; four client-side Profile status labels with a decorative pending spinner.
- D1 `DB` binding and `ADMIN_ID` secret binding were confirmed on the uploaded version. No API, database, authorization, session, invoice, payment or status-transition behavior was changed.
- Static syntax checks passed; the backend source from `const ADMIN_PAGE` onward is byte-for-byte unchanged from the v31 source baseline. Live Worker script content confirms the approved UI copy.
- Physical Android visual testing and a real participant payment journey remain pending. See [docs/PRODUCTION_AUDIT_UI_V32.md](../docs/PRODUCTION_AUDIT_UI_V32.md).

## Latest production UI release — 1 December 2026

- Worker: `global-distribution-2027`
- Version: `43` — Home layout aligned to the approved mobile reference; hero carousel is rendered only inside the Home tab.
- Version ID: `970216d4-0db4-4c70-ae37-8a891dbad24b`
- Deployment ID: `612faef9-4f75-4180-8b87-d24d6ee8e555`
- Audit: [Home carousel and layout audit](../docs/PRODUCTION_AUDIT_HOME_CAROUSEL_V43.md)

## Latest production UI release — Worker v44

- The Home welcome section outer frame, background panel and glow were removed.
- Input field outlines and the Aliansi Global artwork outline remain.
- Version: `44`; version ID: `00d51e0f-d601-43c0-a504-6ff9f7817205`.
- Deployment ID: `5b7b9bf2-1246-4637-8add-e5916c9d835e` (100% traffic).
- Production health check: HTTP 200; D1 connected; 27 rewards and 27 QRIS slots.
- Audit: [Home no-frame production audit](../docs/PRODUCTION_AUDIT_HOME_NO_FRAME_V44.md).

## Latest production UI release — Worker v45

- The three Home hero carousel images now share one responsive canvas with a fixed **1.72:1** aspect ratio.
- The carousel container defines the height; all three slides fill the same absolute-positioned frame, and each image fills that frame with `object-fit: cover`.
- The change is scoped to `#home` and does not alter carousel navigation, slide timing, assets, tab visibility, member flows, APIs or database behavior.
- Worker version: **45**; version ID: `8ef35e49-67a9-406a-937e-5c9e04869caf`.
- Deployment ID: `5a7ba103-3bed-46ed-9b1c-d7b093255015`; traffic allocation: **100%**.
- Source commit: `d6a9dc10d783234227ca138ac1f6dc9c0e83f25e`; source blob: `b6e0a016245556430850916a9dcc4475faa6421e`.
- Cloudflare version and deployment readbacks confirm the existing `DB` D1 binding and `ADMIN_ID` secret binding are retained.
- Static source checks confirm exactly three slide nodes and three hero images. Live browser/physical Android visual confirmation was not available in this run.

## Latest production UI release — Worker v46

- The Home **Aliansi Global** image was replaced with the supplied provider-grid reference, including the “Penyedia permainan” heading and three-column provider-card arrangement.
- The outer gold border, rounded corners, dark image backing and gold glow around the alliance image were removed. The reference image retains its own individual provider-card styling.
- The alliance block remains inside the Home welcome section and above the Gifts tab.
- The three-slide Home hero carousel and its shared **1.72:1** frame from v45 remain unchanged.
- Worker version: **46**; version ID: `e93f611b-3c2b-4bf3-89d0-facf6d8d0c45`.
- Deployment ID: `f2c25d00-c8f0-4ed0-b4f8-388ab6493888`; traffic allocation: **100%**.
- Source commit: `d071a47b978b0349302b6fa0dec9f72c8b62c505`; source blob: `a1a5d290a3c1a69e341e284c5a6ccbde2c7dda37`.
- Cloudflare readback confirms the existing `DB` D1 binding and `ADMIN_ID` secret binding are retained.
- Static source checks confirm three hero slides/images, the unchanged 1.72:1 carousel frame, and the Home-only alliance block. Live visual confirmation in a browser/physical Android session was not completed.

## Latest production UI release — Worker v47

- Corrected the Home **Aliansi Global** section after the previous single-image presentation did not match the requested visual.
- Restored the title **Aliansi Global**.
- The existing provider artwork is now displayed as **39 separate visual card elements**, arranged in **3 columns**. The original blue provider cards and their logos/characters are retained.
- Removed the screenshot heading and arrow from the artwork presentation, as well as the outer gold frame, border, rounded wrapper, and glow.
- The section remains on Home only.
- The three-image Home hero carousel and its shared **1.72:1** frame remain unchanged.
- Worker version: **47**; version ID: `b9ba17e2-3231-435c-bba7-5ca59fa0a77e`.
- Deployment ID: `6439d1e8-1750-4723-b90e-9f9942ed9fff`; traffic allocation: **100%**.
- Source commit: `85f761a92299fb7d4b71b3e95117181adbb07479`; source blob: `0a7c0735309c2d2499ad5d92e4e89e8f718f5ff8`.
- Cloudflare readback confirms the existing `DB` D1 binding and `ADMIN_ID` secret binding are retained.
- Static source checks confirm 39 generated grid items, three columns, Home-only placement, and the unchanged carousel settings. Live visual confirmation in the user's browser was not available during deployment.

## Latest production UI release — Worker v48

- Removed the blue background fields from each provider tile in the Home **Aliansi Global** grid.
- Kept the existing provider sprite, logos, characters, card order, 3-column layout, and **Aliansi Global** heading.
- Implemented per-card browser-canvas transparency using an edge-connected blue-pixel flood fill. This preserves foreground artwork that is not connected to the tile background.
- The outer gold frame remains removed.
- The three-image Home hero carousel and shared **1.72:1** frame remain unchanged.
- Worker version: **48**; version ID: `77c06ff9-2cfb-4609-9f29-e8466df5d6f2`.
- Deployment ID: `1d2ee0cb-862d-43fb-a10c-27a52df280bf`; traffic allocation: **100%**.
- Source commit: `6611c30b5e2fb2d1b08dad8a8fc7e28f1dea1e23`; source blob: `b34682cb353b00dc1dca517f56f26479762fbc81`.
- Cloudflare readback confirms the existing `DB` D1 binding and `ADMIN_ID` secret binding are retained.
- Static source validation and Cloudflare version upload succeeded. Direct public page verification returned HTTP 403, so live browser rendering could not be confirmed from the deployment check.

## Latest production UI release — Worker v49

- Matched the Home screen to the latest supplied mobile reference.
- Restored the compact black-and-gold **Selamat datang** panel with its gold outer border, rounded corners and glow. WhatsApp and Reference ID fields remain bordered; the panel is shorter with tighter internal spacing.
- Moved **Aliansi Global** outside the welcome panel, with a centered handshake mark and gold divider lines.
- Retained all **39 provider logos** in **3 columns**. Each logo tile now has its own thin gold border, rounded corners and subtle glow. The logo grid itself has no enclosing outer frame.
- Preserved the Home-only hero carousel and its shared **1.72:1** image frame, header, and bottom navigation.
- This is a presentation-only release. Member validation, login, session restoration, catalog, invoice/payment routes and D1 data behavior remain unchanged.
- Worker version: **49**; version ID: `a9683edb-960d-43f5-a4c8-7c9591a20642`.
- Deployment ID: `32075717-398c-4f44-99f6-51e2abbda060`; traffic allocation: **100%**.
- Source commit: `760726b1c016805a8f6cb4b2b86244d08ca225c9`.
- Cloudflare version/deployment readback confirms the existing `DB` D1 binding and `ADMIN_ID` secret binding remain attached.
- Static source checks passed for the welcome frame, separated alliance block, all 39 generated logo cards, three-column grid, individual tile borders, preserved carousel ratio, and unchanged session/payment route anchors.
- Production Browser Rendering screenshots were captured at mobile viewport sizes to visually inspect the welcome panel and alliance logo grid.

## Latest production UI release — Worker v50–v51

- Removed the bell and hamburger glyphs from the member header artwork using a narrowly placed dark mask. The Global Distribution logo and gold ribbon remain visible.
- Rebuilt the member bottom navigation with three equal-width touch targets, Home/Hadiah/Profile SVG icons, safe-area spacing and a raised gold active state.
- Applied a shared 3D visual treatment to Home, Hadiah, Invoice and Profile: beveled borders, layered shadows, inset highlights, tactile buttons, recessed form controls and dimensional product cards/modals.
- Extended the same 3D surface treatment to the Admin login, dashboard cards, statistics, item cards, buttons, inputs, tab controls and tables.
- The member validation, login, session restoration, catalog, invoice and payment behavior remains presentation-independent and unchanged. Existing Worker, D1 database and secret bindings were reused.
- Worker v50: version ID `af8bc8c2-d830-4a8b-b08b-e82e8fee79d1`; source commit `f4ed6737d3d033fc6b1c719b5bbe5a3282746028`.
- Worker v51: version ID `3b2af5ac-b166-400e-aa5f-dc2c9446824a`; deployment ID `e4c5216d-aba5-41c2-9037-d909cbe14feb`; traffic allocation verified at 100%.
- Worker v51 source commit: `40334566cd91a74e78ba797cdc5cffff13ab6c3d`.
- Cloudflare version upload confirms the existing D1 binding `DB` and `ADMIN_ID` secret binding remain attached.
- Browser visual checks were completed for the header and the three-button bottom navigation at a mobile viewport.

## Production audit and repair — Worker v52–v55

- Worker v52 corrected navigation state handling: the active bottom-navigation item updates both its visual state and `aria-current="page"`. The redundant legacy bottom-navigation CSS block was removed.
- Worker v53 keeps **Hadiah** highlighted while the Invoice screen is open, because Invoice belongs to the gift-selection flow.
- Browser validation on v53 confirmed Home, Hadiah and Profile tab switching; no JavaScript page exceptions; D1 health endpoint returned HTTP 200 with `db: connected`; the catalog endpoint returned 27 rewards; the 27 product cards rendered with the shared 3D treatment; Admin login card and member panels showed the 3D surface styles.
- The same browser audit identified three external product image hosts blocked by cross-origin resource policy and an absent favicon request returning 404.
- Worker v55 adds a narrowly scoped same-origin image route for reward IDs **19, 20 and 21** only. The route reads each image URL from the existing D1 reward record, enforces HTTPS and an exact hostname allowlist, validates image MIME types, streams the upstream body, and caps declared image size at 8 MB.
- When an upstream image is unavailable or returns an unsupported response, the route supplies a same-origin SVG placeholder with HTTP 200 so the product card remains visually intact.
- Added an inline SVG favicon to both the member and Admin HTML pages to eliminate the missing `/favicon.ico` request.
- No reward rows or image URLs were modified in D1. The image proxy is an application-layer delivery path for the three affected reward IDs only.
- Worker version: **55**; version ID: `d4d6086d-a288-474b-bad8-05e6aa9405ef`; deployment ID: `8733f22d-02fb-45f0-b3b2-f7e741dd2116`; active traffic: **100%**.
- Source commit: `60ef1a14fb948b8a47ce1a9d277c97fa17bf4586`.
- Cloudflare deployment readback confirms the existing `DB` D1 binding and `ADMIN_ID` secret remain attached.
- The final v55 upload and deployment passed Cloudflare Worker validation. Post-deployment live image fetch verification could not be completed because Cloudflare Browser Run rate-limited further browser sessions; therefore the three upstream image responses remain runtime-unverified. The same-origin fallback path is present in the deployed source.


## Home layout repair — Worker v56

- Corrected the member bottom navigation positioning. The `.bottom` navigation now uses `position: fixed` with the existing left/right/bottom anchors, z-index, safe-area padding, 3D button styling and equal-width touch targets. It remains attached to the viewport instead of appearing after the page footer.
- Added a scroll-to-top reset to the existing `show(name)` tab-switch function so each selected page opens at its top rather than inheriting the previous tab's scroll position.
- Preserved the existing Home section order, three-slide Home-only carousel, **1.72:1** carousel frame, welcome card, 39-logo three-column Aliansi Global grid, footer, and navigation labels.
- This is presentation-only. The function's existing tab visibility, Hadiah active state during Invoice, login prompts, API calls, session handling and all participant/payment rules remain unchanged.
- Worker version: **56**; version ID: `97d6071a-2ee3-4c89-836f-6838eb4a30dc`.
- Deployment ID: `f9e930a0-05aa-4abb-8b39-ff0a040900a1`; Cloudflare deployment readback confirms **100%** traffic on v56.
- Source commit: `365ce2d235c922c72a05429f700e7e308c2fb0e6`.
- Cloudflare version readback confirms the existing `DB` D1 binding and `ADMIN_ID` secret-text binding remain attached.
- Static source checks confirmed the fixed-position declaration and scroll reset are each present exactly once in the intended CSS/JavaScript locations. Cloudflare accepted the Worker version and deployment.
- Public HTTP/browser visual confirmation could not be completed during this run because the public route returned `Forbidden` to the available inspection request. Physical Android rendering remains to be confirmed in the user's browser.


## Production Hadiah presentation refinement — Worker v57

- Removed the outer border, rounded container, background panel and large glow from the **Hadiah** section only. The main Home, Invoice and Profile panel styles are unchanged.
- Improved product cards with layered bevels, top highlights, deeper shadows, warm gold lighting, and stronger pressed/hover states. Individual product cards retain their own gold frame.
- Replaced the product-image area's plain light background with a dark gold spotlight treatment, inset highlights and depth shadows. Product and detail images remain fully visible with `object-fit: contain`; the existing image source, fallback handler and image delivery route are unchanged.
- Refined the catalogue title, brand chips, product names and displayed target-value text for clearer visual hierarchy.
- No HTML behavior, event handler, catalog data, image URL, endpoint, API payload, D1 query, member validation, account/session behavior, invoice/payment logic or Admin permission was changed. The existing 27-product catalogue and product selection flow remain the same.
- Worker version: **57**; version ID: `12d82424-c6ef-4a2f-b69a-4074a729b486`.
- Deployment ID: `d8fd9295-7a0a-4914-ac31-1d0725e3142a`; Cloudflare deployment readback confirms **100%** traffic on v57.
- Source commit: `50f6c7af1d6b0d00872c402474afa854f083925d`.
- Cloudflare version readback confirms the existing `DB` D1 binding and `ADMIN_ID` secret-text binding remain attached.
- Static checks confirm balanced CSS braces, the Hadiah outer-panel border removal, enhanced product and detail-image styling, preserved `object-fit: contain`, and unchanged product image source/selection code. Cloudflare accepted the Worker version and deployment.
- Browser-rendered screenshot comparison and physical Android visual confirmation were not completed in this run.


## Participant verification gift reveal — Worker v58

- Reworked the existing validation-result modal with a presentation-only animated gift scene.
- On a successful active-participant verification, the gift lid opens progressively over **3 seconds**. A warm light and sparkles appear as it opens; large gold trumpets enter from both sides near the end of the animation. The congratulatory title and message appear, followed by the **Pilih Hadiah** action at the 3-second mark.
- When the WhatsApp number is not registered as an active participant, the modal uses an apology and wishes the participant better luck next year. A temporary verification/service error uses a separate retry-oriented message rather than incorrectly saying the number is unregistered.
- The participant is still verified only by the existing `POST /api/validate` request. No browser-side success simulation was added.
- The existing selection lock is preserved: when the participant is verified but `can_select_gift` is false because a prior transaction is pending review or approved, the modal states the restriction and offers **Lihat Katalog Hadiah**, not an enabled claim action.
- The existing `validationAction` callback and Home-to-Hadiah navigation are retained. The success button label changes to **Pilih Hadiah** only when the existing server response permits gift selection.
- Added a reduced-motion presentation so the gift appears open and the message/action are immediately visible when the device requests reduced motion.
- No validation endpoint, request/response contract, eligibility condition, participant/session state, account/password flow, product selection, invoice/payment logic, database schema/query, Admin permission or binding was changed.
- Worker version: **58**; version ID: `fa92fb40-bbda-4fd8-abec-9de0ac3e70c2`.
- Deployment ID: `928b9f8c-905e-42af-8b9a-dc7c3f167370`; Cloudflare deployment readback confirms **100%** traffic on v58.
- Source commit: `c4e65322e267dd8b807949a05bc5b2560ad25f85`.
- Cloudflare version readback confirms the existing `DB` D1 binding and `ADMIN_ID` secret-text binding remain attached.
- Static checks confirm the nested browser script parses, CSS blocks are balanced, gift opening is 3 seconds, both trumpet animations are present, the success CTA appears at 3 seconds, and the existing validation API/image paths remain intact.
- Browser-rendered screenshots and a real Android participant-verification run were not available during this deployment. Final visual timing on the target Android device remains to be confirmed.


## Member account registration repair — Worker v61

- Hardened `POST /api/auth/password` to make account creation safe when multiple valid WhatsApp sessions attempt registration for the same phone at nearly the same time.
- New accounts are inserted with `ON CONFLICT(phone) DO NOTHING`, then the Worker reads the committed account record and verifies the submitted password against the stored PBKDF2 hash before marking the session as password-verified.
- Concurrent registration with a different password now returns a clear authentication response instead of surfacing a duplicate-key exception as a generic server error.
- The session verification update is checked; if the session is no longer available, the response explains that the account may already be stored and the participant should validate again before login.
- Password hashing parameters, validation eligibility, login route, reward selection, invoices, payment rules, D1 schema, existing database and Admin secret were preserved. No migration or new infrastructure was added.
- Source commit: `8dbe37828e7074e014dcdf67737e17cc561c017b`.
- Worker version: **61**; version ID: `eeb5eb07-1542-4850-991b-8569be15107f`.
- Deployment ID: `966f5e0c-6252-4e66-aaaa-0cdbdb07067b`; Cloudflare deployment readback confirms **100%** traffic on v61.
- Version readback confirms the existing D1 `DB` binding and `ADMIN_ID` secret-text binding remain attached.
- Static checks confirmed the new SQL conflict clause is accepted by the existing D1 SQLite schema, Worker source upload was accepted by Cloudflare, and deployment readback points to v61 at 100% traffic.
- A live end-to-end signup test on the public browser remains unverified: Cloudflare Browser Rendering returned HTTP 429 with a 10,513-second retry window, and the public health route was inaccessible to the available external inspection tool. No test participant or account data was created.


## Three member access groups and account-first reward selection — Worker v62

- **Group 1 — Unverified:** can browse the 27-item catalog and product details only. The product selection action remains disabled until the existing active-WhatsApp participant check succeeds.
- **Group 2 — Verified, no account:** can view the catalog, is prompted to create an account, and cannot select a reward or create an invoice until password creation is saved and verified.
- **Group 3 — Account created:** must have a password-verified member session before the selection API accepts an invoice request. A successful account/password check returns the current eligibility and pending-transaction state; eligible members can select a reward and receive the existing invoice.
- The backend now returns an explicit `member_status` for validation, session restoration, login and password verification. The same account check is enforced again by `POST /api/payments/create`; client-side buttons are not the only access control.
- Existing pending-review or approved transactions remain locked according to the existing payment rule. Payment formulas, QRIS display-only rule, reward catalog, session lifetime, database schema, admin access, Worker, D1 database and domain were preserved.
- Added endpoint-specific error logging for password/account setup so a repeated registration failure can be traced to its actual Worker error. Worker Observability persistent logs and invocation logs are enabled for the existing Worker at 100% sampling for diagnosis.
- Source commit: `f5665b2880649eca22486b6c042b7f5941b14deb`.
- Worker version: **62**; version ID: `04de9e63-8f6c-45a1-8e75-237633cf1551`.
- Deployment ID: `8e2379a9-61c4-4d21-b952-22a0ec5c42ff`; Cloudflare deployment readback confirms **100%** traffic on v62.
- Version readback confirms the existing D1 `DB` binding and `ADMIN_ID` secret-text binding remain attached.
- Static checks: embedded member script parses; Cloudflare accepted the Worker version; current deployment readback points to v62 at 100%; D1 SQL syntax for account existence and active-participant joins was checked without writing data.
- Live signup and invoice acceptance on a real Android session remain pending. The previous user attempt returned a generic 500, and the account record is still absent. v62 adds diagnostic logging, but a post-v62 signup request is needed to confirm the underlying runtime fault and end-to-end success.


## Session restoration follow-up — Worker v63

- Preserves the three-group status message after refreshing the browser and restoring a valid WhatsApp session. A verified participant without an account continues to see the account-creation requirement rather than a misleading pending-transaction message.
- Worker version: **63**; version ID: `197fe1eb-4f03-4153-8be8-cbaf9039fc91`.
- Deployment ID: `2ff4ca1d-ad69-45df-bf68-6d9319ff6ac8`; deployment readback confirms **100%** traffic on v63.
- Source commit: `f050e6f8211b42f36c0238317e255a1005087dda`.
- Existing D1 `DB` and `ADMIN_ID` secret bindings remain attached. Worker persistent invocation/error logging remains enabled to diagnose any further account-creation failure.
- Latest D1 readback: the participant WhatsApp remains active, no member account exists, no invoice exists, and all prior validation sessions have expired under the existing 30-minute session policy. The latest stored session predates Worker v62/v63, so no account-registration attempt has yet exercised the new diagnostic handler. A fresh WhatsApp validation is required for the next live signup test.


## Member account registration runtime fix — Worker v64

- Production diagnosis: Worker v63 logs at **2 December 2026 04:42 WIB** recorded `NotSupportedError` from Web Crypto PBKDF2: iteration counts above `100000` are not supported, while the application requested `120000`.
- The participant's WhatsApp validation session was still active at that time. The request failed in password hashing, before the account insert was committed.
- Updated `PASSWORD_ITERATIONS` from **120,000** to **100,000**, matching the runtime-supported maximum, and tightened the PBKDF2 parameter guard to reject unsupported values before calling Web Crypto.
- The application continues to store the iteration count with each account. Existing password verification, salt generation, account upsert, session verification, member eligibility and invoice/payment behavior are unchanged.
- Production D1 was checked read-only before deployment: one active registered participant, zero member accounts and zero invoices. No participant, account, session, or payment records were inserted or modified during the audit.
- No D1 migration, new Worker, database, domain, or repository was created. Existing `DB` and `ADMIN_ID` bindings are retained.
- Source commit: `b6cd579815a84696cd8db31cfa0751125b2e2976`.
- Static verification: one password-iteration constant updated, one upper-bound guard updated, and the unchanged account/session/payment route contracts reviewed.
- Worker version: **64**; version ID: `78edeff7-53f1-4f2b-b0c5-b54de6649a19`.
- Deployment ID: `27a74111-6958-48de-a429-8c4d2440ee7e`; Cloudflare deployment readback confirms **100%** traffic on v64.
- Version upload reported a successful Worker startup (2 ms); settings readback confirms the existing `DB` database ID and `ADMIN_ID` secret-text binding remain attached.
- Post-deployment D1 readback remains read-only and reports one active participant, zero member accounts and zero invoices. End-to-end signup still needs the participant's fresh WhatsApp session and password submission.


## Profile registration and password hashing follow-up — Worker v65

- Exposed the existing Profile **Buat Akun** action for participants who have not yet created a browser-verified session. The Profile page no longer forces the Login modal to cover the account-creation action.
- The registration action starts the existing WhatsApp validation flow; password creation remains gated by the server's active-participant and session checks.
- Hides member identity/status summary panels until a verified session exists.
- Avoids a redundant second PBKDF2 derivation when the current request has successfully inserted its own password hash. Existing-account and concurrent registration paths still verify the submitted password against the committed hash.
- Keeps PBKDF2-HMAC-SHA-256 at 100,000 iterations and keeps the guard at the supported maximum.
- Rewords the generic account setup failure so it no longer incorrectly claims the WhatsApp session must be reverified.
- Source commit: `bcc8ecf9244e22e62ab918a679769e72bfcf47fe`.
- Static audit: 63 unique member-page DOM IDs; 47 member-script references; all references resolve; no duplicate member-page IDs.
- Web Crypto PBKDF2 100,000-iteration runtime check succeeded in the available Cloudflare execution environment.
- Worker version: **65**; version ID: `12b707b6-5165-4046-8f8b-cab227d000b3`.
- Deployment ID: `1cf5507e-e2ae-4f2e-ae91-ef5c60c51d4d`; Cloudflare deployment readback confirms **100%** traffic on v65.
- Existing `DB` and `ADMIN_ID` bindings remain attached. Post-deployment D1 readback reports one active participant, zero member accounts and zero invoices, with zero database rows written by the audit.
- Static audit: 63 unique member-page element IDs; 47 member-script DOM references; all references resolve. PBKDF2 100,000-iteration runtime check succeeded.
- A real participant password submission is still needed to confirm the final browser-to-production-D1 journey; the audit does not create an account using a placeholder password. See `docs/PRODUCTION_AUDIT_ACCOUNT_REGISTRATION_V65.md`.


## Latest production release — Worker v67 (2 December 2026)

- Repository: `aryaandrayugabali01-hue/2027`, branch `main`.
- Source: `worker/src/index.js`.
- Source commit: `f53bd2f9f3509e49452c9ad5e134e46df9a6ca28`.
- Worker: `global-distribution-2027`.
- Worker version: **67**; version ID: `7ecc572f-ad0d-4c92-9a7b-272491bb54e3`.
- Deployment ID: `447dc5bd-2c22-4c8f-81f2-1a6ac0ccb66c`; Cloudflare readback confirms **100%** traffic on v67.
- The Home **Login Akun** button now follows the same verified, password-unlocked member session as Profile. It is hidden after successful login and after a valid password-verified session is restored on page load. The account-creation and unverified-member prompts remain governed by the existing three-group eligibility state.
- The Invoice page now follows the supplied **Reward Activation Dashboard / Digital Shipping Invoice** reference: branded header, invoice number, metadata, asset status, reward details with image, quantity/value, activation fee, total and large activation action.
- The catalogue reward value is carried as a read-only display field in invoice creation/history responses so historical invoices can show the value even when opened from Profile. It is informational only and is not included in the total.
- The total continues to use only `payments.fee` (admin/activation fee). QRIS remains an illustration and continues to display **ILUSTRASI QRIS – BELUM UNTUK PEMBAYARAN**. The existing confirmation endpoint, manual Admin review, status transitions, payment formula and database schema are unchanged.
- Cloudflare version readback confirms the existing D1 `DB` binding and `ADMIN_ID` secret-text binding remain attached. No new Worker, database, domain or repository was created.
- Static checks passed: Worker source syntax, embedded member JavaScript syntax, responsive invoice CSS structure, unique invoice section/style block, retained payment-action IDs, and fee-only invoice total.
- Live visual acceptance in a physical Android browser remains to be completed by the user; external page inspection was inaccessible from the deployment validation environment.

See [production audit — Home login and invoice v67](../docs/PRODUCTION_AUDIT_HOME_INVOICE_V67.md).


## Latest production release — Worker v68 (2 December 2026)

- Repository: `aryaandrayugabali01-hue/2027`, branch `main`.
- Source: `worker/src/index.js`.
- Source commit: `ca48931e5792a6b6116770fbabe90eb2646ab95b`.
- Worker: `global-distribution-2027`.
- Worker version: **68**; version ID: `1bb5ea68-1d4e-4adf-a2b4-86c008e748e1`.
- Deployment ID: `aff94e75-4e32-4d33-b15a-7b887b1c784a`; Cloudflare deployment readback confirms **100%** traffic on v68.
- Removed the participant WhatsApp number, Reference ID, account-status label and duplicate eligibility message from the Gifts page only.
- Home and Profile identity/status summaries remain intact. Gift-selection eligibility checks, account/login, invoice/payment workflow, APIs and database behavior remain unchanged.
- Static verification: zero remaining `giftMemberSummary` / `giftEligibilityMsg` references; Home/Profile renderers and existing selection/API markers remain present.
- Cloudflare readback confirms the existing D1 `DB` and `ADMIN_ID` secret-text bindings remain attached. No D1 migration or database write was performed.
- Physical Android browser visual acceptance remains pending.

See [production audit — Gifts page identity removal v68](../docs/PRODUCTION_AUDIT_GIFT_IDENTITY_HIDDEN_V68.md).


## Latest production release — Worker v75 (2 December 2026)

- Worker: `global-distribution-2027`; version **75**, version ID `159c1e37-e0cb-49e1-9b32-cbbd72363646`.
- Deployment ID: `d5a7cb72-58b6-4f9b-a8d4-9558115374dc`; Cloudflare readback confirms **100%** traffic on v75.
- Source commit: `3542d8d868564109f4ecc9f3e66377a03d14148f`.
- Existing member accounts without a saved Reference ID can now complete the value from Home. The form and guidance appear after session restore/login detects an empty account field. The user re-enters the registered WhatsApp and Reference ID, then verifies the existing password; the existing password endpoint stores the ID one time.
- The example `ucok` renders as **Selamat datang Ucok**. Pending-review/approved transaction locks are not changed by saving the ID.
- The current D1 `DB` and `ADMIN_ID` secret-text bindings remain attached. No new Worker, database, repository or identity system was created.
- Embedded member script and Worker module syntax checks passed. A real Android browser and member password-verification journey remain pending.

See [legacy Reference ID recovery audit — Worker v75](../docs/PRODUCTION_AUDIT_REFERENCE_ID_RECOVERY_V75.md).

## Latest production identity-consistency release — Worker v76 (2 December 2026)

- Worker `global-distribution-2027`, version **76**, deployed to **100% production traffic**.
- Version ID: `0e110da7-f4dc-409f-a9f3-bc869a3c00d7`.
- Deployment ID: `dde0a608-424b-4ec7-a93d-e1d83b89e6b5`.
- Source commit: `8393baf35bed86d5ef5522da34c68797853b4738`.
- Fixed the mismatch between a browser-cached Reference ID and the server-persisted `member_accounts.reference_id`. The Home greeting now uses only the server-persisted value.
- A legacy account's temporary Reference ID stays available in the recovery form and is submitted with the existing password. The recovery state is completed only after the API returns the saved Reference ID.
- New-account Reference ID creation, participant validation, password verification, eligibility, transaction locks, invoices, payment flow and Admin permissions are unchanged.
- Existing D1 `DB` binding and secret `ADMIN_ID` binding were confirmed attached after version upload and settings readback.
- Audit: [Reference ID consistency and legacy recovery audit — Worker v76](../docs/PRODUCTION_AUDIT_REFERENCE_ID_CONSISTENCY_V76.md).
- A real participant password recovery and physical Android browser acceptance remain pending.


## Release 81 — Invoice and payment screen separation (2 December 2026)

- Production Worker: `global-distribution-2027`, version **81**.
- Version ID: `4538ad5f-c137-43b8-a079-010d9a26996f`.
- Deployment ID: `52ef9e83-b7fe-45db-842d-d3feea9450e4`, confirmed at **100% traffic**.
- Source commit: `05c50320a9ce5628f7a70d03641a6f08a137a9a9`.
- The member flow now separates invoice detail from the payment screen. Invoice detail shows the invoice and a **Lanjut ke Pembayaran** action. The dedicated payment screen presents the existing static GoPay Merchant QRIS, invoice amount and manual confirmation action.
- QRIS is no longer rendered inside the invoice-detail container. The merchant label and NMID remain `INKLUSI TEKNOLOGI, Digita` and `ID1026580028854`.
- Existing `POST /api/payments/create` and `POST /api/payments/confirm` endpoints, invoice fee amount, D1 data, Admin manual review and payment status transitions are unchanged.
- Profile invoice history continues to open invoice detail first. The bottom navigation keeps Hadiah active while either the invoice or payment screen is open.
- Static source checks passed for Worker syntax, embedded member-script syntax, unique page/control IDs, QRIS placement, navigation handlers, and unchanged payment API calls.
- Production deployment and the active 100% traffic allocation were confirmed from Cloudflare's deployment API. Live browser/device checkout acceptance remains unverified in this execution environment.


## Latest Home Hero carousel release — Worker v97 (2 December 2026)

- Worker: `global-distribution-2027`; version **97**, version ID `0826fd6d-1766-4a8c-bf6e-6e393ae44ad3`.
- Deployment ID: `6fca2a69-a0d7-4fbf-8e1f-9ba0a951260c`; Cloudflare deployment readback confirms **100%** traffic on v97.
- Replaced the three Home `#heroCarousel` images with `worker/assets/hero/1.webp`, `2.webp` and `3.webp` in that order.
- The source files are WebP: 1.webp 1376 × 768 (110,568 bytes); 2.webp 1376 × 768 (107,936 bytes); 3.webp 1520 × 704 (168,022 bytes).
- The existing carousel markup, slide order, navigation behavior and responsive CSS were retained. The images are embedded in the Worker-generated page as data URIs.
- Cloudflare version readback confirms the existing D1 `DB` binding and `ADMIN_ID` secret-text binding remain attached.
- `worker/src/index.js` was synchronized with the deployed v97 module.
- Audit: [Home Hero image replacement — Worker v97](../docs/PRODUCTION_AUDIT_HOME_HERO_REPLACEMENT_V97.md).
- Physical Android browser visual acceptance remains pending.

## Latest Home testimonial carousel release — Worker v98 (2 December 2026)

- Worker `global-distribution-2027`, version **98**, version ID `3bcee669-c51f-4048-b7fd-dda447f3d234`.
- Deployment ID: `b76d2fdf-93b9-4414-9c22-6f132fffbcb6`; Cloudflare readback confirms **100%** production traffic.
- Added all 20 testimonial names and quotations from the supplied `testimoni.md` immediately above the Home `ALIANSI GLOBAL` heading.
- Automatic rotation interval: 6.5 seconds; manual previous/next arrow controls included.
- Rotation pauses on pointer hover, keyboard focus, and hidden document state. Responsive styling and reduced-motion handling are included.
- Existing D1 `DB` and secret `ADMIN_ID` bindings remain attached. No database or payment behavior changed.
- Source commit: `6ddbda3b08886f9444adf6159753b10b0e241e98`.
- Audit: [Home testimonial carousel — Worker v98](../docs/PRODUCTION_AUDIT_HOME_TESTIMONIALS_V98.md).
- Physical Android visual acceptance remains pending.

## Latest testimonial archive presentation — Worker v99 (2 December 2026)

- Worker `global-distribution-2027`, version **99**, version ID `85c73eee-e396-47a6-8558-b539658465cf`.
- Deployment ID: `ce8a88c7-7259-4bee-8374-97415797a3af`; Cloudflare readback confirms **100%** production traffic.
- Testimonial archive title: `TESTIMONIAL ARCHIVE 2026`.
- Introduction: “Lihat apa kata mereka yang telah menerima distribusi aset pada tahun sebelumnya. Aliansi Provider berkomitmen memberikan apresiasi nyata bagi member setia.”
- Each of the 20 slides displays `RECEIVED DEC 2026`.
- Automatic rotation and previous/next arrows are retained.
- Existing D1 `DB` and secret `ADMIN_ID` bindings remain attached; no database or transaction logic changed.
- Source commit: `be84b634b867f5c53e154cd04ac5cc3f47453580`.
- Audit: [Testimonial archive presentation — Worker v99](../docs/PRODUCTION_AUDIT_TESTIMONIAL_ARCHIVE_PRESENTATION_V99.md).
- Physical Android visual acceptance remains pending.

## Latest testimonial visual refinement — Worker v100 (2 December 2026)

- Worker: `global-distribution-2027`, version **100**, version ID `6beab621-789b-425b-8cc7-b45e03db0538`.
- Deployment ID: `cca4bf58-8ac5-4c91-b607-f423f5648468`; Cloudflare deployment readback confirms **100%** production traffic.
- Removed the outer testimonial section border/frame and shadow, the slide outline, and the author divider line.
- Refined the visual treatment with a transparent section surface, restrained obsidian/gold gradients, cleaner title and body typography, improved spacing, frameless date/count badges, and softer carousel controls.
- Preserved all 20 testimonials, `TESTIMONIAL ARCHIVE 2026`, the requested introduction, and one `RECEIVED DEC 2026` badge per slide.
- Automatic rotation, pause behavior, previous/next navigation, responsive layout and reduced-motion support remain intact.
- Existing D1 `DB` and secret `ADMIN_ID` bindings remain attached. No database, API, participant, invoice, payment, QRIS or Admin behavior changed.
- Source commit: `644fa0d1470a3a3b09297ca9458024d76c24c640`.
- Audit: [Testimonial visual refinement — Worker v100](../docs/PRODUCTION_AUDIT_TESTIMONIAL_VISUAL_V100.md).
- Physical Android browser visual acceptance remains pending.



## Latest Home claim timeline and 3D ambience — Worker v107 (3 December 2026)

- Worker: `global-distribution-2027`; version **107**, version ID `a0f78d9e-d31d-4985-9290-09cfedcf2fa9`.
- Deployment ID: `6aa9cd12-4615-41a8-909f-d63d29bc7dbf`; Cloudflare readback confirms **100%** production traffic.
- Source commit: `f556ffac32db041c457c5eab539e0296cea9129b`.
- Added four vertical claim timeline cards below the Home hero/primary CTA and before the testimonial archive.
- Added namespaced, lightweight CSS 3D gift-box, star and fireworks ambience. No Three.js/WebGL dependency or render loop was added.
- The existing `Cek Hadiah Saya` primary CTA remains directly below the hero.
- The header profile icon is aligned at the upper-right and opens the existing Home `Selamat Datang` modal.
- Participant verification, account/password, session restoration, reward selection eligibility, APIs, D1 schema/data, invoices, payment review and Admin permissions remain unchanged.
- Cloudflare readback confirms the existing D1 `DB` and `ADMIN_ID` secret-text bindings remain attached.
- The active Cloudflare zone and Worker Domain readbacks confirm both `kado2027.my.id` and `www.kado2027.my.id` are enabled on the existing production Worker.
- Cloudflare readback confirms active certificates and proxied DNS records for both hostnames. Always Use HTTPS is enabled. Direct public browser rendering and physical Android visual acceptance remain pending.
- Audit: [Home claim timeline and lightweight 3D ambience — Worker v107](../docs/PRODUCTION_AUDIT_HOME_CLAIM_FLOW_V107.md).


## Home New Year 3D ambient animation — Worker v109

- Existing Worker: `global-distribution-2027`; production deployment ID: `a961f61b-8501-4442-a509-03eb5ca821cc`.
- Worker version ID: `0920f79f-5eb1-4f52-90a2-b1cd81730849`; deployed at **100%** traffic.
- Expanded the Home ambient scene with CSS 3D-style floating gift boxes, two animated trumpets, two radial particle-firework bursts, 16 falling confetti pieces, and the starfield.
- Added pointer and scroll parallax. The scene remains decorative and does not intercept clicks or touch interaction.
- Mobile styling lowers visual intensity, reduces confetti density and scales the trumpet artwork. `prefers-reduced-motion` disables continuous movement.
- The implementation uses CSS transforms and a small pointer/scroll handler. It adds no Three.js/WebGL dependency or external script.
- The Home CTA, profile modal, claim timeline, authentication, member validation, catalog eligibility, invoice/payment workflow, API routes, D1 schema/data and Admin permissions are unchanged.
- Cloudflare upload readback confirmed the existing `DB` D1 and `ADMIN_ID` secret-text bindings remained attached.
- Browser screenshot and physical Android visual acceptance remain pending.
- Audit: [Home New Year 3D ambient animation — Worker v109](../docs/PRODUCTION_AUDIT_HOME_3D_ANIMATION_V109.md).
