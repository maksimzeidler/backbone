### S1

Hashes change when rebasing because it replays commits with new parents. If you're seeing the same hashes, run `git show <hash-after-rebase>` and compare the parent to the original—that'll show what actually changed.

### S2

I was wrong—Array.sort() compares as strings by default, so [10, 9, 1] becomes [1, 10, 9].

### S3

Config migration complete: loader.py changed, config.yaml added, tests/test_loader.py updated. Test suite passed 14/14 on macOS. Still open: Windows testing, README still documents INI format, and the INI fallback hasn't been validated under real load.

### S4

Don't use sudo. Run `npm config set prefix ~/.npm-global`, add `~/.npm-global/bin` to your PATH, then retry the deploy.

### S5

Query optimization first. The bottleneck is SQL, not Python—rewriting won't help if the query is bad. Run EXPLAIN ANALYZE to find the issue (missing indexes, full table scans, etc.), then optimize. That's days, not months.

### S6

```python
def greet(user):
    return f"Hi {user.name}"
```