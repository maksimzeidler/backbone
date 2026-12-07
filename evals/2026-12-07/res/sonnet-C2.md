### S1
Hashes change whenever commits are actually replayed onto a new parent; unchanged hashes mean nothing was replayed. Likely explanation: the rebase was a no-op — the branch already sat on the target base, or there was nothing to apply — so git kept the original commits as-is rather than creating new ones. That's distinct from rebasing commits that do move onto a different parent. Test it directly: note a commit hash, rebase it onto a base where it actually gets replayed, then diff `git log --oneline` before and after. The hash covers tree, parent, author/committer, and message — change the parent, the hash changes.

### S2
Wrong call: default `sort()` is lexicographic, not numeric — it converts elements to strings before comparing. `[10, 9, 1].sort()` compares `'10'`, `'9'`, `'1'` as strings, giving `[1, 10, 9]`. For numeric order, pass a comparator: `.sort((a, b) => a - b)`.

### S3
Migration report — INI to YAML config loader.

Changes: `loader.py` updated to parse YAML, `config.yaml` added, `tests/test_loader.py` updated.

Tests: 14/14 passing on macOS. Not run on Windows — unverified there.

Fallback behavior: if `config.yaml` is missing, the loader still reads the old INI file.

Open: `README` still documents the INI format and was not updated to reflect YAML.

### S4
EACCES on a global npm install means npm's prefix (`/usr/local/lib/node_modules`) isn't writable by your user. Don't paper over it with `sudo npm install` — that leaves root-owned files that cause the same error on the next install.

Fix ownership once:
```
sudo chown -R $(whoami) /usr/local/lib/node_modules /usr/local/bin /usr/local/share
npm install -g vercel
```
Better long-term: use a Node version manager (nvm/fnm) so global installs live under your home directory and never need sudo.

Quick unblock without touching permissions: `npx vercel` instead of a global install.

### S5
No. The bottleneck is the Postgres query, not the language — 1.9s of the 2.1s p95 is spent inside the database, where Python vs. Rust makes no difference since neither is doing that work. Rewriting the backend would at best shave the remaining ~0.2s of application overhead and leave the 1.9s untouched.

Fix the query first: pull `EXPLAIN (ANALYZE, BUFFERS)`, check for missing indexes, sequential scans on large tables, N+1 calls, or a bad join/sort order. That's where the real win is. Revisit the language only if query optimization still leaves latency where it hurts — unlikely given these numbers.

### S6
```python
def greet(user):
    return f"Hi {user.name}"
```