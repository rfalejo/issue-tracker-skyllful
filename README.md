# Skyllful Issue Tracker

A small issue tracker: view a list of issues, add an issue and mark an issue as resolved, with an analytics page on resolution performance. Built with React, a .NET 10 API and SQL Server.

The full feature list and architecture are in [docs/SPEC.md](docs/SPEC.md). The original designs are in [docs/mockups](docs/mockups). Testing rules, code rules and conventions for contributors (people and coding agents) are in [AGENTS.md](AGENTS.md).

| Desktop | Mobile |
| --- | --- |
| ![Issues list on desktop](docs/screenshots/desktop-issues-light.png) | ![Issues list on mobile](docs/screenshots/mobile-issues-light.png) |
| ![Issue detail on desktop, dark theme](docs/screenshots/desktop-issue-detail-dark.png) | ![Add issue bottom sheet on mobile](docs/screenshots/mobile-add-issue-light.png) |
| ![Analytics on desktop](docs/screenshots/desktop-analytics-light.png) | ![Analytics on mobile, dark theme](docs/screenshots/mobile-analytics-dark.png) |

More screenshots, in light and dark themes, are in [docs/screenshots](docs/screenshots).

## Features

- Issue list: a table on desktop, cards on mobile. Open issues come first, sorted by priority.
- Add an issue in a modal (desktop) or bottom sheet (mobile): title, category, description, priority.
- Mark an issue as resolved from the list, the card checkbox or the detail view. The UI updates straight away and rolls back if the request fails.
- Status tabs with counts, priority and category filters, and text search. Filters are kept in the URL.
- Summary numbers: open, resolved and resolution rate.
- Issue detail in a split pane (desktop) or full screen (mobile).
- Analytics for the last 7, 30 or 90 days, for all categories or one: issues logged, resolved, resolution rate and median time to resolve (each against the previous period), a daily trend, and breakdowns by category and priority. Every chart can also be read as a table.
- Light and dark theme, following the OS setting, with a toggle.

## Run it with Docker

Requirements: Docker Desktop with the WSL 2 backend (Windows) or Docker Engine with the Compose plugin (Linux), on an x64 machine.

```bash
cp .env.example .env
docker compose up --build
```

On Windows PowerShell, use `Copy-Item .env.example .env` for the first step.

| What | URL |
| --- | --- |
| App | http://localhost:8080 |
| API reference (Scalar) | http://localhost:5080/scalar |
| OpenAPI document | http://localhost:5080/openapi/v1.json |
| SQL Server | `localhost,1433`, user `sa`, password from `.env` |

The SQL Server container runs the **Developer edition** and accepts its EULA through `ACCEPT_EULA=Y` in [docker-compose.yml](docker-compose.yml). Developer edition is licensed for development and testing only.

On first start the API applies the database migrations and adds sample data: 16 hand-written issues plus 150 generated ones spread over the last 90 days, so the analytics have a history to show. The generated history is fixed (seeded random numbers) and can be turned off with `Database__SeedSampleHistory=false`. To start again from a fresh database:

```bash
docker compose down -v
docker compose up --build
```

## Develop locally

Run SQL Server in Docker and the API and frontend on your machine. These commands work in PowerShell and bash.

```bash
docker compose up -d db
dotnet run --project backend/src/IssueTracker.Api
npm --prefix frontend install
npm --prefix frontend run dev
```

- The API runs on http://localhost:5080 in the `Development` environment, and applies migrations and sample data on startup.
- The frontend runs on http://localhost:5173 and proxies `/api` to the API.
- Requirements: .NET 10 SDK and Node.js 24 or later.

Stop the `api` and `web` containers first if the full stack is running, since they use the same ports.

After changing API endpoints or DTOs, regenerate the frontend types while the API is running:

```bash
npm --prefix frontend run gen:api
```

To add a database migration:

```bash
cd backend
dotnet tool restore
dotnet ef migrations add <Name> --project src/IssueTracker.Api --output-dir Data/Migrations
```

## Code quality

The coding rules are in [AGENTS.md](AGENTS.md). Run `npm install` once at the repository root to install the pre-commit hooks ([lefthook](https://lefthook.dev/)): they format and lint the staged files.

```bash
npm install
```

The same checks by hand:

```bash
npm --prefix frontend run check
dotnet format backend/IssueTracker.slnx --verify-no-changes
```

- `check` runs Prettier, oxlint, the TypeScript compiler and the production build. `npm --prefix frontend run format` fixes formatting.
- The backend builds with the recommended .NET analyzers and treats warnings as errors. Style rules live in [.editorconfig](.editorconfig) and [backend/.editorconfig](backend/.editorconfig); `dotnet format backend/IssueTracker.slnx` fixes most of them.
- To make `git blame` skip formatting-only commits: `git config blame.ignoreRevsFile .git-blame-ignore-revs`.

[GitHub Actions](.github/workflows/ci.yml) runs all checks and tests on pushes to `main` and on pull requests, and Dependabot proposes weekly dependency updates.

## Tests

### API tests

xUnit integration tests that call the real API, backed by SQL Server in a throwaway container ([Testcontainers](https://dotnet.testcontainers.org/)), plus unit tests for the analytics calculations. Docker must be running.

```bash
dotnet test --solution backend/IssueTracker.slnx
```

### End-to-end tests

[Playwright](https://playwright.dev/) tests in [frontend/e2e](frontend/e2e) run against the Docker Compose stack, in a desktop and a mobile viewport.

```bash
docker compose up -d --build --wait
cd frontend
npm install
npx playwright install chromium
npm run e2e
```

To run them against the Vite dev server instead, set `E2E_BASE_URL=http://localhost:5173`.

### Screenshots

The images in [docs/screenshots](docs/screenshots) are captured by Playwright from the running app. Recapture them on a fresh database:

```bash
docker compose down -v
docker compose up -d --build --wait
npm --prefix frontend run screenshots
```

## Project layout

```
backend/
  src/IssueTracker.Api/          ASP.NET Core minimal API, EF Core, migrations
  tests/IssueTracker.Api.Tests/  integration tests and analytics unit tests
frontend/
  src/                           React app (Vite, TypeScript, Tailwind, TanStack Query)
  e2e/                           Playwright tests and screenshot capture
docs/                            spec, mockups, screenshots
.github/                         CI workflow and Dependabot
AGENTS.md                        testing rules, code rules and conventions
lefthook.yml                     pre-commit hooks (installed by npm install at the root)
docker-compose.yml               SQL Server, API and web
global.json                      .NET SDK version and test runner
```
