# Agent notes

Read [docs/SPEC.md](docs/SPEC.md) first: it is the source of truth for features and architecture. [README.md](README.md) has the commands.

## Testing rules

1. **Keep tests short and integration-focused.** Backend tests call the real API through `WebApplicationFactory`, backed by SQL Server in Testcontainers. No in-memory database, no mocked `DbContext`.
2. **Unit-test only pure logic** that has no database code (for example `AnalyticsCalculator`). Use fixed timestamps, never the current time.
3. **Each test creates its own data.** Never depend on the sample data. Use unique titles (a tag or `uniqueTitle()`) and filter on them. API test classes share one database and run one at a time (`xunit.runner.json`); Playwright tests run in parallel, so they must never assert global counts.
4. **End-to-end tests use Playwright** against the Docker Compose stack, in the `desktop` and `mobile` projects. Rebuild the images first so the tests see your changes: `docker compose up -d --build --wait`.
5. **Select elements the way users find them:** by role, label or visible text. No CSS classes or test ids. If a selector is hard to write, the UI probably needs a better label.
6. **Screenshots** come from the `screenshots` Playwright project, captured in light and dark themes on a fresh database (`docker compose down -v` first). They live in `docs/screenshots` and are committed.
7. **Before each commit**, all of these pass:
   - `dotnet test --solution backend/IssueTracker.slnx`
   - `npm --prefix frontend run build`
   - `npm --prefix frontend run e2e` (against freshly rebuilt containers)
8. **After changing API endpoints or DTOs**, regenerate the frontend types with `npm --prefix frontend run gen:api` while the API runs locally, and commit `schema.d.ts`.

## Conventions

- Commit each meaningful step on its own, with a message that says what changed and why.
- Keep the spec in step with the code: if the build differs from the spec, update the spec in the same commit.
- The project must run the same way on Windows and Linux: no shell scripts in the build or startup path, LF line endings.
