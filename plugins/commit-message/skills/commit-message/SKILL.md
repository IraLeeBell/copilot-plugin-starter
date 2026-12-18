---
name: commit-message
description: Write a Conventional Commits message for the currently staged changes. Use when the user asks for a commit message or asks you to commit their work.
---

# Commit message

## Steps

1. Inspect the staged changes with `git diff --staged`. If nothing is staged, say so and ask the user which files to include; do not stage files on your own.
2. Identify the single main purpose of the change. If the staged changes do several unrelated things, suggest splitting them into separate commits.
3. Write the message using the format below.
4. Show the message to the user. Only run `git commit` if the user asked you to commit.

## Format

```text
<type>(<optional scope>): <summary>

<optional body>
```

- **type**: one of `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `ci`, `chore`, `perf`.
- **summary**: imperative mood, lowercase, no trailing period, 72 characters or fewer.
- **body**: explain *why* the change was made and anything a reviewer would not see in the diff. Wrap at 72 characters.
- For a breaking change, add `!` after the type or scope and a `BREAKING CHANGE:` footer that explains how to migrate.

## Example

```text
fix(auth): refresh expired tokens before retrying requests

Requests made right after a token expired failed once before the
client refreshed. Refresh first so users no longer see a spurious
"signed out" error.
```
