// Tracks, across VS Code releases, the built-in themes the Claude themes are based on: Light/Dark 2026
// and the two high contrast themes.
//
// tools/default-themes.json is a snapshot of those themes (include chain resolved), taken from a given
// VS Code version. The script compares the installed VS Code with it and lists the UI colors, token rules
// and semantic token colors that were added, removed or changed, next to the value in the Claude theme.
// It also lists the UI colors that Light/Dark 2026 set and the V1 themes do not: VS Code would fill them
// with its own defaults, outside the Claude palette. Either finding makes the script fail.
//
// Usage: node tools/diff-defaults.js [--update]
//   --update  rewrites the snapshot from the installed VS Code (do it once the changes are dealt with).

const fs = require("fs");
const path = require("path");
const { findVSCodeApp, readJson, vscodeVersion, loadDefaultTheme } = require("./lib/vscode");

const ROOT = path.join(__dirname, "..");
const SNAPSHOT = path.join(__dirname, "default-themes.json");

// [built-in theme, Claude theme that copies it]
const PAIRS = [
	["Light 2026", "claude-light-v1.json"],
	["Dark 2026", "claude-dark-v1.json"],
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
	return { vscode: vscodeVersion(app), themes };
}

const show = value => value === undefined ? "not set" : typeof value === "string" ? value : JSON.stringify(value);

function main() {
	const app = findVSCodeApp();
	const current = takeSnapshot(app);
	if (process.argv.includes("--update") || !fs.existsSync(SNAPSHOT)) {
		fs.writeFileSync(SNAPSHOT, JSON.stringify(current, null, "\t") + "\n");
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
	if (changes) console.error(`\n${changes} change(s) in the built-in themes: bring over to the V1 themes what applies, then run with --update.`);
	if (missing) console.error(`\n${missing} color(s) set by Light/Dark 2026 but not by a V1 theme: add them (then npm run build:v2 / build:hc).`);
	if (changes || missing) process.exit(1);
}

main();
