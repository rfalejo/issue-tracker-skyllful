using System.Net;
using System.Net.Http.Json;
using IssueTracker.Api.Common;
using IssueTracker.Api.Features.Categories;
using IssueTracker.Api.Features.Issues;
using Microsoft.AspNetCore.Http;

namespace IssueTracker.Api.Tests;

public class IssueApiTests(ApiFactory factory)
{
    private readonly HttpClient _client = factory.CreateClient();
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Categories_are_seeded_by_migration()
    {
        var categories = await _client.GetFromJsonAsync<List<CategoryDto>>("/api/categories", ApiFactory.Json, Ct);

        Assert.Equal(5, categories!.Count);
        Assert.Contains(categories, c => c.Name == "SAP Asset Management");
    }

    [Fact]
    public async Task Create_returns_201_and_issue_can_be_fetched()
    {
        var response = await _client.PostAsJsonAsync("/api/issues",
            new { title = "  Server timeout in room 4B  ", description = "", priority = "High", categoryId = 4 }, ApiFactory.Json, Ct);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var created = await response.Content.ReadFromJsonAsync<IssueDto>(ApiFactory.Json, Ct);
        Assert.Equal("Server timeout in room 4B", created!.Title);
        Assert.Null(created.Description);
        Assert.Equal(IssueStatus.Open, created.Status);
        Assert.Equal("Infrastructure", created.CategoryName);
        Assert.Equal($"/api/issues/{created.Id}", response.Headers.Location!.ToString());

        var fetched = await _client.GetFromJsonAsync<IssueDto>(response.Headers.Location, ApiFactory.Json, Ct);
        Assert.Equal(created, fetched);
    }

    [Theory]
    [InlineData("""{ "title": "  ", "priority": "High" }""", "Title", "CategoryId")]
    [InlineData("""{ "title": "Valid title", "priority": "High", "categoryId": 999 }""", "CategoryId")]
    public async Task Create_with_invalid_input_returns_validation_problem(string body, params string[] fields)
    {
        var response = await _client.PostAsync("/api/issues",
            new StringContent(body, System.Text.Encoding.UTF8, "application/json"), Ct);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<HttpValidationProblemDetails>(ApiFactory.Json, Ct);
        Assert.Equal(fields.Order(), problem!.Errors.Keys.Order());
    }

    [Fact]
    public async Task Create_with_unknown_priority_returns_400()
    {
        var response = await _client.PostAsJsonAsync("/api/issues",
            new { title = "Valid title", priority = "Urgent", categoryId = 1 }, ApiFactory.Json, Ct);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task List_filters_searches_sorts_and_pages()
    {
        var tag = Guid.NewGuid().ToString("N")[..8];
        await CreateIssue($"{tag} low network", Priority.Low, categoryId: 5);
        await CreateIssue($"{tag} critical network", Priority.Critical, categoryId: 5);
        await CreateIssue($"{tag} high sap", Priority.High, categoryId: 1);
        var resolved = await CreateIssue($"{tag} medium network", Priority.Medium, categoryId: 5);
        await _client.PostAsync($"/api/issues/{resolved.Id}/resolve", null, Ct);

        // Search only: open issues first, by priority; resolved last.
        var all = await List($"search={tag}");
        Assert.Equal(4, all.TotalCount);
        Assert.Equal(["critical network", "high sap", "low network", "medium network"],
            all.Items.Select(i => i.Title[(tag.Length + 1)..]));

        // Combined filters.
        var openNetwork = await List($"search={tag}&status=Open&categoryId=5");
        Assert.Equal(["critical network", "low network"], openNetwork.Items.Select(i => i.Title[(tag.Length + 1)..]));

        var high = await List($"search={tag}&priority=High");
        Assert.Equal("high sap", Assert.Single(high.Items).Title[(tag.Length + 1)..]);

        // Paging keeps the total.
        var page2 = await List($"search={tag}&page=2&pageSize=3");
        Assert.Equal(4, page2.TotalCount);
        Assert.Equal("medium network", Assert.Single(page2.Items).Title[(tag.Length + 1)..]);
    }

    [Fact]
    public async Task Resolve_sets_resolved_and_is_idempotent()
    {
        var issue = await CreateIssue("Resolve me", Priority.Medium);

        var first = await _client.PostAsync($"/api/issues/{issue.Id}/resolve", null, Ct);
        var second = await _client.PostAsync($"/api/issues/{issue.Id}/resolve", null, Ct);

        Assert.Equal(HttpStatusCode.OK, first.StatusCode);
        Assert.Equal(HttpStatusCode.OK, second.StatusCode);
        var a = await first.Content.ReadFromJsonAsync<IssueDto>(ApiFactory.Json, Ct);
        var b = await second.Content.ReadFromJsonAsync<IssueDto>(ApiFactory.Json, Ct);
        Assert.Equal(IssueStatus.Resolved, a!.Status);
        Assert.NotNull(a.ResolvedAt);
        Assert.Equal(a.ResolvedAt, b!.ResolvedAt);
    }

    [Fact]
    public async Task Resolve_unknown_issue_returns_404()
    {
        var response = await _client.PostAsync("/api/issues/999999/resolve", null, Ct);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Stats_track_created_and_resolved_issues()
    {
        var before = await Stats();

        var issue = await CreateIssue("Stats check", Priority.Critical);
        var afterCreate = await Stats();
        await _client.PostAsync($"/api/issues/{issue.Id}/resolve", null, Ct);
        var afterResolve = await Stats();

        Assert.Equal(before.Total + 1, afterCreate.Total);
        Assert.Equal(before.Open + 1, afterCreate.Open);
        Assert.Equal(before.OpenByPriority.Critical + 1, afterCreate.OpenByPriority.Critical);

        Assert.Equal(before.Open, afterResolve.Open);
        Assert.Equal(before.Resolved + 1, afterResolve.Resolved);
        Assert.Equal(before.OpenByPriority.Critical, afterResolve.OpenByPriority.Critical);
    }

    private async Task<IssueDto> CreateIssue(string title, Priority priority, int categoryId = 1)
    {
        var response = await _client.PostAsJsonAsync("/api/issues",
            new { title, priority, categoryId }, ApiFactory.Json, Ct);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<IssueDto>(ApiFactory.Json, Ct))!;
    }

    private async Task<PagedResult<IssueDto>> List(string query) =>
        (await _client.GetFromJsonAsync<PagedResult<IssueDto>>($"/api/issues?{query}", ApiFactory.Json, Ct))!;

    private async Task<IssueStatsDto> Stats() =>
        (await _client.GetFromJsonAsync<IssueStatsDto>("/api/issues/stats", ApiFactory.Json, Ct))!;
}
