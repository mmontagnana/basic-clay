// Tracks, across VS Code releases, the built-in themes the Claude themes are based on: Light/Dark 2026
// and the two high contrast themes.
//
// tools/default-themes.json is a snapshot of those themes (include chain resolved), taken from a given
// VS Code version. The script compares the installed VS Code with it and lists the UI colors, token rules
// and semantic token colors that were added, removed or changed, next to the value in the Claude theme.
// It also lists the UI colors that Light/Dark 2026 set and Claude Light/Dark do not: VS Code would fill them
// with its own defaults, outside the Claude palette.
//
// The snapshot also holds the color registry, the default of every color VS Code registers (see
// lib/color-registry.js): colors that no theme sets, such as a new one in a release, get these defaults. The
// script lists the colors that were added, removed or whose defaults changed, and marks with ✗ those whose
// light or dark default is a fixed color the Claude theme does not set. Any of these findings makes it fail.
//
// Usage: node tools/diff-defaults.js [--update]
//   --update  rewrites the snapshot from the installed VS Code (do it once the changes are dealt with).

const fs = require("fs");
const path = require("path");
const { findVSCodeApp, readJson, vscodeVersion, loadDefaultTheme } = require("./lib/vscode");
const { TYPES, loadColorRegistry, isFixed } = require("./lib/color-registry");

const ROOT = path.join(__dirname, "..");
const SNAPSHOT = path.join(__dirname, "default-themes.json");

// [built-in theme, Claude theme that copies it]
const PAIRS = [
	["Light 2026", "claude-light.json"],
	["Dark 2026", "claude-dark.json"],
	["Default High Contrast Light", "claude-hc-light.json"],
	["Default High Contrast", "claude-hc-dark.json"],
];

const lower = value => typeof value === "string" ? value.toLowerCase()
	: value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, lower(v)]))
	: value;
const sorted = object => Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));

// Token rules by single scope, settings merged in order (the last rule wins, as in VS Code).
function tokenRules(tokenColors = []) {
	const rules = {};
	for (const rule of tokenColors) {
		for (const scope of [rule.scope ?? ""].flat().flatMap(s => String(s).split(","))) {
			rules[scope.trim()] = { ...rules[scope.trim()], ...rule.settings };
		}
	}
	return rules;
}

const normalize = theme => ({
	colors: sorted(lower(theme.colors || {})),
	tokenColors: sorted(lower(tokenRules(theme.tokenColors))),
	semanticTokenColors: sorted(lower(theme.semanticTokenColors || {})),
});

function takeSnapshot(app) {
	const themes = {};
	for (const [id] of PAIRS) themes[id] = normalize(loadDefaultTheme(id, app));
	return { vscode: vscodeVersion(app), themes, registry: loadColorRegistry(app) };
}

// One line per registered color, so that the snapshot stays readable.
function serialize(snapshot) {
	const registry = Object.entries(snapshot.registry).map(([key, value]) => `\t\t${JSON.stringify(key)}: ${JSON.stringify(value)}`);
	return JSON.stringify({ ...snapshot, registry: "REGISTRY" }, null, "\t").replace('"REGISTRY"', `{\n${registry.join(",\n")}\n\t}`) + "\n";
}

const show = value => value === undefined ? "not set" : typeof value === "string" ? value : JSON.stringify(value);

