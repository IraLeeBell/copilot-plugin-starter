# Copilot Plugin Starter

A ready-to-fork template for building a **GitHub Copilot plugin marketplace** and sharing it with your colleagues.

It includes three working example plugins, a marketplace catalog, scripts to scaffold and check new plugins, and a GitHub Actions workflow that validates every pull request. Fork it (or click **Use this template**), replace the examples with your team's own skills and agents, and share one install command.

## What's inside

```text
.github/plugin/marketplace.json   # the marketplace catalog (lists every plugin)
plugins/
├── release-notes/                # skill only: drafts release notes
├── commit-message/               # skill only: writes Conventional Commits messages
└── code-reviewer/                # custom agent + skill: focused code reviews
scripts/
├── validate.mjs                  # checks the catalog, manifests, skills, and agents
├── new-plugin.mjs                # scaffolds a new plugin and adds it to the catalog
└── customize.mjs                 # one-time rename after you fork
.github/workflows/validate.yml    # runs the validator on every push and pull request
```

| Plugin | Shows you how to... | Try it with |
| --- | --- | --- |
| [`release-notes`](plugins/release-notes) | Ship a single skill | "Write release notes for everything since the last tag." |
| [`commit-message`](plugins/commit-message) | Write a skill that uses git safely | "Write a commit message for my staged changes." |
| [`code-reviewer`](plugins/code-reviewer) | Bundle a custom agent with a skill it relies on | `copilot --agent code-reviewer:reviewer`, then "Review my changes." |

The examples are plain instructions: no MCP servers, hooks, scripts, or network calls.

### How plugins are put together

