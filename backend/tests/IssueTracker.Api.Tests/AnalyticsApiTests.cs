using System.Net;
using System.Net.Http.Json;
using IssueTracker.Api.Features.Analytics;
using Microsoft.AspNetCore.Http;

namespace IssueTracker.Api.Tests;

public class AnalyticsApiTests(ApiFactory factory)
{
    private readonly HttpClient _client = factory.CreateClient();
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Returns_one_entry_per_day_and_every_category_and_priority()
    {
        var created = await _client.PostAsJsonAsync("/api/issues",
            new { title = "Analytics smoke test", priority = "High", categoryId = 3 }, ApiFactory.Json, Ct);
        created.EnsureSuccessStatusCode();

        var result = await _client.GetFromJsonAsync<AnalyticsDto>(
            "/api/analytics?days=30&timeZone=Europe/Madrid", ApiFactory.Json, Ct);

        Assert.Equal(30, result!.Daily.Count);
        Assert.Equal("Europe/Madrid", result.Period.TimeZone);
        Assert.Equal(5, result.ByCategory.Count);
        Assert.Equal(4, result.ByPriority.Count);
        Assert.True(result.Current.Created >= 1);
        Assert.True(result.Daily[^1].Created >= 1);
    }

    [Fact]
    public async Task Category_filter_limits_the_results()
    {
        var result = await _client.GetFromJsonAsync<AnalyticsDto>("/api/analytics?days=7&categoryId=4", ApiFactory.Json, Ct);

        Assert.Equal("Infrastructure", Assert.Single(result!.ByCategory).CategoryName);
    }

    [Theory]
    [InlineData("days=10", "Days")]
    [InlineData("timeZone=Mars/Olympus", "TimeZone")]
    [InlineData("categoryId=999", "CategoryId")]
    public async Task Invalid_parameters_return_validation_problem(string query, string field)
    {
        var response = await _client.GetAsync($"/api/analytics?{query}", Ct);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<HttpValidationProblemDetails>(ApiFactory.Json, Ct);
        Assert.Equal([field], problem!.Errors.Keys);
    }
}
