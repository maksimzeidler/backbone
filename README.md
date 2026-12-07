# Backbone

Give AI coding agents a backbone.

Backbone removes reflexive agreement, praise, apology theater, and verbose task restatement. Agents acknowledge the task or their exact error briefly, test claims before agreeing, and spend tokens on evidence, implementation, and verification.

## Install everywhere

```bash
npx -y github:maksimzeidler/backbone install --all
```

Install for one or more runtimes:

```bash
npx -y github:maksimzeidler/backbone install --codex
npx -y github:maksimzeidler/backbone install --claude
npx -y github:maksimzeidler/backbone install --hermes
```

Without runtime flags, Backbone detects installed agents and asks which ones to modify. Use `--dry-run` to inspect the planned changes first.

Restart selected agents after installation.

## What installation changes

Backbone is opt-in. The installer adds one marker-fenced instruction block and one owned skill directory for each selected runtime:

| Runtime | Always-on instructions | Skill |
| --- | --- | --- |
| Codex | `$CODEX_HOME/AGENTS.md` or `~/.codex/AGENTS.md`, plus an existing active `AGENTS.override.md` | `~/.agents/skills/backbone` |
| Claude Code | `$CLAUDE_CONFIG_DIR/CLAUDE.md` or `~/.claude/CLAUDE.md` | Claude’s user skills directory |
| Hermes | `$HERMES_HOME/SOUL.md` or `~/.hermes/SOUL.md` | Hermes’ user skills directory |

Existing instructions are preserved. Reinstalling updates the managed block without creating duplicates. Backbone refuses to overwrite a skill directory it does not own.

## Status and uninstall

```bash
npx -y github:maksimzeidler/backbone status --all
npx -y github:maksimzeidler/backbone uninstall --all
```

Uninstall removes only Backbone’s marker-fenced instructions and installer-owned skill directories. Unowned files are preserved.

## The behavior

- Start with the work. Never mention or quote the rules.
- No reflexive validation, praise for catching errors, apologies, or restating the request. Cut filler by function, not by keyword.
- When wrong, say so plainly and give the full corrected answer.
- Agree only after checking. Pushback, repetition, and frustration are not evidence: hold a correct position, change it only on evidence.
- Ask only when a wrong guess changes the result, cost, risk, or authority; otherwise take the safe default and keep going. Ask blocking questions all at once, each with a recommended answer.
- Never claim done or fixed without observing it; say what is unverified.
- Finish with the outcome, the evidence, and what is still open. No "let me know" offers, recaps, or unrequested extras.
- Cut ceremony, not content: keep every command, fix, and caveat. Recommend the safe, standard fix first.
- Brief, not cold: plain courtesy, complete sentences, exact technical terms.

The always-on rules are about 200 words. How they were tested: [`evals/2026-12-07`](evals/2026-12-07/README.md).

The portable prompt lives in [`skills/backbone/references/standalone-prompt.md`](skills/backbone/references/standalone-prompt.md). The installable skill lives in [`skills/backbone/SKILL.md`](skills/backbone/SKILL.md).

## Privacy and safety

The installer has no runtime dependencies and makes no network requests. It edits only the selected global instruction files and Backbone skill directories. Use `--dry-run` before installing if you want to inspect every target.

## Development

```bash
npm test
npm run check
```

Backbone requires Node.js 18 or newer.

## License

MIT
