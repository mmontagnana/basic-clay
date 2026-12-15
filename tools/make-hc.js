// Generates the high contrast themes (Claude HC Dark / Claude HC Light) from Claude Dark / Claude Light.
//
// High contrast themes are a different kind of theme for VS Code (uiTheme "hc-black" / "hc-light"):
// it draws outlines instead of filled selections and hovers, removes shadows and borders every
// part of the UI. Like VS Code's own HC themes, these set only a few UI colors (borders, focus,
// selection, links and the cold defaults of the HC color registry) and leave the rest to the
// HC defaults. Syntax and terminal colors come from the Claude theme, each syntax color pushed to at least
// 7:1 (WCAG AAA) against the background while keeping its hue.
//
// Usage: node tools/make-hc.js   (rewrites themes/claude-hc-{dark,light}.json)

const fs = require("fs");
const path = require("path");
const { toHsl, fromHsl, contrast, alphaSuffix } = require("./lib/color");

const THEMES_DIR = path.join(__dirname, "..", "themes");
const MIN_CONTRAST = 7;

// Moves a color's lightness away from the background until it reaches the minimum contrast.
function ensureContrast(color, background, min = MIN_CONTRAST) {
	if (contrast(color, background) >= min) return color.toLowerCase();
	const { h, s, l } = toHsl(color.slice(0, 7));
	const lighter = toHsl(background).l < 50;
	for (let step = 1; step <= 100; step++) {
		const candidate = fromHsl(h, s, Math.max(0, Math.min(100, l + (lighter ? step : -step))));
		if (contrast(candidate, background) >= min) return candidate + alphaSuffix(color);
	}
	return lighter ? "#ffffff" : "#000000";
}

const HC = {
	dark: {
		source: "claude-dark.json", target: "claude-hc-dark.json", name: "Claude HC Dark",
		background: "#000000",
		colors: {
			"editor.background": "#000000",
			"editor.foreground": "#faf9f5",
			"foreground": "#faf9f5",
			"contrastBorder": "#d97757",
			"contrastActiveBorder": "#ffe500",
			"focusBorder": "#ffe500",
			"textLink.foreground": "#e8987c",
			"textLink.activeForeground": "#e8987c",
			"editor.selectionBackground": "#d97757",
			"editor.selectionForeground": "#000000",
			"editor.findMatchBackground": "#ccb700",
			"editor.findMatchForeground": "#000000",
			"selection.background": "#82432b",
			"editor.hoverHighlightBackground": "#d9775726",
			"editorWidget.background": "#141413",
			"editorMarkerNavigationWarning.headerBackground": "#141413",
			"editorCursor.foreground": "#ffe500",
			"editorLineNumber.activeForeground": "#d97757",
			"editorIndentGuide.background1": "#9c9a92",
			"editorIndentGuide.activeBackground1": "#faf9f5",
			"editorWhitespace.foreground": "#7b7974",
			"editorGutter.modifiedBackground": "#74abe2",
			"editorGutter.modifiedSecondaryBackground": "#74abe2",
			"editorInfo.foreground": "#74abe2",
			"editorLightBulbAutoFix.foreground": "#74abe2",
			"listFilterWidget.outline": "#d97757",
			"terminal.findMatchBorder": "#d97757",
			"terminal.findMatchHighlightBorder": "#d97757",
			"terminalOverviewRuler.findMatchForeground": "#d97757",
			"terminalStickyScroll.border": "#d97757",
			"terminalCommandDecoration.successBackground": "#65bb30",
			"chart.line": "#d97757",
			"sideBarTitle.foreground": "#faf9f5",
			"titleBar.inactiveBackground": "#000000",
			"statusBar.inactiveBackground": "#000000",
			"statusBarItem.remoteBackground": "#00000000",
			"browser.border": "#00000000",
			"actionBar.toggledBackground": "#3a3936",
			"ports.iconRunningProcessForeground": "#faf9f5",
		},
	},
	light: {
		source: "claude-light.json", target: "claude-hc-light.json", name: "Claude HC Light",
		background: "#ffffff",
		colors: {
			"editor.background": "#ffffff",
			"editor.foreground": "#141413",
			"foreground": "#141413",
			"contrastBorder": "#3d3d3a",
			"contrastActiveBorder": "#a14a2f",
			"focusBorder": "#a14a2f",
			"textLink.foreground": "#8f3f25",
			"textLink.activeForeground": "#8f3f25",
			"button.background": "#8f3f25",
			"badge.background": "#8f3f25",
			"activityBarBadge.background": "#8f3f25",
			"editor.selectionBackground": "#8f3f25",
			"editor.selectionForeground": "#ffffff",
			"editor.findMatchBackground": "#c79282",
			"editor.findMatchForeground": "#000000",
			"textPreformat.background": "#3d3d3a",
			"pickerGroup.border": "#a14a2f",
			"pickerGroup.foreground": "#8f3f25",
			"editorCursor.foreground": "#a14a2f",
			"editorLineNumber.activeForeground": "#a14a2f",
			"editorGutter.modifiedBackground": "#1b67b2",
			"editorGutter.modifiedSecondaryBackground": "#1b67b2",
			"editorInfo.foreground": "#1b67b2",
			"editorLightBulb.foreground": "#946200",
			"editorLightBulbAutoFix.foreground": "#1b67b2",
			"listFilterWidget.outline": "#a14a2f",
			"merge.border": "#a14a2f",
			"terminal.findMatchBackground": "#a14a2f66",
			"terminal.findMatchBorder": "#a14a2f",
			"terminal.findMatchHighlightBorder": "#a14a2f",
			"terminalOverviewRuler.findMatchForeground": "#a14a2f",
			"terminalStickyScroll.border": "#3d3d3a",
			"terminalStickyScrollHover.background": "#e8e6dc",
			"chart.line": "#a14a2f",
			"titleBar.inactiveBackground": "#ffffff",
			"statusBar.inactiveBackground": "#ffffff",
			"statusBarItem.remoteBackground": "#ffffff",
			"statusBarItem.remoteForeground": "#141413",
			"browser.border": "#00000000",
			"actionBar.toggledBackground": "#e8e6dc",
		},
	},
};

