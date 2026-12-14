using IssueTracker.Api.Data;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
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
        AppDbContext db,
        TimeProvider time,
        CancellationToken ct,
        [FromQuery(Name = "days")] int days = 30,
        [FromQuery(Name = "categoryId")] int? categoryId = null,
        [FromQuery(Name = "timeZone")] string timeZone = "UTC")
    {
        var errors = new Dictionary<string, string[]>();
        if (!AnalyticsCalculator.AllowedDays.Contains(days))
            errors["Days"] = [$"Days must be one of {string.Join(", ", AnalyticsCalculator.AllowedDays)}."];
        if (!TimeZoneInfo.TryFindSystemTimeZoneById(timeZone, out var zone))
            errors["TimeZone"] = [$"Unknown time zone '{timeZone}'. Use an IANA name such as Europe/Madrid."];

        var categories = await db.Categories.AsNoTracking()
            .Where(c => categoryId == null || c.Id == categoryId)
            .ToDictionaryAsync(c => c.Id, c => c.Name, ct);
        if (categoryId is not null && categories.Count == 0)
            errors["CategoryId"] = ["The selected category does not exist."];

        if (errors.Count > 0)
            return TypedResults.ValidationProblem(errors);

        var now = time.GetUtcNow();
        var (_, previousFrom) = AnalyticsCalculator.PeriodStart(now, days, zone!);

        // Everything created or resolved since the start of the previous period.
        var issues = await db.Issues.AsNoTracking()
            .Where(i => categoryId == null || i.CategoryId == categoryId)
            .Where(i => i.CreatedAt >= previousFrom || i.ResolvedAt >= previousFrom)
            .Select(i => new IssueTimes(i.Priority, i.CategoryId, i.CreatedAt, i.ResolvedAt))
            .ToListAsync(ct);

        return TypedResults.Ok(AnalyticsCalculator.Calculate(issues, categories, now, days, zone!));
    }
}
