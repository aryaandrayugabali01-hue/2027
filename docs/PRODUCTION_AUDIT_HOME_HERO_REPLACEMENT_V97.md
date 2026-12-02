# Production Audit — Home Hero Image Replacement

Date: 2 December 2026

## Change

- Replaced the three Home `#heroCarousel` image sources with the uploaded assets in `worker/assets/hero/`.
- Slide order: `1.webp`, `2.webp`, `3.webp`.
- Kept the existing carousel markup, slide order, navigation controls, transition behavior, and CSS layout.
- Embedded the repository WebP files directly in the existing Worker-generated Home HTML as data URIs.

## Source asset verification

| File | Format | Dimensions | Size |
|---|---|---:|---:|
| `1.webp` | WebP | 1376 × 768 px | 110,568 bytes |
| `2.webp` | WebP | 1376 × 768 px | 107,936 bytes |
| `3.webp` | WebP | 1520 × 704 px | 168,022 bytes |

## Production deployment

- Worker: `global-distribution-2027`
- Version: 97
- Version ID: `0826fd6d-1766-4a8c-bf6e-6e393ae44ad3`
- Deployment ID: `6fca2a69-a0d7-4fbf-8e1f-9ba0a951260c`
- Traffic: 100%
- Existing bindings verified: `DB` (D1), `ADMIN_ID` (secret_text)
- Updated source: `worker/src/index.js`
- Source synchronization commit: `8dfe067dc2a3487ce0ce02a838811807a217354e`

## Scope

No database, participant, account, invoice, payment, QRIS, Admin authorization, or business-rule changes were made.

Visual verification on a physical Android device remains pending.