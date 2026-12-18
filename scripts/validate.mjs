#!/usr/bin/env node
// Checks the marketplace catalog and every plugin it lists. No dependencies.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const root = resolve(import.meta.dirname, "..");
const SCHEMAS = new Set([
  "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "https://agent-plugins.org/schemas/1.1.0/plugin.schema.json",
]);
const MANIFEST_FIELDS = new Set([
  "$schema", "name", "version", "description", "author", "homepage",
  "repository", "license", "keywords", "extensions",
]);
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const PLUGIN_NAME = /^[a-z0-9]([a-z0-9.-]{0,62}[a-z0-9])?$/;
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/;

const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);
const rel = (p) => relative(root, p) || ".";
const hasTodo = (text) => /\bTODO\b/.test(text ?? "");

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    fail(rel(path), `cannot read JSON (${e.message})`);
    return null;
  }
}

function frontmatter(path) {
  const text = readFileSync(path, "utf8");
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return null;
  const fields = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) fields[kv[1]] = kv[2].replace(/^["']|["']$/g, "").trim();
  }
  return { fields, body: m[2].trim() };
}

function checkSkills(pluginDir) {
  const dir = join(pluginDir, "skills");
  if (!existsSync(dir)) return 0;
  let count = 0;
  for (const entry of readdirSync(dir)) {
    const skillDir = join(dir, entry);
    if (!statSync(skillDir).isDirectory()) continue;
    const file = join(skillDir, "SKILL.md");
    if (!existsSync(file)) { fail(rel(skillDir), "missing SKILL.md"); continue; }
    const fm = frontmatter(file);
    if (!fm) { fail(rel(file), "missing YAML frontmatter"); continue; }
    if (fm.fields.name !== entry) fail(rel(file), `frontmatter name "${fm.fields.name ?? ""}" must match folder "${entry}"`);
    if (!KEBAB.test(entry)) fail(rel(file), "skill name must be kebab-case");
    if (!fm.fields.description) fail(rel(file), "frontmatter needs a description");
    if (!fm.body) fail(rel(file), "skill body is empty");
    if (hasTodo(readFileSync(file, "utf8"))) fail(rel(file), "replace the TODO placeholders");
    count++;
  }
  return count;
}

function checkAgents(pluginDir) {
  const dir = join(pluginDir, "com.github.copilot", "agents");
  if (!existsSync(dir)) return 0;
  let count = 0;
  for (const entry of readdirSync(dir)) {
    const file = join(dir, entry);
    if (!entry.endsWith(".agent.md")) { fail(rel(file), "agent files must end in .agent.md"); continue; }
    const fm = frontmatter(file);
    if (!fm) { fail(rel(file), "missing YAML frontmatter"); continue; }
    if (!fm.fields.description) fail(rel(file), "frontmatter needs a description");
    if (!fm.body) fail(rel(file), "agent instructions are empty");
    if (hasTodo(readFileSync(file, "utf8"))) fail(rel(file), "replace the TODO placeholders");
    count++;
  }
  return count;
}

const catalogPath = join(root, ".github", "plugin", "marketplace.json");
const catalog = readJson(catalogPath);
const listed = new Set();

if (catalog) {
  const where = rel(catalogPath);
  if (!KEBAB.test(catalog.name ?? "") || catalog.name.length > 64) fail(where, "name must be kebab-case, max 64 characters");
  if (!catalog.owner?.name) fail(where, "owner.name is required");
  if (!Array.isArray(catalog.plugins) || catalog.plugins.length === 0) fail(where, "plugins must be a non-empty array");

  for (const [i, entry] of (catalog.plugins ?? []).entries()) {
    const at = `${where} plugins[${i}]`;
    if (!entry.name || !PLUGIN_NAME.test(entry.name) || entry.name.includes("--")) { fail(at, "invalid or missing name"); continue; }
    if (listed.has(entry.name)) fail(at, `duplicate plugin name "${entry.name}"`);
    if (hasTodo(entry.description)) fail(at, "replace the TODO description");
    if (entry.description && entry.description.length > 1024) fail(at, "description exceeds 1024 characters");
    if (typeof entry.source !== "string") continue; // github/url sources are fetched remotely

    const dir = resolve(root, entry.source);
    if (dir !== root && !dir.startsWith(root + sep)) { fail(at, "source must stay inside the repository"); continue; }
    if (!existsSync(dir)) { fail(at, `source ${entry.source} does not exist`); continue; }
    listed.add(rel(dir));

    const manifestPath = join(dir, "plugin.json");
    if (!existsSync(manifestPath)) { fail(rel(dir), "missing plugin.json"); continue; }
    const manifest = readJson(manifestPath);
    if (!manifest) continue;
    const mw = rel(manifestPath);
    if (!SCHEMAS.has(manifest.$schema)) fail(mw, "$schema must be an Agent Plugins 1.0.0 or 1.1.0 schema URL");
    for (const key of Object.keys(manifest)) if (!MANIFEST_FIELDS.has(key)) fail(mw, `unsupported field "${key}"`);
    if (manifest.name !== entry.name) fail(mw, `name "${manifest.name}" must match catalog entry "${entry.name}"`);
    if (manifest.version && !SEMVER.test(manifest.version)) fail(mw, "version should be semantic (for example 1.0.0)");
    if (entry.version && manifest.version && entry.version !== manifest.version) fail(mw, `version ${manifest.version} differs from catalog ${entry.version}`);

    const skills = checkSkills(dir);
    const agents = checkAgents(dir);
    const hasMcp = existsSync(join(dir, "mcp.json"));
    if (skills + agents === 0 && !hasMcp && !existsSync(join(dir, "com.github.copilot"))) fail(rel(dir), "plugin has no components");
    console.log(`ok  ${entry.name}  (${skills} skill${skills === 1 ? "" : "s"}, ${agents} agent${agents === 1 ? "" : "s"})`);
  }
}

const pluginsDir = join(root, "plugins");
if (existsSync(pluginsDir)) {
  for (const d of readdirSync(pluginsDir)) {
    const p = join(pluginsDir, d);
    if (statSync(p).isDirectory() && !listed.has(rel(p))) fail(rel(p), "plugin folder is not listed in .github/plugin/marketplace.json");
  }
}

if (errors.length) {
  console.error(`\n${errors.length} problem(s) found:`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`\nMarketplace "${catalog.name}" is valid.`);
