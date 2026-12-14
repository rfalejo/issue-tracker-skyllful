# Skyllful Issue Tracker: Proposal

Status: draft for discussion
Mockups: [desktop](mockups/desktop.jpeg), [mobile](mockups/mobile.jpeg), [design system (light)](mockups/design_system_light.jpeg), [design system (dark)](mockups/design_system_dark.jpeg)

## 1. Goal

Build a small issue tracker where users can view a list of issues, add an issue and mark an issue as resolved. The stack is fixed: React frontend, .NET API, SQL Server.

The mockups show more than the requirement asks for (users, teams, notes, settings, system health). This proposal keeps the three required flows and adds a short list of extras that are cheap to build and make those flows better to use. Everything else from the mockups is listed in section 3 as deliberately left out.

## 2. Scope

### 2.1 Core (required)

| Flow | Desktop | Mobile |
| --- | --- | --- |
| View issues | Table with ID, title, priority, status, category, reported time and actions | Card list |
| Add issue | Modal: title, description, priority, category | Bottom sheet with the same fields |
| Mark as resolved | "Mark as Resolved" on each row and in the detail pane | Tap the checkbox on a card, or the button on the detail screen |

### 2.2 Extras (in scope)

Each of these is in the mockups and supports one of the core flows.

1. **Priority** (Critical, High, Medium, Low). Shown as a coloured badge and picked with segmented chips in the form. The list sorts open issues by priority first, so the urgent work is at the top.
2. **Category**. A short fixed list stored in its own table (for example SAP Asset Management, Salesforce, ServiceNow, Infrastructure, Network). It is seeded by a migration, and there is no screen to manage categories.
3. **Status tabs, filters and search.** Tabs for All, Open and Resolved show counts. Priority and category filters, plus a text search over title and description. All filtering runs on the server and is reflected in the URL, so a filtered view can be bookmarked or shared.
4. **Summary numbers.** Open count, resolved count and resolution rate, shown as stat tiles on desktop and a progress bar on mobile. One small endpoint returns them.
5. **Issue detail.** A split pane on desktop and a full screen on mobile, showing the description, priority, category, created time and resolved time.
6. **Undo after resolving.** The toast that confirms a resolve has an Undo button that reopens the issue. This needs a `reopen` endpoint, which also covers issues resolved by mistake later on.
7. **Light and dark theme.** Both are defined in the design system. Colours live in CSS variables, so the dark theme is a second set of values. It follows the OS setting, with a toggle.

### 2.3 Deferred

These were considered and left out of the first version. They are small enough to add later if someone asks for them.

- **Resolution note.** An optional text field when resolving. The mockups hint at it ("View Resolution" button, resolved card with a summary). It would turn one-click resolve into a two-step action.
- **Edit issue.** Fixing a typo in a title. It is not in the requirement or the mockups.
- **Reporter name.** A free-text "Reported by" field. Without user accounts there is nothing to check it against.

The resolved-state card and the "View Resolution" button in the mockups become "View Details", showing the same detail view as open issues.

## 3. Left out on purpose

These appear in the mockups but each one brings a whole subsystem with it.

| Mockup element | Why it's out |
| --- | --- |
| Signed-in user ("Tech Lead, S. Miller") | Needs authentication, user storage and session handling. Nothing in the requirement depends on who is logged in. |
| Assigned team / technician | Needs users or teams to assign to, and an assignment workflow. |
| Add Note / activity timeline | Needs a comments or events table and its own UI. The detail screen shows created and resolved times instead. |
| Separate Dashboard page | The stat tiles on the list page show the same numbers. |
| Settings, System Health | Nothing to configure or monitor yet. The API still exposes `/health` for Docker. |
| Share button | The browser can already share the URL, and filtered views live in the URL. |

The sidebar and the mobile bottom bar shrink to match: **All Issues, Open, Resolved, Add Issue**.

## 4. Architecture overview

```
┌──────────────┐   /api/*    ┌──────────────────┐   EF Core   ┌──────────────┐
│  React SPA   │ ──────────▶ │  ASP.NET Core    │ ──────────▶ │  SQL Server  │
│  (Vite, TS)  │   JSON      │  Minimal API     │             │              │
└──────────────┘             └──────────────────┘             └──────────────┘
```

- In development, Vite proxies `/api` to the API, so there is no CORS setup.
- `docker compose up` starts SQL Server, the API and the built frontend (served by nginx, which also proxies `/api`). One command runs the whole thing.

### Repository layout

```
issue-tracker-skyllful/
├── backend/
│   ├── IssueTracker.slnx
│   ├── src/IssueTracker.Api/
│   └── tests/IssueTracker.Api.Tests/
├── frontend/
├── docs/
├── docker-compose.yml
└── README.md
```

## 5. Backend

### 5.1 Stack

| Concern | Choice | Reason |
| --- | --- | --- |
| Runtime | .NET 10 (LTS) | Current long-term support release |
| API style | Minimal APIs, grouped per feature | Little ceremony for about seven endpoints |
| Data access | EF Core with SQL Server provider, code-first migrations | Standard choice, and migrations seed the categories |
| Validation | Built-in minimal API validation (DataAnnotations) | No extra library needed for a handful of rules |
| Errors | `ProblemDetails` (RFC 9457) | One error format the frontend can map to form fields |
| API docs | Built-in OpenAPI document and Scalar UI | The same document generates frontend types (see 6.3) |
| Tests | xUnit, `WebApplicationFactory`, Testcontainers (SQL Server) | Tests run against real SQL Server, not an in-memory fake |

