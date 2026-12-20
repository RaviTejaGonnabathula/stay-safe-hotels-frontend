# Stay Safe Hotels Frontend

Shared frontend repository for independently deployable customer and hotel applications.

## Phase 1

Phase 1 implements the standalone public customer website in [`customer-frontend/`](./customer-frontend/): local demonstration fixtures, hotel search, filters, property details, and room-selection summary. It intentionally has no authentication, chat, API client, backend connectivity, booking submission, or payment flow.

Run commands from the selected app directory. There is no root package manifest or workspace lockfile.

```powershell
Set-Location .\customer-frontend
npm.cmd ci
npx.cmd playwright install --only-shell chromium webkit
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test -- --run
npm.cmd run test:e2e
npm.cmd run build
```

Vitest runs the search unit tests. Playwright starts its own Next.js server on
127.0.0.1:3100 for desktop Chromium and mobile WebKit. Stop any dev server
using the same build directory before running the suite. Reinstall the browser
binaries after changing Playwright versions. The generated
`test-results/.last-run.json` describes the last Playwright run only.

`hotel-frontend/` is reserved for a later approved phase.
