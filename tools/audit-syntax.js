// Compares the syntax colors of the Claude themes with VS Code's Light/Dark 2026 and its two
// high contrast themes, token by token.
//
// It tokenizes the files in tools/audit-samples/ with VS Code's own TextMate engine and grammars
// (vscode-textmate + vscode-oniguruma, extracted from the installed app, see lib/vscode.js) and reports the tokens
// that the default theme colors (or makes bold/italic) while the Claude theme leaves them as plain text, or gives
// them the string color of their context although the default theme sets them apart from strings.
// Cases listed in ACCEPTED were left uncolored on purpose; any other finding makes the script fail.
//
// Usage: node tools/audit-syntax.js [--all]   (--all also prints the accepted cases)

const fs = require("fs");
const os = require("os");
const path = require("path");
const { toHsl } = require("./lib/color");
const { findVSCodeApp, userExtensionsDir } = require("./lib/vscode");

const ROOT = path.join(__dirname, "..");
const SAMPLES_DIR = path.join(__dirname, "audit-samples");
const VSCODE_APP = findVSCodeApp();
const USER_EXTENSIONS = userExtensionsDir();

const SAMPLES = {
	"sample.sh": "source.shell", "sample.css": "source.css", "sample.scss": "source.css.scss", "sample.ini": "source.ini",
	"sample.properties": "source.ini", "sample.py": "source.python", "sample.md": "text.html.markdown", "sample.ts": "source.ts",
	"sample.json": "source.json", "sample.yaml": "source.yaml", "sample.sql": "source.sql", "Dockerfile": "source.dockerfile",
	"Makefile": "source.makefile", "sample.ps1": "source.powershell", "sample.html": "text.html.basic", "sample.env": "source.dotenv",
};

// Scope prefixes deliberately left uncolored: the Claude syntax does not color variables.
const ACCEPTED = [
	"variable.other.constant", // JS/TS const declarations, Math.PI, JSON
	"variable.object.property", // TS class fields
	"constant.other.ellipsis", // Python ...
	"entity.other.document", // YAML --- / ...
	"support.variable.automatic.powershell", // $_
	"variable.other.member.powershell", // .Length
	// The high contrast themes (based on Dark+/Light+) color every variable:
	"variable.other.readwrite", // TS imports, PowerShell $name
	"variable.other.object", // console, Math, process.env
	"variable.other.property", // TS ${this.name} in a template string
	"variable.other.assignment", // shell NAME=
	"variable.other.for", // shell for f in
	"variable.other.makefile", // CC :=
	// ...and give Markdown bold/italic a color: the Claude themes keep the style, not the color.
	"markup.bold",
	"markup.italic",
];

const PAIRS = [
	["claude-light-v1.json", "Light 2026"],
	["claude-dark-v1.json", "Dark 2026"],
	["claude-hc-light.json", "Default High Contrast Light"],
	["claude-hc-dark.json", "Default High Contrast"],
];

// --- minimal asar reader (the format is a JSON header followed by the file contents) ---
function readAsar(archive) {
	const fd = fs.openSync(archive, "r");
	const head = Buffer.alloc(16);
	fs.readSync(fd, head, 0, 16, 0);
	const headerSize = head.readUInt32LE(4), jsonSize = head.readUInt32LE(12);
	const json = Buffer.alloc(jsonSize);
	fs.readSync(fd, json, 0, jsonSize, 16);
	const header = JSON.parse(json.toString("utf8"));
	const base = 8 + headerSize;
	return file => {
		let node = header;
		for (const part of file.split("/")) node = node.files[part];
		const out = Buffer.alloc(node.size);
		fs.readSync(fd, out, 0, node.size, base + Number(node.offset));
		return out;
	};
}

