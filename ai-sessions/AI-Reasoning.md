# How I used AI

I built this project in one session with Claude Code, the desktop app, running Claude Opus 5.5. I set the requirements and made the product and deployment decisions. Claude wrote the code, tests and docs and ran the commands, and I reviewed each step before it was committed. The conversation is in [transcript.md](transcript.md), and every tool call is in [conversation.jsonl](conversation.jsonl).

I generated the design mockups in [docs/mockups](../docs/mockups) with Nano Banana 3. Claude built the interface from those images.

Here you can see my Gemini conversations:
- [V1 design](https://share.gemini.google/rjhhze31bLh9)
- [V2 redesign](https://share.gemini.google/PlBWoJ1psgrp)

## How the work went

- Claude turned the challenge brief and the mockups into a proposal. I reviewed it with inline comments, and it became [docs/SPEC.md](../docs/SPEC.md). Later additions, such as the v2 refresh and the analytics page, went into the spec before any code was written.
- I had the work split into one commit per part. From then on, nothing was pushed until Claude had checked the changes for credentials and personal data.
- Before every commit, formatting, lint, type checks, the API tests and the Playwright tests had to pass. CI runs the same checks on Linux and Windows, and [AGENTS.md](../AGENTS.md) keeps the rules for whoever works on the project next.

## Where I overrode or corrected it

- Claude's proposal let a resolved issue be undone or reopened, with a concurrency check so two people couldn't overwrite each other. I cut that, so resolving is one-way. The change removed an endpoint, the undo toast and a database column.
- I asked for the project to run the same way on Windows and Linux. That brought a line-ending rule, a startup path with no shell scripts, and a Windows CI job.
- For each mockup, Claude sorted the elements into apply, apply with changes, and drop. From the v2 mockup I took only the "apply as designed" group, plus a darker green on buttons so the white text stays readable. The "1 critical" alert, "+4 this week" and the Ctrl K shortcut stayed out.
- Claude suggested limiting the local SQL Server port to this machine. I left it as it was.
- For Azure, Claude recommended Azure Container Registry. I chose GitHub Container Registry, which is free, and created its read-only pull token myself.
- Claude's deployment plan left the hosted demo open to anyone. I asked for a simple sign-in with a shared token, on the hosted version only.
- Claude's first export of this transcript included every tool call. I had it cut down to the conversation, with the full trace left in the JSONL file.

I kept secrets out of the chat: I saved the GitHub token to the gitignored `.env.azure` file and added the DNS records myself.
