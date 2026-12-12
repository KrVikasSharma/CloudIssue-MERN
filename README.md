# CloudIssue — Software Bug & Incident Tracking System

CloudIssue is a MERN application for recording and managing software bugs, security issues, infrastructure incidents, and performance problems. It provides a dashboard and issue-management interface backed by a REST API and MongoDB Atlas.

This project was developed for the **Frigga Cloud Software Developer Intern MERN assessment**.

## Objectives

- Centralize issue reporting and status tracking.
- Make current issue health visible through dashboard statistics.
- Support searching, filtering, sorting, and paginating issues.
- Provide a responsive interface for issue triage and updates.
- Apply input validation and baseline API security controls.

## Implemented features

- Create, view, update, and delete issues.
- Dashboard totals, status counts, category and priority breakdowns, and five recent issues.
- Search over issue title and description.
- Category, status, and priority filters; allowlisted sorting; pagination up to 100 records per request.
- Client/server validation, safe API errors, loading/empty/error UI states, and delete confirmation.
- Responsive desktop, tablet, and mobile layouts.
- Public frontend API URL configuration through `VITE_API_BASE_URL`.

## Technology stack

| Area | Technologies |
|---|---|
| Client | React, React Router, Vite, JavaScript, native CSS, Fetch API |
| API | Node.js, Express.js, Mongoose |
| Data | MongoDB Atlas |
| API security and validation | Helmet, CORS, express-rate-limit, express-validator |
| Tests | Vitest, Supertest |

## Verified development environment

- Node.js `v26.14.0`
- npm `11.21.3`

## Architecture

```text
Browser
  React/Vite SPA
    └── native Fetch → Express REST API
                         └── Mongoose → MongoDB Atlas
```

The Express application is separate from server startup. API routes call controllers, which delegate persistence and aggregation to services. The frontend uses a centralized API module and client-side routes; no separate API client dependency is used.

```text
backend/
  .gitkeep           # Keeps the otherwise-empty directory visible in Git
  package.json
  src/
    app.js
    server.js
    config/          # Environment validation and database connection
    controllers/     # HTTP handlers
    middleware/      # Validation, error and not-found handling
    models/          # Mongoose Issue schema
    routes/          # Health, issue, and dashboard routes
    services/        # CRUD, filtering, and dashboard aggregation
  tests/             # Vitest/Supertest tests

frontend/
  .gitkeep           # Keeps the otherwise-empty directory visible in Git
  .env.example
  package.json
  index.html
  vite.config.js
  src/
    App.jsx
    main.jsx
    api/             # Centralized native-Fetch API client
    components/      # Shared layout, form, list, status and state UI
    pages/           # Dashboard, list, detail, and editor views
    styles/          # Responsive CSS
```

The `backend/` and `frontend/` directories existed locally but were not visible in the published Git repository while empty. This was resolved by adding `.gitkeep` files to both directories.

## Local setup

From the repository root, install the locked dependencies:

```sh
npm --prefix backend ci
npm --prefix frontend ci
```

No private environment file is included in the repository.

1. Copy `backend/.env.example` to a local `backend/.env` and set `MONGODB_URI` to a MongoDB Atlas connection URI for a dedicated application user. Keep that file private and out of version control.
2. The backend defaults to `HOST=127.0.0.1`, `PORT=5000`, and `FRONTEND_ORIGIN=http://localhost:5173`.
3. Copy `frontend/.env.example` to `frontend/.env` if configuration is needed. It sets the public API URL:

   ```dotenv
   VITE_API_BASE_URL=http://127.0.0.1:5000/api
   ```

4. Start the backend from the repository root:

   ```sh
   npm --prefix backend run dev
   ```

5. In another terminal, start the Vite frontend:

   ```sh
   npm --prefix frontend run dev
   ```

6. Open `http://localhost:5173`.

The Vite development server uses `localhost` and `strictPort`; the backend binds to loopback. Use a properly secured Atlas configuration for database connectivity.

## API

