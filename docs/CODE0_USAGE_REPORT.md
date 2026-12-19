# Code0 Usage Report

Extension: https://marketplace.visualstudio.com/items?itemName=frigga.code0

Project notes state that the initial code draft was written in a Claude chat session, not by Code0. This report covers later, genuine Code0-assisted assessment work only. Activity summaries below paraphrase the actual requests; they are not presented as verbatim prompts.

**Important owner-verification note:** the recorded history contains Code0's own file inspections and command results, but does not establish which checks the project owner personally repeated. The owner must complete each independent-verification field below before submitting this report. Code0's tests must not be described as owner-run checks.

## Activity 1 — Frontend automated test setup

| Item | Recorded details |
|---|---|
| Request summary | Set up frontend-only Vitest, React Testing Library and jsdom tests for existing login, navigation and dashboard behavior. |
| What Code0 helped with | Inspected the existing client, installed Node.js 18-compatible test dependencies, added Vitest setup and UI tests, and kept backend/Gemini code out of scope. |
| Code0 verification and outcome | `client`: `npm test` passed 7 tests across 3 files; `npm run build` succeeded with a warning that the main bundle exceeded 500 kB. Later feature work expanded the frontend suite; see `TEST_REPORT.md` for the latest recorded totals. |
| Independent verification by owner | **Not recorded — owner confirmation required.** Add what you personally inspected or reran, or state that you did not independently verify it. |
| Remaining limitation | The production build still emits a bundle-size warning. A dependency installation reported audit advisories; no audit fix was run. |

## Activity 2 — Incident lifecycle and linked-record integrity

| Item | Recorded details |
|---|---|
| Request summary | Preserve working behavior while hardening incident resolution/reopening and preventing deletion of users or resources still referenced by operational records. |
| What Code0 helped with | Updated incident lifecycle handling and regression coverage for resolution timestamps and references; adjusted the test-only MongoMemoryServer setup to request an x64 binary on Windows ARM64. |
| Code0 verification and outcome | The first test run timed out during the MongoDB test-binary download. With the binary cached, the backend suite ran: 25 tests passed and one existing unknown-route test failed because unauthenticated `/api/nothing` returned 401 instead of its expected 404. |
| Independent verification by owner | **Not recorded — owner confirmation required.** Add any files or behaviors you personally reviewed and any checks you personally ran. |
| Remaining limitation | The unknown-route expectation remains unresolved. The initial x64 binary download can be slow or blocked by network policy; Windows security settings were not disabled. |

## Activity 3 — Incident search and filters

| Item | Recorded details |
|---|---|
| Request summary | Add incident search and combinable status, severity, priority and assignee-name filters, with a clear-filters action and existing role permissions preserved. |
| What Code0 helped with | Extended the incident UI and existing list endpoint for an escaped, partial assignee-name filter; added frontend and API regression coverage without adding a user-directory endpoint. |
| Code0 verification and outcome | `client`: 10 tests passed across 4 files and the production build succeeded with a bundle-size warning. `server`: 26 of 27 tests passed, including the new filter test; the remaining failure was the existing 401-versus-404 unknown-route expectation. |
| Independent verification by owner | **Not recorded — owner confirmation required.** Add what you personally verified; do not treat Code0's test output as an independent owner check. |
| Remaining limitation | The backend suite is not fully green because of the unresolved unknown-route test. |

## Activity 4 — Deployment details and history

| Item | Recorded details |
|---|---|
| Request summary | Improve deployment details using the existing endpoint and records; show available timestamps, history and recorded failure notes without inventing production data. |
| What Code0 helped with | Updated the existing detail view to show application metadata and available created/updated/deployed timestamps, retain the status timeline, surface a recorded failure note when present, and show an empty-history state. Added frontend tests; no backend changes were needed. |
| Code0 verification and outcome | Latest recorded `client` run: 13 tests passed across 5 files. `npm run build` succeeded with a bundle-size warning. `server`: 26 of 27 tests passed; the known unknown-route test still expected 404 but received 401. |
| Independent verification by owner | **Not recorded — owner confirmation required.** Add what you personally reviewed or reran, or state that no independent verification was done. |
| Remaining limitation | Backend suite remains partially failing as described in `TEST_REPORT.md`; no screenshots or manual responsive checks were recorded. |

## Before submission

- Replace each owner-verification note only with checks you actually performed.
- Keep any exact prompts, screenshots or additional outputs only if you can retrieve and verify them from your own Code0 history.
- Do not claim that Code0 authored the initial project draft, that manual/Postman checks passed, or that the backend suite passed completely.
