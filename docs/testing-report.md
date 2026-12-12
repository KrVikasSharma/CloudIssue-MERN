# CloudIssue testing report

## Evidence scope

Results in this report are the verification results supplied for the assessment. Tests, audits, live database checks, and browser checks were not repeated while preparing this documentation.

## Automated backend tests

- **Result:** 29/29 passed across three test files, according to the supplied record.
- **Test tools:** Vitest and Supertest.
- **Coverage includes:** Health endpoint and unknown route, security headers and CORS, malformed and oversized JSON, API rate limiting, issue create/read/update/delete, request and ID validation, list search/filter/sort/pagination, dashboard aggregation and empty results.
- Issue and dashboard tests mock Mongoose model/aggregation operations. They are isolated automated tests and do not connect to MongoDB.
- Latest priority sorting and optional-field clearing regressions use mocked database operations.

## Live MongoDB integration checks

The supplied verification record reports:

- Live MongoDB CRUD operations passed.
- Dashboard statistics passed.
- Search and filtering passed.
- Title sorting and pagination passed using 21 synthetic records.
- All 21 pagination test records were removed afterward.
- MongoDB connectivity after password rotation and backend restart passed.

These checks are reported separately from mocked automated tests. No database records were created or deleted while preparing this report.

## Frontend build and browser checks

- **Production build:** Passed using Vite 6.4.6, according to the supplied record.
- **Mobile layout:** Reported verified with browser device emulation.
- Required-field validation, delete confirmation, and deletion: reported passed.
- The latest priority sorting, optional-field, and stale-response corrections did not receive additional browser testing.
- The device-emulation result does not establish testing on physical phones or tablets.

## Dependency audits

The supplied record reports backend and frontend dependency audits with zero vulnerabilities at the time of scanning. This is a point-in-time result; it is not a guarantee of current or future dependency safety.

## Reproduction commands

From the repository root:

```sh
npm --prefix backend test
npm --prefix frontend run build
```

Live integration checks require an appropriately configured local backend and Atlas connection. Do not use production credentials or production records for test data.
