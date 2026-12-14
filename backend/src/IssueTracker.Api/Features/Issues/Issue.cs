using IssueTracker.Api.Features.Categories;

namespace IssueTracker.Api.Features.Issues;

public enum Priority : byte
{
    Low = 0,
    Medium = 1,
    High = 2,
    Critical = 3,
}

public enum IssueStatus : byte
{
    Open = 0,
    Resolved = 1,
}

public class Issue
{
    public int Id { get; set; }
    public required string Title { get; set; }
    public string? Description { get; set; }
    public Priority Priority { get; set; }
    public IssueStatus Status { get; set; }
    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? ResolvedAt { get; set; }
}