function main() {
	const app = findVSCodeApp();
	const current = takeSnapshot(app);
	if (process.argv.includes("--update") || !fs.existsSync(SNAPSHOT)) {
		fs.writeFileSync(SNAPSHOT, serialize(current));
		console.log(`Snapshot of VS Code ${current.vscode} written to ${path.relative(ROOT, SNAPSHOT)}`);
	}
	const previous = readJson(SNAPSHOT);
	console.log(`Built-in themes: VS Code ${previous.vscode} (snapshot) → ${current.vscode} (installed)\n`);

	let changes = 0, missing = 0;
	for (const [id, file] of PAIRS) {
		const before = previous.themes[id], after = current.themes[id];
		const claude = normalize(readJson(path.join(ROOT, "themes", file)));
		const lines = [];
		for (const section of ["colors", "tokenColors", "semanticTokenColors"]) {
			for (const key of Object.keys({ ...before[section], ...after[section] }).sort()) {
				const [a, b] = [before[section][key], after[section][key]].map(v => v === undefined ? undefined : JSON.stringify(v));
				if (a === b) continue;
				const sign = a === undefined ? "+" : b === undefined ? "-" : "~";
				const change = sign === "~" ? `${show(before[section][key])} → ${show(after[section][key])}` : show(before[section][key] ?? after[section][key]);
				lines.push(`  ${sign} ${section} ${key || "(no scope)"}: ${change}   (${file}: ${show(claude[section][key])})`);
			}
		}
		// The high contrast themes leave the UI colors to VS Code's HC defaults on purpose.
		const absent = id.startsWith("Default High Contrast") ? [] : Object.keys(after.colors).filter(key => !(key in claude.colors));
		changes += lines.length;
		missing += absent.length;
		console.log(`${id}: ${lines.length} change(s)` + (absent.length ? `, ${absent.length} color(s) not set in ${file}` : ""));
		for (const line of lines) console.log(line);
		for (const key of absent) console.log(`  ✗ ${key}: ${after.colors[key]} in ${id}, not set in ${file}`);
	}
	const registry = diffRegistry(previous.registry, current);
	changes += registry.changes;
	missing += registry.missing;

	if (changes) console.error(`\n${changes} change(s) in the built-in themes or the color registry: bring over to the Claude themes what applies, then run with --update.`);
	if (missing) console.error(`\n${missing} color(s) set by Light/Dark 2026, or with a fixed default, but not by Claude Light/Dark: add them (then npm run build:hc).`);
	if (changes || missing) process.exit(1);
}

function diffRegistry(before, current) {
	const after = current.registry;
	if (!before) {
		console.log("\nColor registry: not in the snapshot, run with --update to add it");
		return { changes: 0, missing: 0 };
	}
	const base = Object.fromEntries([["light", PAIRS[0]], ["dark", PAIRS[1]]].map(([type, [id, file]]) => [type, { id, file, colors: normalize(readJson(path.join(ROOT, "themes", file))).colors }]));
	const lines = [], marks = [];
	for (const key of Object.keys({ ...before, ...after }).sort((a, b) => a.localeCompare(b))) {
		const [a, b] = [before[key], after[key]];
		if (JSON.stringify(a) === JSON.stringify(b)) continue;
		const sign = !a ? "+" : !b ? "-" : "~";
		const changed = TYPES.filter(type => sign !== "~" || JSON.stringify(a[type]) !== JSON.stringify(b[type]));
		const values = changed.map(type => `${type} ${sign === "~" ? `${show(a[type])} → ${show(b[type])}` : show((a || b)[type])}`);
		const claude = Object.values(base).map(({ file, colors }) => `${file}: ${show(colors[key])}`);
		lines.push(`  ${sign} ${key}: ${values.join(", ")}   (${claude.join(", ")})`);
		if (!b) continue;
		for (const [type, { id, file, colors }] of Object.entries(base)) {
			// Colors that Light/Dark 2026 set are already checked against the Claude themes above.
			if (changed.includes(type) && isFixed(b[type]) && !(key in colors) && !(key in current.themes[id].colors)) marks.push(`  ✗ ${key}: fixed ${type} default ${b[type]}, not set in ${file}`);
		}
	}
	console.log(`\nColor registry: ${lines.length} change(s)` + (marks.length ? `, ${marks.length} fixed default(s) not set in a Claude theme` : ""));
	for (const line of [...lines, ...marks]) console.log(line);
	return { changes: lines.length, missing: marks.length };
}

main();
