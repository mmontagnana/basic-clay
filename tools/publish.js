// Publishes the package given to the Marketplace, from GitHub Actions (publish.yml), and waits until the
// Marketplace has verified it and shows it: vsce 4.1 can say "Published" for an upload that failed
// (microsoft/vscode-vsce#1354). A version already there is passed over, so a run that failed can be run again.
//
// Usage: node tools/publish.js dist/basic-clay-1.2.3.vsix

const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const { version, name, publisher } = require(path.join(ROOT, "package.json"));
const VSCE = path.join(ROOT, "node_modules/@vscode/vsce/vsce");

const VALIDATED = 1;
const POLL_MS = 20 * 1000;
const WAIT_MS = 20 * 60 * 1000;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function isPublic() {
	try {
		const shown = execFileSync(process.execPath, [VSCE, "show", `${publisher}.${name}`, "--json"], { encoding: "utf8", maxBuffer: 1e8 });
		// "undefined" is what vsce shows for an extension that is not there
		return !!JSON.parse(shown)?.versions?.some(v => v.version === version && v.flags & VALIDATED);
	} catch (error) {
		console.log(`Not on the Marketplace, or no answer from it: ${error.message.split("\n")[0]}`);
		return false;
	}
}

async function main() {
	const [file, ...others] = process.argv.slice(2);
	if (!file || others.length || path.basename(file) !== `${name}-${version}.vsix`) throw new Error(`Expected one package, ${name}-${version}.vsix.`);
	if (isPublic()) {
		console.log(`${version} is already on the Marketplace.`);
		return;
	}
	execFileSync(process.execPath, [VSCE, "publish", "--oidc", "--skip-duplicate", "--packagePath", file], { stdio: "inherit" });
	for (const end = Date.now() + WAIT_MS; Date.now() < end;) {
		await sleep(POLL_MS);
		if (isPublic()) {
			console.log(`${version} is on the Marketplace.`);
			return;
		}
		console.log(`Waiting for the Marketplace to verify ${version}…`);
	}
	throw new Error(`${version} is not on the Marketplace after ${WAIT_MS / 60000} minutes: see the publisher's page, then run this job again.`);
}

main().catch(error => { console.error(error.message); process.exit(1); });
