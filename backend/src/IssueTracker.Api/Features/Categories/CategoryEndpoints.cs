using IssueTracker.Api.Data;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace IssueTracker.Api.Features.Categories;

public record CategoryDto(int Id, string Name);

public static class CategoryEndpoints
{
    public static RouteGroupBuilder MapCategoryEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/categories").WithTags("Categories");

        group.MapGet("/", async Task<Ok<List<CategoryDto>>> (AppDbContext db, CancellationToken ct) =>
            TypedResults.Ok(await db.Categories.AsNoTracking()
                .OrderBy(c => c.Name)
                .Select(c => new CategoryDto(c.Id, c.Name))
                .ToListAsync(ct)))
            .WithName("ListCategories");

        return group;
    }
}
