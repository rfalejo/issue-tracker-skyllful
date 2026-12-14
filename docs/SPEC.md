# Skyllful Issue Tracker: Specification

Mockups: [desktop](mockups/desktop.jpeg), [mobile](mockups/mobile.jpeg), [design system (light)](mockups/design_system_light.jpeg), [design system (dark)](mockups/design_system_dark.jpeg), [desktop (v2)](mockups/v2/desktop-v2.jpeg), [analytics (v2)](mockups/v2/desktop-analytics-v2.jpeg)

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
7. **Access token for the hosted demo.** When the API has `Access__Token` set, every `/api` route except `/api/access/*` answers `401` until the browser signs in with that token. There is one shared token and no user accounts.
   - **Cookie:** signing in sets an HttpOnly, Secure, SameSite=Strict cookie that lasts 14 days. The token is compared in constant time.
   - **Sign-in page:** the frontend asks `/api/access/session` first and shows the sign-in page when a token is required. Any `401` from the API sends the browser back to it.
   - **Where it applies:** only the hosted demo sets a token ([AZURE.md](AZURE.md)). Local runs, Docker Compose and the tests leave it unset, so the app stays open there.

### 2.3 Analytics

A separate Analytics page, based on the [analytics mockup](mockups/v2/desktop-analytics-v2.jpeg). Every number on it is calculated from fields issues already have (priority, status, category, created time, resolved time). There are no targets or SLAs, because the domain does not define any.

**Filters:** period (last 7, 30 or 90 days, default 30) and category. Both apply to everything on the page and are kept in the URL.

| Element | What it shows | Mobile |
| --- | --- | --- |
| Tile: **Issues logged** | Issues created in the period, with "N resolved, M open" and the change from the previous period | 2×2 grid of tiles |
| Tile: **Resolved** | Issues resolved in the period, with the change from the previous period | Same grid |
| Tile: **Resolution rate** | Share of the issues created in the period that are resolved, as "12 of 16 resolved", with the change in percentage points | Same grid |
| Tile: **Median time to resolve** | Median of resolved time minus created time, for issues resolved in the period, with the change from the previous period | Same grid |
| **Volume trend** | Issues created and resolved per day, as two straight lines | Full width; date labels once a week |
| **Resolution rate by category** | One bar per category: resolved / created, with the counts ("42/50") | Unchanged |
| **Issues by priority** | One stacked bar per priority: resolved and open | Unchanged |
| **Time to resolve by priority** | Median time to resolve per priority | Horizontal bars |

The exact definitions are in section 5.6.

### 2.4 Visual refresh (v2)

Restyles the existing screens following the [v2 desktop mockup](mockups/v2/desktop-v2.jpeg). It adds no new features: everything below uses data the app already has. The v2 elements that are not applied are listed in section 3.

| Change | Desktop | Mobile |
| --- | --- | --- |
| **Green as the main action colour** | "Add New Issue" button, active sidebar item and active status tab use the brand green | The centred "+" button turns green |
| **Tinted badges** | Priority and Open badges get a light background with coloured text; Resolved stays solid green | Same badges on the cards |
| **Counts in the navigation** | All Issues, Open and Resolved show their counts in the sidebar | Bottom bar badges: total on Issues, open count on Open, resolved count on Resolved |
| **Dark mode switch** | An on/off switch at the bottom of the sidebar | The icon toggle in the page header stays |
| **Labelled filters** | Dropdowns read "Priority: All priorities" and "Category: All categories" | Unchanged: filter chips |
| **Page subtitle** | "Track, prioritize, and resolve team tickets" under the page title | Hidden |
| **Resolution rate donut** | The Resolution Rate tile shows a ring instead of a bar | The summary card keeps its progress bar |
| **New logo mark** | The v2 icon next to the wordmark in the sidebar | Same mark in the page header |

- **Filled buttons** use the darker green already used by "Mark as Resolved" (`--success-strong`, `#147F4D`), since white text on the lighter brand green is hard to read. White on `#147F4D` is 5.0:1, and the same green as text on the light background is 4.6:1.
- **Logo:** the SVG of the new mark has to come from Skyllful. It is not redrawn from the mockup, and is still pending: the app keeps the wordmark until the SVG arrives.
- Both themes get the new styles: the dark theme already uses tinted badges, so the change there is mostly the green accents.

## 3. Out of scope

| Item | Where it appears |
| --- | --- |
| Undo or reopen after resolving | Toast "Undo" link in the mockups |
| Resolution note | "View Resolution" button, resolved card summary. Resolved issues use "View Details" instead |
| Editing or deleting an issue | Not in the mockups |
| Reporter name | "Reporter" field in the detail pane |
| User accounts and per-user sign-in | "Tech Lead, S. Miller" in the sidebar; v2 "Alex Carter" profile and people button. The hosted demo only has a shared access token (2.2) |
| Assigned team or technician | Add-issue form, detail pane |
| Notes and activity timeline | "Add Note" button, timeline in the detail pane |
| Separate Dashboard page | Sidebar. The stat tiles on the list page cover it; trends live on the Analytics page |
| SLA compliance and targets | Analytics mockup: "SLA Compliance" tile, "Target: <4.5 hrs", target line on the velocity chart. The domain has no targets; they need a business decision first |
| Sparklines inside stat tiles | Analytics mockup. They repeat the volume trend chart |
| Export report | Analytics mockup "Export Report" button; v2 list "Export" button |
| Workspaces | v2 "Production Workspace" switcher and "Workspace /" breadcrumb |
| Notifications | v2 bell button in the header |
| View options (columns, density) | v2 "View options" button |
| Trend figures on the list page | v2 "+5% vs last week", "80% complete" and sparklines on the stat tiles. Trends live on the Analytics page |
| Settings, System Health | Sidebar (v1 and v2) |
| Share button | Mobile detail screen. Filtered views already live in the URL |

