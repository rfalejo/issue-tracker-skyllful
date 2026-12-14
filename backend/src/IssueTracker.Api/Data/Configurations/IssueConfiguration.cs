using IssueTracker.Api.Features.Issues;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace IssueTracker.Api.Data.Configurations;

public class IssueConfiguration : IEntityTypeConfiguration<Issue>
{
    public void Configure(EntityTypeBuilder<Issue> builder)
    {
        // Start at 1001 so issue numbers read like the mockups (#1042).
        builder.Property(i => i.Id).UseIdentityColumn(1001, 1);
        builder.Property(i => i.Title).HasMaxLength(IssueRules.TitleMaxLength);
        builder.Property(i => i.Description).HasMaxLength(IssueRules.DescriptionMaxLength);

        builder.HasOne(i => i.Category)
            .WithMany()
            .HasForeignKey(i => i.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        // Matches the default list order: open first, then priority, then newest.
        builder.HasIndex(i => new { i.Status, i.Priority, i.CreatedAt })
            .IsDescending(false, true, true);

        // Analytics period queries filter on these.
        builder.HasIndex(i => i.CreatedAt);
        builder.HasIndex(i => i.ResolvedAt);
    }
}
