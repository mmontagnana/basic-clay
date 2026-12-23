// Reads the default value of every color VS Code registers (its color registry), from the installed app:
// the workbench and Agents window bundles, where colors are registered as
//   x("editor.background", {dark: ..., light: ..., hcDark: ..., hcLight: ...}, d(123, null))
// and the colors that built-in extensions contribute in their package.json.
//
// The bundles are minified and their names change at every release, so defaults are normalized:
//   "#rrggbb[aa]"                   a fixed color (Color.white and the like become hex too)
//   "@editor.foreground"            the value of another color
//   "transparent(@focusBorder, 0.6)", "#40c8ae.transparent(0.5)"   a transform (ColorTransformType in VS Code)
//   null                            no default
//   "?"                             a default the parser could not read
// A theme that does not set a color gets its default: a fixed one ignores the theme's palette.

const fs = require("fs");
const path = require("path");
const { findVSCodeApp, readJson } = require("./vscode");

const BUNDLES = ["vs/workbench/workbench.desktop.main.js", "vs/sessions/sessions.desktop.main.js"];
// High contrast defaults (hcLight, hcDark) are ignored: there are no high contrast Basic Clay themes.
const TYPES = ["light", "dark"];
// ColorTransformType in src/vs/platform/theme/common/colorUtils.ts, in enum order. The minified bundle keeps no
// names: "themeColor" (1.149) is ours, for the value the theme sets, ignoring workbench.colorCustomizations.
const OPS = ["darken", "lighten", "transparent", "opaque", "oneOf", "lessProminent", "ifDefinedThenElse", "mix", "opacity", "themeColor"];
const NAMED = { white: "#ffffff", black: "#000000", transparent: "#00000000", red: "#ff0000", blue: "#0000ff", green: "#00ff00", cyan: "#00ffff", lightgrey: "#d3d3d3" };
const NUMBER = /^\d*\.?\d+$/;

// Reads one JS expression starting at i, up to the first "," ";" or closing bracket at its own level.
function readExpr(src, i) {
	const start = i;
	for (let depth = 0; i < src.length; i++) {
		const c = src[i];
		if (c === '"' || c === "'" || c === "`") {
			for (i++; i < src.length && src[i] !== c; i++) if (src[i] === "\\") i++;
		} else if ("([{".includes(c)) depth++;
		else if (")]}".includes(c)) {
			if (!depth) break;
			depth--;
		} else if ((c === "," || c === ";") && !depth) break;
	}
	return [src.slice(start, i), i];
}

function splitArgs(text) {
	const args = [];
	for (let i = 0; i < text.length; i++) {
		const [arg, end] = readExpr(text, i);
		args.push(arg.trim());
		i = end;
	}
	return args;
}