function loadEngine() {
	const version = JSON.parse(fs.readFileSync(path.join(VSCODE_APP, "package.json"), "utf8")).version;
	const cache = path.join(os.tmpdir(), "basic-theme-audit", `vscode-${version}`);
	const files = ["vscode-textmate/release/main.js", "vscode-oniguruma/release/main.js"];
	if (!files.every(f => fs.existsSync(path.join(cache, f)))) {
		const read = readAsar(path.join(VSCODE_APP, "node_modules.asar"));
		for (const f of files) {
			fs.mkdirSync(path.dirname(path.join(cache, f)), { recursive: true });
			fs.writeFileSync(path.join(cache, f), read(f));
		}
	}
	return {
		vsctm: require(path.join(cache, files[0])),
		oniguruma: require(path.join(cache, files[1])),
		wasm: fs.readFileSync(path.join(VSCODE_APP, "node_modules.asar.unpacked/vscode-oniguruma/release/onig.wasm")),
	};
}

const readJson = file => {
	const text = fs.readFileSync(file, "utf8");
	try { return JSON.parse(text); } catch { return JSON.parse(text.replace(/^\s*\/\/.*$/gm, "").replace(/,(\s*[}\]])/g, "$1")); }
};

// Editor colors that VS Code takes from its color registry when a theme does not set them.
const REGISTRY_EDITOR_COLORS = {
	vs: { "editor.foreground": "#333333", "editor.background": "#ffffff" },
	"vs-dark": { "editor.foreground": "#bbbbbb", "editor.background": "#1e1e1e" },
	"hc-black": { "editor.foreground": "#ffffff", "editor.background": "#000000" },
	"hc-light": { "editor.foreground": "#292929", "editor.background": "#ffffff" },
};

// Built-in theme by id, with its include chain resolved (included rules first, as VS Code does).
function loadDefaultTheme(id) {
	const dir = path.join(VSCODE_APP, "extensions", "theme-defaults");
	const entry = readJson(path.join(dir, "package.json")).contributes.themes.find(t => t.id === id);
	const load = file => {
		const theme = readJson(file);
		const parent = theme.include ? load(path.join(path.dirname(file), theme.include)) : { colors: {}, tokenColors: [] };
		return { colors: { ...parent.colors, ...theme.colors }, tokenColors: [...parent.tokenColors, ...(theme.tokenColors || [])] };
	};
	const theme = load(path.join(dir, entry.path));
	return { ...theme, colors: { ...REGISTRY_EDITOR_COLORS[entry.uiTheme], ...theme.colors } };
}

function grammarIndex() {
	const files = {}, injections = {};
	for (const root of [path.join(VSCODE_APP, "extensions"), USER_EXTENSIONS]) {
		if (!fs.existsSync(root)) continue;
		for (const ext of fs.readdirSync(root)) {
			let pkg;
			try { pkg = readJson(path.join(root, ext, "package.json")); } catch { continue; }
			for (const g of pkg.contributes?.grammars || []) {
				if (!g.scopeName || !g.path) continue;
				files[g.scopeName] ??= path.join(root, ext, g.path);
				for (const target of g.injectTo || []) (injections[target] ??= []).push(g.scopeName);
			}
		}
	}
	return { files, injections };
}

// Color the theme gives to the plain "string" scope (the last matching rule wins, as in VS Code).
function stringColor(theme) {
	const rule = theme.tokenColors.findLast(r => [r.scope].flat().flatMap(s => String(s).split(",")).some(s => s.trim() === "string") && r.settings?.foreground);
	return (rule?.settings.foreground ?? theme.foreground).toLowerCase();
}

