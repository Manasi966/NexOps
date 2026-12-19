# Submission Checklist (evidence per criterion)

Tick only what you have actually done.

| Criterion | Evidence | Done |
|---|---|---|
| Technical (25%) | App runs; auth, RBAC, CRUD for 3 modules, dashboard; Postman screenshots | [ ] |
| Code quality (20%) | MVC folders, central error handler, validators, reusable components; show `routes/index.js` | [ ] |
| Problem solving (15%) | Filters/search, incident priority, health indicators, troubleshooting rules, validation errors | [ ] |
| AI usage (15%) | `CODE0_USAGE_REPORT.md` with 3-5 real activities + screenshots of Code0 | [ ] |
| Testing (10%) | `npm test` output pasted in `TEST_REPORT.md`; Postman collection/screenshots | [ ] |
| GitHub + docs (10%) | Public repo, README, screenshots, `.env` NOT committed (`git ls-files | grep env`) | [ ] |
| Understanding (5%) | Rehearse `docs/UNDERSTANDING.md`; walk one request end to end | [ ] |

Before pushing: confirm `.env` is untracked, rotate your MongoDB password/JWT secret if they were ever pasted anywhere public.
