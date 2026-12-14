# AI coding session

This project was built in one long Claude Code session (desktop app, Code tab) on 2026-12-13 and 2026-12-14, local time. It went from creating the GitHub repository to the hosted demo on Azure. This folder holds that session's transcript.

| File | What it is |
| --- | --- |
| [transcript.md](transcript.md) | The conversation, easy to read: your messages, Claude's replies, and each tool call with its result inside a collapsed block. Long inputs and outputs are cut at 2,500 characters. |
| [conversation.jsonl](conversation.jsonl) | The raw conversation records from Claude Code's session files, one JSON object per line, in order: every user, assistant, system and attachment record, with full tool inputs and outputs. |

## How it was exported

The session continued across several context compactions and app restarts, so Claude Code stored it in six transcript files under `~/.claude/projects/`. Each resumed file repeats the messages before it. The export merges the six files in order and keeps each record once, matched by its `uuid`.

Left out of the raw file:

- **Bookkeeping records** that aren't part of the conversation: API request copies, telemetry, file-history backups, and title and mode markers.
- **Base64 image data** (screenshots that Claude took and read), about 40 MB. Each image becomes `[image omitted, N KB]`. The app screenshots are in [docs/screenshots](../docs/screenshots).
- **Claude's reasoning** is in the raw file as `thinking` blocks, but not in the Markdown transcript.

## Redactions

Private and sensitive values are replaced with `[REDACTED]`, in both files and everywhere they appear:

- Personal names, email addresses, the local Linux user name and machine name, and a LAN IP address.
- The hosted demo's access token, the Azure SQL admin password, GitHub tokens, Azure subscription, tenant and identity IDs. None of these was printed during the session; they're checked anyway. The local SQL Server password is also redacted, even though it's the development default in `.env.example`.
- Names of unrelated Azure resource groups and DNS zones in the same subscription.

Kept on purpose: the GitHub handle and the demo's domain, which are already public in the repository, and public resource names such as the Container App's address.
