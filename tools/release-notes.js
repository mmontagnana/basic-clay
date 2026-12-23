// Prints the notes of a GitHub Release: the CHANGELOG.md entry of package.json's version, and a line on
// installing. Fails when the entry is missing.

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const { version, name, publisher } = require(path.join(ROOT, "package.json"));
const section = fs.readFileSync(path.join(ROOT, "CHANGELOG.md"), "utf8").split(/^## /m).find(s => s.split("\n", 1)[0].trim() === version);
const entry = section?.slice(section.indexOf("\n")).trim();
if (!entry) {
	console.error(`CHANGELOG.md has no entry for ${version}.`);
	process.exit(1);
}
console.log(`${entry}

Install it from the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=${publisher}.${name}), or download the \`.vsix\` below and choose **Extensions: Install from VSIX…** in VS Code.`);
