# Frontend authentication API contract snapshot

The NestJS backend is authoritative for authentication routes and behavior. `openapi/renivet-backend.openapi.json` is a consumer snapshot copied from the coordinated `renivet-backend` REN2-117 epic branch at commit `601079455323e068ef91ea6e151f8fbaccddfba9` (2026-11-29). This is a branch-aligned contract update; do not claim it is merged or deployed. Changes come from the backend OpenAPI generator, never hand-edited to make frontend code compile.

Run `npm run api:types` to regenerate `src/generated/renivet-api.d.ts` with pinned `openapi-typescript` 7.13.0. CI regenerates and checks for drift.

The snapshot includes the implemented registration, password session, session inspection/logout, authenticated phone attachment, email OTP sign-in for existing active verified addresses, email/phone verification challenges, password recovery and MFA operations. Email OTP sign-in uses a purpose-bound challenge and creates a first-party session only after verification. Email-only account creation is not included pending the consent/evidence/retention decision in REN2-130. The account page uses the session-bound CSRF proof to attach an Indian mobile number as unverified, then requests and verifies a purpose-bound phone OTP through the same-origin BFF. Provider credentials and OTP delivery remain server-side in NestJS.

`BACKEND_INTERNAL_URL` is server-only and should point to the NestJS `/api/v1` base. `NEXT_PUBLIC_API_BASE_URL` is an existing browser-safe fallback; authentication requests are still routed through same-origin Next.js handlers. Neither setting carries credentials.
