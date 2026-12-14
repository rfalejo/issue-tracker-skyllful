using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.Extensions.Options;

namespace IssueTracker.Api.Features.Access;

public static class AccessEndpoints
{
    public static RouteGroupBuilder MapAccessEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/access").WithTags("Access");
        group.MapGet("/session", GetSession).WithName("GetAccessSession");
        group.MapPost("/login", Login).WithName("Login");
        group.MapPost("/logout", Logout).WithName("Logout");
        return group;
    }

    private static Ok<AccessSessionDto> GetSession(HttpContext context, IOptions<AccessOptions> options) =>
        TypedResults.Ok(new AccessSessionDto(options.Value.IsRequired, AccessToken.IsSignedIn(context, options.Value)));

    private static Results<NoContent, ProblemHttpResult> Login(
        LoginRequest request, HttpContext context, IOptions<AccessOptions> options)
    {
        var access = options.Value;
        if (!access.IsRequired)
            return TypedResults.NoContent();

        if (!AccessToken.Matches(request.Token?.Trim(), access))
        {
            return TypedResults.Problem(
                statusCode: StatusCodes.Status401Unauthorized,
                title: "That access token is not valid.");
        }

        // HttpOnly: scripts cannot read it. Strict: other sites cannot send it. Secure: HTTPS only (localhost is exempt).
        context.Response.Cookies.Append(AccessToken.CookieName, access.Token, new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.Strict,
            MaxAge = AccessToken.CookieLifetime,
            Path = "/",
        });
        return TypedResults.NoContent();
    }

    private static NoContent Logout(HttpContext context)
    {
        context.Response.Cookies.Delete(AccessToken.CookieName, new CookieOptions { Secure = true, SameSite = SameSiteMode.Strict, Path = "/" });
        return TypedResults.NoContent();
    }
}
