using IssueTracker.Api.Features.Issues;

namespace IssueTracker.Api.Features.Analytics;

/// <summary>
/// Pure analytics calculations (no database code). Definitions are in docs/SPEC.md, section 5.6.
/// The period is the last <c>days</c> calendar days in the user's time zone, including today, up to now.
/// The previous period is the same number of days immediately before it.
/// </summary>
public static class AnalyticsCalculator
{
    public static readonly int[] AllowedDays = [7, 30, 90];

    public static (DateTimeOffset From, DateTimeOffset PreviousFrom) PeriodStart(DateTimeOffset now, int days, TimeZoneInfo zone)
    {
        var today = LocalDate(now, zone);
        return (StartOfDay(today.AddDays(-(days - 1)), zone), StartOfDay(today.AddDays(-(2 * days - 1)), zone));
    }

    public static AnalyticsDto Calculate(
        IReadOnlyCollection<IssueTimes> issues,
        IReadOnlyDictionary<int, string> categories,
        DateTimeOffset now,
        int days,
        TimeZoneInfo zone)
    {
        var (from, previousFrom) = PeriodStart(now, days, zone);
        var current = Summarize(issues, from, now);
        var previous = Summarize(issues, previousFrom, from);

        var createdNow = issues.Where(i => In(i.CreatedAt, from, now)).ToList();
        var resolvedNow = issues.Where(i => In(i.ResolvedAt, from, now)).ToList();

        var firstDay = LocalDate(from, zone);
        var createdByDay = createdNow.CountBy(i => LocalDate(i.CreatedAt, zone)).ToDictionary();
        var resolvedByDay = resolvedNow.CountBy(i => LocalDate(i.ResolvedAt!.Value, zone)).ToDictionary();
        var daily = Enumerable.Range(0, days)
            .Select(d => firstDay.AddDays(d))
            .Select(date => new DailyVolume(date, createdByDay.GetValueOrDefault(date), resolvedByDay.GetValueOrDefault(date)))
            .ToList();

        var byCategory = categories
            .Select(c =>
            {
                var created = createdNow.Where(i => i.CategoryId == c.Key).ToList();
                var resolved = created.Count(i => ResolvedBy(i, now));
                return new CategoryBreakdown(c.Key, c.Value, created.Count, resolved, Rate(resolved, created.Count));
            })
            .OrderByDescending(c => c.ResolutionRate ?? -1)
            .ThenBy(c => c.CategoryName)
            .ToList();

        var byPriority = new[] { Priority.Critical, Priority.High, Priority.Medium, Priority.Low }
            .Select(p =>
            {
                var created = createdNow.Where(i => i.Priority == p).ToList();
                var resolved = created.Count(i => ResolvedBy(i, now));
                return new PriorityBreakdown(p, created.Count, resolved, created.Count - resolved,
                    MedianHours(resolvedNow.Where(i => i.Priority == p)));
            })
            .ToList();

        return new AnalyticsDto(
            new AnalyticsPeriod(days, zone.Id, from, now),
            current, previous, daily, byCategory, byPriority);
    }

    private static AnalyticsSummary Summarize(IReadOnlyCollection<IssueTimes> issues, DateTimeOffset from, DateTimeOffset to)
    {
        var created = issues.Where(i => In(i.CreatedAt, from, to)).ToList();
        // Resolved by the end of the period, so a past period gets the same time as the current one.
        var createdResolved = created.Count(i => ResolvedBy(i, to));
        var resolved = issues.Where(i => In(i.ResolvedAt, from, to)).ToList();

        return new AnalyticsSummary(
            created.Count,
            createdResolved,
            created.Count - createdResolved,
            resolved.Count,
            Rate(createdResolved, created.Count),
            MedianHours(resolved));
    }

    private static bool In(DateTimeOffset? time, DateTimeOffset from, DateTimeOffset to) =>
        time is { } t && t >= from && t < to;

    private static bool ResolvedBy(IssueTimes issue, DateTimeOffset end) =>
        issue.ResolvedAt is { } r && r < end;

    private static double? Rate(int part, int total) =>
        total == 0 ? null : Math.Round((double)part / total, 4);

    private static double? MedianHours(IEnumerable<IssueTimes> resolved)
    {
        var hours = resolved
            .Select(i => (i.ResolvedAt!.Value - i.CreatedAt).TotalHours)
            .Order()
            .ToArray();
        if (hours.Length == 0) return null;
        var mid = hours.Length / 2;
        var median = hours.Length % 2 == 1 ? hours[mid] : (hours[mid - 1] + hours[mid]) / 2;
        return Math.Round(median, 1);
    }

    private static DateOnly LocalDate(DateTimeOffset time, TimeZoneInfo zone) =>
        DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(time, zone).DateTime);

    private static DateTimeOffset StartOfDay(DateOnly date, TimeZoneInfo zone)
    {
        var local = date.ToDateTime(TimeOnly.MinValue, DateTimeKind.Unspecified);
        return new DateTimeOffset(local, zone.GetUtcOffset(local));
    }
}
