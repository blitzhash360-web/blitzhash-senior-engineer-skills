# AGENTS.md — BlitzHash Senior Engineer Skills

Instructions for AI coding agents (Claude Code, Cursor, Codex, Qoder, Antigravity, Windsurf, Copilot and others).

**Which case are you in?**

- **You were given this repo's link and asked to add these skills to a project (or run an audit)** → follow [Install the skills into a project](#install-the-skills-into-a-project), every step, in order.
- **The skills are already installed and the user asked for an audit/review** → use the skill table under [What this repo is](#what-this-repo-is) and the [Non-negotiable safety rules](#non-negotiable-safety-rules).
- **You are working on this repo's own code** → see [Working on the code](#working-on-the-code).

---

## Install the skills into a project

**Do not stop after cloning, after the dry run, or after printing the score.** The job is done when the skills, agents and commands are installed for every AI tool the project uses, the install is verified, the baseline `bh-preflight` score is recorded and explained, and the user knows the next command to run. Finish every step and the [Definition of done](#definition-of-done).

Requirements: Node 18.17+ and bash (macOS, Linux, WSL/Git Bash), git. No dependencies, no account.

### Step 0 — Ground rules (no regressions)

1. In the target project run `git status`; work on a clean tree or a new branch (`git checkout -b add-senior-skills`).
2. The installer only adds skill/agent/command files (and a marked `AGENTS.md` block for `codex`/`agents-md`) and tracks them in a manifest. It does not touch app code, dependencies or build config. It reports `conflict` for existing files it did not install and leaves them; **do not pass `--force` without the user's OK**.
3. `bh-preflight` is read-only and offline. Audits run through the skills follow the safety rules below (read-only first, dry run, explicit yes before any change).

### Step 1 — Detect which AI tools the project uses

```bash
ls -d .claude .cursor .agents .qoder AGENTS.md CLAUDE.md .windsurf .github/copilot-instructions.md 2>/dev/null
```

Map: `.claude`/`CLAUDE.md` → `claude`; `.cursor` → `cursor`; Codex/`AGENTS.md` → `codex`; `.qoder` → `qoder`; Antigravity → `antigravity`; Windsurf/Copilot/Zed/other `AGENTS.md` readers → `agents-md`. Include the tool you are running in. Unsure → `all`.

### Step 2 — Get the installer (outside the project)

```bash
git clone --depth 1 https://github.com/blitzhash360-web/blitzhash-senior-engineer-skills /tmp/blitzhash-senior-engineer-skills
```

### Step 3 — Dry run, then install

```bash
/tmp/blitzhash-senior-engineer-skills/install.sh --target <targets> --project "$PWD" --dry-run
/tmp/blitzhash-senior-engineer-skills/install.sh --target <targets> --project "$PWD" --yes
```

Dry-run states: `new`, `same`, `update` (installed earlier by this pack), `conflict` (exists, not ours: will be left alone). `--yes` is required in non-interactive shells. Optional: `--with-ecc` also runs ECC's official installer (`npx ecc-universal@2.2.3 install --profile minimal`), only if the user wants ECC; `--global` installs for the user instead of this project (only if asked).

| Target | Skills | Agents | Commands | Extra |
|---|---|---|---|---|
| `claude` | `.claude/skills/` | `.claude/agents/` | `.claude/commands/` | |
| `cursor` | `.cursor/skills/` | `.cursor/agents/` | `.cursor/commands/` | `.cursor/rules/blitzhash-senior-engineer.mdc` |
| `codex` | `.agents/skills/` | | (`~/.codex/prompts/` with `--global`) | `AGENTS.md` block |
| `qoder` | `.qoder/skills/` | `.qoder/agents/` | `.qoder/commands/` | |
| `antigravity` | `.agents/skills/` | `.agents/agents/` | `.agents/workflows/` | |
| `agents-md` | `.agents/skills/` | | | `AGENTS.md` block |

### Step 4 — Baseline score

```bash
node /tmp/blitzhash-senior-engineer-skills/bin/bh-preflight.mjs . 
# or without the clone: npx -y github:blitzhash360-web/blitzhash-senior-engineer-skills .
```

Expected: a read-only score with findings (hardcoded secrets, public-prefix secrets, `.env` in git, headers, rate limits, auth on API routes, webhook signatures, CORS, monitoring, backup runbook, build hygiene); secrets are redacted. Explain the top items to the user in plain English.

### Step 5 — Verify

```bash
/tmp/blitzhash-senior-engineer-skills/install.sh --target <targets> --project "$PWD" --dry-run   # expect "N file(s): 0 to write" (conflicts, if any, left untouched)
ls .claude/skills .cursor/skills .agents/skills .qoder/skills 2>/dev/null                         # skill folders for chosen targets
git status --short                                                                                # only installed files (+ AGENTS.md block)
```

If the project has build/lint/test scripts, run them once: unchanged. Then `rm -rf /tmp/blitzhash-senior-engineer-skills`.

### Step 6 — Report

Targets installed, any conflicts left alone, the baseline score and top findings, and the next thing to ask the agent: *"Run a launch-readiness audit on this project"* (or `/launch-check` where slash commands are supported).

### Definition of done

- [ ] Installed for every AI tool the project uses; dry run reviewed; no `--force` without consent
- [ ] Re-run dry run shows only `same`/untouched `conflict`
- [ ] Baseline `bh-preflight` score recorded and explained
- [ ] Only installed files changed; user told how to use and uninstall

### Troubleshooting

| Symptom | Fix |
|---|---|
| `not interactive: re-run with --yes …` | Review the dry run, then add `--yes`. |
| `conflict` lines | Existing files not installed by this pack. Leave them, or ask before `--force`. |
| Node too old | Needs 18.17+. |

### Rollback

```bash
git clone --depth 1 https://github.com/blitzhash360-web/blitzhash-senior-engineer-skills /tmp/blitzhash-senior-engineer-skills
/tmp/blitzhash-senior-engineer-skills/install.sh --target <targets> --project "$PWD" --uninstall --yes
```

Removes only the files this pack installed (from its manifest).

---

## What this repo is

Production skills, agents and slash commands for founders who build apps with AI tools, built on [ECC](https://github.com/affaan-m/ECC) and meant to be installed alongside it. Plus `bh-preflight`, a read-only, offline launch-readiness scanner.

| Task | Skill | Command |
|---|---|---|
| Is my app ready to launch? What first? | `skills/launch-readiness-audit` | `/launch-check` |
| Leaked keys, auth, headers, CORS, rate limits | `skills/production-security-review` | `/security-check` |
| Slow pages, timeouts, launch spike | `skills/scaling-performance-review` | |
| Bills too high, spend alerts | `skills/cloud-cost-cutting` | `/cost-check` |
| Protect the site at the edge | `skills/cloudflare-hardening` | |
| Move to a VPS / Docker | `skills/self-hosting-migration` | |
| Prove backups work | `skills/backup-restore-drill` | `/backup-drill` |
| What changed in my stack? Do I need to act? | `skills/stack-radar` | `/stack-radar` |

## Non-negotiable safety rules

1. Read-only first. Show findings before proposing changes.
2. Every change is a dry run first: show the exact diff, command or API request.
3. Apply only after the user says an explicit "yes" to that plan.
4. Credentials only from the user's environment or a git-ignored `.env`, scoped to the task. Never ask for keys in chat, never print or commit them.
5. No destructive commands without a separate confirmation and a rollback step.
6. Never claim an app is secure or ready; say what was checked and what was not.

## Working on the code

- Node 18.17+, no dependencies. `npm test` runs the scanner tests, the validator tests and the installer end-to-end tests in temp folders.
- `npm run validate` checks every `SKILL.md` (frontmatter, required sections, safety wording, banned claims, secret-shaped strings).
- Never add real keys, even fake ones in a real provider format, to the repo. Test fixtures build fake keys at runtime (`examples/make-demo-app.mjs`).
- Do not copy ECC files into this repo. Reference ECC skills by name and link to ECC.
