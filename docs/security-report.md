# CloudIssue security report

## Application controls

- **Environment configuration:** Backend configuration is loaded at startup and validated. `backend/.env.example` contains placeholders; the actual `.env` is private and is not documented or exposed here. The frontend uses the public `VITE_API_BASE_URL` setting and must never contain database credentials.
- **Database access:** The supplied operational record states that MongoDB uses a dedicated application user with database-specific permissions, unrestricted Atlas network access was removed, and database credentials were rotated. No connection string, username, password, IP address, or infrastructure detail is included here.
- **HTTP security:** Helmet adds security headers. CORS is restricted to the configured frontend origin. API rate limiting is applied, and JSON request bodies are size-limited.
- **Validation and query safety:** Request body, IDs, enums, and list query parameters are validated. Updates are restricted to recognized fields; sort fields are allowlisted; search terms are length-limited and regex-escaped. Mongoose schema strictness and update validators are enabled.
- **Error responses:** The API returns predefined safe messages for malformed input, missing resources, oversized requests, throttling, and unexpected errors. Stack traces and raw internal database errors are not sent in API responses.
- **Network binding:** The backend is configured to bind to `127.0.0.1`; Vite uses `localhost` and `strictPort`. This supports local demonstration, not public deployment.
- **Dependency hygiene:** The supplied record reports zero vulnerabilities in backend and frontend audits at the time of scanning, following dependency vulnerability remediation.
- **Repository hygiene:** `.gitignore` excludes `.env` files (while allowing `.env.example`), dependency directories, build output, and `.code0/` metadata.

## Scope and remaining security work

Authentication and role-based access control are not implemented. Do not expose this unauthenticated application publicly or use it for sensitive issue data. Production deployment would require a separately reviewed access-control design, deployment configuration, monitoring, and recurring dependency/security review.

This report contains no secrets, private connection strings, personal IP addresses, or sensitive infrastructure details.
