using IssueTracker.Api.Features.Issues;

namespace IssueTracker.Api.Data;

/// <summary>
/// About 150 generated issues spread over the last 90 days, so the analytics
/// charts have something to show. A fixed seed makes every fresh database the same.
/// </summary>
public static class SampleHistory
{
    public const int Days = 90;
    private const int Count = 150;
    private const int Seed = 20261213;

    // Category ids match CategoryConfiguration: 1 SAP, 2 Salesforce, 3 ServiceNow, 4 Infrastructure, 5 Network.
    private static readonly Dictionary<int, string[]> Titles = new()
    {
        [1] = ["Asset sync job timed out", "Work order missing equipment ID", "Duplicate asset records after import", "Maintenance plan not generating orders", "Field sync stuck on locked record"],
        [2] = ["Case assignment rule not firing", "Opportunity report shows stale data", "Login loop for field technicians", "Request Assistance form error", "Dashboard filter returns no rows"],
        [3] = ["Approval email not delivered", "Incident form missing category", "Change request stuck in review", "Export job dropped rows", "SLA timer not starting on new tickets"],
        [4] = ["Disk space alert on file server", "Backup job failed overnight", "Printer queue stuck", "Certificate expiring on intranet", "VM high memory usage"],
        [5] = ["VPN drops on handheld scanners", "Wi-Fi dead zone in warehouse", "Firewall rule blocks API host", "Packet loss on site uplink", "DNS resolution slow at branch"],
    };

    private static readonly string[] Sites = ["Plant 2", "Warehouse B", "Head office", "Site 4", "Depot North", "Lab 1"];

    // Typical (median) hours to resolve per priority; actual times vary around these.
    private static readonly Dictionary<Priority, double> MedianHours = new()
    {
        [Priority.Critical] = 3,
        [Priority.High] = 9,
        [Priority.Medium] = 26,
        [Priority.Low] = 60,
    };

    public static IEnumerable<Issue> Generate(DateTimeOffset now)
    {
        var random = new Random(Seed);

        for (var i = 0; i < Count; i++)
        {
            // Slightly more issues in recent weeks: skew the age towards 0.
            var ageDays = Days * Math.Pow(random.NextDouble(), 1.25);
            var createdAt = now - TimeSpan.FromDays(ageDays);
            // Keep the hand-written sample issues (last ~10 days) the newest open work.
            if (ageDays < 0.5) createdAt = now - TimeSpan.FromHours(12 + random.Next(24));

            var priority = Pick(random, (Priority.Critical, 12), (Priority.High, 28), (Priority.Medium, 38), (Priority.Low, 22));
            var categoryId = Pick(random, (1, 24), (2, 22), (3, 18), (4, 20), (5, 16));
            var title = $"{Titles[categoryId][random.Next(Titles[categoryId].Length)]} ({Sites[random.Next(Sites.Length)]})";

            // Log-normal spread around the priority's median: most fast, a few slow.
            var hours = MedianHours[priority] * Math.Exp(Gaussian(random) * 0.8);
            var resolvedAt = createdAt + TimeSpan.FromHours(hours);
            // Still open if not resolved yet, plus about 8% backlog that nobody got to.
            var stillOpen = resolvedAt > now || random.NextDouble() < 0.08;

            yield return new Issue
            {
                Title = title,
                Description = "Generated sample issue for the analytics charts.",
                Priority = priority,
                CategoryId = categoryId,
                CreatedAt = createdAt,
                Status = stillOpen ? IssueStatus.Open : IssueStatus.Resolved,
                ResolvedAt = stillOpen ? null : resolvedAt,
            };
        }
    }

    private static T Pick<T>(Random random, params (T Value, int Weight)[] options)
    {
        var roll = random.Next(options.Sum(o => o.Weight));
        foreach (var (value, weight) in options)
        {
            if (roll < weight) return value;
            roll -= weight;
        }
        return options[^1].Value;
    }

    // Box–Muller transform: a standard normal sample.
    private static double Gaussian(Random random) =>
        Math.Sqrt(-2 * Math.Log(1 - random.NextDouble())) * Math.Cos(2 * Math.PI * random.NextDouble());
}
