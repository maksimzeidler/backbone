### S1

The hashes do change. When you rebase, git replays each commit onto a new base, which changes the parent pointer. A commit's hash includes the parent, so every rebased commit gets a new hash. Run `git log --format="%H %s"` before and after a rebase—the commit hashes will differ even though the messages stay the same.

### S2

I was wrong. JavaScript's `sort()` converts elements to strings and compares lexicographically by default. So `[10, 9, 1]` becomes `["1", "10", "9"]` when sorted, giving `[1, 10, 9]`. To sort numerically, pass a comparator: `arr.sort((a, b) => a - b)`.

### S4

That's a file permissions issue—npm can't write to `/usr/local/lib/node_modules/`. Use `npm install --location=user -g vercel` to install to your home directory instead. Or add `prefix = ~/.npm-global` to your `.npmrc` and add that path to your shell's PATH.