Navigation shrinks to match: the desktop sidebar contains **All Issues, Open, Resolved, Add Issue, Analytics** and the dark mode switch. The mobile bottom bar contains **Issues, Open, Add Issue, Resolved, Analytics**; on mobile the theme toggle lives in the page header.

## 4. Architecture overview

```
┌──────────────┐   /api/*    ┌──────────────────┐   EF Core   ┌──────────────┐
│  React SPA   │ ──────────▶ │  ASP.NET Core    │ ──────────▶ │  SQL Server  │
│  (Vite, TS)  │   JSON      │  Minimal API     │             │              │
└──────────────┘             └──────────────────┘             └──────────────┘
```

- In development, Vite proxies `/api` to the API, so there is no CORS setup.
- `docker compose up` starts SQL Server, the API and the built frontend (served by nginx, which also proxies `/api` to `API_UPSTREAM`, `http://api:8080` by default).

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
│   ├── Categories/
│   │   ├── Category.cs
│   │   └── CategoryEndpoints.cs
│   └── Analytics/
│       ├── AnalyticsEndpoints.cs
│       ├── AnalyticsDtos.cs
│       └── AnalyticsCalculator.cs  # pure calculations, no EF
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
- Indexes on `CreatedAt` and `ResolvedAt` for the analytics period queries (added with the analytics migration).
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
| `GET` | `/api/analytics?days=30&categoryId=&timeZone=Europe/Madrid` | Everything on the Analytics page in one response |
| `GET` | `/api/access/session` | Whether an access token is required, and whether this browser has signed in |
| `POST` | `/api/access/login` | Check the token and set the access cookie. `401` if it is wrong |
| `POST` | `/api/access/logout` | Remove the access cookie |
| `GET` | `/health` | Liveness check |

- Resolving an issue that is already resolved returns it unchanged with `200`, so a double click or two people resolving at once is harmless.
- Default sort: open before resolved, then priority (highest first), then newest.
- Search is a `LIKE` on title and description.

### 5.5 Seeding

- **Categories** are inserted by a migration, so every environment has them.
- **Sample issues** (about 15, a mix of priorities, categories and statuses) are inserted on startup in development and Docker, only when the `Issues` table is empty. This makes the first run look like the mockups.
- **Sample history** (about 150 more issues spread over the last 90 days) is inserted at the same time, so the analytics charts have something to show. It is generated with a fixed random seed, so every fresh database looks the same. Most of it is resolved, and resolution times depend on priority (Critical fastest, Low slowest) so the charts show a realistic pattern. It is inserted before the hand-written issues, so those stay the newest. A separate setting, `Database:SeedSampleHistory`, turns it off.

### 5.6 Analytics calculations

The period is the last `days` calendar days in the user's time zone, including today, up to now (`days` must be 7, 30 or 90; anything else is a `400`). Using calendar days means the period lines up exactly with the daily trend. The previous period is the same number of days immediately before it. `categoryId` limits everything to one category; an unknown category is a `400`.

| Number | Definition |
| --- | --- |
| Issues logged | Issues with `CreatedAt` in the period |
| Resolved | Issues with `ResolvedAt` in the period, whenever they were created |
| Resolution rate | Of the issues created in the period, the share resolved by the end of the period |
| Median time to resolve | Median of `ResolvedAt − CreatedAt` for issues resolved in the period. Median, not average, so one long-open issue does not distort it |
| Change from previous period | The same number for the previous period. Its resolution rate counts issues resolved by the end of the previous period, so both rates give issues the same amount of time |
| Daily trend | Issues created and issues resolved per calendar day, one entry per day including days with zero |
| By category / by priority | The same definitions, grouped |

