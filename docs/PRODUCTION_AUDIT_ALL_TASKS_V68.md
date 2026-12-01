# Production audit — All requested Kado 2027 tasks (Worker v68)

Date: 2 December 2026

## Executive result

- Existing Worker `global-distribution-2027`: **v68, 100% traffic**.
- Source: `worker/src/index.js`; source commit `ca48931e5792a6b6116770fbabe90eb2646ab95b`.
- Existing D1 database and Admin secret bindings are still attached.
- All 18 structural/source checks listed below passed.
- Read-only D1 checks passed without database writes.
- UI implementation is present in production source. Physical Android visual acceptance and the custom domain remain outstanding.
- One high-priority Admin credential exposure risk was found in public project documentation.

## Task-by-task status

| Requested work | Audit result | Evidence / outstanding check |
|---|---|---|
| Home hero carousel appears only on Home | Implemented | Three slides and three images are inside `#home`; carousel ratio is 1.72:1. |
| Welcome panel compact and without outer frame | Implemented in current source | `.home-welcome-card` uses transparent background, no border and no outer shadow. |
| Aliansi Global logos arranged in three columns | Implemented | 39 generated logo tiles; CSS grid uses three columns and individual tile styling. |
| Remove bell and hamburger from header | Implemented in source | A scoped mask covers the icons baked into the header artwork. |
| Bottom navigation and 3D treatment | Implemented in source | Three fixed Home/Hadiah/Profile tabs, safe-area spacing and raised active state. 3D styles exist for member and Admin surfaces. |
| Success verification gift animation | Implemented in source | Gift lid/light animate for 3 seconds; trumpets enter from both sides near 2.78 seconds; success title and action appear at the end. |
| Three member access groups | Implemented | Unverified visitors can view only; verified participants without accounts are directed to create one; members with accounts require password-verified sessions and server eligibility for selection. |
| Profile registration button | Implemented | `Buat Akun` is present below Login and is bound to the existing registration flow. |
| Hide Login after successful login | Implemented | Home/Profile entry buttons are hidden after the password-verified session is active. |
| Invoice redesigned to match shipping reference | Implemented in source | Branded invoice, metadata, reward detail/value, activation fee, total and confirmation action are present. |
| Fee-only payment and QRIS disclaimer | Preserved | Invoice displays `payments.fee`; reward value is informational; QRIS states it is an illustration and not for payment. |
| Product images filled and improved | Database coverage verified | 27/27 rewards have non-empty image URLs and 27 distinct URLs. Sequential fallbacks and product-specific SVG fallback are present. Remote CDN response and Android rendering of every image remain unverified. |
| Remove member details only from Gifts page | Implemented and deployed | Gifts identity/status containers are absent. Home and Profile summaries remain present. |
| `kado2027.my.id` custom domain | **Pending** | Cloudflare account lookup returned no zone for the domain and no Worker custom-domain attachment. Domain registration status and registrar/nameserver configuration are **not yet known**. |

## Structural source checks

All **18/18** checks passed:

1. Embedded member JavaScript parses.
2. User-page element IDs are unique and direct app DOM references resolve.
3. The Home carousel has three slides and three images and is nested before the Gifts section.
4. Carousel aspect ratio is 1.72:1.
5. Home welcome card has no outer frame.
6. Header bell/menu mask exists.
7. 3D styles exist for member and Admin surfaces.
8. Bottom navigation is fixed and has three tabs.
9. Aliansi Global generates 39 tiles in three columns.
10. Gift reveal duration is three seconds.
11. Both trumpet animations enter from opposite sides.
12. Three member access states are represented.
13. Server-side payment creation checks the authenticated session.
14. Profile Create Account button and handler are present.
15. Home/Profile login controls hide after password authentication.
16. Gifts page identity/status summary containers are absent.
17. Invoice displays the fee separately from catalogue reward value.
18. QRIS warning remains present.

## Read-only production D1 checks

- Rewards: **27**.
- Rewards with non-empty image URL: **27**.
- Distinct image URLs: **27**.
- QRIS display slots: **27**.
- Active registered participant count: **1**.
- Member account count: **1**.
- Payment/invoice record count: **1**; current status aggregate contains one `unpaid` record.
- Invalid payment fee rows compared with each reward's `admin_fee`: **0**.
- Reward numbers outside 1–27: **0**.
- The legacy `worker_deploy_staging` table exists but contains **0 rows**.
- D1 query metadata confirms `rows_written=0` and `changed_db=false`.

No participant phone number, account password or invoice identifier is included in this audit.

## Production deployment and bindings

- Worker: `global-distribution-2027`.
- Version: **68**.
- Version ID: `1bb5ea68-1d4e-4adf-a2b4-86c008e748e1`.
- Deployment ID: `aff94e75-4e32-4d33-b15a-7b887b1c784a`.
- Active traffic readback: **100% on v68**.
- Existing D1 binding `DB` and secret-text binding `ADMIN_ID` remain attached.
- No new Worker, repository or database was created.

## Open findings and risk register

### P1 — Admin credential exposure

The GitHub repository is public. The current public Worker README documents a static Admin ID as the sole Admin credential, and the Admin API compares the supplied `X-Admin-ID` header against the `ADMIN_ID` secret. Treat that documented value as exposed until it is rotated. The Admin page is publicly reachable and the documented model does not include Cloudflare Access, MFA or a second authentication factor.

No credential rotation or authorization redesign was performed in this presentation/system audit because the project's change-control document freezes Admin authentication and permissions. This requires an explicitly approved security change.

### P2 — Custom domain is not attached

Cloudflare returned no `kado2027.my.id` zone in the connected account and no Worker custom-domain record for that hostname. Whether the domain has been registered and which nameservers currently serve it are **not yet known**. The `workers.dev` Worker deployment is active; the custom domain is a separate incomplete deployment step.

### P2 — Final Android/browser acceptance remains pending

The source and Cloudflare deployment are verified, but a real Android run has not been performed in this audit. In particular, confirm:
- visual match and spacing on the target Android viewport;
- all 27 product photos load or fall back cleanly;
- the success animation timing and reduced-motion behavior;
- login, account creation, selection and invoice screens after a real member session.

The current inspection environment could not fetch the public Worker pages directly. This is an inspection limitation, not evidence that the production Worker is down.

## Audit decision

The requested UI and member-flow changes are present in source and the current Worker deployment. The Gifts-only identity removal is deployed. The outstanding work is the custom domain, physical Android acceptance, and the P1 Admin credential exposure. Those outstanding items are recorded separately from the completed UI tasks.
