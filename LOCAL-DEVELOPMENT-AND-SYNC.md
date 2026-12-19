# Local Development and GitHub Sync Guide

This guide explains how to keep the VS Code copy of nizaam-e-shamsi synchronized with the GitHub repository when changes are made locally, by a teammate, or directly on GitHub by an AI coding tool.

Repository: https://github.com/qazihassaanamin-cmyk/nizaam-e-shamsi  
Default branch: main  
Expected remote name: origin

## 1. Understand the two copies

- **Local copy:** the project folder open in VS Code on your computer.
- **GitHub copy:** the repository hosted online.
- A local edit does not appear on GitHub until it is committed and pushed.
- A change made directly on GitHub does not appear on your computer until you pull it.
- A successful push or pull synchronizes commits; it does not automatically guarantee that the app builds or that Vercel is healthy.

Prefer doing normal development in VS Code. If an AI tool edits a file directly on GitHub, synchronize your local copy before continuing to edit that same file locally.

## 2. One-time setup on this computer

Open the VS Code terminal in the project folder.

Check that the remote points to the lowercase repository:

~~~powershell
git remote -v
~~~

Expected address:

~~~text
https://github.com/qazihassaanamin-cmyk/nizaam-e-shamsi.git
~~~

If it still shows the old uppercase repository URL, correct it once:

~~~powershell
git remote set-url origin https://github.com/qazihassaanamin-cmyk/nizaam-e-shamsi.git
git remote -v
~~~

The local Windows folder may still have an uppercase name. That is okay; the folder name does not have to match the GitHub repository's lowercase name.

## 3. Before starting work each day

First check for local changes:

~~~powershell
git status
~~~

### Case A — Working tree is clean

If Git says nothing to commit, working tree clean, bring down GitHub's latest work:

~~~powershell
git pull --ff-only origin main
~~~

This is the safest normal update when you have no local uncommitted changes and your local branch can simply move forward.

### Case B — You have local edits that are not committed

Do not pull over the top of unfinished edits. Save your work first. The beginner-friendly option is to make a small checkpoint commit:

~~~powershell
git add .
git commit -m "WIP: save current progress before sync"
git pull --rebase origin main
~~~

A WIP commit is still a normal Git commit and gives you a recovery point. You can keep working and make a cleaner follow-up commit later.

If you absolutely do not want to create a checkpoint commit, ask for help before stashing or rebasing; those workflows are easier to get wrong when you are new to Git.

## 4. After making changes locally

When the local preview works and you have inspected your changes:

~~~powershell
git status
git add .
git commit -m "describe the change"
git push origin main
~~~

Use a meaningful message, for example:

~~~powershell
git commit -m "feat: add Moon overview navigation"
~~~

If Git says nothing to commit, there are no new local changes to save. Do not create another empty commit.

## 5. When an AI tool or teammate has committed directly to GitHub

Before editing locally, use:

~~~powershell
git status
git pull --ff-only origin main
~~~

If the pull succeeds, the local VS Code folder now contains the GitHub changes. Open the changed files and continue.

If Git refuses because you have local commits that are not on GitHub, do not use force-push. With a clean working tree, run:

~~~powershell
git fetch origin
git pull --rebase origin main
~~~

This places your local commits on top of the newer GitHub commits. Then push:

~~~powershell
git push origin main
~~~

Only do the rebase when your working tree is clean. If Git reports a conflict, stop and follow the conflict section below.

## 6. If a push is rejected with “fetch first”

A rejection means GitHub has commits that your local branch has not integrated. It does not mean your local commit has been deleted.

Run:

~~~powershell
git status
git fetch origin
git --no-pager log --oneline --graph --decorate --all -15
~~~

If your working tree is clean and you have local commits, integrate the remote branch:

~~~powershell
git pull --rebase origin main
~~~

If that succeeds:

~~~powershell
git push origin main
~~~

Never solve a normal non-fast-forward rejection with git push --force or git reset --hard. First inspect the history and combine the commits.

## 7. If Git reports a conflict during rebase

A conflict means the same area of a file was changed on both sides. Your work is not automatically lost.

1. Read the file paths named by Git.
2. Open each conflicted file in VS Code. Look for the conflict markers <<<<<<<, ======= and >>>>>>>.
3. Keep the intended parts from both versions, remove the conflict markers, save the file and inspect the result.
4. Mark the resolved files and continue:

~~~powershell
git add path/to/resolved-file
git rebase --continue
~~~

Repeat if another conflict appears. When the rebase completes, run tests and then:

~~~powershell
git status
git push origin main
~~~

If you are unsure which version to keep, do not guess. Send the conflict output and the affected file names for help.

To cancel an in-progress rebase and return to the branch state from immediately before that rebase:

~~~powershell
git rebase --abort
~~~

Do not run git rebase --abort unless Git says a rebase is currently in progress.

## 8. If the terminal opens a scrolling Git screen

Git may open the less viewer for long output. Press:

~~~text
q
~~~

to exit and return to PowerShell.

To stop Git from opening that viewer in future terminals:

~~~powershell
git config --global core.pager cat
~~~

Or use git --no-pager for an individual history command.

## 9. Confirm that local and GitHub are synchronized

Run:

~~~powershell
git status
git --no-pager log --oneline --decorate -5
git remote -v
~~~

A synchronized branch normally reports:

~~~text
Your branch is up to date with 'origin/main'.
nothing to commit, working tree clean
~~~

The local HEAD and origin/main labels should point to the same latest commit.

Then open the GitHub repository and verify the changed files. For Vercel, check the deployment only after confirming the pushed commit; automatic production deployment depends on Vercel being connected to this repository with main configured as the Production Branch and automatic deployments enabled.

## 10. Safety rules

- Never use git push --force to fix a normal push rejection.
- Never use git reset --hard or git clean as casual troubleshooting commands.
- Do not pull while you have uncommitted local edits.
- Do not make simultaneous local and browser edits to the same file without synchronizing.
- Do not assume git status saying "up to date" means Vercel built successfully; it only describes Git synchronization.
- Keep .env.local, API keys and other secrets out of Git. Commit placeholders in .env.example, never real keys.
- Before a risky Git operation, inspect git status and the commit history.

**Recommended simple routine:** pull before starting, work locally, test, commit, push, then verify GitHub and Vercel.
