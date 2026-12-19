# NexOps - Cloud & DevOps Management Platform

A MERN-stack web app that gives DevOps teams one place to track cloud resources, deployments and incidents, with role-based access, an audit trail, and rule-based troubleshooting guidance.

> **Honest scope notes.** NexOps does **not** integrate with AWS, Azure, GCP or Kubernetes, and does **not** run CI/CD. Resources and deployments are records managed in the app. Monitoring history and availability are **simulated** and labelled as such in the UI. Troubleshooting is a **rule-based** engine, not an external AI.

## Problem and objectives
Ops information is scattered across consoles, chat and spreadsheets. NexOps centralises it so a team can see what exists, what shipped, what is broken, who owns it, and what to check first.

## Features
- JWT authentication; roles **admin / engineer / viewer** (public sign-up can never create admins)
- Cloud resources: CRUD, search, filter by provider/type/environment/status, detail view, delete confirmation
- Deployments: create, status updates with history timeline, search and filters
- Incidents: create/edit, assign engineer, severity, priority, status, resolution notes (required to resolve), history, search and filters
- Dashboard: database-backed KPIs, usage / deployment / severity charts, recent incidents and activity
- Monitoring: health per resource, simulated history charts
- Troubleshooting: rule-based recommendations on resource, deployment, incident and monitoring views
- Activity logs (admin), Team management (admin), Settings (profile, password)

## Tech stack
React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide | Node.js, Express, MongoDB Atlas, Mongoose | bcryptjs, jsonwebtoken, express-validator, Helmet, express-rate-limit, CORS | Jest, Supertest, mongodb-memory-server

## Architecture
```mermaid
flowchart LR
  B[React SPA<br/>Vite + Tailwind] -- "Axios + JWT" --> A[Express API]
  A --> M[Middleware<br/>auth, RBAC, validation, errors]
  M --> C[Controllers] --> S[Services<br/>activity, troubleshooting, monitoring]
  C --> D[(MongoDB<br/>Mongoose models)]
  S --> D
```
Request flow: route -> `protect` (JWT) -> `authorize(roles)` -> validators -> `validate` -> controller -> model/service -> `sendSuccess`; any thrown error goes to the central `errorHandler`.

## Folder structure
```
server/src: config, controllers, models, routes, middleware, validators, services, utils, scripts(seed), tests
client/src: components(common, dashboard, resources, deployments, incidents), layouts, pages, context, hooks, services, routes, utils
docs/: UNDERSTANDING.md, TEST_REPORT.md, CODE0_USAGE_REPORT.md, SUBMISSION_CHECKLIST.md
```

## Database models
| Model | Key fields / relations |
|---|---|
| User | name, email (unique), password (hashed, hidden), role, isActive |
| Resource | name, type, provider, region, environment, status, cpuUsage, memoryUsage, `createdBy -> User`; unique (name, environment) |
| Deployment | applicationName, environment, version, branch, status, deployedAt, `initiatedBy -> User`, history[] |
| Incident | title, description, category, severity, priority, status, `assignedTo -> User`, `relatedResource -> Resource`, `createdBy -> User`, resolutionNotes, history[] |
| ActivityLog | type, description, `user -> User`, entityType, entityId |

## Setup
Requirements: Node 18+, a MongoDB Atlas (or local) database.
```bash
# Backend
cd server && npm install
cp .env.example .env          # then fill in MONGODB_URI and JWT_SECRET
npm run dev                   # http://localhost:5000
npm run seed                  # optional demo data (needs SEED_PASSWORD in .env)

# Frontend (new terminal)
cd client && npm install
npm run dev                   # http://localhost:5173 (proxies /api to :5000)
```
Create the first admin by running the seed script, or register a user and change `role` to `admin` in the database once. After that, admins manage roles in the Team page.

## Testing
```bash
cd server && npm test
```
Uses an in-memory MongoDB, so your Atlas data is untouched (first run downloads a MongoDB binary). See `docs/TEST_REPORT.md` for results and manual/Postman checks.

## API
All routes are under `/api` and return `{ success, message?, data, meta? }`; errors return `{ success:false, message, details? }`. Send `Authorization: Bearer <token>` except for health/register/login.

| Method | Path | Access |
|---|---|---|
| GET | /health | public |
| POST | /auth/register, /auth/login | public |
| GET | /auth/me | any user |
| GET | /users | admin |
| GET | /users/assignable | admin, engineer |
| GET / PATCH | /users/:id | admin, or self (name/password only) |
| DELETE | /users/:id | admin |
| GET | /resources, /resources/:id | any user |
| POST / PATCH | /resources, /resources/:id | admin, engineer |
| DELETE | /resources/:id | admin |
| Deployments | same pattern on /deployments | read: all, write: admin+engineer, delete: admin |
| Incidents | same pattern on /incidents | read: all, write: admin+engineer, delete: admin |
| GET | /dashboard/summary, /dashboard/analytics | any user |
| GET | /monitoring | any user |
| GET | /activities | admin |

List endpoints accept `page`, `limit` (max 100), `search` and exact filters: resources (`provider,type,status,environment`), deployments (`status,environment`), incidents (`severity,status,category,priority,assignedTo`), activities (`entityType,type`).

## Security
bcrypt hashing, JWT, role middleware, express-validator on every write, NoSQL-operator sanitising, Helmet, rate limiting (stricter on auth), CORS allow-list, no stack traces in production, `.env` ignored by git.

## Known limitations
- No real cloud or CI/CD integration; monitoring series are simulated
- Tokens are stored in localStorage (simple, but XSS-sensitive); no refresh tokens
- No frontend automated tests; UI verified manually
- Notification bell links to open critical incidents; there is no push/email notification system

## Future enhancements
Real provider integrations, webhooks from CI systems, refresh-token rotation, email alerts, frontend tests (Vitest/Playwright).

## Screenshots
Add after running the app: `docs/screenshots/` (login, dashboard, resources, incidents, monitoring).

## Code0 usage
See `docs/CODE0_USAGE_REPORT.md` (to be completed with your real usage only).
