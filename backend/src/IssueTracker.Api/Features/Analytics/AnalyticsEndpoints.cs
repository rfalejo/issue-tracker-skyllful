using IssueTracker.Api.Common;
using IssueTracker.Api.Data;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace IssueTracker.Api.Features.Analytics;

public static class AnalyticsEndpoints
{
    public static RouteGroupBuilder MapAnalyticsEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/analytics").WithTags("Analytics");
        group.MapGet("/", GetAnalytics).WithName("GetAnalytics");
        return group;
    }

    private static async Task<Results<Ok<AnalyticsDto>, ValidationProblem>> GetAnalytics(
        [AsParameters] AnalyticsQuery query, AppDbContext db, TimeProvider time, CancellationToken ct)
    {
        // DataAnnotations have already validated days and the time zone; check the category exists.
        var categories = await db.Categories.AsNoTracking()
            .Where(c => query.CategoryId == null || c.Id == query.CategoryId)
            .ToDictionaryAsync(c => c.Id, c => c.Name, ct);
        if (query.CategoryId is not null && categories.Count == 0)
            return Validation.Problem(nameof(AnalyticsQuery.CategoryId), Validation.CategoryNotFound);

        var zone = TimeZoneInfo.FindSystemTimeZoneById(query.TimeZone);
        var now = time.GetUtcNow();
        var (_, previousFrom) = AnalyticsCalculator.PeriodStart(now, query.Days, zone);

        // Everything created or resolved since the start of the previous period.
        var issues = await db.Issues.AsNoTracking()
            .Where(i => query.CategoryId == null || i.CategoryId == query.CategoryId)
            .Where(i => i.CreatedAt >= previousFrom || i.ResolvedAt >= previousFrom)
            .Select(i => new IssueTimes(i.Priority, i.CategoryId, i.CreatedAt, i.ResolvedAt))
            .ToListAsync(ct);

        return TypedResults.Ok(AnalyticsCalculator.Calculate(issues, categories, now, query.Days, zone));
    }
}
