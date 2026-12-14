using System.ComponentModel.DataAnnotations;
using System.Linq.Expressions;
using Microsoft.AspNetCore.Mvc;

namespace IssueTracker.Api.Features.Issues;

public record IssueDto(
    int Id,
    string Title,
    string? Description,
    Priority Priority,
    IssueStatus Status,
    int CategoryId,
    string CategoryName,
    DateTimeOffset CreatedAt,
    DateTimeOffset? ResolvedAt)
{
    public static readonly Expression<Func<Issue, IssueDto>> FromEntity = i => new IssueDto(
        i.Id, i.Title, i.Description, i.Priority, i.Status,
        i.CategoryId, i.Category.Name, i.CreatedAt, i.ResolvedAt);
}

public class CreateIssueRequest
{
    [Required]
    [StringLength(IssueRules.TitleMaxLength, MinimumLength = IssueRules.TitleMinLength)]
    public string? Title { get; init; }

    [StringLength(IssueRules.DescriptionMaxLength)]
    public string? Description { get; init; }

    [Required]
    public Priority? Priority { get; init; }

    [Required]
    [Range(1, int.MaxValue)]
    public int? CategoryId { get; init; }
}

public record IssueListQuery(
    [property: FromQuery(Name = "status")] IssueStatus? Status,
    [property: FromQuery(Name = "priority")] Priority? Priority,
    [property: FromQuery(Name = "categoryId")] int? CategoryId,
    [property: FromQuery(Name = "search")] string? Search,
    [property: FromQuery(Name = "page")] int? Page,
    [property: FromQuery(Name = "pageSize")] int? PageSize);

public record OpenByPriority(int Critical, int High, int Medium, int Low);

public record IssueStatsDto(int Total, int Open, int Resolved, OpenByPriority OpenByPriority);
