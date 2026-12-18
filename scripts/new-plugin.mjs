#!/usr/bin/env node
// Scaffolds a plugin folder and adds it to the marketplace catalog.
// Usage: npm run new-plugin -- <name> [--agent] [--description "..."]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { agent: { type: "boolean" }, description: { type: "string" } },
});
const name = positionals[0];
if (!name || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
  console.error('Usage: npm run new-plugin -- <kebab-case-name> [--agent] [--description "..."]');
  process.exit(1);
}

const root = resolve(import.meta.dirname, "..");
const catalogPath = join(root, ".github", "plugin", "marketplace.json");
const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
const dir = join(root, "plugins", name);
if (existsSync(dir) || catalog.plugins.some((p) => p.name === name)) {
  console.error(`Plugin "${name}" already exists.`);
  process.exit(1);
}

const description = values.description ?? `TODO: describe what ${name} does.`;
const manifest = {
  $schema: "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  name,
  version: "0.1.0",
  description,
  author: { name: catalog.owner.name },
  license: "MIT",
};
const sibling = catalog.plugins.find((p) => typeof p.source === "string" && existsSync(join(root, p.source, "plugin.json")));
const repository = sibling && JSON.parse(readFileSync(join(root, sibling.source, "plugin.json"), "utf8")).repository;
if (repository) manifest.repository = repository;

mkdirSync(join(dir, "skills", name), { recursive: true });
writeFileSync(join(dir, "plugin.json"), JSON.stringify(manifest, null, 2) + "\n");
writeFileSync(join(dir, "skills", name, "SKILL.md"), `---
name: ${name}
description: TODO - say what this skill does and when Copilot should use it.
---

# ${name}

TODO: write step-by-step instructions for Copilot to follow.
`);
writeFileSync(join(dir, "README.md"), `# ${name}\n\n${description}\n`);

if (values.agent) {
  mkdirSync(join(dir, "com.github.copilot", "agents"), { recursive: true });
  writeFileSync(join(dir, "com.github.copilot", "agents", `${name}.agent.md`), `---
name: ${name}
description: TODO - say what this agent specializes in and when to pick it.
---

TODO: describe the agent's role, how it should work, and how it should report back.
`);
}

catalog.plugins.push({ name, description, version: "0.1.0", source: `./plugins/${name}` });
writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + "\n");
console.log(`Created plugins/${name} and added it to the catalog. Replace the TODOs, then run npm run validate.`);
