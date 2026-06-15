# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

This is an **OpenClaw agent workspace** that hosts the `gstack` skill — a fast headless browser (Playwright-backed) and a suite of Claude Code workflow skills (ship, review, QA, plan-review, retro, etc.).

The actual codebase lives under `skills/gstack/`. All development commands, architecture docs, and contributing guidelines are there:

- `skills/gstack/CLAUDE.md` — build commands, project structure, workflow rules (start here)
- `skills/gstack/ARCHITECTURE.md` — deep-dive on browser daemon, ref system, security model
- `skills/gstack/SKILL.md` — auto-generated user-facing skill documentation (do not edit directly)
- `skills/gstack/CONTRIBUTING.md` — PR process, eval protocols, release flow

## Workspace-level files

The root files are OpenClaw agent-framework files — they govern the AI agent that lives in this workspace, not the gstack codebase:

| File | Purpose |
|------|---------|
| `AGENTS.md` | Session startup rules, memory system, red lines, group-chat behavior |
| `SOUL.md` | Agent personality and operating principles |
| `IDENTITY.md` | Agent name, creature, vibe, avatar (fill in on first run) |
| `USER.md` | Notes about the human — update as you learn |
| `TOOLS.md` | Local tool specifics (SSH hosts, camera names, TTS voice preferences) |
| `HEARTBEAT.md` | Periodic check-in tasks (keep minimal to limit token burn) |
| `.clawhub/lock.json` | Installed skill registry (managed by ClawHub, do not edit) |
| `.openclaw/workspace-state.json` | Workspace bootstrap/setup timestamps |

## Key development commands (run from `skills/gstack/`)

```bash
bun install              # install dependencies
bun test                 # run free tests (<5s, no API cost)
bun run build            # gen docs + compile browse binary
bun run gen:skill-docs   # regenerate SKILL.md from templates
bun run dev <cmd>        # run browse CLI in dev mode
bun run test:evals       # paid evals: LLM judge + E2E (~$4/run, needs ANTHROPIC_API_KEY)
bun run skill:check      # health dashboard for all skills
```

## Architecture in one paragraph

`gstack browse` is a persistent Chromium daemon (auto-start, 30 min idle timeout) that a compiled Bun CLI talks to over localhost HTTP with bearer-token auth. The agent uses `$B <command>` to navigate, snapshot, interact, and assert. The snapshot system produces an accessibility tree with `@e` ref IDs that the agent uses instead of CSS selectors, backed by Playwright Locators (no DOM mutation). SKILL.md files are generated from `.tmpl` templates at build time — edit `.tmpl`, run `gen:skill-docs`, commit both.

## Vendored symlink gotcha

`.claude/skills/gstack` may be a symlink back to `skills/gstack/` (gitignored). If so, skill template changes go live immediately for all Claude Code sessions. Run `ls -la .claude/skills/gstack` each session to know whether you're on a live symlink or a real copy.
