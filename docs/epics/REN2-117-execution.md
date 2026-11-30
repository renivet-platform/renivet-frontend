# REN2-117 V8 execution record

## Run baseline

- Parent: [REN2-117](https://linear.app/renivet/issue/REN2-117/w1w2-v8-replace-current-frontend-designs-and-connect-real-backend-apis)
- Activation: direct owner command received 2026-11-29.
- Repository: `renivet-frontend`
- Branch: `epic/REN2-117-v8-w1-w2`
- Base: `origin/main` at `017e69c80e0555407177c55bab3dea252b323f5e` (fetched 2026-11-29)
- Current child: REN2-123, W2 taxonomy and category management. REN2-119 and REN2-120 implementation is committed with live-provider/security acceptance pending.
- No code changes, branch changes, or deletions were made in other repositories at activation.

## Approved design authority

- V8 Phase 9.2 Unified Auth and the current V8 source package at `C:/Renivet/design-reference/renivet-v8/` control W1/W2 visual and interaction work.
- Versioned handoff: [RENIVET W1/W2 V8 Phase 9.2 Design Handoff — v1](https://linear.app/renivet/document/renivet-w1w2-v8-phase-92-design-handoff-v1-6fe8b5ad3123).
- Handoff manifest SHA-256: `97babee1a08ed904e2d7fb5bbc4c7c7e96ec69af6f0aade7a959ad5d2d0223c6`.
- The former 17 November prototype and previous issue attachments remain historical provenance; they are not the current W1/W2 authority.
- Preserve current backend/API behavior, generated types, route access, tenant isolation and feature gates while changing presentation.

## Planned issue sequence

| Sequence | Issue | Slice | Repository | Current gate |
|---:|---|---|---|---|
| 1 | REN2-118 | Shared V8 design system and responsive layouts | frontend | Eligible |
| 2 | REN2-129 | W1 verified-email OTP sign-in API | backend | After REN2-22/23; branch pushed; provider verification pending |
| 3 | REN2-130 | Final registration consent/evidence policy | owner/product/privacy decision | Does not block controlled-development UX; release gate |
| 4 | REN2-119 | W1 unified mobile/email authentication | frontend | After 118/129; provisional registration notice authorized |
| 5 | REN2-120 | W1 identity, membership, roles and permissions | frontend | After 119; backend prerequisites REN2-26/27 are on main |
| 6 | REN2-121 | W2 public brand onboarding and application draft | frontend, backend only if API gap is verified | After 120; REN2-53/55 are on backend main |
| 7 | REN2-122 | W2 application review, documents and bank verification | frontend, backend only if API gap is verified | Blocked by REN2-108 retention/asset policy |
| 8 | REN2-123 | W2 taxonomy and category management | frontend | After 120; verify REN2-56/58/59 on backend main |
| 9 | REN2-124 | W2 product creation, variants and revisions | frontend | After 123; REN2-60/61/62/63/70/71/73 on backend main |
| 10 | REN2-125 | W2 pricing, media and sustainability | frontend | After 124; REN2-64–69 on backend main |
| 11 | REN2-126 | W2 bulk imports and recovery | frontend, backend only if API gap is verified | Blocked by REN2-44; REN2-76/79 on backend main |
| 12 | REN2-127 | W2 inventory and reconciliation | frontend | After 126; REN2-83/87/88 on backend main; do not enable inventory gates |
| 13 | REN2-128 | Integrated functional, security and visual acceptance | all changed runtime repos | Waits for 118–127 and REN2-102/103/104/107 |

## Preflight risks and boundaries

- Epic governance PRs are merged: Engineering OS #20, frontend #25, backend #49, Python services #19. Current `origin/main` `AGENTS.md` files in the relevant runtime/OS repositories contain the opt-in protocol.
- REN2-108 remains Todo and blocks the document/evidence/bank review slice. Do not invent retention, signed-asset access or legal-hold rules.
- REN2-44 remains Todo and blocks the canonical import-engine slice. Do not fabricate unsupported import operations.
- REN2-130 tracks final registration consent wording, evidence, and retention for public launch. Owner authorized provisional development copy; do not infer persistent evidence or a retention period.
- REN2-102, REN2-103, REN2-104 and REN2-107 are open final acceptance/governance prerequisites. No readiness claim until evidence is complete.
- Engineering OS has no `origin/staging` ref. A local untracked `renivet-staging.dump` was observed and preserved.
- Frontend/backend staging refs have different histories from main but their checked-out trees match main at preflight; no staging commits or working files were discarded.
- Existing untracked files in the original frontend/backend/Engineering OS worktrees remain untouched. This implementation uses a separate frontend worktree.
- Python services will be excluded unless issue-level inspection demonstrates that a dependency belongs there. W3–W6, migrations on existing databases, deployments, merges and changes to security controls are excluded.

## Child evidence log

| Issue | Commit | Validation | State |
|---|---|---|---|
| REN2-118 | `e08b223819083bc9d2eb522e61309cfb421c9c1b`, `625f4e54ba916d96868b63328b14cc6ab5a5beb0` | lint/typecheck/tests/build PASS; Playwright shell states and session retry PASS | Shared-shell follow-up is recorded below; API-backed workspace acceptance awaits test environment |
| REN2-129 | `601079455323e068ef91ea6e151f8fbaccddfba9` | lint/typecheck/tests (266 pass, 6 skipped), `api:check` PASS; DB/Redis integration NOT EXECUTED | In progress; backend branch pushed |
| REN2-119 | `faa55d4e22a7b6fc92b881d90f048142033c7a26`, `bdaee95fd40595107e12b3e48a5b14a57d6a0296` | lint/typecheck/tests/build and API contract checks PASS; Playwright desktop/mobile PASS | In progress; provider/session evidence pending |
| REN2-120 | `191bd94` | lint/typecheck/tests (132/132)/build PASS; removed stale unsupported-invitation messaging | In progress; security/responsive acceptance pending |

### REN2-118 validation — 2026-11-29

- `npm ci` — PASS; 175 packages installed, npm audit reported 0 vulnerabilities.
- `npm run lint` — PASS.
- `npm run typecheck` — PASS. One concurrent run briefly raced `next build` while `.next/types` was regenerated; the sequential rerun after build passed.
- `npm test` — PASS, 130/130 tests.
- `npm run build` — PASS, optimized Next.js production build.
- Playwright CLI against the production build — PASS for shell render at 1440×900, 390×844 and 320×740; document horizontal-overflow check returned `false` at 390px and 320px. Mobile drawer opened, Shift+Tab wrapped to the final drawer link, and Escape closed it and restored focus to the menu button.
- Backend was not running: `/api/auth/session` returned 503. Protected operations content remained hidden and the explicit unavailable state was rendered. No test session or authorization bypass was used. Playwright reported CSS-preload warnings from the generated Next.js output; no browser-side application exception was observed.

#### Browser evidence

![Operations shell at desktop width](evidence/REN2-118-operations-desktop.png)

![Operations shell at mobile width](evidence/REN2-118-operations-mobile.png)

![Keyboard-accessible mobile navigation drawer](evidence/REN2-118-operations-mobile-menu.png)

### REN2-119 validation - 2026-11-29 (implementation in progress)

- Existing email/password registration and phone OTP flows remain connected through typed APIs. Email OTP sign-in is implemented against the purpose-bound `email_login` API in REN2-129. No mocked success or session was added.
- Customer authentication uses the V8 Phase 9.2 editorial shell. Email registration displays owner-authorized provisional account-use copy for controlled development. The UI and API do not claim to persist consent evidence or define retention.
- Lint, typecheck, frontend tests (131/131 at this commit), production build, generated API contract tests, and desktop/mobile Playwright layout checks PASS. Screenshots are recorded below.
- Provider-backed OTP delivery, real session creation, replay/rate-limit integration, and destination preservation remain NOT EXECUTED pending the isolated test environment and test procedure the owner will provide after implementation.

#### Browser evidence

![V8 customer sign-in at desktop width](evidence/REN2-119-sign-in-desktop.png)

![V8 customer sign-in at mobile width](evidence/REN2-119-sign-in-mobile.png)

![V8 email OTP sign-in at desktop width](evidence/REN2-119-email-otp-desktop.png)

![V8 email OTP sign-in at mobile width](evidence/REN2-119-email-otp-mobile.png)

### REN2-129 backend validation - 2026-11-29

- Purpose-bound email-login OTP issue/verify contract added to OpenAPI, generated types, backend implementation and the local Postman collection. Existing verified accounts only; no schema migration.
- Lint, typecheck, backend tests (266 passed; 6 skipped), and `npm run api:check` PASS.
- Disposable PostgreSQL/Redis integration NOT EXECUTED because no isolated service environment was configured; no shared Docker data was touched. Live provider delivery/session acceptance NOT EXECUTED.

### REN2-119 email OTP integration - 2026-11-29

- Real email OTP challenge and verification wired through the branch-aligned backend contract; email/password and phone OTP paths remain available. No mocked success/session was added. Owner authorized a provisional account-use notice for controlled-development registration; final policy is tracked in REN2-130 and is not shown as a customer-facing blocker.
- Lint, typecheck, full frontend tests (131/131), production build, typed API contract tests and desktop/mobile Playwright layout checks PASS. Mobile viewport 390px had no horizontal overflow.
- Backend/provider unavailable to the browser, so challenge delivery, verified session, replay/rate-limit and live destination preservation remain NOT EXECUTED.

#### Updated browser evidence

![V8 email OTP sign-in at desktop width](evidence/REN2-119-email-otp-desktop.png)

![V8 email OTP sign-in at mobile width](evidence/REN2-119-email-otp-mobile.png)

- Registration now shows the owner-authorized provisional account-use notice. The existing API accepts email/password and starts verification; no consent-evidence persistence or retention period is claimed.

### REN2-120 validation - 2026-11-29 (incremental)

- Removed the stale customer-facing notice claiming invitation APIs were not connected; the real team page uses the existing server-authorized list/invite/revoke APIs. Updated its 404 message to avoid exposing internal implementation status.
- Added provisional account-use copy for controlled-development registration and regression assertions that internal policy/dependency status is not presented as a UX blocker.
- `npm run lint`, `npm run typecheck`, `npm test` (132/132), and `npm run build` PASS. Live member/invitation API and cross-brand negative tests await the owner-provided isolated test environment.


### REN2-118 session recovery follow-up - 2026-11-29

- A live Playwright pass found internal backend-connection wording and no recovery action in the unavailable-session shell. The shell now gives a user-level retry and a sign-in link that preserves the requested destination; the privileged workspace remains hidden until session verification succeeds.
- Playwright at 1440x900 and 390x844 verified the unavailable state and retry request. The same-origin session endpoint returned 503 because the backend/test environment is not yet available. The UI remained fail-closed, retry made a new request, and the 390px layout had no horizontal overflow. No browser-side application exception was observed.
- Screenshots: `evidence/REN2-118-session-recovery-desktop.png` and `evidence/REN2-118-session-recovery-mobile.png`. These document the safe session-unavailable state; they are not taxonomy feature screenshots.
- Lint, typecheck, full frontend tests (136 passed), production build, and `git diff --check` PASS.
- REN2-123 taxonomy data/interaction acceptance remains unverified in browser until the owner-provided isolated backend environment is available. Existing backend/API contracts and the no-mock rule remain in force.


### REN2-117 UX language sweep - 2026-11-29

- Removed internal service/contract/policy status panels and inert disabled forms from customer privacy pages and placeholder admin modules. The pages now use account/Operations navigation and do not imply that a preference, request, bank review or inventory decision was saved.
- Operations home no longer describes planned work as a pending contract or displays internal approval status. Real service failures still offer retry; session, role and server authorization behavior is unchanged.
- Added a regression test covering internal blocker copy and inert placeholder controls. Full frontend tests (143/143), lint, typecheck, production build and `git diff --check` PASS. Impeccable detection returned no findings on the edited screens.
- This copy cleanup does not implement missing bank, privacy-request, inventory-exception or audit APIs. Sensitive evidence policy (REN2-108) and canonical import engine (REN2-44) remain engineering dependencies; no data action is represented as complete in the UI.


### REN2-124 typed measurement field follow-up - 2026-11-29

- Category reads now include each schema rule's canonical `unitCode` on list and exact-version endpoints. Frontend measurement inputs accept numeric values in that canonical unit and preserve the backend's typed measurement payload.
- Backend commit `662a666`; frontend commit pending. No schema migration, new endpoint, or authorization behavior was added. The OpenAPI extension is constrained by an explicit traceability allowlist and test.
- Backend lint/typecheck, 267 tests (6 skipped), `api:check`, OpenAPI/Postman drift and W2 traceability PASS. Frontend 144 tests, lint, typecheck, production build and `git diff --check` PASS.
- PostgreSQL/service integration and authenticated browser checks remain NOT EXECUTED pending the owner-provided isolated test environment.

### REN2-117 catalogue review implementation - 2026-11-30

- Created a disposable PostgreSQL database and Redis instance on loopback-only ports. Migrations and the guarded synthetic five-role seed completed without touching the existing local services or volumes. Password sign-in uses the real session endpoint and HTTPS same-origin CSRF validation.
- Added the authorised catalogue review read endpoint with catalogue-wide totals, approved-brand filtering, search, status filtering, bounded pagination, deterministic sorting, category, SKU count, and permission-scoped authoritative available-to-sell values. Existing pending-revision review detail and maker-checker decision routes remain unchanged.
- Replaced the quality queue surface with the V8 catalogue-review table controls. Columns, saved views, filters, sorting, selection, CSV export, responsive states, empty/error/retry states, and product review links use real backend records.
- Authenticated Playwright checks passed at 1440px and 390px. The reviewer session recovered through the actual frontend proxy, the catalogue endpoint returned 200 with real seeded rows, and Columns/Saved views interactions were exercised. Evidence is in `C:/Renivet/_tmp/ren2-117-authenticated/catalogue-review-1440.png` and `catalogue-review-390.png`.
- Frontend lint, typecheck, tests (145/145), build, backend build, disposable-seed test, `api:check`, Postman/OpenAPI drift and W2 traceability all PASS. `git diff --check` PASS.
- The full W1/W2 programme is not activation-ready. REN2-108, REN2-44 and final acceptance/governance issues remain external dependencies. This slice is ready for review on the epic branch and does not merge or deploy.
