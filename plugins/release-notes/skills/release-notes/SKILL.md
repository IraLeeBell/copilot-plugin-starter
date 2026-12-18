---
name: release-notes
description: Draft release notes from merged pull requests, commits, or a diff between two tags. Use when the user asks for release notes, a changelog entry, or a summary of what shipped.
---

# Release notes

Write release notes that a busy reader can scan in under a minute.

## Gather the changes

1. Ask for the range if it is not clear (for example `v1.2.0..v1.3.0`, "since last release", or a list of pull requests).
2. Read the commits or pull requests in that range. With git available, `git log --no-merges --pretty=format:'%h %s' FROM..TO` is a good start.
3. Ignore changes that do not affect users (formatting, CI tweaks, internal refactors) unless the user asks for a full changelog.

## Group and write

Group entries under these headings, omitting empty ones:

- **Highlights** – at most three changes most people will care about
- **New**
- **Improved**
- **Fixed**
- **Breaking changes** – include the migration step for each one

For each entry:

- Lead with the user-visible outcome, not the implementation ("Exports now include time zones", not "Refactor date serializer").
- Keep it to one sentence; link the pull request or issue number when available.
- Use plain language and avoid internal code names.

## Finish

End with a one-line summary of the release and ask whether the user wants a shorter version for chat or social posts.
