using IssueTracker.Api.Features.Analytics;
using IssueTracker.Api.Features.Issues;

namespace IssueTracker.Api.Tests;

/// <summary>Pure calculation tests: fixed timestamps, no database.</summary>
public class AnalyticsCalculatorTests
{
    private static readonly TimeZoneInfo Utc = TimeZoneInfo.Utc;
    private static readonly TimeZoneInfo Madrid = TimeZoneInfo.FindSystemTimeZoneById("Europe/Madrid");
    private static readonly Dictionary<int, string> Categories = new() { [1] = "SAP", [2] = "Network" };

    // Now: Saturday 2026-11-14 12:00 UTC. A 7-day period is Nov 8 00:00 → now; the previous is Nov 1 → Nov 8.
    private static readonly DateTimeOffset Now = new(2026, 11, 14, 12, 0, 0, TimeSpan.Zero);

    private static DateTimeOffset At(int day, int hour = 10) => new(2026, 11, day, hour, 0, 0, TimeSpan.Zero);

    private static IssueTimes Issue(DateTimeOffset created, DateTimeOffset? resolved = null,
        Priority priority = Priority.Medium, int category = 1) => new(priority, category, created, resolved);

    [Fact]
    public void Counts_created_and_resolved_by_their_own_timestamps()
    {
        IssueTimes[] issues =
        [
            Issue(At(9), At(9, 14)),          // created and resolved in the period
            Issue(At(10)),                    // created in the period, still open
            Issue(At(5), At(12)),             // created before, resolved in the period
            Issue(At(3), At(4)),              // entirely in the previous period
            Issue(At(7, 23)),                 // last hour of the previous period
        ];

        var result = AnalyticsCalculator.Calculate(issues, Categories, Now, 7, Utc);

        Assert.Equal(new AnalyticsSummary(2, 1, 1, 2, 0.5, 86.0), result.Current); // median of 4 h and 168 h
        Assert.Equal(new DateTimeOffset(2026, 11, 8, 0, 0, 0, TimeSpan.Zero), result.Period.From);
        Assert.Equal(3, result.Previous.Created);
        Assert.Equal(1, result.Previous.Resolved);
    }

    [Fact]
    public void Previous_resolution_rate_only_counts_issues_resolved_by_the_end_of_that_period()
    {
        IssueTimes[] issues =
        [
            Issue(At(2), At(3)),   // resolved within the previous period
            Issue(At(6), At(9)),   // resolved later, in the current period
        ];

        var result = AnalyticsCalculator.Calculate(issues, Categories, Now, 7, Utc);

        Assert.Equal(0.5, result.Previous.ResolutionRate);
        Assert.Equal(1, result.Previous.CreatedOpen);
    }

    [Fact]
    public void Median_uses_the_middle_values_and_is_null_without_data()
    {
        IssueTimes[] issues =
        [
            Issue(At(9, 0), At(9, 1)),    // 1 h
            Issue(At(9, 0), At(9, 3)),    // 3 h
            Issue(At(9, 0), At(9, 5)),    // 5 h
            Issue(At(8, 0), At(13, 0)),   // 125 h: an outlier that would pull an average up
        ];

        var result = AnalyticsCalculator.Calculate(issues, Categories, Now, 7, Utc);
        var empty = AnalyticsCalculator.Calculate([], Categories, Now, 7, Utc);

        Assert.Equal(4.0, result.Current.MedianHoursToResolve);
        Assert.Null(empty.Current.MedianHoursToResolve);
        Assert.Null(empty.Current.ResolutionRate);
        Assert.All(empty.ByCategory, c => Assert.Null(c.ResolutionRate));
    }

    [Fact]
    public void Daily_buckets_follow_local_days_across_a_daylight_saving_change()
    {
        // Madrid leaves summer time on 2026-10-25 (UTC+2 → UTC+1).
        var now = new DateTimeOffset(2026, 10, 27, 12, 0, 0, TimeSpan.Zero);
        IssueTimes[] issues =
        [
            Issue(new(2026, 10, 20, 21, 30, 0, TimeSpan.Zero)), // Oct 20 23:30 local: previous period
            Issue(new(2026, 10, 20, 22, 30, 0, TimeSpan.Zero)), // Oct 21 00:30 local (UTC+2): first day
            Issue(new(2026, 10, 24, 22, 30, 0, TimeSpan.Zero)), // Oct 25 00:30 local (UTC+2)
            Issue(new(2026, 10, 25, 23, 30, 0, TimeSpan.Zero)), // Oct 26 00:30 local (UTC+1)
        ];

        var result = AnalyticsCalculator.Calculate(issues, Categories, now, 7, Madrid);

        Assert.Equal(new DateOnly(2026, 10, 21), result.Daily[0].Date);
        Assert.Equal(new DateOnly(2026, 10, 27), result.Daily[^1].Date);
        Assert.Equal([1, 0, 0, 0, 1, 1, 0], result.Daily.Select(d => d.Created));
        Assert.Equal(1, result.Previous.Created);
    }

    [Fact]
    public void Breaks_down_by_category_and_priority()
    {
        IssueTimes[] issues =
        [
            Issue(At(9), At(9, 12), Priority.Critical, category: 2),
            Issue(At(10), null, Priority.Critical, category: 2),
            Issue(At(11), At(11, 11), Priority.Low, category: 1),
        ];

        var result = AnalyticsCalculator.Calculate(issues, Categories, Now, 7, Utc);

        Assert.Equal(["SAP", "Network"], result.ByCategory.Select(c => c.CategoryName)); // highest rate first
        Assert.Equal(new CategoryBreakdown(2, "Network", 2, 1, 0.5), result.ByCategory[1]);
        Assert.Equal([Priority.Critical, Priority.High, Priority.Medium, Priority.Low], result.ByPriority.Select(p => p.Priority));
        Assert.Equal(new PriorityBreakdown(Priority.Critical, 2, 1, 1, 2.0), result.ByPriority[0]);
        Assert.Equal(new PriorityBreakdown(Priority.High, 0, 0, 0, null), result.ByPriority[1]);
    }
}
