# REN2-117 V8 reproduction evidence

The Phase 9.2 prototype in `C:/Renivet/design-reference/renivet-v8/` remains the authority. The prototype's controls and data fixtures are for reference exploration only. Production pages keep their current server boundaries and use authoritative data.

- [Screen parity register](V8-SCREEN-PARITY-MATRIX.csv)
- [Interaction parity register](V8-INTERACTION-PARITY.csv)

## Captured

The first pass after the correction ran the reference and production Next.js build side by side on separate loopback ports. Playwright used Chrome, identical viewports, device scale 1, loaded fonts and reduced motion. The evidence directory is `C:/Renivet/_tmp/ren2-117-parity-I4RNml/`. Its `capture.json` stores the observed route, state, overflow and computed heading/table styles beside the screenshots.

- 43 reference persona/route views were inventoried. The register includes 67 screen mappings and 705 observed control/state rows. These are initial inventories. Protected runtime controls, unvisited dialog variants and unexercised negative states remain open.
- 71 reference and application pairs were captured. 50 application captures show the session recovery screen. Six-width coverage was run for the selected admin Catalogue review and public customer entry views. Other captured views still need their tablet and mobile state matrix.
- Catalogue review reference interactions exercised include Columns, Saved views, column sorting, page navigation and opening a product review. Inspect `reference-admin-moderation-1440-columns.png`, `reference-admin-moderation-1440-table-views.png`, `reference-admin-moderation-1440-table-sort.png`, `reference-admin-moderation-1440-page.png` and `reference-admin-moderation-1440-open-product.png`.
- Visual diff diagnostics compare raw captures without masks. A reference page paired with session recovery has different content and cannot establish fidelity. No screen was accepted on pixel comparison.

## Open acceptance

The runtime Catalogue review currently reads a first-page pending queue. V8 shows catalogue totals, category and stock columns, column visibility, saved views, filters, sorting, pagination and export. Their scope and data contracts need to be traced before porting these controls. The 17 November styles and prior V8-inspired changes are not acceptance evidence.

The signed-in application run requires explicitly disposable PostgreSQL, Redis and authorised test identities and OTP. Existing services and databases were left alone. No new API persistence, real permission, or maker-checker transition was verified in this pass. Document and bank evidence remain dependent on REN2-108, and canonical imports remain dependent on REN2-44.
