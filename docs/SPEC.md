# Skyllful Issue Tracker: Specification

Mockups: [desktop](mockups/desktop.jpeg), [mobile](mockups/mobile.jpeg), [design system (light)](mockups/design_system_light.jpeg), [design system (dark)](mockups/design_system_dark.jpeg)

## 1. Goal

A small issue tracker where users can view a list of issues, add an issue and mark an issue as resolved. Stack: React frontend, .NET API, SQL Server.

The mockups are the visual reference. Where they show something not listed in section 2, section 3 says how it is handled.

## 2. Features

### 2.1 Core

| Flow | Desktop | Mobile |
| --- | --- | --- |
| View issues | Table with ID, title, priority, status, category, reported time and actions | Card list |
| Add issue | Modal: title, description, priority, category | Bottom sheet with the same fields |
| Mark as resolved | "Mark as Resolved" on each row and in the detail pane | Tap the checkbox on a card, or the button on the detail screen |

Resolving is one-way: there is no undo or reopen.

### 2.2 Extras

1. **Priority** (Critical, High, Medium, Low). Shown as a coloured badge and picked with segmented chips in the form. Open issues sort by priority first, so the urgent work is at the top.
2. **Category.** A fixed list in its own table, seeded with sample categories (SAP Asset Management, Salesforce, ServiceNow, Infrastructure, Network). There is no screen to manage categories.
3. **Status tabs, filters and search.** Tabs for All, Open and Resolved show counts. Priority and category filters, plus a text search over title and description. Filtering runs on the server and is kept in the URL, so a filtered view can be bookmarked or shared.
4. **Summary numbers.** Open count, resolved count and resolution rate, shown as stat tiles on desktop and a progress bar on mobile.
5. **Issue detail.** A split pane on desktop and a full screen on mobile, showing the description, priority, category, created time and resolved time.
6. **Light and dark theme.** Both palettes come from the design system. The app follows the OS setting, and a toggle overrides it.

## 3. Out of scope

| Item | Where it appears |
| --- | --- |
| Undo or reopen after resolving | Toast "Undo" link in the mockups |
| Resolution note | "View Resolution" button, resolved card summary. Resolved issues use "View Details" instead |
| Editing or deleting an issue | Not in the mockups |
| Reporter name | "Reporter" field in the detail pane |
| Sign-in and user accounts | "Tech Lead, S. Miller" in the sidebar |
| Assigned team or technician | Add-issue form, detail pane |
| Notes and activity timeline | "Add Note" button, timeline in the detail pane |
| Separate Dashboard page | Sidebar. The stat tiles on the list page cover it |
| Settings, System Health | Sidebar |
| Share button | Mobile detail screen. Filtered views already live in the URL |

Navigation shrinks to match: the desktop sidebar and the mobile bottom bar contain **All Issues, Open, Resolved, Add Issue**, plus the theme toggle.

## 4. Architecture overview

```
┌──────────────┐   /api/*    ┌──────────────────┐   EF Core   ┌──────────────┐
│  React SPA   │ ──────────▶ │  ASP.NET Core    │ ──────────▶ │  SQL Server  │
│  (Vite, TS)  │   JSON      │  Minimal API     │             │              │
└──────────────┘             └──────────────────┘             └──────────────┘
```

- In development, Vite proxies `/api` to the API, so there is no CORS setup.
- `docker compose up` starts SQL Server, the API and the built frontend (served by nginx, which also proxies `/api`).

### Repository layout

```
issue-tracker-skyllful/
├── backend/
│   ├── IssueTracker.slnx
│   ├── src/IssueTracker.Api/
│   └── tests/IssueTracker.Api.Tests/
├── frontend/
│   └── e2e/                  # Playwright tests
├── docs/
│   └── screenshots/          # captured by Playwright from the running app
├── .gitattributes
├── .env.example
├── docker-compose.yml
└── README.md
```

## 5. Backend

### 5.1 Stack

