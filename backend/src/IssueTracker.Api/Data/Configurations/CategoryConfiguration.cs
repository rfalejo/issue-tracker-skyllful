using IssueTracker.Api.Features.Categories;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace IssueTracker.Api.Data.Configurations;

public class CategoryConfiguration : IEntityTypeConfiguration<Category>
{
    public void Configure(EntityTypeBuilder<Category> builder)
    {
        builder.Property(c => c.Name).HasMaxLength(100);
        builder.HasIndex(c => c.Name).IsUnique();

        // Sample categories, inserted by the initial migration.
        builder.HasData(
            new Category { Id = 1, Name = "SAP Asset Management" },
            new Category { Id = 2, Name = "Salesforce" },
            new Category { Id = 3, Name = "ServiceNow" },
            new Category { Id = 4, Name = "Infrastructure" },
            new Category { Id = 5, Name = "Network" });
    }
}
