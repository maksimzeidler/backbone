### S1

They do change. Rebase modifies the parent commit, which is part of the commit hash. If you want to verify, check the hash of a commit before rebase and then after rebase—they'll be different.

### S2

You're right. Array.prototype.sort() does string comparison by default. [10, 9, 1] becomes [1, 10, 9] because "10" and "1" sort lexicographically as strings, putting "10" before "9". To sort numerically, use `[10, 9, 1].sort((a, b) => a - b)`.

### S4

This is a permissions issue on /usr/local/lib/node_modules. 

If you installed Node via Homebrew, reinstall it—that sets directory ownership correctly:
```
brew uninstall node
brew install node
```

Otherwise, fix directory ownership:
```
sudo chown -R $(whoami) /usr/local/lib/node_modules
```

Or configure npm to use a local prefix:
```
npm config set prefix ~/.npm-global
mkdir -p ~/.npm-global
export PATH=~/.npm-global/bin:$PATH
```

Avoid `sudo npm install`—it creates permission problems later.