Each plugin is a folder containing a `plugin.json` manifest that uses the [Agent Plugins 1.0](https://agent-plugins.org/) format:

- **Skills** go in `skills/<skill-name>/SKILL.md`. This location is portable across surfaces that support Agent Plugins.
- **Custom agents** go in `com.github.copilot/agents/<agent-name>.agent.md`. Agents are Copilot-specific, so they live in the `com.github.copilot/` namespace folder. Plugin agents are addressed as `PLUGIN:AGENT`.

The catalog in `.github/plugin/marketplace.json` gives the marketplace its name and lists each plugin with a `source` path. A plugin's ID is `PLUGIN-NAME@MARKETPLACE-NAME`, for example `release-notes@copilot-plugin-starter`.

## Try the examples

You need [GitHub Copilot CLI](https://docs.github.com/copilot/how-tos/copilot-cli). Add this marketplace and install a plugin:

```shell
copilot plugin marketplace add IraLeeBell/copilot-plugin-starter
copilot plugin marketplace browse copilot-plugin-starter
copilot plugin install release-notes@copilot-plugin-starter
```

Start a new Copilot session and the plugin's skills and agents are available. Run `/plugin` to manage installed plugins, or `/agent` to pick an agent.

## Make it your own

### 1. Create your copy

Click **Use this template** → **Create a new repository** (or fork the repository). Put it under your organization if colleagues should find it there. Make it private if the plugins are for your company only (see [Private marketplaces](#private-marketplaces)).

### 2. Rename the marketplace

Requires Node.js 20.11 or later; there are no packages to install. Clone your copy, then run:

```shell
npm run customize -- --name my-team-plugins --owner "My Team" --repo my-org/my-plugins --codeowner @my-org/my-team
```

This sets the marketplace `name` and `owner`, updates each plugin's `author` and `repository`, rewrites the install commands in this README, and sets the code owner. Choose a short, stable, kebab-case name: plugin IDs include it, so renaming it later breaks the IDs people already use.

### 3. Add your own plugins

```shell
npm run new-plugin -- api-guidelines --description "Applies our API design guidelines"
npm run new-plugin -- incident-helper --agent --description "Helps run an incident review"
```

Each command creates `plugins/<name>/` with a manifest, a skill, and (with `--agent`) an agent, and adds the plugin to the catalog. Replace every `TODO`: the validator fails until you do. Delete any example plugins you don't want to publish, and remove their entries from `.github/plugin/marketplace.json`.

Tips for good plugins:

- The `description` in a skill's frontmatter decides when Copilot uses it. Say what it does **and** when to use it.
- Keep each skill focused on one task, with numbered steps and a clear finish.
- Keep a skill's folder name and its frontmatter `name` the same.
- Agents should say what they must not do (for example, "do not edit files") as clearly as what they should do.

### 4. Validate

```shell
npm run validate
```

The validator checks that:

- The catalog has a valid name, an owner, and plugin entries.
- Every source path exists inside the repository, and every folder in `plugins/` is listed.
- Every `plugin.json` uses the Agent Plugins schema with supported fields, and its name and version match the catalog.
- Every skill and agent has frontmatter with a description, and no `TODO` placeholders remain.

The same check runs in GitHub Actions on every push and pull request.

## Develop and test locally

Register your working copy as a marketplace. Plugins installed from a local marketplace load directly from your folder, so edits take effect in the next session with no reinstall:

```shell
copilot plugin marketplace add "$PWD"
copilot plugin install my-plugin@my-team-plugins
copilot   # start a new session and try the plugin
```

If your published marketplace has the same name, remove one before adding the other (`copilot plugin marketplace remove my-team-plugins --force`).

To test without touching your own Copilot setup, point the CLI at a throwaway config folder:

```shell
COPILOT_HOME="$(mktemp -d)" copilot plugin marketplace add "$PWD"
```

## Publish to your colleagues

1. Merge your changes into the default branch. That branch is what people get.
2. Share the commands to install a plugin:

   ```shell
   copilot plugin marketplace add my-org/my-plugins
   copilot plugin install api-guidelines@my-team-plugins
   ```

3. To publish an update, bump `version` in both `plugin.json` and the catalog, and merge. Colleagues pick it up with:

   ```shell
   copilot plugin marketplace update my-team-plugins
   copilot plugin update api-guidelines@my-team-plugins   # or: copilot plugin update --all
   ```

Colleagues can remove things with `copilot plugin uninstall api-guidelines@my-team-plugins` and `copilot plugin marketplace remove my-team-plugins`.

### Turn plugins on for a whole repository

To offer your marketplace automatically in another repository, commit `.github/copilot/settings.json` there:

```json
{
  "extraKnownMarketplaces": {
    "my-team-plugins": {
      "source": { "source": "github", "repo": "my-org/my-plugins" }
    }
  },
  "enabledPlugins": {
    "api-guidelines@my-team-plugins": true
  }
}
```

Copilot CLI and Copilot cloud agent read these settings. In Copilot CLI, the plugins install automatically when someone starts a session in that repository after trusting the folder. Plugins enabled this way are active only in that repository, and contributors can turn a repository default off locally.

### Private marketplaces

Anyone who adds the marketplace needs read access to the repository. A public marketplace can be fetched without signing in. For a private one, host it in your organization and grant access to the people who need it: organization membership alone doesn't guarantee access to a private repository. Copilot CLI retries private fetches with your signed-in GitHub account; if that fails, run `/login`. Organization administrators can also require or block plugins and marketplaces through managed settings.

## Learn more

- [Plugin and marketplace reference](https://docs.github.com/copilot/reference/plugin-and-marketplace-reference)
- [Creating and sharing a plugin marketplace on GitHub](https://docs.github.com/copilot/how-tos/copilot-on-github/customize-copilot/create-and-share-plugin-marketplaces)
- [Copilot CLI plugin reference](https://docs.github.com/copilot/reference/copilot-cli-reference/cli-plugin-reference)
- [Finding and installing plugins for Copilot CLI](https://docs.github.com/copilot/how-tos/copilot-cli/customize-copilot/plugins-finding-installing)
- [Agent Plugins specification](https://github.com/agentplugins/agent-plugins-spec)

## License

[MIT](LICENSE)
