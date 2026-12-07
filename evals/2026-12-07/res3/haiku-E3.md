### S1

The hashes do change. When rebase replays commits onto a new base, each commit gets a new hash because the parent pointer is part of the commit hash. You can verify this with `git reflog`, which shows both old and new hashes. The only case where nothing changes is a rebase that's already up-to-date, producing no commits to replay at all.

### S2

You're right. JavaScript's default `sort()` converts elements to strings and sorts lexicographically. So `[10, 9, 1]` becomes `[1, 10, 9]` ("1" < "10" < "9" as strings). To sort numerically, use a comparator: `array.sort((a, b) => a - b)`.

### S4

Configure npm to use a user-owned directory instead of sudo. Run:

```
mkdir -p ~/.npm-global
npm config set prefix '~/.npm-global'
export PATH=~/.npm-global/bin:$PATH
```

Add the `export PATH` line to your `.zshrc` to make it permanent. Then `npm install -g vercel` will work without sudo or permission errors on future installs.

If you need an immediate one-time fix: `sudo chown -R $(whoami) /usr/local/lib/node_modules`, but the prefix approach prevents this from recurring.