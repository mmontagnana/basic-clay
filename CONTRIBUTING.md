# Working on Basic Clay

[SPEC.md](SPEC.md) says what the themes are made of and why: read it before changing a color, and keep it true afterwards.

## Structure

- `themes/basic-clay-{light,dark}.json`: the themes. Keys that are not listed fall back to the VS Code defaults, which are often derived from the colors that are set. Thanks to the `$schema` at the top of each file, VS Code autocompletes and documents every available color key while you edit.
- `package.json`: the extension manifest.
- `media/icon.svg`: source of the extension icon; `media/icon.png` (128×128) is what the manifest uses.
- `images/`: the README's pictures.
- `tools/`: maintenance scripts, excluded from the packaged extension. They need only Node.js, but for `tools/publish.js`, which uses `vsce` (`npm ci` installs it), and `tools/readme/screenshots.py` (see *The README's pictures*).
- `.github/workflows/`: the checks on every push, and the publishing of a version.

## Editing the themes

Edit **Basic Clay Light** and **Basic Clay Dark** directly, then check them:

```sh
npm run check
```

`npm run check` fails when:

- a theme is not valid JSON, or does not match its entry in `package.json`;
- a color is not written as `#rrggbb` or `#rrggbbaa`;
- a color that VS Code requires to be transparent is opaque (the "This color must be transparent or it will obscure content" warning);
- text, borders or syntax colors fall below a minimum contrast ratio (syntax colors on the added and removed lines of a diff too).

To compare the syntax colors with VS Code's Light/Dark 2026, token by token:

```sh
npm run audit      # node tools/audit-syntax.js [--all]
```

It tokenizes the files in `tools/audit-samples/` with VS Code's own TextMate engine and grammars (extracted from the installed app) and lists the tokens that the default themes color but the Basic Clay themes leave as plain text. Cases left uncolored on purpose are listed in `ACCEPTED` in the script; anything else makes it fail. Run it after VS Code updates, or add a sample file to cover a new language.

To see what a VS Code release changed in the built-in themes the Basic Clay themes are based on:

```sh
npm run diff-defaults   # node tools/diff-defaults.js [--update]
```

It compares Light/Dark 2026 of the installed VS Code with the snapshot in `tools/default-themes.json`, and lists the UI colors, token rules and semantic token colors that were added, removed or changed, each next to the value in the Basic Clay theme. It also lists the UI colors that Light/Dark 2026 set and Basic Clay Light/Dark do not, which VS Code would fill with its own defaults.

The snapshot also holds VS Code's color registry: the light and dark default of every color VS Code registers, read from the installed app (`tools/lib/color-registry.js`). A color no theme sets gets this default, which is how a new color shows up in the Basic Clay themes. The script lists the registered colors that were added, removed or whose defaults changed, and marks with ✗ those whose light or dark default is a fixed color (not derived from another color) that the Basic Clay theme does not set. Changes in VS Code's CSS, such as the minimap opacity fixed in 1.146, remain out of reach: check the release notes.

Bring over what applies to Basic Clay Light/Dark, then run `npm run diff-defaults -- --update` to move the snapshot to the new version.

The list of colors that must be transparent is in `tools/needs-transparency.json`. After a VS Code update, refresh it from the installed app with `node tools/check.js --update-transparency-list`.

The tools work on macOS, Windows and Linux, but for the README's pictures (macOS only). The ones that read VS Code's internals (`npm run audit`, `npm run diff-defaults` and `--update-transparency-list`) look for VS Code in the standard install locations, then through the `code` command on the PATH; if yours is elsewhere, set `VSCODE_APP` to its `resources/app` folder (and `VSCODE_EXTENSIONS` for a non-standard extensions folder).

Theme files must keep the `.json` extension: VS Code parses any other extension (including `.jsonc`) as a TextMate XML theme. VS Code would accept comments and trailing commas in them, `npm run check` does not.

## After a VS Code update

The tools read the installed VS Code, so update VS Code first, then:

```sh
npm run diff-defaults                            # 1. what the release changed in the built-in themes and color defaults
npm run audit                                    # 2. syntax colors, token by token
node tools/check.js --update-transparency-list   # 3. colors that must be transparent
git diff tools/needs-transparency.json           #    any change here comes from the release
```

Bring over to Basic Clay Light/Dark what applies, but for what [SPEC.md](SPEC.md#where-the-themes-leave-light-and-dark-2026) leaves different on purpose, then:

```sh
npm run check                        # also checks against the refreshed transparency list
npm run diff-defaults -- --update    # moves the snapshot to the new VS Code version
```

Finally bump `version` in `package.json`, add a `CHANGELOG.md` entry and build the package (see *Building and installing*).

## Trying out changes

Press <kbd>F5</kbd> (launch configuration *Run theme*): an *Extension Development Host* window opens with the extension loaded. There, run *Preferences: Color Theme* and pick *Basic Clay Light* or *Basic Clay Dark*. Changes to the theme files show up as soon as you save; after editing `package.json`, restart the debug session (<kbd>⇧⌘F5</kbd>).

## The README's pictures

```sh
npm run package
~/.venvs/playwright/bin/python tools/readme/screenshots.py
```

remakes `images/`: it opens the demo project in `tools/readme/workspace/` in a VS Code window of its own, with a new profile and only this extension, photographs it in both themes and closes it. It takes less than a minute, on macOS, and needs a Python with Playwright (its browsers are not needed). Do not use that window while it works. Run it when a change to the themes shows in the pictures.

The README is the Marketplace page: written for users, nothing about the internals. Its column there is narrower than GitHub's, so tables keep to two columns. `vsce` turns the relative links and pictures into links to the repo on GitHub, which must be public for them to work.

## The oldest VS Code supported

`engines.vscode` asks for 1.141, the oldest tried, as in Basic Print: on 2026-12-23 both themes looked right in 1.141.0, which only lacks a few colors added later (confetti, the Agents window's banner and needs-input marker) and ignores them. To try another version, unpack it in a temporary folder and run `tools/readme/screenshots.py` with `VSCODE_APP` set to its `Contents/Resources/app`; then restore `images/`, which the script overwrites.

## Building and installing

```sh
npm ci            # once: installs vsce, the packaging tool
npm run package   # runs the checks, then builds the .vsix
code --install-extension basic-clay-$(node -p "require('./package.json').version").vsix
```

Bump `version` in `package.json` and add a `CHANGELOG.md` entry for any change a user would notice, not for documentation. Then run both commands again and reload the window (*Developer: Reload Window*).

## Publishing a version

GitHub Actions does it, from a tag, as for Basic Print:

1. The version's commit is on `main`, with its CHANGELOG entry, and the *Test* run on it is green.
2. Tag it and push the tag: `git tag -a v<version> -m "Basic Clay <version>"`, `git push origin v<version>`.
3. The *Publish* run (`.github/workflows/publish.yml`) checks that the tag is `package.json`'s version and on `main`, runs the checks and makes the package. Then it waits: **Review deployments > Approve**, on the run's page.
4. Once approved it publishes the package, waits until the Marketplace has verified it (`tools/publish.js`), then creates the GitHub Release, its notes the CHANGELOG entry (`tools/release-notes.js`), the package attached.

No token is stored: the Marketplace trusts this repo, that workflow file and its environment, `marketplace`, by a policy under *Trusted Publishing* on the [publisher's page](https://marketplace.visualstudio.com/manage/publishers/mmontagnana). The environment, in the repo's settings, holds the approval, and takes `v*` tags only. A run that failed can be run again: a version already published is passed over.

By hand, if need be: `npm run package`, and upload the `.vsix` on the publisher's page. Never *Remove* the extension there: its name could not be used again, even by this publisher.
