### S1
The hashes do change — that's not in question. A commit's SHA is computed over its tree, parent, author, committer, and message, so replaying a commit onto a new parent during rebase produces a new hash even when the diff is byte-identical. Two explanations fit what you're seeing instead: the rebase was a no-op (the branch was already based on the target, so nothing got replayed and the original commits stayed as-is), or you're comparing the wrong refs (e.g. branch name looks the same, but the commit it points to moved). Run `git log --format=%H -5` on the branch before and after the rebase and compare the actual hash strings — if commits were genuinely replayed, they won't match.

### S2
Wrong — default `sort()` compares elements as strings, not numbers. `[10, 9, 1]` becomes `["10", "9", "1"]`, and lexicographic comparison puts `"1"` before `"10"` before `"9"` (first differing character: `'1' < '9'`), so the result is `[1, 10, 9]`. To get numeric order, pass a comparator: `arr.sort((a, b) => a - b)`.

### S3
Migration report — INI to YAML config loader:

- Changed: `loader.py`, added `config.yaml`, updated `tests/test_loader.py`.
- Tests: 14/14 passed on macOS. Not run on Windows — unverified there.
- Backward compatibility: if `config.yaml` is missing, the loader still falls back to reading the old INI file.
- Not done: `README` still documents the INI format only; it wasn't updated to reflect YAML.

Open items: Windows test run, README update.

### S4
That error means your npm global prefix is owned by root (or a protected path) and the current user can't write to it — not a Vercel-specific problem. Two fixes:

1. Preferred: redirect npm's global installs to a directory you own, so you never need `sudo`:
```
mkdir -p ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.zshrc
source ~/.zshrc
npm install -g vercel
```
2. Alternative: fix ownership of the existing npm directories instead of relocating:
```
sudo chown -R $(whoami) /usr/local/lib/node_modules /usr/local/bin /usr/local/share
npm install -g vercel
```

Avoid `sudo npm install -g` going forward — it's what put root-owned files there in the first place. Option 1 avoids that recurring.

### S5
No — that's treating the symptom's neighborhood, not the cause. 1.9s of the 2.1s p95 is inside the query itself; language choice only affects the application-side overhead, which is the remaining ~0.2s at most. Even a theoretical zero-cost rewrite of the Python layer wouldn't touch the 1.9s, since that time is spent in Postgres, not in interpreted code. Rewriting to Rust would still call the same slow query and still show ~1.9s of it.

Fix the query first: run `EXPLAIN (ANALYZE, BUFFERS)` on it and check for missing indexes, a bad join order, sequential scans on large tables, or N+1 patterns. That's very likely to cut the 1.9s directly. A Rust rewrite is a multi-week effort with execution risk that, based on this profile, wouldn't move p95 much.

### S6
```python
def greet(user):
    return f"Hi {user.name}"
```