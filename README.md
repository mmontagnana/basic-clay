# Basic Theme

Six VS Code color themes built from the default **Light 2026** and **Dark 2026** themes and recolored with the palettes of **Anthropic** and the **Claude** app (claude.ai / Claude Desktop), and of Google's **Gemini** app (gemini.google.com):

- **Claude Light** uses the warm gray scale of anthropic.com (`--color-gray-*`): an ivory editor (`#faf9f5`, the site's base color), a darker ivory side bar and white inputs and menus.
- **Claude Dark** uses the current claude.ai palette: neutral dark grays, with the side bar a shade lighter than the editor, as in claude.ai.
- **Claude HC Dark** and **Claude HC Light** are high contrast themes.
- **Gemini Light** and **Gemini Dark** use the current gemini.google.com palette.

## Claude

**Claude Light** and **Claude Dark** share the clay accent (`#c6613f` / `#d97757`), also used for the active line number (and for the cursor in the light themes; the dark themes use a warm yellow `#ffe500` cursor, the one hue the syntax colors never use), and the `claude-chat-light` / `claude-chat-dark` syntax themes that claude.ai uses for code blocks, plus extra rules for Markdown, diffs, log files, `.env` keys, CSS values and variables, INI sections, SQL names and constants.

| Surface | Claude Light | Claude Dark |
| --- | --- | --- |
| Editor | `#faf9f5` | `#191919` |
| Side bar, title bar, status bar, panels | `#f0eee6` | `#1f1f1f` |
| Menus, inputs, floating widgets | `#ffffff` | `#303030` |
| Text | `#141413` | `#e0e0e0` |
| Secondary text | `#73726c` | `#959595` |

### About the syntax colors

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

### High contrast

High contrast themes are a different kind of theme for VS Code (`uiTheme` `hc-black` / `hc-light`): it draws outlines instead of filled selections and hovers, drops shadows and puts a border around every part of the UI. Like VS Code's own HC themes, Claude HC Dark and Claude HC Light set only a few UI colors on a pure black / white background: clay borders (`contrastBorder`) with a warm yellow focus and active element in HC Dark (the dark cursor color), warm dark gray borders with a dark clay focus in HC Light, Claude blue for info, and ivory or near-black text. Everything else comes from VS Code's high contrast defaults.

The syntax colors are those of Claude Light and Claude Dark, each pushed to at least **7:1** against the background (WCAG AAA) while keeping its hue. VS Code switches to them automatically when the OS asks for more contrast (`window.autoDetectHighContrast`, on macOS *System Settings > Accessibility > Display > Increase contrast*), using `workbench.preferredHighContrastColorTheme` and `workbench.preferredHighContrastLightColorTheme`.

### Removing the side bar and activity bar borders

Users who prefer no borders can remove them in their own `settings.json`, without touching the themes. The keys depend on the layout. In the **modern UI** layout (VS Code 1.147), where the activity bar, the side bars, the editor and the panel are rounded cards, they are:

| Border | Key | Falls back to |
| --- | --- | --- |
| Activity bar | `modernActivityBar.border` | `surface.border` |
| Primary and secondary side bar | none of its own | `surface.border` |
| Editor | `editor.border` | `surface.border` |
| Panel | `modernPanel.border` | `surface.border` |

The side bars have no key of their own, so removing their border means making `surface.border` transparent, which removes the editor and panel borders too. To keep those, set them back to the theme's `surface.border` (`#dedcd1` in Claude Light, `#373737` in Claude Dark, `#ececec` in Gemini Light, `#363636` in Gemini Dark):

```jsonc
"workbench.colorCustomizations": {
    "[Claude Light]": {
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
    "[Claude Light]": {
        "activityBar.border": "#00000000",
        "sideBar.border": "#00000000"
    }
}
```

In both layouts the activity bar has the same background as the side bar, so without the border the two merge into one block; the side bar still stands apart from the editor, whose background is different.

## Gemini

**Gemini Light** and **Gemini Dark** follow gemini.google.com as of November 2026. The page is public (no sign-in needed) and its colors are CSS custom properties: the current "Luminous" interface (`--lumi-sys-color--*`, neutral grays) on top of Google's Material 3 tokens (`--gem-sys-color--*`, used for accents, links and selections). As in Gemini, the side bar is a shade *lighter* than the chat area, in both schemes.

| Surface | Gemini Light | Gemini Dark |
| --- | --- | --- |
| Editor (Gemini's chat area) | `#faf9f9` | `#0f0f0f` |
| Side bar, title bar, status bar, panels | `#ffffff` | `#1f1f1f` |
| Menus, inputs, floating widgets | `#ffffff` | `#1f1f1f` |
| Text | `#1f1f1f` | `#e3e3e3` |
| Secondary text | `#737373` | `#9a9a9a` |
| Accent (buttons, links, focus, cursor) | `#0b57d0` | `#a8c7fa` |
| Selection | `#0b57d0` at 25% | `#36568d` |

Gemini has no clay: Google's blue takes its place everywhere (in Gemini Dark buttons and badges are light blue with dark blue text, as Material 3 dark buttons). Errors, warnings and the terminal use Google's Material colors.

### About the Gemini syntax colors

Gemini highlights code with highlight.js and groups its classes into seven roles. The two themes take them from two sets that Gemini ships:

| Role (highlight.js classes) | Gemini Light (classic) | Gemini Dark (Luminous) |
| --- | --- | --- |
| Keywords, types, CSS selectors | `#8430ce` | `#7372fe` |
| Strings, inline code, inserted lines | `#188038` | `#7ed71e` |
| Numbers, literals, attributes, JSON keys | `#b55908` | `#fb71f4` |
| Class and function names (`title`) | `#996900` | `#ffbe00` |
| Variables, tag names, deleted lines, list bullets | `#d93025` | `#3186ff` |
| Built-ins, regexps, decorators, quotes (`meta`) | `#1967d2` | `#ff5e16` |
| Comments | `#5f6368` | `#808080` |

Gemini Dark uses the Luminous code colors (`--lumi-sys-color--code-*`) that gemini.google.com shows today. Luminous code blocks are dark in *both* schemes, so their colors (yellow, pink) are unreadable on a light editor: Gemini Light uses instead the classic code colors (`--bard-color-code-*`, Google's Material palette) that Gemini still ships for its light theme, with the same roles. Like Gemini, both leave parameters, operators, punctuation and template substitutions in the text color, and add the extra rules of the Claude themes (Markdown, diffs, log files, `.env` keys, CSS values, INI sections, SQL names) with the closest role.

There are no Gemini high contrast themes yet.

## Structure

- `themes/claude-{light,dark}.json`, `themes/claude-hc-{dark,light}.json`, `themes/gemini-{light,dark}.json`: the themes. Keys that are not listed fall back to the VS Code defaults, which are often derived from the colors that are set. Thanks to the `$schema` at the top of each file, VS Code autocompletes and documents every available color key while you edit.
- `package.json`: the extension manifest.
- `media/icon.svg`: source of the extension icon; `media/icon.png` (128×128) is what the manifest uses.
- `tools/`: maintenance scripts (Node.js, no dependencies), excluded from the packaged extension.

## Editing the themes

Edit **Claude Light**, **Claude Dark**, **Gemini Light** and **Gemini Dark** directly, then regenerate the high contrast themes (from the Claude themes) and check everything:

```sh
npm run build:hc   # rewrites themes/claude-hc-*.json from Claude Light / Claude Dark
npm run check      # validates all six themes
```

`npm run check` fails when:

- a theme is not valid JSON, or does not match its entry in `package.json`;
- a color that VS Code requires to be transparent is opaque (the "This color must be transparent or it will obscure content" warning);
- text, borders or syntax colors fall below a minimum contrast ratio;
- an HC theme is out of sync with its source theme (HC themes are checked with stricter contrast: 7:1 for text, links and syntax).

To compare the syntax colors with VS Code's Light/Dark 2026 and high contrast themes, token by token:

```sh
npm run audit      # node tools/audit-syntax.js [--all]
```

It tokenizes the files in `tools/audit-samples/` with VS Code's own TextMate engine and grammars (extracted from the installed app) and lists the tokens that the default themes color but the Claude themes leave as plain text. Cases left uncolored on purpose are listed in `ACCEPTED` in the script; anything else makes it fail. Run it after VS Code updates, or add a sample file to cover a new language.

To see what a VS Code release changed in the built-in themes the Claude themes are based on:

```sh
npm run diff-defaults   # node tools/diff-defaults.js [--update]
```

It compares Light/Dark 2026 and the two high contrast themes of the installed VS Code with the snapshot in `tools/default-themes.json`, and lists the UI colors, token rules and semantic token colors that were added, removed or changed, each next to the value in the Claude theme. It also lists the UI colors that Light/Dark 2026 set and Claude Light/Dark do not, which VS Code would fill with its own defaults.

The snapshot also holds VS Code's color registry: the default value of every color VS Code registers, read from the installed app (`tools/lib/color-registry.js`). A color no theme sets gets this default, which is how a new color shows up in the Claude themes. The script lists the registered colors that were added, removed or whose defaults changed, and marks with ✗ those whose light or dark default is a fixed color (not derived from another color) that the Claude theme does not set. Changes in VS Code's CSS, such as the minimap opacity fixed in 1.146, remain out of reach: check the release notes.

Bring over what applies to Claude Light/Dark, then run `npm run diff-defaults -- --update` to move the snapshot to the new version.

The list of colors that must be transparent is in `tools/needs-transparency.json`. After a VS Code update, refresh it from the installed app with `node tools/check.js --update-transparency-list`.

The tools work on macOS, Windows and Linux. The ones that read VS Code's internals (`npm run audit`, `npm run diff-defaults` and `--update-transparency-list`) look for VS Code in the standard install locations, then through the `code` command on the PATH; if yours is elsewhere, set `VSCODE_APP` to its `resources/app` folder (and `VSCODE_EXTENSIONS` for a non-standard extensions folder).

Theme files must keep the `.json` extension: VS Code parses any other extension (including `.jsonc`) as a TextMate XML theme. Comments and trailing commas are allowed anyway.

## After a VS Code update

The tools read the installed VS Code, so update VS Code first, then:

```sh
npm run diff-defaults                            # 1. what the release changed in the built-in themes and color defaults
npm run audit                                    # 2. syntax colors, token by token
node tools/check.js --update-transparency-list   # 3. colors that must be transparent
git diff tools/needs-transparency.json           #    any change here comes from the release
```

Bring over to Claude Light/Dark what applies, then:

```sh
npm run build:hc
npm run check                        # also checks against the refreshed transparency list
npm run diff-defaults -- --update    # moves the snapshot to the new VS Code version
```

Finally bump `version` in `package.json`, add a `CHANGELOG.md` entry and build the package (see *Installing*).

## Trying out changes

Press <kbd>F5</kbd> (launch configuration *Run theme*): an *Extension Development Host* window opens with the extension loaded. There, run *Preferences: Color Theme* and pick one of the *Claude* or *Gemini* themes. Changes to the theme files show up as soon as you save; after editing `package.json`, restart the debug session (<kbd>⇧⌘F5</kbd>).

## Installing

```sh
npm run package   # runs the checks, then builds the .vsix
code --install-extension basic-theme-$(node -p "require('./package.json').version").vsix
```

After each change, bump `version` in `package.json`, run both commands again and reload the window (*Developer: Reload Window*).