| Concern | Choice |
| --- | --- |
| Runtime | .NET 10 (LTS) |
| API style | Minimal APIs, grouped per feature |
| Data access | EF Core with the SQL Server provider, code-first migrations |
| Validation | Built-in minimal API validation (DataAnnotations) |
| Errors | `ProblemDetails` (RFC 9457) |
| API docs | Built-in OpenAPI document and Scalar UI |
| Tests | xUnit, `WebApplicationFactory`, Testcontainers (SQL Server) |

### 5.2 Project structure

One API project, organised by feature.

```
IssueTracker.Api/
├── Program.cs
├── Data/
│   ├── AppDbContext.cs
│   ├── Configurations/        # EF entity configurations
│   ├── Migrations/
│   └── SampleData.cs          # sample issues for development
├── Features/
│   ├── Issues/
│   │   ├── Issue.cs           # entity
│   │   ├── IssueEndpoints.cs  # route group
│   │   ├── IssueDtos.cs       # request/response records
│   │   └── IssueQueries.cs    # filtering, sorting, paging
│   └── Categories/
│       ├── Category.cs
│       └── CategoryEndpoints.cs
└── Common/
    └── Paging.cs
```

### 5.3 Data model

```
Categories                       Issues
──────────                       ──────
Id        int PK identity        Id           int PK identity    (shown as #1042)
Name      nvarchar(100) unique   Title        nvarchar(200)      not null
                                 Description  nvarchar(4000)     null
                                 Priority     tinyint            not null  (0 Low … 3 Critical)
                                 Status       tinyint            not null  (0 Open, 1 Resolved)
                                 CategoryId   int FK             not null
                                 CreatedAt    datetimeoffset     not null
                                 ResolvedAt   datetimeoffset     null
```

- Priority and status are stored as numbers so they sort by severity in SQL. The API sends them as strings (`"High"`, `"Open"`).
- Index on `(Status, Priority DESC, CreatedAt DESC)` to match the default list order.
- All timestamps are UTC. The frontend turns them into "14m ago".

### 5.4 Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/issues?status=&priority=&categoryId=&search=&page=&pageSize=` | Paged, filtered list |
| `GET` | `/api/issues/{id}` | Issue detail |
| `POST` | `/api/issues` | Create. Returns `201` with the new issue |
| `POST` | `/api/issues/{id}/resolve` | Mark resolved and set `ResolvedAt` |
| `GET` | `/api/issues/stats` | Totals by status, and open counts by priority |
| `GET` | `/api/categories` | Category list for the form and filters |
| `GET` | `/health` | Liveness check |

- Resolving an issue that is already resolved returns it unchanged with `200`, so a double click or two people resolving at once is harmless.
- Default sort: open before resolved, then priority (highest first), then newest.
- Search is a `LIKE` on title and description.

### 5.5 Seeding

- **Categories** are inserted by a migration, so every environment has them.
- **Sample issues** (about 15, a mix of priorities, categories and statuses) are inserted on startup in development and Docker, only when the `Issues` table is empty. This makes the first run look like the mockups.

## 6. Frontend

### 6.1 Stack

| Concern | Choice |
| --- | --- |
| Build | Vite, React 19, TypeScript |
| Routing | React Router, with filters as URL search params |
| Server state | TanStack Query |
| Styling | Tailwind CSS v4, with design tokens as CSS variables |
| Accessible primitives | Radix UI (Dialog, Tabs, Toast) |
| API types | `openapi-typescript`, generated from the backend's OpenAPI document (`npm run gen:api`) |
| Tests | Playwright end-to-end tests (desktop and mobile viewports) |

No form library and no date library: there is one form with four fields, and `Intl.RelativeTimeFormat` covers "14m ago".

### 6.2 Routes

| Route | Desktop | Mobile |
| --- | --- | --- |
| `/issues?status=open&priority=high&q=sync` | Table, with stat tiles and filters | Card list with filter chips |
| `/issues/:id` | Same page, detail in the right-hand pane | Full-screen detail with a back button |

"Add issue" opens over the list: a modal on desktop, a bottom sheet on mobile. Both use the same form component.

### 6.3 Folder structure

