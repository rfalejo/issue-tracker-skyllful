using System.ComponentModel.DataAnnotations;
using IssueTracker.Api.Common;
using IssueTracker.Api.Features.Issues;
using Microsoft.AspNetCore.Mvc;

namespace IssueTracker.Api.Features.Analytics;

/// <summary>Query string for GET /api/analytics. Defaults: last 30 days, all categories, UTC.</summary>
public record AnalyticsQuery(
    [property: FromQuery(Name = "days"), AllowedValues(7, 30, 90, ErrorMessage = "Days must be 7, 30 or 90.")]
    int Days = 30,
    [property: FromQuery(Name = "categoryId")] int? CategoryId = null,
    [property: FromQuery(Name = "timeZone"), TimeZoneId] string TimeZone = "UTC");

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