// Colors of the Claude theme that carry over: terminal palette, bracket pairs and symbol icons (syntax-colored).
const CARRIED = /^(terminal\.ansi|editorBracketHighlight\.foreground|symbolIcon\.)/;

function generate(source, spec) {
	const colors = { ...spec.colors };
	for (const [key, value] of Object.entries(source.colors)) {
		if (!CARRIED.test(key) || key in colors) continue;
		colors[key] = key.startsWith("terminal.ansi") ? value : ensureContrast(value, spec.background);
	}
	const sorted = Object.fromEntries(Object.keys(colors).sort((a, b) => a.localeCompare(b, "en")).map(k => [k, colors[k]]));
	const tokenColors = source.tokenColors.map(rule => rule.settings.foreground
		? { ...rule, settings: { ...rule.settings, foreground: ensureContrast(rule.settings.foreground, spec.background) } }
		: rule);
	const semanticTokenColors = Object.fromEntries(Object.entries(source.semanticTokenColors).map(([k, v]) => [k, ensureContrast(v, spec.background)]));
	return { $schema: source.$schema, name: spec.name, semanticHighlighting: true, semanticTokenColors, colors: sorted, tokenColors };
}

const PAIRS = Object.values(HC).map(spec => [spec.source, spec.target, spec]);
const serialize = theme => JSON.stringify(theme, null, "\t") + "\n";

if (require.main === module) {
	for (const [from, to, spec] of PAIRS) {
		const source = JSON.parse(fs.readFileSync(path.join(THEMES_DIR, from), "utf8"));
		fs.writeFileSync(path.join(THEMES_DIR, to), serialize(generate(source, spec)));
		console.log(`${from} -> ${to}`);
	}
}

module.exports = { PAIRS, generate, serialize, MIN_CONTRAST };
