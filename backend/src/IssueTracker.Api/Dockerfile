# Build context: ./backend
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Directory.Build.props Directory.Packages.props .editorconfig ./
COPY src/IssueTracker.Api/IssueTracker.Api.csproj src/IssueTracker.Api/
RUN dotnet restore src/IssueTracker.Api/IssueTracker.Api.csproj
COPY src/IssueTracker.Api/ src/IssueTracker.Api/
RUN dotnet publish src/IssueTracker.Api/IssueTracker.Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "IssueTracker.Api.dll"]