Base URL: `http://127.0.0.1:5000/api`

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health` | Application liveness response: `{ "status": "ok" }` |
| `POST` | `/issues` | Create an issue; returns `{ "data": issue }` |
| `GET` | `/issues` | List/search/filter/sort issues with `{ "data": [], "pagination": {...} }` |
| `GET` | `/issues/:id` | Retrieve one issue: `{ "data": issue }` |
| `PATCH` | `/issues/:id` | Update allowed issue fields: `{ "data": issue }` |
| `DELETE` | `/issues/:id` | Delete an issue: `{ "data": issue }` |
| `GET` | `/dashboard/stats` | Dashboard statistics: `{ "data": stats }` |

Issue fields include title, description, category, priority, status, optional reporter and assignee, and automatic timestamps. Categories are `bug`, `security`, `infrastructure`, and `performance`; priorities are `low`, `medium`, `high`, and `critical`; statuses are `open`, `in_progress`, and `resolved`.

`GET /issues` supports `q`, `category`, `status`, `priority`, `sortBy`, `order`, `page`, and `limit`. Search is restricted to title and description; search length is bounded and regex metacharacters are escaped. Supported sort fields are `createdAt`, `updatedAt`, `title`, `priority`, and `status`; order is `asc` or `desc`. Priority sorting follows severity order (critical, high, medium, low) in descending mode and its reverse in ascending mode. The default page size is 20 and the maximum is 100.

Successful create returns `201`; list/read/update/delete return `200`; invalid input and IDs return `400`; missing routes/issues return `404`; oversized requests return `413`; and rate-limited requests return `429`. Error bodies use a safe `{ "error": { "message": "..." } }` shape.

## Testing and verification

The verified results recorded for this assessment are summarized in [the testing report](docs/testing-report.md). The most recent recorded backend suite result is **29/29 tests passed across three test files**. The most recent frontend production build passed using Vite 6.4.6. Live MongoDB, dashboard, search/filter, pagination, validation, delete, and browser-device-emulation checks are described in the testing report.

Run the backend tests and frontend production build locally:

```sh
npm --prefix backend test
npm --prefix frontend run build
```

These are instructions, not a claim that tests or builds were rerun while preparing this documentation.

## Screenshots and demonstration

The following application captures show the dashboard, issue management, search/filtering, and mobile layouts:

| Area | Evidence |
|---|---|
| Dashboard | [Dashboard with issue statistics](screenshots/application/dashboard-updated.png), [dashboard with an open issue](screenshots/application/dashboard-open.png) |
| Issue management | [Created issue](screenshots/application/issue-created.png), [updated issue details](screenshots/application/issue-updated.png) |
| Search and filtering | [Search with a match](screenshots/application/search-match.png), [search with no match](screenshots/application/search-no-match.png), [combined filters](screenshots/application/combined-filters.png) |
| Mobile | [Mobile dashboard](screenshots/application/mobile-dashboard.png), [mobile issue list](screenshots/application/mobile-issue-list.png) |

Additional assessment evidence:

- **Code0:** [Backend plan approval](screenshots/code0/backend-plan-approved.png), [frontend plan](screenshots/code0/frontend-plan.png), [security hardening report](screenshots/code0/security-hardening-report.png).
- **Testing:** [Live CRUD checks](screenshots/testing/05-live-crud.png), [required-field validation](screenshots/testing/required-field-validation.png), [empty issue list after deletion](screenshots/testing/empty-list-after-delete.png), [empty dashboard after deletion](screenshots/testing/empty-dashboard-after-delete.png).
- **Setup:** [Code0 extension](screenshots/setup/code0-extension.png).
- **Security:** [Security hardening report](screenshots/code0/security-hardening-report.png).

Some terminal captures in the testing and security folders visibly include local filesystem paths, so they are not linked pending privacy-safe replacements. Final GitHub publication and assessment submission evidence is still **pending**; see [submission status](screenshots/submission/STATUS.md). The documented mobile check used browser device emulation, not physical devices.

## AI-assisted development experience

Code0 was used as an AI-assisted coding partner for planning, implementation, targeted corrections, and documentation. Human review and independently supplied verification evidence were used to confirm behavior; Code0 output was not treated as a substitute for human decisions or test results. The five activities and outcomes are recorded in [the Code0 usage report](docs/code0-usage.md).

## Security

The backend validates runtime configuration, binds to loopback, uses Helmet, restricts CORS to the configured frontend origin, limits JSON request bodies, applies API rate limiting, validates input and allowlists query/sort/update fields. Error responses do not disclose stack traces or arbitrary internal error messages. Operational protections and scope are documented in [the security report](docs/security-report.md).

## Known limitations

Authentication and role-based authorization are not implemented. The current setup is intended for local demonstration, not public production deployment. See [known limitations](docs/known-limitations.md) for additional operational, testing, and UX limitations.
