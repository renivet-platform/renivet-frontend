# REN2-177 cross-repository contract check

The frontend workflow compares its checked-in OpenAPI snapshot to `openapi/renivet.openapi.json` from the latest `main` of the private backend repository. It runs on frontend pull requests, main pushes, a daily schedule and manual dispatch; scheduled runs detect backend changes that occur without a frontend commit. The log records the backend commit checked. The comparison parses both JSON documents and rejects any semantic difference; object-key order and whitespace are ignored. The test suite deliberately changes an operation ID and checks that the comparison fails, and also checks that a missing source fails closed.

## Least-privilege setup

The standard `GITHUB_TOKEN` cannot read another private repository. The frontend repository needs an Actions secret named `RENIVET_BACKEND_CONTRACT_READ_TOKEN`: use a fine-grained GitHub token limited to **only** `renivet-platform/renivet-backend`, with **Contents: Read-only** and no write permissions. Set an expiry and rotate it through repository settings. Store only the token as the secret; never commit it, put it in a URL or print it. Do not use a personal broad-scope token. Both checkout steps disable persisted credentials, and backend source is read as data, not executed. The workflow has `contents: read` only and does not use `pull_request_target`.

The cross-repository job fails when the secret is missing, expired, lacks access or is withheld for an untrusted fork. It must not be treated as passed or skipped in those cases. For cross-repository fork contributions, use an owner-controlled branch with the same reviewed changes and run the check there; never expose secrets to fork code.

## Refresh and scope

If a legitimate backend contract changes, update the frontend snapshot and regenerate types using `npm run api:types`; review the API compatibility changes and rerun this check against backend `main`. The comparison does not assert that backend `main` implements candidate-only W3 routes, prove runtime authorization, or replace W3 endpoint acceptance tests. Those tests remain with their owning implementation tasks and REN2-173; W3-G08 remains open.
