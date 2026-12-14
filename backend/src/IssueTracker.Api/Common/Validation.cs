using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http.HttpResults;

namespace IssueTracker.Api.Common;

/// <summary>
/// Request shape is validated with DataAnnotations (AddValidation). Checks that need the database
/// return the same ValidationProblem shape through <see cref="Problem"/>, keyed by the property name.
/// </summary>
public static class Validation
{
    public const string CategoryNotFound = "The selected category does not exist.";

    public static ValidationProblem Problem(string field, string message) =>
        TypedResults.ValidationProblem(new Dictionary<string, string[]> { [field] = [message] });
}

/// <summary>An IANA (or Windows) time zone id known to this machine, such as Europe/Madrid.</summary>
[AttributeUsage(AttributeTargets.Property | AttributeTargets.Parameter)]
public sealed class TimeZoneIdAttribute() : ValidationAttribute("Unknown time zone. Use an IANA name such as Europe/Madrid.")
{
    public override bool IsValid(object? value) =>
        value is not string id || TimeZoneInfo.TryFindSystemTimeZoneById(id, out _);
}
