# Skyllful Issue Tracker

[![CI](https://github.com/rfalejo/issue-tracker-skyllful/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/rfalejo/issue-tracker-skyllful/actions/workflows/ci.yml)

A small issue tracker: list issues, add one, mark it as resolved, and see how quickly issues get resolved. React frontend, .NET 10 API, SQL Server.

| Desktop | Mobile |
| --- | --- |
| ![Issues list on desktop](docs/screenshots/desktop-issues-light.png) | ![Issues list on mobile](docs/screenshots/mobile-issues-light.png) |

<details>
<summary>More screenshots</summary>

| Desktop | Mobile |
| --- | --- |
| ![Issue detail on desktop, dark theme](docs/screenshots/desktop-issue-detail-dark.png) | ![Add issue bottom sheet on mobile](docs/screenshots/mobile-add-issue-light.png) |
| ![Analytics on desktop](docs/screenshots/desktop-analytics-light.png) | ![Analytics on mobile, dark theme](docs/screenshots/mobile-analytics-dark.png) |

Every screen in light and dark themes: [docs/screenshots](docs/screenshots).

</details>

**Hosted demo:** https://skyllful-challenge.rfalejo.dev, until 2026-12-28. Ask for the access token. See [docs/AZURE.md](docs/AZURE.md).

**Contents:** [Quick start](#quick-start) · [Features](#features) · [Develop locally](#develop-locally) · [Tests and checks](#tests-and-checks) · [Project layout](#project-layout) · [Documentation](#documentation)

## Quick start

You need Docker: Docker Desktop with the WSL 2 backend on Windows, or Docker Engine with the Compose plugin on Linux, on an x64 machine.

```bash
cp .env.example .env
docker compose up --build
```

On Windows PowerShell, the first command is `Copy-Item .env.example .env`. Then open http://localhost:8080.

| Service | Address |
| --- | --- |
| App | http://localhost:8080 |
| API reference (Scalar) | http://localhost:5080/scalar |
| OpenAPI document | http://localhost:5080/openapi/v1.json |
| SQL Server | `localhost,1433`, user `sa`, password from `.env` |

- **Sample data:** on first start the API creates the database and adds 16 hand-written issues plus 150 generated ones spread over the last 90 days, so the analytics have a history. The generated issues are the same on every start; turn them off with `Database__SeedSampleHistory=false`.
- **Fresh start:** `docker compose down -v` deletes the database; the next `docker compose up --build` seeds it again.
- **SQL Server licence:** the container runs the Developer edition and accepts its EULA through `ACCEPT_EULA=Y` in [docker-compose.yml](docker-compose.yml). Developer edition is for development and testing only.

## Features

**Issues**

- A table on desktop and cards on mobile. Open issues come first, highest priority first.
- Status tabs with counts, priority and category filters, and text search. Filters live in the URL, so a filtered view can be shared.
- Add an issue in a modal (desktop) or a bottom sheet (mobile): title, category, description and priority.
- Mark an issue as resolved from the table, the card checkbox or the detail view. The list updates at once and rolls back if the request fails.
- Issue detail in a split pane (desktop) or full screen (mobile), and summary numbers: open, resolved and resolution rate.

**Analytics**

- The last 7, 30 or 90 days, for all categories or one.
- Issues logged, resolved, resolution rate and median time to resolve, each compared with the previous period.
- A daily trend, and breakdowns by category and by priority. Every chart can also be read as a table.

**Everywhere**

- Light and dark themes, following the OS setting, with a toggle.
- Keyboard and screen reader support: labelled controls, focus kept inside dialogs, status shown in text as well as colour.

## Develop locally

Run SQL Server in Docker, and the API and frontend on your machine. You need the .NET 10 SDK and Node.js 24 or later. These commands work in PowerShell and bash.

```bash
docker compose up -d db
dotnet run --project backend/src/IssueTracker.Api
npm --prefix frontend install
npm --prefix frontend run dev
```

The API runs on http://localhost:5080 and applies migrations and sample data on startup. The frontend runs on http://localhost:5173 and sends `/api` requests to the API. If the full stack is running, stop its `api` and `web` containers first: they use the same ports.

| Task | Command |
| --- | --- |
| Install the pre-commit hooks (once) | `npm install` at the repository root |
| Regenerate the frontend API types after changing endpoints or DTOs (API running) | `npm --prefix frontend run gen:api` |
| Add a database migration (run `dotnet tool restore` in `backend/` once) | `dotnet ef migrations add <Name> --project src/IssueTracker.Api --output-dir Data/Migrations`, from `backend/` |
| Fix frontend formatting | `npm --prefix frontend run format` |
| Fix backend formatting and style | `dotnet format backend/IssueTracker.slnx` |

The pre-commit hooks ([lefthook](https://lefthook.dev/)) format and lint the files you stage. To make `git blame` skip formatting-only commits, run `git config blame.ignoreRevsFile .git-blame-ignore-revs`.

## Tests and checks

| Check | Command | Needs |
| --- | --- | --- |
| Frontend: format, lint, types and build | `npm --prefix frontend run check` | |
| Backend: format and code style | `dotnet format backend/IssueTracker.slnx --verify-no-changes` | |
| API tests: integration tests and analytics unit tests | `dotnet test --solution backend/IssueTracker.slnx` | Docker running |
| End-to-end tests, desktop and mobile | `npm --prefix frontend run e2e` | The stack, rebuilt: `docker compose up -d --build --wait` |
| Screenshots into `docs/screenshots` | `npm --prefix frontend run screenshots` | A fresh stack: `docker compose down -v`, then the command above |

- **API tests** call the real API, backed by SQL Server in a throwaway container ([Testcontainers](https://dotnet.testcontainers.org/)).
- **End-to-end tests** use [Playwright](https://playwright.dev/) ([frontend/e2e](frontend/e2e)). Before the first run, install the browser: `npx playwright install chromium` in `frontend/`. To test against the Vite dev server instead, set `E2E_BASE_URL=http://localhost:5173`.
- **The backend build** uses the recommended .NET analyzers and treats warnings as errors. The style rules are in [.editorconfig](.editorconfig) and [backend/.editorconfig](backend/.editorconfig).

### Continuous integration

[GitHub Actions](.github/workflows/ci.yml) runs on every push to `main` and on every pull request:

1. **Backend:** format check, build and API tests (Ubuntu).
2. **Frontend:** format, lint, types and build (Ubuntu).
3. **Windows build:** builds both halves and runs the frontend checks. Tests need Linux containers, so they run on Ubuntu only.
4. **End-to-end:** starts the Docker Compose stack and runs the Playwright tests, after the backend and frontend jobs pass.

Dependabot proposes grouped dependency updates every week.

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
lefthook.yml                     pre-commit hooks
docker-compose.yml               SQL Server, API and web
global.json                      .NET SDK version and test runner
```

## Documentation

- [docs/SPEC.md](docs/SPEC.md): features, architecture and the decisions behind them. Read this first.
- [docs/AZURE.md](docs/AZURE.md): the hosted demo on Azure, how to redeploy it and when it is deleted.
- [AGENTS.md](AGENTS.md): testing rules, code rules and conventions, for people and coding agents.
- [docs/mockups](docs/mockups): the original designs.
- [docs/screenshots](docs/screenshots): the app in light and dark themes, captured by Playwright.
- [ai-sessions](ai-sessions): the redacted transcript of the Claude Code session that built the project.
