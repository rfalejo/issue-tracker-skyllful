using System.Text.Json.Serialization;
using IssueTracker.Api.Data;
using IssueTracker.Api.Features.Access;
using IssueTracker.Api.Features.Analytics;
using IssueTracker.Api.Features.Categories;
using IssueTracker.Api.Features.Issues;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// Resolve the connection string lazily so tests can override it.
builder.Services.AddDbContext<AppDbContext>((services, options) =>
    options.UseSqlServer(
        services.GetRequiredService<IConfiguration>().GetConnectionString("Default"),
        sql => sql.EnableRetryOnFailure()));

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.Configure<AccessOptions>(builder.Configuration.GetSection("Access"));
builder.Services.AddProblemDetails(options =>
    options.CustomizeProblemDetails = context =>
    {
        // Malformed JSON, unknown enum values or bad query strings: say what was wrong.
        if (context.Exception is BadHttpRequestException badRequest)
            context.ProblemDetails.Detail = badRequest.Message;
    });
builder.Services.AddValidation();
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false));
    options.SerializerOptions.NumberHandling = JsonNumberHandling.Strict;
});
builder.Services.AddOpenApi();
builder.Services.AddHealthChecks().AddDbContextCheck<AppDbContext>();

var app = builder.Build();

app.UseExceptionHandler(new ExceptionHandlerOptions
{
    StatusCodeSelector = ex => ex is BadHttpRequestException badRequest
        ? badRequest.StatusCode
        : StatusCodes.Status500InternalServerError,
});
app.UseStatusCodePages();
app.UseAccessToken();

app.MapOpenApi();
app.MapScalarApiReference();
app.MapHealthChecks("/health");

var api = app.MapGroup("/api");
api.MapAccessEndpoints();
api.MapIssueEndpoints();
api.MapCategoryEndpoints();
api.MapAnalyticsEndpoints();

await app.InitializeDatabaseAsync();

app.Run();

public partial class Program;
