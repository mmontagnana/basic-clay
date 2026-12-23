# Working on Basic Clay

Up to 0.6.0 the extension was called Basic Theme, and its themes were named after Claude. Versions up to 0.5.5 also had two Gemini themes and two high contrast themes: they are in the `v0.5.5` tag.

## Where the colors come from

- **Basic Clay Light** uses the warm gray scale of anthropic.com (`--color-gray-*`): an ivory editor (`#faf9f5`, the site's base color), a darker ivory side bar and white inputs and menus.
- **Basic Clay Dark** uses the current claude.ai palette: neutral dark grays, with the side bar a shade lighter than the editor, as in claude.ai.

**Basic Clay Light** and **Basic Clay Dark** share the clay accent (`#c6613f` / `#d97757`), also used for the active line number (and for the cursor in Basic Clay Light; Basic Clay Dark uses a warm yellow `#ffe500` cursor, the one hue the syntax colors never use), and the `claude-chat-light` / `claude-chat-dark` syntax themes that claude.ai uses for code blocks, plus extra rules for Markdown, diffs, log files, `.env` keys, CSS values and variables, INI sections, SQL names and constants.

| Surface | Basic Clay Light | Basic Clay Dark |
| --- | --- | --- |
| Editor | `#faf9f5` | `#191919` |
| Side bar, title bar, status bar, panels | `#f0eee6` | `#1f1f1f` |
| Menus, inputs, floating widgets | `#ffffff` | `#303030` |
| Text | `#141413` | `#e0e0e0` |
| Secondary text | `#73726c` | `#959595` |

### The syntax colors

The syntax colors come straight from claude.ai: text and comments are blue-gray and the accents are vivid. Comparing the hues, `claude-chat-dark` looks like a more saturated take on **Atom One Dark** (this is an inference from the colors, not something Anthropic states):

| Role | claude-chat-dark | Atom One Dark |
| --- | --- | --- |
| Text, comments | `#eaecf0`, `#818898` (hue 220°) | `#abb2bf`, `#5c6370` (hue 219°) |
| Strings | `#9be963` (95°) | `#98c379` (95°) |
| Tags, properties | `#f47b85` (355°) | `#e06c75` (355°) |
| Functions | `#70b8ff` (210°) | `#61afef` (207°) |
| Orange | `#fbad60` (30°) | `#d19a66` (29°) |
| Keywords | `#cc7bf4` (280°) | `#c678dd` (286°) |

Two roles differ: numbers are cyan instead of orange, and types/classes are orange instead of yellow (there is no yellow in the Claude palette). claude.ai also ships the highlight.js *Atom One Dark* stylesheet elsewhere in its UI.

`claude-chat-light` is **not** based on Atom One Light (keywords 280° vs 301°, tags 355° vs 5°, orange 25° vs 41°): it uses the same hues as the dark scheme, darkened (lightness 25-38%) and fully saturated, which is why it looks brighter than One Light.

### Borders

Users who prefer no borders can remove them in their own `settings.json`, without touching the themes. The keys depend on the layout. In the **modern UI** layout (VS Code 1.147), where the activity bar, the side bars, the editor and the panel are rounded cards, they are:

| Border | Key | Falls back to |
| --- | --- | --- |
| Activity bar | `modernActivityBar.border` | `surface.border` |
| Primary and secondary side bar | none of its own | `surface.border` |
| Editor | `editor.border` | `surface.border` |
| Panel | `modernPanel.border` | `surface.border` |

The side bars have no key of their own, so removing their border means making `surface.border` transparent, which removes the editor and panel borders too. To keep those, set them back to the theme's `surface.border` (`#dedcd1` in Basic Clay Light, `#373737` in Basic Clay Dark):

```jsonc
"workbench.colorCustomizations": {
    "[Basic Clay Light]": {
        "modernActivityBar.border": "#00000000",
        "surface.border": "#00000000",
        "editor.border": "#dedcd1",
        "modernPanel.border": "#dedcd1"
    }
}
```

In the **classic** layout, where the parts touch each other, `activityBar.border` and `sideBar.border` are enough (the secondary side bar uses `sideBar.border` as well):

```jsonc
"workbench.colorCustomizations": {
    "[Basic Clay Light]": {
        "activityBar.border": "#00000000",
        "sideBar.border": "#00000000"
    }
}
```

In both layouts the activity bar has the same background as the side bar, so without the border the two merge into one block; the side bar still stands apart from the editor, whose background is different.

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

Bring over to Basic Clay Light/Dark what applies, then:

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