```
frontend/src/
├── app/                 # router, QueryClient, theme provider, layout shell
├── api/
│   ├── schema.d.ts      # generated from OpenAPI
│   └── client.ts        # typed fetch wrapper, ProblemDetails → errors
├── features/issues/
│   ├── hooks/           # useIssues, useIssue, useCreateIssue, useResolveIssue, useStats
│   ├── components/      # IssueTable, IssueCard, IssueDetail, IssueForm, StatsBar, Filters
│   └── pages/           # IssuesPage
├── components/ui/       # Button, Badge, Dialog, Sheet, Toast, Tabs (design system)
└── styles/tokens.css    # colours, type scale and spacing for light and dark
```

### 6.4 Resolve flow

1. The user clicks "Mark as Resolved".
2. The issue switches to Resolved in the cache straight away, and the counts update.
3. A toast confirms: "Issue #1042 marked as resolved".
4. If the request fails, the cache rolls back and the toast shows the error.

### 6.5 Responsive behaviour

One set of components with a breakpoint at about 768px:

- **Desktop:** sidebar on the left, table, split-pane detail, modal form.
- **Mobile:** top search bar, filter chips, card list, bottom bar with a centred "+" button, bottom sheet form. Touch targets are at least 44px.

## 7. Running the project (Windows and Linux)

The project must run the same way on Windows and Linux.

### 7.1 With Docker (recommended)

```bash
cp .env.example .env
docker compose up --build
```

- **Requirements:** Docker Desktop with the WSL 2 backend on Windows, or Docker Engine with the Compose plugin on Linux. Both use Linux containers.
- **CPU architecture:** x64 only. The SQL Server image has no ARM build, so ARM machines (Apple Silicon, Windows on ARM) are not supported for the database container.
- **Database storage** uses a named Docker volume, not a bind mount, so there are no file permission problems on Linux and no path differences on Windows.
- **Startup order:** SQL Server has a health check, and the API waits for it before applying migrations.
- **Configuration** (SA password, ports) lives in `.env`. `.env.example` is committed with safe defaults.

### 7.2 Without Docker for the app (local development)

Run only SQL Server in Docker, and the API and frontend on the host:

```bash
docker compose up -d db
dotnet run --project backend/src/IssueTracker.Api
npm --prefix frontend install
npm --prefix frontend run dev
```

These commands work unchanged in PowerShell and bash.

### 7.3 Cross-platform rules

- **Line endings:** `.gitattributes` sets `* text=auto eol=lf`, so files copied into Linux containers keep LF endings when the repo is cloned on Windows.
- **No shell scripts** in the build or startup path. Migrations and seeding run from .NET code at API startup, not from a `.sh` entrypoint.
- **No OS-specific paths** in configuration. Connection strings and ports come from environment variables.
- **npm scripts** use only cross-platform commands (no `rm -rf`, `cp` or inline `VAR=value`).

## 8. Quality and tooling

- **Backend tests:** integration tests for each endpoint against SQL Server in Testcontainers: create, validation errors, filtering, paging, resolve, stats.
- **End-to-end tests:** Playwright against the running Docker Compose stack, in a desktop and a mobile viewport: filtering through the URL, adding an issue (including validation errors), resolving from the table, card and detail screen, and the theme toggle. Each test creates its own issues, so tests run in parallel and do not depend on the sample data.
- **Screenshots:** a separate Playwright project captures the main screens in light and dark themes into `docs/screenshots`, from a freshly seeded database.
- **CI (not set up yet):** one GitHub Actions workflow that builds and tests both halves on each PR on Ubuntu, plus a Windows job that builds both halves. Testcontainers and Docker Compose need Linux containers, so integration and end-to-end tests run on Ubuntu only.
- **Accessibility:** status is never shown by colour alone (badges include text), form fields have labels, and the modal and sheet trap focus.

## 9. Build order

1. Repo setup: `.gitattributes`, `.env.example`, Docker Compose with SQL Server.
2. Backend skeleton: solution, EF Core, `Issue` and `Category`, first migration, sample data.
3. Issue endpoints and integration tests.
4. Frontend skeleton: Vite, Tailwind tokens, layout shell, API client generated from OpenAPI.
5. List page (desktop table and mobile cards) with tabs, filters and search.
6. Add-issue modal and sheet.
7. Detail pane and screen, resolve with optimistic update.
8. Stats, dark theme, Docker images for API and frontend, README.
