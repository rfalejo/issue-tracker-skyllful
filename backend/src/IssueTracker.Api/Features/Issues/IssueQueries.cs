namespace IssueTracker.Api.Features.Issues;

public static class IssueQueries
{
    public static IQueryable<Issue> ApplyFilters(this IQueryable<Issue> issues, IssueListQuery query)
    {
        if (query.Status is { } status)
            issues = issues.Where(i => i.Status == status);

        if (query.Priority is { } priority)
            issues = issues.Where(i => i.Priority == priority);

        if (query.CategoryId is { } categoryId)
            issues = issues.Where(i => i.CategoryId == categoryId);

        var search = query.Search?.Trim();
        if (!string.IsNullOrEmpty(search))
        {
            issues = issues.Where(i =>
                i.Title.Contains(search) || (i.Description != null && i.Description.Contains(search)));
        }

        return issues;
    }

    /// <summary>Open before resolved, then highest priority, then newest.</summary>
    public static IQueryable<Issue> ApplyDefaultOrder(this IQueryable<Issue> issues) =>
        issues
            .OrderBy(i => i.Status)
            .ThenByDescending(i => i.Priority)
            .ThenByDescending(i => i.CreatedAt)
            .ThenByDescending(i => i.Id);
}
