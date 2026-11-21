// Generates the V2 themes (current claude.ai "v2" palette) from the V1 themes (classic palette).
//
// - Palette colors (surfaces, text, status colors) are mapped one to one.
// - Every other gray is recomputed so that it keeps the WCAG contrast ratio it has in V1
//   against the side bar (or against the background listed in REFERENCE_BACKGROUND),
//   as a neutral gray, like the v2 gray scale claude.ai uses as of November 2026 (saturation 0).
// - Everything else (clay accent, syntax colors, warnings...) is kept as is.
//
// Usage: node tools/make-v2.js   (rewrites themes/claude-{light,dark}-v2.json)

const fs = require("fs");
const path = require("path");
const { rgbOf, alphaSuffix, toHsl, fromHsl, luminance } = require("./lib/color");

const THEMES_DIR = path.join(__dirname, "..", "themes");
const PAIRS = [
	["claude-light-v1.json", "claude-light-v2.json"],
	["claude-dark-v1.json", "claude-dark-v2.json"],
];

const PALETTES = {
	light: {
		exact: {
			"#faf9f5": "#fcfcfc", "#f5f4ed": "#f9f9f9", "#f0eee6": "#efefef", "#e8e6dc": "#e6e6e6",
			"#141413": "#0b0b0b", "#3d3d3a": "#383838", "#73726c": "#797979", "#1f1e1d": "#0b0b0b",
			"#2c84db": "#256abf", "#1b67b2": "#184f95",
			"#b53333": "#d03b3b", "#2f7613": "#009300", "#5645a1": "#7161e0",
		},
		// side bar background: the reference for the contrast of every other gray
		chrome: ["#f5f4ed", "#f9f9f9"],
	},
	dark: {
		exact: {
			"#262624": "#191919", "#1f1e1d": "#1f1f1f", "#30302e": "#303030", "#141413": "#080808",
			"#faf9f5": "#efefef", "#dedcd1": "#e0e0e0", "#c2c0b6": "#c2c2c2", "#9c9a92": "#959595", "#7b7974": "#797979",
			"#2c84db": "#5598e7", "#74abe2": "#9ec5f4",
			"#dd5353": "#e66767", "#fe8181": "#f4abab", "#f48771": "#ec7e7e", "#b53333": "#d03b3b",
			"#65bb30": "#0ca30c", "#8fd65a": "#91d68b", "#9b87f5": "#9085e9",
		},
		chrome: ["#1f1e1d", "#1f1f1f"],
		// claude.ai's dark surfaces (--cds-surface-*): the chat (#191919) is darker than the side bar
		// (#1f1f1f), so in the Agents window the chat takes the editor color and the session list the
		// side bar color (V1 has them the other way round).
		keys: { "agentsPanel.background": "#191919", "agents.background": "#1f1f1f" },
	},
};

// The surface each color is drawn on, by key: grays keep their contrast against it.
// Keys that match no rule are drawn on the side bar / chrome.
const SURFACES = [
	[/placeholderForeground$/, key => key.startsWith("agentsChatInput.") ? "agentsChatInput.background" : "input.background"],
	[/^(editorWidget|editorHoverWidget|editorSuggestWidget|menu|quickInput|quickInputList|quickInputTitle|notifications?|notificationCenter|notificationToast|dropdown|input|inputOption|keybindingLabel|debugToolBar|editorStickyScrollHover)\./, () => "editorWidget.background"],
	[/^(editor|editorGutter|editorIndentGuide|editorLineNumber|editorWhitespace|editorRuler|editorBracketMatch|editorBracketPairGuide|editorCodeLens|editorInlayHint|editorLink|editorUnnecessaryCode|editorGroup|editorStickyScroll|diffEditor|multiDiffEditor|minimap|minimapSlider|scrollbarSlider|breadcrumb|tab)\./, () => "editor.background"],
];
const surfaceOf = key => (SURFACES.find(([re]) => re.test(key)) || [, () => null])[1](key);

// The v2 gray scale (--cds-hsl-gray-*) is neutral: claude.ai overrides its former warm tint
// (hue 50, saturation up to 14%) with saturation 0 when the page has no data-cds-theme.
const v2Gray = l => fromHsl(0, 0, l);

// v2 gray with the given luminance (binary search on lightness)
function v2GrayWithLuminance(y) {
	let lo = 0, hi = 100;
	for (let i = 0; i < 40; i++) {
		const mid = (lo + hi) / 2;
		if (luminance(v2Gray(mid)) < y) lo = mid; else hi = mid;
	}
	return v2Gray((lo + hi) / 2);
}

const isGray = hex => {
	const { h, s } = toHsl(hex);
	return s < 6 || (s < 40 && h >= 25 && h <= 75);
};

function convertColor(value, palette, reference = palette.chrome) {
	const rgb = rgbOf(value), alpha = alphaSuffix(value);
	if (palette.exact[rgb]) return palette.exact[rgb] + alpha;
	if (rgb === "#ffffff" || rgb === "#000000" || !isGray(rgb)) return value.toLowerCase();
	const [v1Reference, v2Reference] = reference.map(luminance);
	const target = ((v2Reference + 0.05) * (luminance(rgb) + 0.05)) / (v1Reference + 0.05) - 0.05;
	return v2GrayWithLuminance(Math.max(0, Math.min(1, target))) + alpha;
}

// Returns the V2 theme object for a V1 theme object.
function generate(v1) {
	const palette = PALETTES[v1.type];
	const referenceFor = key => {
		const surface = surfaceOf(key);
		const background = surface && surface !== key ? v1.colors[surface] : null;
		return background ? [background, convertColor(background, palette)] : palette.chrome;
	};
	const colors = Object.fromEntries(Object.entries(v1.colors).map(([k, v]) => [k, palette.keys?.[k] ?? convertColor(v, palette, referenceFor(k))]));
	return { ...v1, name: v1.name.replace(/V1$/, "V2"), colors };
}

const serialize = theme => JSON.stringify(theme, null, "\t") + "\n";

if (require.main === module) {
	for (const [from, to] of PAIRS) {
		const v1 = JSON.parse(fs.readFileSync(path.join(THEMES_DIR, from), "utf8"));
		fs.writeFileSync(path.join(THEMES_DIR, to), serialize(generate(v1)));
		console.log(`${from} -> ${to}`);
	}
}

module.exports = { PAIRS, THEMES_DIR, generate, serialize };
