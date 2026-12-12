# Known limitations

- There is no authentication or role-based access control. The application is intended for local demonstration, not public production deployment.
- MongoDB Atlas connectivity depends on the network and Atlas availability/configuration.
- `GET /api/health` reports application liveness only; it does not verify database readiness.
- The latest priority sorting regression tests use mocked database operations rather than a live MongoDB sort.
- The latest frontend corrections have not received additional browser testing.
- The frontend API client does not implement an explicit request timeout.
- Pagination sort order may not be deterministic for records with equal values in the selected sort field.
- The frontend loads Google Fonts from an external service; typography may fall back if that service is unavailable.
- Mobile verification used browser device emulation, not physical devices.
- Dependency audit results are point-in-time findings and need to be refreshed over time.
- Screenshots are available for the application, Code0 activity, testing, setup, and security evidence. Final GitHub publication and assessment submission evidence remain pending; mobile verification used browser device emulation rather than physical devices.