async function main() {
	const showAll = process.argv.includes("--all");
	const { vsctm, oniguruma, wasm } = loadEngine();
	await oniguruma.loadWASM(wasm.buffer.slice(wasm.byteOffset, wasm.byteOffset + wasm.byteLength));
	const onigLib = Promise.resolve({ createOnigScanner: p => new oniguruma.OnigScanner(p), createOnigString: s => new oniguruma.OnigString(s) });
	const grammars = grammarIndex();

	async function tokenize(theme, file, scopeName) {
		const registry = new vsctm.Registry({
			onigLib,
			loadGrammar: async scope => grammars.files[scope] ? vsctm.parseRawGrammar(fs.readFileSync(grammars.files[scope], "utf8"), grammars.files[scope]) : null,
			getInjections: scope => grammars.injections[scope],
		});
		registry.setTheme({ settings: [{ settings: { foreground: theme.foreground, background: theme.background } }, ...theme.tokenColors] });
		const grammar = await registry.loadGrammar(scopeName);
		const colorMap = registry.getColorMap();
		const tokens = [];
		let state = vsctm.INITIAL;
		for (const line of fs.readFileSync(path.join(SAMPLES_DIR, file), "utf8").split("\n")) {
			const withScopes = grammar.tokenizeLine(line, state), encoded = grammar.tokenizeLine2(line, state);
			const metadata = new Map();
			for (let i = 0; i < encoded.tokens.length; i += 2) metadata.set(encoded.tokens[i], encoded.tokens[i + 1]);
			let current = 0;
			for (const t of withScopes.tokens) {
				if (metadata.has(t.startIndex)) current = metadata.get(t.startIndex);
				const text = line.slice(t.startIndex, t.endIndex);
				if (text.trim()) tokens.push({ text: text.trim(), scope: t.scopes.at(-1), foreground: colorMap[(current & 0xff8000) >>> 15].toLowerCase(), fontStyle: (current & 0x7800) >>> 11 });
			}
			state = withScopes.ruleStack;
		}
		return tokens;
	}

	let unexpected = 0;
	for (const [themeFile, defaultId] of PAIRS) {
		const claude = readJson(path.join(ROOT, "themes", themeFile));
		const reference = loadDefaultTheme(defaultId);
		const themes = [reference, claude].map(t => ({ foreground: t.colors["editor.foreground"], background: t.colors["editor.background"], tokenColors: t.tokenColors }));
		const strings = themes.map(stringColor);
		const findings = new Map();
		for (const [file, scopeName] of Object.entries(SAMPLES)) {
			const [a, b] = await Promise.all(themes.map(t => tokenize(t, file, scopeName)));
			a.forEach((ref, i) => {
				const ours = b[i];
				const colored = ref.foreground !== themes[0].foreground.toLowerCase() && toHsl(ref.foreground).s >= 20;
				// A token the default theme sets apart from strings but that, in the Claude theme, inherits the string
				// color of its context (e.g. shell options inside command arguments) is lost as well.
				const merged = colored && !/^(string|punctuation\.definition\.string)/.test(ref.scope)
					&& ref.foreground !== strings[0] && ours.foreground === strings[1];
				const lost = (colored && ours.foreground === themes[1].foreground.toLowerCase()) || merged || (ref.fontStyle && !ours.fontStyle);
				if (!lost) return;
				const key = `${file}: ${ref.scope}`;
				if (!findings.has(key)) findings.set(key, { scope: ref.scope, reference: ref.foreground, texts: new Set() });
				findings.get(key).texts.add(ref.text);
			});
		}
		const accepted = [...findings.values()].filter(f => ACCEPTED.some(p => f.scope === p || f.scope.startsWith(p + ".")));
		const fresh = [...findings.entries()].filter(([, f]) => !accepted.includes(f));
		unexpected += fresh.length;
		console.log(`${themeFile} vs ${defaultId}: ${fresh.length} new, ${accepted.length} accepted`);
		for (const [key, f] of fresh) console.log(`  ✗ ${key}  (default ${f.reference})  ${[...f.texts].slice(0, 5).join(" ")}`);
		if (showAll) for (const f of accepted) console.log(`  · ${f.scope}  ${[...f.texts].slice(0, 5).join(" ")}`);
	}
	if (unexpected) {
		console.error(`\n${unexpected} token kind(s) colored by the default theme but plain (or string-colored) in a Claude theme: add a rule, or list them in ACCEPTED.`);
		process.exit(1);
	}
}

main().catch(e => { console.error(e); process.exit(1); });
