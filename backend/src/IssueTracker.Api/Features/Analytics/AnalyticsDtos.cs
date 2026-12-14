using IssueTracker.Api.Features.Issues;

namespace IssueTracker.Api.Features.Analytics;

/// <summary>The fields analytics needs from an issue.</summary>
public record IssueTimes(Priority Priority, int CategoryId, DateTimeOffset CreatedAt, DateTimeOffset? ResolvedAt);

public record AnalyticsPeriod(int Days, string TimeZone, DateTimeOffset From, DateTimeOffset To);

/// <summary>Numbers for one period. Rates are fractions (0.75); durations are hours with one decimal.</summary>
public record AnalyticsSummary(
    int Created,
    int CreatedResolved,
    int CreatedOpen,
    int Resolved,
    double? ResolutionRate,
    double? MedianHoursToResolve);

public record DailyVolume(DateOnly Date, int Created, int Resolved);

public record CategoryBreakdown(int CategoryId, string CategoryName, int Created, int Resolved, double? ResolutionRate);

public record PriorityBreakdown(Priority Priority, int Created, int Resolved, int Open, double? MedianHoursToResolve);

public record AnalyticsDto(
    AnalyticsPeriod Period,
    AnalyticsSummary Current,
    AnalyticsSummary Previous,
    IReadOnlyList<DailyVolume> Daily,
    IReadOnlyList<CategoryBreakdown> ByCategory,
    IReadOnlyList<PriorityBreakdown> ByPriority);
