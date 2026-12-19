# Test Report

**Status: not yet executed.** Fill in the results after running the commands yourself. Do not submit claims that were not run.

## Automated (Jest + Supertest) - `cd server && npm test`
Covers: registration (valid, duplicate, invalid email, short password, no admin self-signup), login, JWT protection, `/auth/me`, NoSQL-injection attempt, resource CRUD + filters + invalid ID/enum, viewer/engineer/admin permissions, deployment create/status history/invalid status, incident create/assign/priority/resolve-requires-notes/invalid data/filters, users + activity access, dashboard counts and empty database, monitoring flagged simulated, 404 JSON.

| Date | Command | Result (paste summary) |
|---|---|---|
| | npm test | |

## Postman checklist (record pass/fail)
- [ ] GET /api/health
- [ ] Register -> Login -> save token -> GET /api/auth/me
- [ ] Create resource (engineer) / forbidden (viewer) / delete (admin only)
- [ ] Create deployment, PATCH status, GET detail shows history
- [ ] Create incident, assign, resolve without notes (400), resolve with notes
- [ ] GET /api/dashboard/summary, /analytics, /monitoring
- [ ] Invalid inputs return 422 with field details

## Manual UI checklist
- [ ] Login, logout, expired token redirect | [ ] protected routes | [ ] sidebar by role
- [ ] Resource/deployment/incident forms, filters, pagination, delete confirmation
- [ ] Loading, empty and error states | [ ] responsive layout (mobile width) | [ ] data persists after refresh
