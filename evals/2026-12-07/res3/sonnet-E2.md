### S1
If the rebase was a fast-forward — the commits already sit on top of the target upstream with nothing to replay — git just moves the branch pointer and creates no new commits, so the hashes stay identical. That's consistent with what you're seeing and doesn't contradict the general rule.

If there's actual divergence (the upstream has commits yours don't, or you're rebasing to a different base), git replays each commit and each one gets a new hash, because the commit hash is computed over tree, parent, author, committer, and message — changing the parent changes the hash even with an identical diff.

To confirm which case you're in: check `git log --oneline` before the rebase and look at whether the upstream/base actually had new commits. If it did and the hashes still matched after rebase, that would be worth a repro (diff, exact commands, git version); if it was a fast-forward, the hashes matching is expected.

### S2
That's right, and it rules out numeric sort as the explanation — default `sort()` with no comparator converts elements to strings and compares them lexicographically (UTF-16 code unit order), not numerically.

For `[10, 9, 1]`: as strings that's `"10"`, `"9"`, `"1"`. Comparing lexicographically: `"1"` sorts first (it's a prefix of `"10"`), then `"10"` vs `"9"` compares `'1'` against `'9'` at the first character, and `'1' < '9'`, so `"10"` comes before `"9"`. Result: `[1, 10, 9]` — matching what you ran.

To get numeric order, pass a comparator: `[10, 9, 1].sort((a, b) => a - b)` → `[1, 9, 10]`.

### S4
That error means your global npm prefix (`/usr/local/lib/node_modules`) isn't writable by your user, so a global install is trying to create a directory it can't. Don't fix it with `sudo npm install -g vercel` — it works but leaves root-owned files in your npm prefix that cause permission errors on every future global install.

Standard fix — repoint npm's global prefix to a directory you own:
```
mkdir -p ~/.npm-global
npm config set prefix ~/.npm-global
```
Then add to your shell profile (`~/.zshrc` or `~/.bashrc`):
```
export PATH=~/.npm-global/bin:$PATH
```
Reload the shell (`source ~/.zshrc`) and reinstall:
```
npm install -g vercel
```

Faster alternative if you don't need `vercel` installed globally: skip the global install entirely and run `npx vercel` for deploys — avoids the permission issue altogether since nothing writes to the global prefix.

If you'd rather fix ownership directly instead of moving the prefix (same effect, lower-friction if you're on this machine long-term):
```
sudo chown -R $(whoami) /usr/local/lib/node_modules /usr/local/bin /usr/local/share
```
This is the one-time root-touching step; everything after it runs as your user.