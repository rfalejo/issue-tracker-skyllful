using Microsoft.EntityFrameworkCore;

namespace IssueTracker.Api.Data;

public class DatabaseOptions
{
    public bool ApplyMigrations { get; set; }
    public bool SeedSampleData { get; set; }

    /// <summary>Adds ~150 generated issues over 90 days for the analytics page. Only with SeedSampleData.</summary>
    public bool SeedSampleHistory { get; set; } = true;
}

public static class DatabaseInitializer
{
    public static async Task InitializeDatabaseAsync(this WebApplication app)
    {
        var options = app.Configuration.GetSection("Database").Get<DatabaseOptions>() ?? new();
        if (!options.ApplyMigrations && !options.SeedSampleData)
            return;

        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<AppDbContext>>();

        if (options.ApplyMigrations)
        {
            logger.LogInformation("Applying database migrations");
            await db.Database.MigrateAsync();
        }

        if (options.SeedSampleData)
        {
            var time = scope.ServiceProvider.GetRequiredService<TimeProvider>();
            await SampleData.SeedAsync(db, time, options.SeedSampleHistory);
        }
    }
}
