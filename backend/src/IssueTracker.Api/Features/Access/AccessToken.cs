using System.ComponentModel.DataAnnotations;
using System.Diagnostics.CodeAnalysis;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;

namespace IssueTracker.Api.Features.Access;

/// <summary>
/// Optional shared access token for the hosted version. When <see cref="Token"/> is empty (local
/// development, Docker Compose, tests) the API is open. When set (Access__Token), every /api route
/// except /api/access needs the token's cookie.
/// </summary>
public sealed class AccessOptions
{
    public string? Token { get; set; }

    [MemberNotNullWhen(true, nameof(Token))]
    public bool IsRequired => !string.IsNullOrWhiteSpace(Token);
}

public record AccessSessionDto(bool Required, bool SignedIn);

public class LoginRequest
{
    [Required]
    [StringLength(200)]
    public string? Token { get; init; }
}

public static class AccessToken
{
    public const string CookieName = "issue_tracker_access";

    /// <summary>The cookie lasts as long as the hosted demo (two weeks).</summary>
    public static readonly TimeSpan CookieLifetime = TimeSpan.FromDays(14);

    public static bool Matches(string? candidate, AccessOptions options) =>
        candidate is not null
        && options.IsRequired
        && CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(candidate), Encoding.UTF8.GetBytes(options.Token));

    public static bool IsSignedIn(HttpContext context, AccessOptions options) =>
        !options.IsRequired || Matches(context.Request.Cookies[CookieName], options);

    /// <summary>Answers 401 for /api requests without a valid cookie, when a token is configured.</summary>
    public static IApplicationBuilder UseAccessToken(this IApplicationBuilder app) =>
        app.Use(async (context, next) =>
        {
            var options = context.RequestServices.GetRequiredService<IOptions<AccessOptions>>().Value;
            var path = context.Request.Path;
            var guarded = path.StartsWithSegments("/api") && !path.StartsWithSegments("/api/access");

            if (guarded && !IsSignedIn(context, options))
            {
                await TypedResults.Problem(
                    statusCode: StatusCodes.Status401Unauthorized,
                    title: "Sign in with the access token first.").ExecuteAsync(context);
                return;
            }

            await next(context);
        });
}
