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

## Where things are

- `index.html`: the page
- `src/ideas.ts`: the rules for ideas
- `src/main.ts`: connects the rules to the page
- `src/style.css`: how it looks
- `tests/`: the automated inspections
- `package.json`: the project's commands and tools

## Glossary

- **Repository (repo):** the project folder plus its full history.
- **Commit:** a saved entry in that history, with a note about what changed.
- **Branch:** a separate line of work, so changes don't disturb the main version.
- **Test:** code that uses the app and reports anything that misbehaves.
- **Build:** packaging the code into the files a browser downloads.
