# Test Report

**Evidence status:** The results below are the latest actual command outputs recorded in the Code0 development session on 2026-12-20. They were not rerun as part of this documentation update.

## Automated results

| Area | Command (run from folder) | Actual result |
|---|---|---|
| Frontend | `client`: `npm test` | **Passed:** 13 tests across 5 test files (`Login`, `Sidebar`, `Dashboard`, `Incidents`, and `DeploymentDetail`). |
| Frontend production build | `client`: `npm run build` | **Succeeded.** Vite emitted a bundle-size warning: the minified JavaScript bundle was about 732.76 kB, above the 500 kB advisory threshold. |
| Backend | `server`: `npm test` | **Partial pass:** 26 tests passed and 1 failed. The remaining failure is detailed below; the suite is not fully green. |

### Unresolved backend failure

The test `unknown routes return a JSON 404` requests unauthenticated `GET /api/nothing` and expects HTTP 404. The actual response is HTTP 401 because API authentication middleware handles the request first. This mismatch was present in the recorded run and was not changed as part of the assessment features.

### Test environment and dependency notes

- Backend tests use `mongodb-memory-server`, not the configured application database. The test setup requests an x64 MongoDB binary on Windows ARM64. Its initial download timed out; a later run used the cached binary. A first download may take time or be blocked by network policy.
- A prior frontend dependency-install output reported **8 audit advisories** (4 moderate, 1 high, 3 critical). No audit fix was run, and the advisories have not been independently re-audited here; do not describe them as resolved.

## Manual checks

No Postman, manual-browser, or responsive-width results were recorded in the latest verification. These remain **unverified**, not passed:

- [ ] Health, registration/login, and authenticated profile flow
- [ ] Role-specific resource, deployment, and incident operations
- [ ] UI behavior at mobile widths and in a real browser
- [ ] Screenshot/demo capture
