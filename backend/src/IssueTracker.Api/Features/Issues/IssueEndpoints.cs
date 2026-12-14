using IssueTracker.Api.Common;
using IssueTracker.Api.Data;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace IssueTracker.Api.Features.Issues;

public static class IssueEndpoints
{
    public static RouteGroupBuilder MapIssueEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/issues").WithTags("Issues");

        group.MapGet("/", ListIssues).WithName("ListIssues");
        group.MapGet("/stats", GetStats).WithName("GetIssueStats");
        group.MapGet("/{id:int}", GetIssue).WithName("GetIssue");
        group.MapPost("/", CreateIssue).WithName("CreateIssue");
        group.MapPost("/{id:int}/resolve", ResolveIssue).WithName("ResolveIssue");

        return group;
    }

    private static async Task<Ok<PagedResult<IssueDto>>> ListIssues(
        [AsParameters] IssueListQuery query, AppDbContext db, CancellationToken ct)
    {
        var (page, pageSize) = Paging.Normalize(query.Page, query.PageSize);
        var filtered = db.Issues.AsNoTracking().ApplyFilters(query);

        var totalCount = await filtered.CountAsync(ct);
        var items = await filtered
            .ApplyDefaultOrder()
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(IssueDto.FromEntity)
            .ToListAsync(ct);

        return TypedResults.Ok(new PagedResult<IssueDto>(items, page, pageSize, totalCount));
    }

    private static async Task<Results<Ok<IssueDto>, NotFound>> GetIssue(
        int id, AppDbContext db, CancellationToken ct)
    {
        var issue = await FindDto(db, id, ct);
        return issue is null ? TypedResults.NotFound() : TypedResults.Ok(issue);
    }

    private static async Task<Ok<IssueStatsDto>> GetStats(AppDbContext db, CancellationToken ct)
    {
        var counts = await db.Issues
            .GroupBy(i => new { i.Status, i.Priority })
            .Select(g => new { g.Key.Status, g.Key.Priority, Count = g.Count() })
            .ToListAsync(ct);

        int Open(Priority p) =>
            counts.Where(c => c.Status == IssueStatus.Open && c.Priority == p).Sum(c => c.Count);

        var open = counts.Where(c => c.Status == IssueStatus.Open).Sum(c => c.Count);
        var resolved = counts.Where(c => c.Status == IssueStatus.Resolved).Sum(c => c.Count);

        return TypedResults.Ok(new IssueStatsDto(
            open + resolved,
            open,
            resolved,
            new OpenByPriority(Open(Priority.Critical), Open(Priority.High), Open(Priority.Medium), Open(Priority.Low))));
    }

    private static async Task<Results<Created<IssueDto>, ValidationProblem>> CreateIssue(
        CreateIssueRequest request, AppDbContext db, TimeProvider time, CancellationToken ct)
    {
        // DataAnnotations have already validated shape; check the category exists.
        if (!await db.Categories.AnyAsync(c => c.Id == request.CategoryId, ct))
        {
            return TypedResults.ValidationProblem(new Dictionary<string, string[]>
            {
                [nameof(CreateIssueRequest.CategoryId)] = ["The selected category does not exist."],
            });
        }

        var issue = new Issue
        {
            Title = request.Title!.Trim(),
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
            Priority = request.Priority!.Value,
            Status = IssueStatus.Open,
            CategoryId = request.CategoryId!.Value,
            CreatedAt = time.GetUtcNow(),
        };

        db.Issues.Add(issue);
        await db.SaveChangesAsync(ct);

        var dto = (await FindDto(db, issue.Id, ct))!;
        return TypedResults.Created($"/api/issues/{issue.Id}", dto);
    }

    private static async Task<Results<Ok<IssueDto>, NotFound>> ResolveIssue(
        int id, AppDbContext db, TimeProvider time, CancellationToken ct)
    {
        var now = time.GetUtcNow();

        // Single conditional UPDATE: resolving twice (double click, two users) is a no-op.
        await db.Issues
            .Where(i => i.Id == id && i.Status == IssueStatus.Open)
            .ExecuteUpdateAsync(s => s
                .SetProperty(i => i.Status, IssueStatus.Resolved)
                .SetProperty(i => i.ResolvedAt, now), ct);

        var issue = await FindDto(db, id, ct);
        return issue is null ? TypedResults.NotFound() : TypedResults.Ok(issue);
    }

    private static Task<IssueDto?> FindDto(AppDbContext db, int id, CancellationToken ct) =>
        db.Issues.AsNoTracking()
            .Where(i => i.Id == id)
            .Select(IssueDto.FromEntity)
            .FirstOrDefaultAsync(ct);
}
