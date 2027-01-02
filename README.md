[English](README.md) | [Русский](README.ru.md)

# AI Memory Starter — memory for your AI agent

You give your AI agent tasks, and every time it is like it sees you for the first time: it forgot who you are, what your projects are, what mistakes you already made.

This folder is ready-made memory for an agent. Copy it, fill it in, and any agent (Freebuff, Claude Code, Cursor and others) that opens your folder knows who you are and how to work with you.

> Current version: **1.1.2** — see [CHANGELOG.md](CHANGELOG.md). Website: https://mproro811-byte.github.io/ai-memory-starter/

## What it looks like

![Graph view in Obsidian](docs/graph.png)

The link map of the template. Each circle is a file, each line is a `[[link]]`. Open the folder in Obsidian and press **Ctrl+G** to see your own graph.

## What you need

1. **Obsidian** — a free notes app. Download: https://obsidian.md/download (optional, but it is nicer: search and graph).
2. **AI agent** — Freebuff Desktop, Claude Code, Cursor, or any AI that can read a folder.
3. **Node.js** — only for the linter. Download: https://nodejs.org (LTS version is fine).

## Step by step (2 minutes)

### Step 1. Copy the template

Copy the `template` folder to a place you like and name it, for example, `my-memory`.

### Step 2. Open it in Obsidian (optional)

1. Start Obsidian.
2. Click **Open folder as vault**.
3. Pick `my-memory`.
4. Open `index.md` — it is the map. Links like `[[projects]]` are clickable.
5. Press **Ctrl+G** — you get the graph like on the picture.

### Step 3. Fill in 2 files

This is the most important part. You can leave the rest as is.

- **`memory/about_me.md`** — who you are, language, style you like.
- **`memory/projects.md`** — your projects. See the example inside and replace it with yours.

It is easier to do this with the agent: tell it "fill in about me". After you say "approved", the agent stops editing that file.

### Step 4. Give the folder to your agent

Open the folder in your agent and type:

```
Read AGENTS.md and remember it.
```

That is it. The agent reads the rules and the memory, and then it will:
- read memory before each task;
- update project status after work;
- record mistakes so it does not repeat them;
- sort notes from `inbox/` when you say "triage inbox".

### Step 5. Run the linter (optional)

**Windows:** double-click `check.bat`. It checks the template. To check your own folder:

```
check.bat C:\path\to\my-memory
```

**Any system:**

```
node lint/lint.mjs my-memory
```

You will see either:

```
OK: 12 files, no problems. (lint 1.1.2)
```

or a list of problems, for example:

```
✗ index.md:5 [broken-link] [[old-note]] — file not found
✗ memory/projects.md:18 [project-status] "projects/my-game/": no "Status" field

Total problems: 2
```

Each line shows `file:line`, what happened, and the check name:

| Tag | Meaning | How to fix |
|---|---|---|
| `broken-link` | `[[...]]` link points to a missing file | create the file or fix the link |
| `duplicate` | the same bullet is in two memory files | delete the extra one |
| `project-status` | project has no "Status" field | add `- **Status:** in progress` |
| `project-check` | project has no "Check" field | add `- **Check:** how to know it is done` |
| `empty-section` | `##` section is empty | fill it or delete it |
| `secret` | a line looks like an API key or token | remove it from memory and from git |

`node lint/lint.mjs --help` shows the same list of checks in the terminal.

Exit code: `0` — no problems, `1` — problems found.

### Step 6. Keep a git history (recommended)

One command gives you an undo button for your memory:

```
git init
git add .
git commit -m "my memory"
```

Ask the agent to commit after each work session. If the agent breaks a file, `git restore <file>` brings it back. The template already has a `.gitignore` that keeps keys, secrets and cache out of git.

## What is where

| File or folder | In plain words |
|---|---|
| `AGENTS.md` | rules for the agent: language, style, how to work with memory |
| `RUNBOOK.md` | playbook: what to do in common cases |
| `index.md` | folder map for Obsidian |
| `memory/about_me.md` | who you are and how to work with you |
| `memory/projects.md` | your projects: what, status, how to check |
| `memory/mistakes.md` | mistakes and lessons |
| `memory/ideas.md` | raw ideas for later |
| `memory/decisions.md` | decision log |
| `memory/chatgpt-export.md` | prompt to export memory from ChatGPT into `inbox/` |
| `memory/libs.md` | registry of libraries, tools and agent skills |
| `CHANGELOG.md` | what changed in each version |
| `inbox/` | raw notes; the agent sorts them on command |
| `lint/` | the linter |
| `check.bat` | one-click linter launcher on Windows |
| `.gitignore` | keeps keys, secrets, cache and logs out of git |

## FAQ

**Is Obsidian required?**
No. Everything is plain `.md` text. Obsidian just shows it nicely and builds the graph.

**What is `[[projects]]`?**
A link to `projects.md`. In Obsidian it is clickable, and the graph shows the connection. If the file is missing, the linter reports `broken-link`.

**Does it work with Claude Code / Cursor / Freebuff?**
Yes. `AGENTS.md` is the common convention; copy its content into `CLAUDE.md` or `.cursorrules` if your agent expects those names.

**Why `memory/libs.md`?**
It keeps the libraries, tools and skills you already checked, so the agent does not search for them again. Add a line when you find something useful.

**Can the agent reach my memory through MCP?**
Yes. Connect any MCP server for your memory folder, or write a small one. See RUNBOOK scenario 9 and add the server to `memory/libs.md`.

**I am afraid the agent will break my memory.**
Keep the folder in git: each task is a commit, and `git restore` rolls a broken file back. After you say "approved", the agent does not touch `about_me.md`.

## License

MIT — use, change, share. See `LICENSE`.
