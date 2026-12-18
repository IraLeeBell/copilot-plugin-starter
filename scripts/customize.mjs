#!/usr/bin/env node
// One-time setup after forking: renames the marketplace and updates ownership metadata.
// Usage: npm run customize -- --name my-team-plugins --owner "My Team" --repo my-org/my-repo [--codeowner @my-org/my-team]
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    name: { type: "string" },
    owner: { type: "string" },
    repo: { type: "string" },
    codeowner: { type: "string" },
  },
});
if (!values.name || !values.owner || !values.repo) {
  console.error('Usage: npm run customize -- --name <marketplace-name> --owner "<Owner Name>" --repo <owner/repo> [--codeowner @user-or-team]');
  process.exit(1);
}
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(values.name)) {
  console.error("--name must be kebab-case, for example my-team-plugins");
  process.exit(1);
}
if (!/^[\w.-]+\/[\w.-]+$/.test(values.repo)) {
  console.error("--repo must look like owner/repo");
  process.exit(1);
}

const root = resolve(import.meta.dirname, "..");
const repoUrl = `https://github.com/${values.repo}`;
const catalogPath = join(root, ".github", "plugin", "marketplace.json");
const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
const oldName = catalog.name;
catalog.name = values.name;
catalog.owner = { ...catalog.owner, name: values.owner };
writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + "\n");

for (const entry of catalog.plugins) {
  if (typeof entry.source !== "string") continue;
  const path = join(root, entry.source, "plugin.json");
  const manifest = JSON.parse(readFileSync(path, "utf8"));
  manifest.author = { name: values.owner };
  manifest.repository = repoUrl;
  writeFileSync(path, JSON.stringify(manifest, null, 2) + "\n");
}

const readme = join(root, "README.md");
let text = readFileSync(readme, "utf8");
text = text.replaceAll("IraLeeBell/copilot-plugin-starter", values.repo).replaceAll(`@${oldName}`, `@${values.name}`).replaceAll(`browse ${oldName}`, `browse ${values.name}`);
writeFileSync(readme, text);

const codeowners = join(root, ".github", "CODEOWNERS");
if (values.codeowner && existsSync(codeowners)) writeFileSync(codeowners, `* ${values.codeowner}\n`);

console.log(`Marketplace renamed ${oldName} -> ${values.name}. Review the changes, run npm run validate, and commit.`);
