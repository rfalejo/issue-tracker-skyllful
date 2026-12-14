# Hosted demo on Azure

The demo runs at **https://skyllful-challenge.rfalejo.dev** until **2026-12-28 06:00 UTC**, when the whole resource group is deleted automatically. Visitors sign in with a shared access token.

Every name and secret used below lives in `.env.azure` at the repository root. That file is gitignored and is never committed.

## What runs where

| Part | Azure service | Cost |
| --- | --- | --- |
| nginx (frontend) and the API | One Container App with two containers, consumption plan, 0 to 1 replicas | Free monthly grant: 180,000 vCPU-seconds, 360,000 GiB-seconds and 2 million requests |
| Database | Azure SQL Database free offer: serverless General Purpose, 2 vCores max | Free: 100,000 vCore-seconds and 32 GB a month. It pauses when the allowance runs out, so it never bills |
| Images | GitHub Container Registry, private | Free |
| HTTPS certificate | Container Apps managed certificate | Free |
| Deletion schedule | Automation account with one runbook | Free: 500 job minutes a month |

- **Resource group:** `rg-issue-tracker-skyllful`, tagged `deleteAfter=2026-12-28`.
- **Regions:** the app runs in East US 2. The database is in Central US, because East US 2 and East US were not accepting new SQL servers.
- **Logging:** turned off in the Container Apps environment, so there is no Log Analytics workspace to pay for. `az containerapp logs show` still streams console output.

How it fits together:

- **Two containers, one app:** nginx and the API share the app's network, so nginx proxies `/api` to `http://localhost:8080` (`API_UPSTREAM`). In Docker Compose the same image uses its default, `http://api:8080`.
- **Scale to zero:** the app stops after a few idle minutes. The first request afterwards waits for the containers to start, and for the database to wake if it has paused.
- **Database setup on start:** the API applies migrations at startup and seeds the sample data when the database is empty.

## Access token

`Access__Token` turns on the shared-token sign-in described in [SPEC 2.2](SPEC.md#22-extras). The hosted app gets it from the `access-token` secret. Locally it is never set, so the app is open there.

To rotate the token, set a new `ACCESS_TOKEN` in `.env.azure`, then:

```bash
set -a && . ./.env.azure && set +a && az containerapp secret set -n $CONTAINER_APP -g $AZURE_RESOURCE_GROUP --secrets access-token=$ACCESS_TOKEN && az containerapp revision restart -n $CONTAINER_APP -g $AZURE_RESOURCE_GROUP --revision $(az containerapp show -n $CONTAINER_APP -g $AZURE_RESOURCE_GROUP --query properties.latestRevisionName -o tsv)
```

Cookies signed with the old token stop working straight away.

## Deploy a new version

The images are tagged `<commit>-<UTC time>`. Pushing them needs `gh` with the `write:packages` scope.

```bash
TAG=$(git rev-parse --short HEAD)-$(date -u +%Y%m%d%H%M) && gh auth token | docker login ghcr.io -u rfalejo --password-stdin && docker build -t ghcr.io/rfalejo/issue-tracker-skyllful-api:$TAG -f backend/src/IssueTracker.Api/Dockerfile backend && docker build -t ghcr.io/rfalejo/issue-tracker-skyllful-web:$TAG frontend && docker push ghcr.io/rfalejo/issue-tracker-skyllful-api:$TAG && docker push ghcr.io/rfalejo/issue-tracker-skyllful-web:$TAG && echo $TAG
```

```bash
set -a && . ./.env.azure && set +a && az containerapp update -n $CONTAINER_APP -g $AZURE_RESOURCE_GROUP --container-name api --image ghcr.io/rfalejo/issue-tracker-skyllful-api:$TAG && az containerapp update -n $CONTAINER_APP -g $AZURE_RESOURCE_GROUP --container-name web --image ghcr.io/rfalejo/issue-tracker-skyllful-web:$TAG
```

Azure pulls the images with a classic GitHub token that has only the `read:packages` scope. It is stored as the `ghcr-pull-token` secret and expires after 30 days.

## Custom domain

The domain's DNS is at Namecheap, with two records:

| Type | Host | Value |
| --- | --- | --- |
| CNAME | `skyllful-challenge` | `ca-issue-tracker.calmflower-7b44f415.eastus2.azurecontainerapps.io` |
| TXT | `asuid.skyllful-challenge` | The environment's custom domain verification ID |

The managed certificate renews automatically for as long as the CNAME stays in place. Remove both records once the demo is deleted.

## Deletion

The runbook `Delete-ResourceGroup` in `aa-issue-tracker-skyllful` runs once, on 2026-12-28 at 06:00 UTC. It signs in with the account's managed identity, which is Contributor on this resource group only, and deletes the group, the Automation account included.

- **Test it** without deleting anything: start the runbook with `DryRun=true`.
- **Delete it now:**

```bash
az group delete -n rg-issue-tracker-skyllful --yes --no-wait
```

- **Keep it longer:** change the start time of the `delete-on-2026-12-28` schedule in the Automation account.