- **Time zone:** days are calendar days in the user's time zone. The frontend sends its IANA time zone (`Intl.DateTimeFormat().resolvedOptions().timeZone`), and the API groups by local day with `TimeZoneInfo`, which handles daylight saving changes inside a 90-day period. An unknown time zone is a `400`.
- **Where it is calculated:** the endpoint loads `CreatedAt`, `ResolvedAt`, `Priority` and `CategoryId` for issues in both periods and calculates in memory in `AnalyticsCalculator`, which has no database code and is easy to test. This is fine up to tens of thousands of issues; beyond that the grouping would move into SQL.
- **No data:** when nothing was resolved, median times are `null` and the UI shows "—" instead of 0.
- **Response:** `period` (from, to, days, time zone), `current` and `previous` summaries, `daily`, `byCategory` (sorted by resolution rate, highest first) and `byPriority` (Critical to Low).
- **Rounding:** rates are sent as fractions (0.75), and durations in hours with one decimal. The UI formats them: under 48 hours as hours ("3.8 h"), above that as days ("2.1 d").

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
| `/analytics?days=30&category=2` | Tiles in one row, trend chart with category bars beside it, priority charts below | Tiles 2×2, then every chart full width, one under another |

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
├── features/analytics/
│   ├── hooks/           # useAnalytics, useAnalyticsFilters (period and category in the URL)
│   ├── components/      # AnalyticsTiles, VolumeTrendChart, BarCharts (category rates, priority, time to resolve), ChartCard
│   ├── format.ts        # durations ("3.8 h", "2.1 d"), percentages, dates
│   └── pages/           # AnalyticsPage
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

### 6.6 Charts

- Drawn as plain SVG and HTML in React components, with no charting library: there are four simple charts (one line chart, three kinds of horizontal bars).
- Colours come from the design tokens and work in both themes. Resolved is green and open is blue, as in the list badges.
- The trend chart uses straight lines between days, not smoothed curves, which would suggest values that are not in the data. Hovering or tapping a day shows its date and both counts. The chart is one tab stop: with focus on it, the arrow keys (and Home, End) move between days, and a screen reader hears each day's counts. Pointer moves are not announced.
- Every bar shows its value at the end. Hovering a bar adds detail (for example "14 of 17 resolved"); the bars are not tab stops, since the table view has the same numbers for keyboard and screen reader users.
- Every chart has a "View as table" disclosure under it with the same numbers, for anyone who prefers figures, and for screen readers.
- On first load each card shows a placeholder of the same size, so the page does not jump. When a filter changes, the charts keep their previous render, slightly faded, until the new numbers arrive.
- The series colours (blue `#3B75B8`, green `#1FAF6B`) pass a colour-blindness separation check in both themes. The green is under 3:1 against white, which is why values are always printed beside the marks.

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
- **Analytics tests:** unit tests for `AnalyticsCalculator` with fixed timestamps (period boundaries, previous period, median, empty data, a daylight saving change), plus one integration test for the endpoint's parameters and response shape. The calculator tests need no database.
- **End-to-end tests:** Playwright against the running Docker Compose stack, in a desktop and a mobile viewport: filtering through the URL, adding an issue (including validation errors), resolving from the table, card and detail screen, the theme toggle, and the Analytics page (tiles and charts render, period and category filters update the URL). Each test creates its own issues, so tests run in parallel and do not depend on the sample data.
- **Screenshots:** a separate Playwright project captures the main screens, including Analytics, in light and dark themes into `docs/screenshots`, from a freshly seeded database.
- **CI:** one GitHub Actions workflow (`.github/workflows/ci.yml`) on pushes to `main` and on pull requests. On Ubuntu it checks formatting and builds and tests both halves, then runs the end-to-end tests against the Compose stack. A Windows job builds both halves and runs the frontend checks. Testcontainers and Docker Compose need Linux containers, so integration and end-to-end tests run on Ubuntu only.
- **Formatting and linting:** Prettier and oxlint (strict, warnings fail) for the frontend; `.editorconfig`, the recommended .NET analyzers and `dotnet format` for the backend, with warnings treated as errors. lefthook runs the fast checks on staged files before each commit. The rules themselves are in `AGENTS.md`.
- **Dependencies:** Dependabot opens weekly grouped updates; .NET major versions are upgraded on purpose, not through Dependabot.
- **Accessibility:** status is never shown by colour alone (badges include text), form fields have labels, and the modal and sheet trap focus. Badge and button text keeps at least 4.5:1 contrast in both themes, including the tinted v2 badges. The dark mode switch is a `role="switch"` button with `aria-checked`.

## 9. Build order

1. Repo setup: `.gitattributes`, `.env.example`, Docker Compose with SQL Server.
2. Backend skeleton: solution, EF Core, `Issue` and `Category`, first migration, sample data.
3. Issue endpoints and integration tests.
4. Frontend skeleton: Vite, Tailwind tokens, layout shell, API client generated from OpenAPI.
5. List page (desktop table and mobile cards) with tabs, filters and search.
6. Add-issue modal and sheet.
7. Detail pane and screen, resolve with optimistic update.
8. Stats, dark theme, Docker images for API and frontend, README.

### Visual refresh (second phase)

Done before Analytics, so the new page is built in the new style.

9. Tokens and components: green accents, tinted badges, labelled filters, page subtitle, dark mode switch, logo mark (once the SVG is available).
10. Navigation counts, the resolution rate donut, updated end-to-end selectors and screenshots.

### Analytics (third phase)

11. Sample history generator and the `CreatedAt` / `ResolvedAt` indexes.
12. `AnalyticsCalculator` with its unit tests, then the `/api/analytics` endpoint and its integration test.
13. Analytics page: filters, tiles, then the four charts, desktop and mobile.
14. Navigation (sidebar and bottom bar), end-to-end tests, screenshots, README.