const hexOf = rgba => "#" + rgba.map((v, i) => Math.round(i === 3 ? v * 255 : v).toString(16).padStart(2, "0")).join("").replace(/^(#.{6})ff$/, "$1");
const asColor = text => text.startsWith("#") ? text.toLowerCase() : "@" + text;

function parseBundle(src) {
	// The registration function is the one most often called as f("some.key", {dark: ...
	const calls = {};
	for (const m of src.matchAll(/([\w$]+)\("[a-zA-Z][\w.-]*",\{dark:/g)) calls[m[1]] = (calls[m[1]] || 0) + 1;
	const register = Object.keys(calls).sort((a, b) => calls[b] - calls[a])[0];
	if (!register) return {};

	// Transform helpers look like: function f(s,o){return{op:2,value:s,factor:o}}
	const ops = {};
	for (const m of src.matchAll(/function ([\w$]+)\([\w$,.]*\)\{return\{op:(\d+),/g)) ops[m[1]] = OPS[m[2]] || `op${m[2]}`;

	const escaped = register.replace(/\$/g, "\\$");
	const registrations = [...src.matchAll(new RegExp(`(?:([\\w$]+)=)?(?<![\\w$.])${escaped}\\("([a-zA-Z][\\w.-]*)",`, "g"))];
	const colorOfVar = Object.fromEntries(registrations.filter(m => m[1]).map(m => [m[1], m[2]]));

	// Other variables used in defaults (shared constants such as an opacity), defined once in the bundle.
	const definitions = {};
	const definition = name => {
		if (!(name in definitions)) {
			definitions[name] = "?";
			const found = [...src.matchAll(new RegExp(`(?<![\\w$.])${name.replace(/\$/g, "\\$")}=(?!=)`, "g"))].slice(0, 2);
			if (found.length === 1) definitions[name] = normalize(readExpr(src, found[0].index + found[0][0].length)[0]);
		}
		return definitions[name];
	};

	// Method calls on a fixed color: .transparent(.5), .lighten(x)
	const methods = text => {
		const parts = [...text.matchAll(/\.(\w+)\(([\w$.]*)\)/g)];
		if (parts.map(p => p[0]).join("") !== text) return null;
		return parts.map(([, name, arg]) => `.${name}(${NUMBER.test(arg) ? Number(arg) : definition(arg)})`).join("");
	};

	function normalize(expr) {
		expr = expr.trim();
		let m;
		if (expr === "null" || expr === "void 0") return null;
		if (NUMBER.test(expr)) return Number(expr);
		if ((m = expr.match(/^"([^"]*)"$/))) return asColor(m[1]);
		if ((m = expr.match(/^new [\w$]+\(new [\w$]+\(([\d.,]+)\)\)$/))) {
			const [r, g, b, a = 1] = m[1].split(",").map(Number);
			return hexOf([r, g, b, a]);
		}
		if ((m = expr.match(/^[\w$]+\.fromHex\("([^"]*)"\)(.*)$/s)) && methods(m[2]) !== null) return m[1].toLowerCase() + methods(m[2]);
		if ((m = expr.match(/^[\w$]+\.(\w+)(.*)$/s)) && NAMED[m[1]] && methods(m[2]) !== null) return NAMED[m[1]] + methods(m[2]);
		if (/^[\w$]+$/.test(expr)) return colorOfVar[expr] ? "@" + colorOfVar[expr] : definition(expr);
		if ((m = expr.match(/^([\w$]+)\((.*)\)$/s)) && ops[m[1]]) return `${ops[m[1]]}(${splitArgs(m[2]).map(arg => show(normalize(arg))).join(", ")})`;
		if ((m = expr.match(/^\{(.*)\}$/s))) {
			const object = {};
			for (const entry of splitArgs(m[1])) {
				const colon = entry.indexOf(":");
				object[entry.slice(0, colon)] = entry.slice(0, colon) === "op" ? OPS[entry.slice(colon + 1)] : normalize(entry.slice(colon + 1));
			}
			// A transform written inline: {op:7,color:x,with:y,ratio:.33}
			if (object.op) {
				const { op, ...args } = object;
				return `${op}(${Object.values(args).map(show).join(", ")})`;
			}
			return object;
		}
		return "?";
	}

	const colors = {};
	for (const m of registrations) {
		const [defaults, end] = readExpr(src, m.index + m[0].length);
		// The next argument is the description, localized (d(123,null)) or not: anything else is not a color registration.
		if (!/^,\s*(?:[\w$]+\(\d+,|")/.test(src.slice(end, end + 30))) continue;
		colors[m[2]] ??= byType(normalize(defaults));
	}
	return colors;
}

const show = value => typeof value === "string" ? value : JSON.stringify(value);

// One value per theme type: a plain value applies to both.
const byType = value => Object.fromEntries(TYPES.map(type => [type, value && typeof value === "object" && TYPES.some(t => t in value) ? value[type] ?? null : value]));

function loadColorRegistry(app = findVSCodeApp()) {
	const colors = {};
	for (const bundle of BUNDLES) {
		const file = path.join(app, "out", bundle);
		if (!fs.existsSync(file)) continue;
		for (const [key, value] of Object.entries(parseBundle(fs.readFileSync(file, "utf8")))) colors[key] ??= value;
	}
	if (Object.keys(colors).length < 500) throw new Error(`only ${Object.keys(colors).length} colors found: the VS Code bundle format probably changed`);

	const extensions = path.join(app, "extensions");
	for (const name of fs.readdirSync(extensions)) {
		const manifest = path.join(extensions, name, "package.json");
		if (!fs.existsSync(manifest)) continue;
		for (const { id, defaults = {} } of readJson(manifest).contributes?.colors || []) {
			const value = { light: defaults.light, dark: defaults.dark };
			colors[id] ??= Object.fromEntries(TYPES.map(type => [type, typeof value[type] === "string" ? asColor(value[type]) : null]));
		}
	}
	return Object.fromEntries(Object.keys(colors).sort((a, b) => a.localeCompare(b)).map(key => [key, colors[key]]));
}

// A fixed default ignores the theme: no reference to another color, unreadable defaults excluded.
// A fully transparent one draws nothing, so it does not count.
const isFixed = value => typeof value === "string" && !value.includes("@") && !value.includes("?") && !/^#(?:[0-9a-f]{6}00|[0-9a-f]{3}0)$/.test(value);

module.exports = { TYPES, loadColorRegistry, isFixed, show };
