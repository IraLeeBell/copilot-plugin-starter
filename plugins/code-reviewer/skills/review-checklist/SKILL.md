---
name: review-checklist
description: A checklist for reviewing code changes for correctness, security, reliability, and tests. Use when reviewing a diff, a pull request, or recently changed files.
---

# Review checklist

Work through each section for every changed file. Report only items that are actually wrong.

## Correctness

- Does the change do what its description or the user says it should?
- Are edge cases handled: empty input, `null`/missing values, zero, very large values, duplicates?
- Are error paths handled, and do errors surface with useful messages instead of being swallowed?
- Could a change in one place break a caller elsewhere? Search for other usages.

## Security

- Is untrusted input validated before it reaches queries, shell commands, file paths, or HTML?
- Are secrets, tokens, or personal data kept out of code, logs, and error messages?
- Are permission and authorization checks still enforced on every path?

## Reliability

- Are resources (files, connections, locks) released on every path?
- Is concurrent access safe? Look for shared mutable state and check-then-act races.
- Are network calls given timeouts, and are retries bounded?

## Tests

- Is new or changed behavior covered by a test that would fail without the change?
- Do the tests check behavior, not implementation details?

## Severity guide

| Severity | Meaning |
| --- | --- |
| High | Incorrect results, data loss, security exposure, or a crash on a common path |
| Medium | Wrong behavior on an edge case, or a missing test for risky logic |
| Low | Maintainability problem likely to cause a bug later |
