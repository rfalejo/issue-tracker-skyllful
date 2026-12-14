using IssueTracker.Api.Features.Issues;
using Microsoft.EntityFrameworkCore;

namespace IssueTracker.Api.Data;

/// <summary>Sample issues for development and Docker, inserted only into an empty table.</summary>
public static class SampleData
{
    private sealed record Sample(
        string Title, string Description, Priority Priority, int CategoryId,
        TimeSpan CreatedAgo, TimeSpan? ResolvedAgo = null);

    // Category ids match CategoryConfiguration: 1 SAP, 2 Salesforce, 3 ServiceNow, 4 Infrastructure, 5 Network.
    private static readonly Sample[] Samples =
    [
        new("SAP Asset Management Sync Error",
            "Failed to sync work orders on mobile terminal. Handshake timed out during asset database synchronization. Technician reports network timeout in Server Room 4B.",
            Priority.High, 1, TimeSpan.FromMinutes(14)),
        new("Salesforce: Request Assistance form fails to submit",
            "Field technicians get a generic error when submitting the Request Assistance form. Requests are not reaching the support queue.",
            Priority.Critical, 2, TimeSpan.FromHours(1)),
        new("ServiceNow field accounting export is missing rows",
            "The weekly field accounting export only contains entries up to Wednesday. Rows from Thursday onwards are missing.",
            Priority.Medium, 3, TimeSpan.FromHours(3)),
        new("VPN drops on warehouse handheld scanners",
            "Handheld scanners lose the VPN tunnel every few minutes in aisle 12. Reconnecting works but slows down picking.",
            Priority.Low, 5, TimeSpan.FromHours(26)),

        new("Network Handshake Failure",
            "Edge router rejected TLS handshakes from the asset sync service after a certificate rotation.",
            Priority.Medium, 5, TimeSpan.FromHours(2), TimeSpan.FromMinutes(22)),
        new("SAP Asset Management Field Sync",
            "Field sync job stalled on a locked asset record. Lock released and job re-run.",
            Priority.Medium, 1, TimeSpan.FromHours(4), TimeSpan.FromHours(1)),
        new("Printer queue stuck in Building C",
            "Jobs sent to the shared printer in Building C stay queued. Spooler service restarted.",
            Priority.Low, 4, TimeSpan.FromDays(1), TimeSpan.FromHours(20)),
        new("Salesforce dashboard shows stale opportunity data",
            "The regional pipeline dashboard has not refreshed since Monday's maintenance window.",
            Priority.High, 2, TimeSpan.FromDays(2), TimeSpan.FromDays(1)),
        new("Disk space alert on file server FS-02",
            "FS-02 data volume above 95%. Old log archives moved to cold storage.",
            Priority.Critical, 4, TimeSpan.FromDays(3), TimeSpan.FromDays(3) - TimeSpan.FromHours(2)),
        new("ServiceNow approval emails not sent",
            "Change approvers are not receiving notification emails. SMTP relay credentials had expired.",
            Priority.High, 3, TimeSpan.FromDays(4), TimeSpan.FromDays(3)),
        new("Wi-Fi dead zone in loading dock",
            "No wireless coverage at bays 3 to 6. Additional access point installed.",
            Priority.Medium, 5, TimeSpan.FromDays(5), TimeSpan.FromDays(4)),
        new("Duplicate asset tags after bulk import",
            "Bulk import created 40 assets with duplicate tag numbers. Duplicates merged.",
            Priority.Medium, 1, TimeSpan.FromDays(6), TimeSpan.FromDays(5)),
        new("Password reset link expires too quickly",
            "Reset links expire after 5 minutes, before most users open the email. Raised to 30 minutes.",
            Priority.Low, 2, TimeSpan.FromDays(7), TimeSpan.FromDays(6)),
        new("Nightly backup job failed on DB-01",
            "Backup job failed with a timeout writing to the backup share. Share remounted and backup re-run.",
            Priority.Critical, 4, TimeSpan.FromDays(8), TimeSpan.FromDays(8) - TimeSpan.FromHours(3)),
        new("Incident category list missing Facilities",
            "Users cannot log facilities incidents because the category is missing from the form.",
            Priority.Low, 3, TimeSpan.FromDays(9), TimeSpan.FromDays(8)),
        new("Firewall rule blocks mobile app API",
            "A new outbound rule blocked the mobile app's API host. Rule scoped correctly.",
            Priority.High, 5, TimeSpan.FromDays(10), TimeSpan.FromDays(9)),
    ];

    public static async Task SeedAsync(AppDbContext db, TimeProvider time, bool includeHistory, CancellationToken ct = default)
    {
        if (await db.Issues.AnyAsync(ct))
            return;

        var now = time.GetUtcNow();

        // History first, so the hand-written issues get the highest numbers.
        if (includeHistory)
        {
            db.Issues.AddRange(SampleHistory.Generate(now).OrderBy(i => i.CreatedAt));
            await db.SaveChangesAsync(ct);
        }

        // Oldest first, so newer issues get higher numbers.
        foreach (var s in Samples.OrderByDescending(s => s.CreatedAgo))
        {
            db.Issues.Add(new Issue
            {
                Title = s.Title,
                Description = s.Description,
                Priority = s.Priority,
                CategoryId = s.CategoryId,
                CreatedAt = now - s.CreatedAgo,
                Status = s.ResolvedAgo is null ? IssueStatus.Open : IssueStatus.Resolved,
                ResolvedAt = s.ResolvedAgo is { } ago ? now - ago : null,
            });
            await db.SaveChangesAsync(ct);
        }
    }
}
