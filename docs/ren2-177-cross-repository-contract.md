# REN2-177 manual cross-repository contract comparison

The owner deferred automated cross-repository comparison and credential setup to W6, tracked in [REN2-184](https://linear.app/renivet/issue/REN2-184/w6-automate-cross-repository-openapi-drift-detection). No new GitHub Action or credential is required by this change.

When reviewing relevant API changes, fetch the backend repository through normal authorized access and compare its `openapi/renivet.openapi.json` from updated `origin/main` with this repository's `openapi/renivet-backend.openapi.json`:

```sh
node scripts/check-backend-contract.mjs <backend-main-openapi.json> openapi/renivet-backend.openapi.json
node --test tests/ren2-177-cross-repo-contract.test.mjs
```

The first command returns a failure for differences or inaccessible inputs. The second checks matching files, a deliberate changed operation, and a missing backend file. Confirm the backend file came from the intended current commit; this tool does not fetch the private repository itself or check future changes automatically. Update the snapshot and regenerate with `npm run api:types` after reviewing a legitimate contract change.

Existing generated-artifact checks and security controls remain unchanged. This comparison does not establish W3 runtime behavior. W3 endpoint Postman acceptance belongs alongside endpoint implementations and integrated verification under REN2-173; W3-G08 remains open.
