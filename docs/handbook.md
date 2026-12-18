# Factory handbook

A plain-English guide to this project. It grows with every stage.

## Everyday commands

Run these in the project folder.

| Command                      | What it does                                             |
| ---------------------------- | -------------------------------------------------------- |
| `mise exec -- npm ci`        | Installs the exact tools this project uses               |
| `mise exec -- npm run dev`   | Starts the app on this computer. Press Ctrl+C to stop it |
| `mise exec -- npm run check` | Runs every inspection                                    |
| `mise exec -- npm run fix`   | Tidies the code automatically                            |

On a new computer, also run `mise exec -- npx playwright install --only-shell chromium` once. It
downloads the browser used by the tests.

## What each check means

| Check          | Question it answers                               | If it fails                             |
| -------------- | ------------------------------------------------- | --------------------------------------- |
| `lint`         | Is the code tidy and free of common mistakes?     | Run the `fix` command, then check again |
| `types`        | Do the parts fit together?                        | Ask Claude to fix the error shown       |
| `test:unit`    | Are the rules right, such as "move up"?           | A rule changed. Was that intended?      |
| `build`        | Can it be packaged for release?                   | Ask Claude to fix the error shown       |
| `test:browser` | Does the app work when someone clicks through it? | Something a user would notice is broken |

When a check fails, don't delete or weaken the test just to make it pass. First decide whether the
app or the test is wrong.

## How to request a change

1. On GitHub, open **Issues**, then **New issue**, then **Request a change**.
2. Fill in the form. "How we'll know it works" matters most: say what you would do and what you
   should see. Keep each request to one change.
3. In this project, tell Claude "build issue 12", using your issue's number.
4. Try the preview link. Ask for fixes, or say "merge it".
5. Approve the release when you want it live.

## How a change gets in

1. The change is made on a branch, never directly on `main`.
2. A pull request proposes it. GitHub runs `npm run check` on a clean computer.
3. **Green:** it can be merged, which adds it to `main`. **Red:** GitHub blocks it.

### What to do when it's red

1. On the pull request, open the failed check called `check`.
2. Find the line that starts with `FAIL`. The table above says what that check means.
3. Ask Claude: "The `check` on pull request 12 failed. Explain why, then fix it."
4. The fix goes on the same branch, and the checks run again by themselves.

## How a change goes live

1. A pull request with a green `check` gets a preview. On the pull request, click **View deployment**
   to try it. The link is unlisted, but anyone who has it can open it.
2. Merging the pull request does **not** change the live site. It starts a release that waits for you.
3. On GitHub, open **Actions**, then the newest **Deploy** run. Choose **Review deployments**, tick
   `production`, then **Approve and deploy**. Choose **Reject** to stop it.
4. GitHub publishes the tested build and confirms that the live site is serving it.

The live site is https://idea-board.tezz81.workers.dev.

If you merge again before approving, the older release is cancelled and the newest one waits instead.

### How to undo a release

1. In the Cloudflare dashboard, open **Workers & Pages**, then **idea-board**, then **Deployments**.
2. Find the last version that worked. Open its three-dot menu and choose **Rollback**.
3. Reload the live site to check it.

This only changes the live site. The bad change is still in `main`, so ask Claude to undo it there
too. Otherwise the next release will bring it back.

## Where things are

- `index.html`: the page
- `src/ideas.ts`: the rules for ideas
- `src/main.ts`: connects the rules to the page
- `src/style.css`: how it looks
- `tests/`: the automated inspections
- `package.json`: the project's commands and tools
- `CLAUDE.md`: the rules AI follows in this project
- `.github/ISSUE_TEMPLATE/feature.yml`: the request form
- `.github/workflows/ci.yml`: the recipe GitHub follows to check changes
- `.github/workflows/deploy.yml`: the recipe for releasing to the live site
- `wrangler.jsonc`: hosting settings
- `.github/dependabot.yml`: weekly proposals to update our tools

## Glossary

- **Repository (repo):** the project folder plus its full history.
- **Commit:** a saved entry in that history, with a note about what changed.
- **Branch:** a separate line of work, so changes don't disturb the main version.
- **Test:** code that uses the app and reports anything that misbehaves.
- **Build:** packaging the code into the files a browser downloads.
- **Pull request (PR):** a page proposing a change, with its check results.
- **Merge:** adding an approved change to the main version.
- **CI (continuous integration):** automatically checking every change.
- **Dependabot:** GitHub's helper that proposes tool updates and security fixes.
- **CodeQL:** GitHub's scan for security mistakes in the code.
- **CD (continuous delivery):** shipping approved changes the same way every time.
- **Preview:** a temporary online copy of a proposed change.
- **Production:** the live site that people use.
- **Secret:** a key stored in GitHub, hidden from view.
- **Rollback:** switching the live site back to an earlier version.
- **Issue:** a written request or problem report on GitHub.
