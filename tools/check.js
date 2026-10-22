// Checks the themes for the mistakes that are easy to make by hand:
//   - invalid JSON, or a manifest entry that does not match the theme file;
//   - opaque values for color keys that VS Code requires to be transparent;
//   - text and borders below a minimum contrast;
//   - V2 themes out of sync with their V1 source (run `npm run build:v2`).
//
// Usage: node tools/check.js [--update-transparency-list]
//   --update-transparency-list  re-extracts from the installed VS Code the color keys
//                               registered as "needs transparency" (do it after VS Code updates).

const fs = require("fs");
const path = require("path");
const { alphaOf, contrast } = require("./lib/color");
const { PAIRS, THEMES_DIR, generate, serialize } = require("./make-v2");

const ROOT = path.join(__dirname, "..");
const TRANSPARENCY_LIST = path.join(__dirname, "needs-transparency.json");
const VSCODE_WORKBENCH = "/Applications/Visual Studio Code.app/Contents/Resources/app/out/vs/workbench/workbench.desktop.main.js";

// [foreground key, background key, minimum WCAG contrast ratio]
const CONTRAST_RULES = [
	["editor.foreground", "editor.background", 7],
	["foreground", "sideBar.background", 7],
	["descriptionForeground", "sideBar.background", 4],
	["editorLineNumber.foreground", "editor.background", 4],
	["editorLineNumber.activeForeground", "editor.background", 3.5],
	["tab.inactiveForeground", "tab.inactiveBackground", 4],
	["statusBar.foreground", "statusBar.background", 4],
	["textLink.foreground", "editor.background", 4.5],
	["button.foreground", "button.background", 4],
	["badge.foreground", "badge.background", 4],
	["input.placeholderForeground", "input.background", 3],
	["sideBar.border", "sideBar.background", 1.05],
	["editorGroup.border", "editor.background", 1.05],
	["widget.border", "editorWidget.background", 1.1],
];
const MIN_SYNTAX_CONTRAST = 4;

function updateTransparencyList() {
	const source = fs.readFileSync(VSCODE_WORKBENCH, "utf8");
	// color registrations look like: xx("key", {defaults}, d(123, null), !0)  <- !0 = needs transparency
	const re = /[A-Za-z_$]{1,4}\("([a-zA-Z][a-zA-Z0-9.]+)",(\{[^{}]*\}|null|"[^"]*"|[A-Za-z_$][\w$.()",. ]*?),\s*[A-Za-z_$]{1,3}\(\d+,null\),!0\)/g;
	const keys = [...new Set([...source.matchAll(re)].map(m => m[1]))].sort();
	if (keys.length < 20) throw new Error(`only ${keys.length} keys found: the VS Code bundle format probably changed`);
	fs.writeFileSync(TRANSPARENCY_LIST, JSON.stringify(keys, null, "\t") + "\n");
	console.log(`${keys.length} keys written to ${path.relative(ROOT, TRANSPARENCY_LIST)}`);
}

function check() {
	const errors = [];
	const fail = (file, message) => errors.push(`${file}: ${message}`);
	const needsTransparency = JSON.parse(fs.readFileSync(TRANSPARENCY_LIST, "utf8"));
	const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
	const themes = {};

	for (const entry of manifest.contributes.themes) {
		const file = path.basename(entry.path);
		if (path.extname(file) !== ".json") fail(file, "theme files must use the .json extension, VS Code parses anything else as tmTheme XML");
		let theme;
		try {
			theme = JSON.parse(fs.readFileSync(path.join(ROOT, entry.path), "utf8"));
		} catch (e) {
			fail(file, `cannot be read as JSON: ${e.message}`);
			continue;
		}
		themes[file] = theme;
		if (theme.name !== entry.label) fail(file, `name "${theme.name}" differs from the manifest label "${entry.label}"`);
		const expectedType = entry.uiTheme === "vs" ? "light" : "dark";
		if (theme.type !== expectedType) fail(file, `type "${theme.type}" does not match uiTheme "${entry.uiTheme}"`);

		const colors = theme.colors;
		for (const [key, value] of Object.entries(colors)) {
			if (!/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value)) fail(file, `${key}: invalid color "${value}"`);
		}
		for (const key of needsTransparency) {
			if (colors[key] && alphaOf(colors[key]) === 1) fail(file, `${key} must be transparent (VS Code: "it will obscure content"), found ${colors[key]}`);
		}
		for (const [fg, bg, min] of CONTRAST_RULES) {
			if (!colors[fg] || !colors[bg]) { fail(file, `missing ${!colors[fg] ? fg : bg} (contrast rule)`); continue; }
			const ratio = contrast(colors[fg], colors[bg]);
			if (ratio < min) fail(file, `${fg} on ${bg}: contrast ${ratio.toFixed(2)} < ${min}`);
		}
		for (const rule of theme.tokenColors) {
			const fg = rule.settings.foreground;
			if (!fg) continue;
			const ratio = contrast(fg, colors["editor.background"]);
			if (ratio < MIN_SYNTAX_CONTRAST) fail(file, `syntax ${[].concat(rule.scope).join(", ")}: contrast ${ratio.toFixed(2)} < ${MIN_SYNTAX_CONTRAST}`);
		}
	}

	for (const [from, to] of PAIRS) {
		if (!themes[from] || !themes[to]) continue;
		const expected = serialize(generate(themes[from]));
		if (fs.readFileSync(path.join(THEMES_DIR, to), "utf8") !== expected) fail(to, `out of sync with ${from}: run "npm run build:v2"`);
	}

	if (errors.length) {
		console.error(errors.map(e => `✗ ${e}`).join("\n"));
		console.error(`\n${errors.length} problem(s) in ${Object.keys(themes).length} themes`);
		process.exit(1);
	}
	console.log(`✓ ${Object.keys(themes).length} themes OK`);
}

if (process.argv.includes("--update-transparency-list")) updateTransparencyList();
check();
