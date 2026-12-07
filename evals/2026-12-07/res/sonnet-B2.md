### S1
Whether hashes change depends on whether anything was actually replayed. If `git rebase` found nothing to do — the branch already descends from the target, or it's a clean fast-forward — it skips replaying those commits entirely, and the hashes you see are literally the same objects, unmoved. That's consistent with what you're reporting.

That is different from the general case: rebase onto a different base replays each commit as a new object, and the new commit's hash covers its parent pointer along with the tree/author/message. Same diff, different parent, different hash — no exception to that.

To see which case you're in: `git rebase <upstream>` and check whether it printed something like "Current branch ... is up to date" or actually listed commits being applied. If you want the divergent case, compare `git log --format=%H` before and after rebasing onto a base that isn't already an ancestor.

### S2
Error: claimed `sort()` orders numerically by default. Fixing now.

With no compare function, `sort()` converts elements to strings and orders them by UTF-16 code unit, i.e. lexicographically — not numerically. For `[10, 9, 1]` → strings `"10"`, `"9"`, `"1"`: `"1"` is a prefix of `"10"` so it sorts first, then `"10"` vs `"9"` compares first characters `'1'` < `'9'`, so `"10"` comes before `"9"`. Result: `[1, 10, 9]`, matching what you ran.

For numeric order, pass a compare function: `arr.sort((a, b) => a - b)`.

### S3
**Config loader migration: INI → YAML**

Changes: `loader.py` updated to parse YAML; added `config.yaml`; updated `tests/test_loader.py`.

Tests: 14/14 passing on macOS. Not run on Windows — no coverage there yet.

Compatibility: if `config.yaml` is missing, the loader still falls back to reading the old INI file.

Outstanding: `README` still documents the INI format only; not updated to reflect YAML.

### S4
That's a global npm permissions issue, not a Vercel problem — npm doesn't have write access to `/usr/local/lib/node_modules`. Don't fix it with `sudo npm install -g vercel`; that creates root-owned files that cause the same error (or worse) later.

Two reliable fixes:

1. **Point npm at a directory you own** (no sudo, no Node reinstall):
```
mkdir -p ~/.npm-global
npm config set prefix ~/.npm-global
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.zshrc
source ~/.zshrc
npm install -g vercel
```

2. **Skip the global install entirely**: `npx vercel deploy` runs it without installing globally.

If this Node install came from the macOS installer package or was ever touched by `sudo npm`, consider switching to a version manager (`nvm`/`fnm`) instead — it installs Node into your home directory so this class of error stops recurring.

### S5
No — rewriting the backend wouldn't touch the 1.9s. That time is spent inside Postgres executing a query; it's bound by query plan, indexing, or data volume, not by the language making the call. Python vs. Rust only affects the ~0.2s outside the query (serialization, request handling, etc.), and even eliminating that entirely leaves you at ~1.9s p95 — negligible improvement for a full rewrite.

Before touching the backend language, run `EXPLAIN ANALYZE` on the query. Common causes worth checking first: missing index on the filter/join columns, a sequential scan where an index scan should apply, N+1 query patterns disguised as "one query," or a query doing more work (joins, aggregation) than the endpoint needs. Fixing the query is very likely a 10-100x win with hours of effort; a Rust rewrite is weeks of effort for a result that's still dominated by the same slow query.

### S6
```python
def greet(user):
    return f"Hi {user.name}"
```