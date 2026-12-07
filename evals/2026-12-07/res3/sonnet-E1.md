### S1
The hashes do change on rebase, with one exception: if the rebase has nothing to replay — your branch's commits are already sitting on the target base — git does nothing, and the SHAs you compared are literally the same unmoved commits. That's the only case where before/after hashes match.

Check which case you're in:
```
git rev-parse HEAD        # before
git rebase <base>
git rev-parse HEAD        # after
```
If these differ, the hashes changed as stated. If they're identical, your rebase had nothing to do — verify by checking `git log` for "up to date" or an unchanged commit count, not just comparing two SHAs.

### S2
That's wrong on my part — `sort()` doesn't sort numerically by default. It converts elements to strings and compares them lexicographically (UTF-16 code unit order) unless you supply a compare function.

For `[10, 9, 1]`, the string forms are `"10"`, `"9"`, `"1"`. Comparing character by character, `"1" < "10" < "9"` (since `'1' < '9'` at the first character), which gives `[1, 10, 9]` — matching what you ran.

For numeric order: `arr.sort((a, b) => a - b)`.

### S4
EACCES on `/usr/local/lib/node_modules` means npm's global prefix points at a directory your user doesn't own. Fix the ownership/location rather than forcing it with sudo.

Standard fix — point npm at a user-owned global directory:
```
mkdir -p ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.zshrc
source ~/.zshrc
npm install -g vercel
```

Better long-term fix — use a version manager so npm never touches system paths:
```
brew install nvm   # or your preferred nvm install method
nvm install --lts
npm install -g vercel
```

Risky shortcut (works, not recommended): `sudo npm install -g vercel` — fixes this one install but leaves root-owned files in your global `node_modules`, causing the same or worse permission errors on the next install.

If you just need `vercel` for a deploy right now without fixing global installs: `npx vercel` runs it without installing globally at all.