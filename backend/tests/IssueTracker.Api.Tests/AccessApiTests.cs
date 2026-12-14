using System.Net;
using System.Net.Http.Json;
using IssueTracker.Api.Features.Access;
using Microsoft.AspNetCore.Mvc.Testing;

namespace IssueTracker.Api.Tests;

/// <summary>The hosted version's access token. Other test classes run without one, like local development.</summary>
public class AccessApiTests(ApiFactory factory)
{
    private const string Token = "3f0c8f9e-4d5b-4c1e-9a7e-2b6d1c0e8a41";
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    // HTTPS so the client's cookie container sends the Secure cookie back.
    private HttpClient CreateClient() => factory
        .WithWebHostBuilder(builder => builder.UseSetting("Access:Token", Token))
        .CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost") });

    [Fact]
    public async Task Api_needs_the_token_but_health_and_session_do_not()
    {
        var client = CreateClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/issues", Ct)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/health", Ct)).StatusCode);
        var session = await client.GetFromJsonAsync<AccessSessionDto>("/api/access/session", Ct);
        Assert.Equal(new AccessSessionDto(Required: true, SignedIn: false), session);
    }

    [Fact]
    public async Task Wrong_token_is_rejected()
    {
        var client = CreateClient();

        var login = await client.PostAsJsonAsync("/api/access/login", new { token = "not-the-token" }, Ct);

        Assert.Equal(HttpStatusCode.Unauthorized, login.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/categories", Ct)).StatusCode);
    }

    [Fact]
    public async Task Signing_in_opens_the_api_until_signing_out()
    {
        var client = CreateClient();

        var login = await client.PostAsJsonAsync("/api/access/login", new { token = $" {Token} " }, Ct);
        Assert.Equal(HttpStatusCode.NoContent, login.StatusCode);
        Assert.Contains(login.Headers.GetValues("Set-Cookie"), c => c.Contains("httponly") && c.Contains("samesite=strict"));
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/categories", Ct)).StatusCode);
        Assert.Equal(new AccessSessionDto(true, true), await client.GetFromJsonAsync<AccessSessionDto>("/api/access/session", Ct));

        await client.PostAsync("/api/access/logout", null, Ct);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/categories", Ct)).StatusCode);
    }

    [Fact]
    public async Task Without_a_configured_token_the_api_is_open()
    {
        var client = factory.CreateClient();

        Assert.Equal(new AccessSessionDto(false, true), await client.GetFromJsonAsync<AccessSessionDto>("/api/access/session", Ct));
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/categories", Ct)).StatusCode);
    }
}
