# NexOps - Cloud & DevOps Management Platform

A MERN-stack web app that gives DevOps teams one place to track cloud resources, deployments and incidents, with role-based access, an audit trail, and rule-based troubleshooting guidance.

> **Honest scope notes.** NexOps does **not** integrate with AWS, Azure, GCP or Kubernetes, and does **not** run CI/CD. Resources and deployments are records managed in the app. Monitoring history and availability are **simulated** and labelled as such in the UI. Troubleshooting is a **rule-based** engine, not an external AI.

## Problem and objectives
Ops information is scattered across consoles, chat and spreadsheets. NexOps centralises it so a team can see what exists, what shipped, what is broken, who owns it, and what to check first.

## Features
- JWT authentication; roles **admin / engineer / viewer** (public sign-up can never create admins)
- Cloud resources: CRUD, search, filter by provider/type/environment/status, detail view, delete confirmation
- Deployments: create, status updates with a timestamped history timeline, search and filters; details show the application, environment, status, initiator, available timestamps and recorded failure notes
- Incidents: create/edit, assign engineer, severity, priority, status, resolution notes (required to resolve), history, title/description search, status/severity/priority/category filters, assignee-name filtering, and clear-all filters
- Dashboard: database-backed KPIs, usage / deployment / severity charts, recent incidents and activity
- Monitoring: health per resource and simulated history/availability charts, clearly labelled as simulated
- Troubleshooting: rule-based recommendations on resource, deployment, incident and monitoring views
- Activity logs (admin), Team management (admin), Settings (profile, password)

## Tech stack
**Frontend:** React 18, Node.js, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide. Frontend tests use Vitest, React Testing Library, `user-event`, jest-dom and jsdom.

**Backend:** Node.js, Express, MongoDB (local or Atlas), Mongoose, bcryptjs, jsonwebtoken, express-validator, Helmet, express-rate-limit and CORS. Backend tests use Jest, Supertest and mongodb-memory-server.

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
client/src: components(common, dashboard, resources, deployments, incidents), layouts, pages, context, hooks, services, routes, utils, test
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
Requirements: Node.js 18 or later and MongoDB configured locally or through Atlas.

Use Windows PowerShell from the repository root. In the backend terminal:
```powershell
Set-Location .\server
npm install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
# Edit .env locally and replace its placeholders; never put real values in documentation or commit .env.
npm run dev
```

In a second PowerShell terminal, also from the repository root:
```powershell
Set-Location .\client
npm install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

The client `.env.example` is optional for local development; leave its API URL unset to use Vite's `/api` proxy. The server `.env.example` documents the variables this project reads. Set real values only in the local, ignored `.env` file:

| Variable | Purpose |
|---|---|
| `PORT` | Backend HTTP port |
| `NODE_ENV` | Runtime mode |
| `MONGODB_URI` | Local or Atlas MongoDB connection string |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `JWT_EXPIRES_IN` | Token lifetime |
| `CLIENT_URL` | Allowed client origin for CORS |
| `SEED_PASSWORD` | Optional password used by the demo seed script |
| `VITE_API_URL` | Optional frontend API base URL; normally unset for local Vite proxying |

The optional `npm run seed` backend script creates local demo users and records; it requires a `SEED_PASSWORD` value of at least eight characters and refuses to run in production. Public registration cannot create an admin. Do not copy credentials into this README or the example files.

## Run and build
The following are existing package scripts; run them from their matching folder:

| Folder | Command | Purpose |
|---|---|---|
| `server` | `npm run dev` | Start the backend in development |
| `server` | `npm start` | Start the backend with Node.js |
| `server` | `npm run seed` | Optional demo-data seed |
| `server` | `npm test` | Run Jest/Supertest tests |
| `client` | `npm run dev` | Start the Vite development server |
| `client` | `npm test` | Run Vitest frontend tests |
| `client` | `npm run build` | Create the production frontend build |
| `client` | `npm run preview` | Preview the build after running `npm run build` |

## Testing
See `docs/TEST_REPORT.md` for the latest recorded results and unresolved failure. The backend suite uses mongodb-memory-server and does not connect to the configured application database; its first run downloads a MongoDB test binary. On Windows ARM64, the test setup requests an x64 binary, so that download may take time or be blocked by network policy; a cached binary was used for a later run.

Latest recorded results: frontend tests **13 passed across 5 files**; production build succeeded with a bundle-size warning; backend tests **26 of 27 passed**, with the known 401-versus-404 test mismatch documented in the report. These results are from the recorded Code0 session, not a fresh run for this README edit.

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

List endpoints accept `page`, `limit` (max 100), `search` and exact filters: resources (`provider,type,status,environment`), deployments (`status,environment`), incidents (`severity,status,category,priority,assignedTo`) and an incident `assignee` name substring filter, activities (`entityType,type`). Incident `search` matches title and description; filters can be combined.

## Security
bcrypt hashing, JWT, role middleware, express-validator on every write, NoSQL-operator sanitising, Helmet, rate limiting (stricter on auth), CORS allow-list, no stack traces in production, `.env` ignored by git.

## Known limitations
- No real cloud or CI/CD integration; monitoring series are simulated
- Tokens are stored in localStorage (simple, but XSS-sensitive); no refresh tokens
- Frontend tests cover Login, Sidebar, Dashboard, Incidents and Deployment details; no end-to-end browser automation is currently documented
- Notification bell links to open critical incidents; there is no push/email notification system

## Future enhancements
Real provider integrations, webhooks from CI systems, refresh-token rotation, email alerts and end-to-end browser automation.

## Screenshots and demo

### Project Demonstration

Watch the NexOps application walkthrough:

[▶ Watch NexOps Demo Video](https://drive.google.com/file/d/1dt6tP2raJ2nDbtkGHIiOg67KCc__vwP5/view?usp=sharing)

The demonstration includes:

- User registration and login
- Dashboard and analytics
- Cloud resource management
- Deployment tracking
- Incident management
- Monitoring dashboard
- Security and role-based access

### Project Status

NexOps is a MERN-stack application developed as part of a technical assessment. It demonstrates full-stack development, REST API integration, MongoDB database management, JWT authentication, role-based access control and application testing.

## Code0 Usage

See `docs/CODE0_USAGE_REPORT.md` for details of AI-assisted development, recorded implementation work and verification results.
