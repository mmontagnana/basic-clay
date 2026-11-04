// Locates the installed VS Code application folder (the one that contains package.json,
// node_modules.asar and out/), on macOS, Windows and Linux.
//
// Order: the VSCODE_APP environment variable, the standard install locations, then the
// `code` command on the PATH. Set VSCODE_APP to the ".../resources/app" folder to override.

const fs = require("fs");
const os = require("os");
const path = require("path");

const isApp = dir => !!dir && fs.existsSync(path.join(dir, "package.json")) && fs.existsSync(path.join(dir, "node_modules.asar"));

// Newer Windows installs keep the app in a versioned subfolder: <install>\<hash>\resources\app
function withVersionedFolders(installDir) {
	const out = [path.join(installDir, "resources", "app")];
	if (fs.existsSync(installDir)) {
		for (const entry of fs.readdirSync(installDir, { withFileTypes: true })) {
			if (entry.isDirectory()) out.push(path.join(installDir, entry.name, "resources", "app"));
		}
	}
	return out;
}

function standardLocations(platform = process.platform, env = process.env, home = os.homedir()) {
	if (platform === "darwin") {
		return ["/Applications", path.join(home, "Applications")].map(dir => path.join(dir, "Visual Studio Code.app", "Contents", "Resources", "app"));
	}
	if (platform === "win32") {
		return [env.LOCALAPPDATA && path.join(env.LOCALAPPDATA, "Programs", "Microsoft VS Code"), env.ProgramFiles && path.join(env.ProgramFiles, "Microsoft VS Code")]
			.filter(Boolean)
			.flatMap(withVersionedFolders);
	}
	return [
		"/usr/share/code/resources/app",
		"/opt/visual-studio-code/resources/app",
		"/snap/code/current/usr/share/code/resources/app",
		"/var/lib/flatpak/app/com.visualstudio.code/current/active/files/extra/vscode/resources/app",
		path.join(home, ".local/share/flatpak/app/com.visualstudio.code/current/active/files/extra/vscode/resources/app"),
	];
}

// From the real path of the `code` launcher (<app>/bin/code on macOS, <install>/bin/code elsewhere).
function fromPath(env = process.env) {
	const names = process.platform === "win32" ? ["code.cmd", "code"] : ["code"];
	for (const dir of (env.PATH || "").split(path.delimiter)) {
		for (const name of names) {
			const launcher = path.join(dir, name);
			if (!fs.existsSync(launcher)) continue;
			const binDir = path.dirname(fs.realpathSync(launcher));
			const parent = path.dirname(binDir);
			const candidates = [parent, ...withVersionedFolders(parent)];
			const found = candidates.find(isApp);
			if (found) return found;
		}
	}
	return null;
}

function findVSCodeApp() {
	if (process.env.VSCODE_APP) {
		if (isApp(process.env.VSCODE_APP)) return process.env.VSCODE_APP;
		throw new Error(`VSCODE_APP="${process.env.VSCODE_APP}" is not a VS Code app folder (expected package.json and node_modules.asar)`);
	}
	const found = standardLocations().find(isApp) || fromPath();
	if (!found) throw new Error("VS Code not found: set VSCODE_APP to its \"resources/app\" folder");
	return found;
}

const readJson = file => {
	const text = fs.readFileSync(file, "utf8");
	try { return JSON.parse(text); } catch { return JSON.parse(text.replace(/^\s*\/\/.*$/gm, "").replace(/,(\s*[}\]])/g, "$1")); }
};

const vscodeVersion = (app = findVSCodeApp()) => readJson(path.join(app, "package.json")).version;

// Built-in theme by id, with its include chain resolved (included rules first, as VS Code does).
function loadDefaultTheme(id, app = findVSCodeApp()) {
	const dir = path.join(app, "extensions", "theme-defaults");
	const entry = readJson(path.join(dir, "package.json")).contributes.themes.find(t => t.id === id);
	if (!entry) throw new Error(`built-in theme "${id}" not found in ${dir}`);
	const load = file => {
		const theme = readJson(file);
		const parent = theme.include ? load(path.join(path.dirname(file), theme.include)) : { colors: {}, tokenColors: [], semanticTokenColors: {} };
		return {
			colors: { ...parent.colors, ...theme.colors },
			tokenColors: [...parent.tokenColors, ...(theme.tokenColors || [])],
			semanticTokenColors: { ...parent.semanticTokenColors, ...theme.semanticTokenColors },
		};
	};
	return { uiTheme: entry.uiTheme, ...load(path.join(dir, entry.path)) };
}

// User extensions folder (the same on every platform), overridable with VSCODE_EXTENSIONS.
const userExtensionsDir = () => process.env.VSCODE_EXTENSIONS || path.join(os.homedir(), ".vscode", "extensions");

module.exports = { findVSCodeApp, userExtensionsDir, standardLocations, readJson, vscodeVersion, loadDefaultTheme };
