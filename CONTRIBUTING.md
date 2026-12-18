# Contributing

Thanks for adding to this marketplace. Plugins change how Copilot behaves for everyone who installs them, so treat them like shared infrastructure.

1. Create a branch and scaffold a plugin: `npm run new-plugin -- my-plugin` (add `--agent` for a custom agent).
2. Replace every `TODO`, then run `npm run validate`.
3. Install it from your checkout and try it in a fresh Copilot session (see [Develop locally](README.md#develop-and-test-locally)).
4. Open a pull request. The **Validate marketplace** workflow must pass, and a code owner reviews the change.

When updating an existing plugin, bump its `version` in both `plugin.json` and `.github/plugin/marketplace.json` so people can see there is an update.

Never include secrets, tokens, internal hostnames, or customer data in a plugin. Anything in this repository is visible to everyone who can read it.
