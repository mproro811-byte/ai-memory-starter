# Changelog

All notable changes to AI Memory Starter. Format: date, version, short list.

## 1.1.2 — 2027-01-02

- Template: `.gitignore` — keys, secrets, cache, logs and `users.json` stay out of git.
- Template: `AGENTS.md` — new «Графика и ассеты» section: make art yourself, no third-party images without permission, bring it to 7/10.
- Template: `RUNBOOK.md` — scenario 9: connect MCP tools for memory.
- Linter: `--help` flag with the list of checks.
- Docs: version, file map and MCP FAQ in both READMEs.

## 1.1.1 — 2026-12-31

- Template: new `memory/libs.md` — registry of libraries, tools and agent skills.
- Template: `AGENTS.md` — rule for initiative inside the task, rule for checking the result, `libs.md` in the memory rules.
- Template: `RUNBOOK.md` — look into `libs.md` before a task, new scenario for adding a library or skill.
- Linter: `secret` check (API keys and tokens in `.md`), `empty-section` check for all files in `memory/`, `--version` flag.
- Docs: changelog, updated file map and linter tags in both READMEs.

## 1.1.0 — 2026-12-29

- Template: brief (goal / limits / check), git rules and rollback, `memory/chatgpt-export.md`.
- Docs: new graph image, git step in both READMEs.

## 1.0.0 — 2026-12-29

- First version: `template/` (AGENTS.md, RUNBOOK.md, index.md, `memory/` files, `inbox/`), linter `lint/lint.mjs`, `check.bat`, README in English and Russian, MIT license.