### 5.2 Project structure

One API project, organised by feature. With one entity and a lookup table, separate Domain, Application and Infrastructure projects would be mostly empty boilerplate. If the app grows, folders can become projects later.

```
IssueTracker.Api/
├── Program.cs
├── Data/
│   ├── AppDbContext.cs
│   ├── Configurations/        # EF entity configurations
│   └── Migrations/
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
                                 RowVersion   rowversion
```

- Priority and status are stored as numbers so they sort by severity in SQL. The API sends them as strings (`"High"`, `"Open"`).
- Index on `(Status, Priority DESC, CreatedAt DESC)` to match the default list order.
- `RowVersion` stops two people from silently overwriting each other's resolve and reopen. A conflict returns `409`.
- All timestamps are UTC. The frontend turns them into "14m ago".

### 5.4 Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/issues?status=&priority=&categoryId=&search=&page=&pageSize=` | Paged, filtered list |
| `GET` | `/api/issues/{id}` | Issue detail |
| `POST` | `/api/issues` | Create. Returns `201` with the new issue |
| `POST` | `/api/issues/{id}/resolve` | Mark resolved, sets `ResolvedAt` |
| `POST` | `/api/issues/{id}/reopen` | Undo or reopen, clears `ResolvedAt` |
| `GET` | `/api/issues/stats` | Totals by status, and open counts by priority |
| `GET` | `/api/categories` | Category list for the form and filter |
| `GET` | `/health` | Liveness for Docker |

Resolve and reopen are separate action endpoints instead of a generic `PATCH`. That makes them easy to read in logs and lets the server enforce valid transitions. Calling resolve on an already resolved issue returns the issue unchanged, so a double tap is harmless.

Default sort: open before resolved, then priority (highest first), then newest. Search is a `LIKE` on title and description, which is enough at this scale. Full-text search can wait.

## 6. Frontend

### 6.1 Stack

| Concern | Choice | Reason |
| --- | --- | --- |
| Build | Vite, React 19, TypeScript | Fast dev server, standard setup |
| Routing | React Router | Two routes, and filters stored as search params |
| Server state | TanStack Query | Caching, refetching, and optimistic resolve with rollback |
| Styling | Tailwind CSS v4 with design tokens as CSS variables | The mockup tokens map straight into `@theme`, and dark mode is a variable swap |
| Accessible primitives | Radix UI (Dialog, Tabs, Toast) | Focus trapping, keyboard support and ARIA for the modal, sheet and toast without writing them by hand |
| API types | `openapi-typescript`, generated from the backend's OpenAPI document | Frontend and backend types can't drift apart |
| Tests | Vitest, React Testing Library, MSW | Component tests against a mocked API |

No form library and no date library: there is one form with four fields, and `Intl.RelativeTimeFormat` covers "14m ago".

### 6.2 Routes

| Route | Desktop | Mobile |
| --- | --- | --- |
| `/issues?status=open&priority=high&q=sync` | Table, with stat tiles and filters | Card list with filter chips |
| `/issues/:id` | Same page, detail in the right-hand pane | Full-screen detail with a back button |

"Add issue" is an overlay on the list rather than its own route: a modal on desktop, a bottom sheet on mobile. Both use the same form component.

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
2. The issue flips to Resolved in the cache straight away (optimistic update), and the counts update.
3. A toast shows "Issue #1042 marked as resolved · Undo".
4. If the request fails, the cache rolls back and the toast shows the error.
5. Undo calls `reopen`, and the same optimistic steps run in reverse.

### 6.5 Responsive behaviour

One set of components with a breakpoint at about 768px, rather than two separate apps:

- **Desktop:** sidebar on the left, table, split-pane detail, modal form.
- **Mobile:** top search bar, filter chips, card list, bottom bar with a centred "+" button, bottom sheet form. Touch targets are at least 44px.

## 7. Quality and tooling

- **Backend tests:** integration tests for each endpoint against SQL Server in Testcontainers (create, validation errors, filtering, resolve, reopen, conflict). Few unit tests, because there is little logic outside the endpoints.
- **Frontend tests:** the form (validation and submit), the resolve and undo flow, and the filters updating the URL.
- **Seed data:** a development-only seeder adds about 15 sample issues so the UI looks like the mockups on first run.
- **CI (optional):** one GitHub Actions workflow that builds and tests both halves on each PR.
- **Accessibility:** status is never shown by colour alone (badges include text), forms have labels, and the modal and sheet trap focus.

## 8. Build order

1. Backend skeleton: solution, EF Core, `Issue` and `Category`, first migration, Docker Compose with SQL Server.
2. Issue endpoints and integration tests.
3. Frontend skeleton: Vite, Tailwind tokens, layout shell, API client generated from OpenAPI.
4. List page (desktop table and mobile cards) with tabs, filters and search.
5. Add-issue modal and sheet.
6. Detail pane and screen, resolve with optimistic update and undo.
7. Stats, dark theme, seed data, README.

## 9. Open questions

1. Is the category list in 2.2 right, or does Skyllful have a real list to seed?
2. Is Docker Compose acceptable as the way to run the project, or do reviewers need to run it without Docker (for example LocalDB on Windows)?
