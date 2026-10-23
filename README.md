# Basic Theme

Four VS Code color themes built from the default **Light 2026** and **Dark 2026** themes and recolored with the palettes of the **Claude** app (claude.ai / Claude Desktop):

- **Claude Light V1** and **Claude Dark V1** use the "classic" claude.ai palette: ivory backgrounds and warm grays in the light theme, warm dark grays in the dark theme.
- **Claude Light V2** and **Claude Dark V2** use the current claude.ai palette (v2), which is more neutral: barely warm off-whites in the light theme, near-black grays in the dark theme.

All four share the clay accent (`#c6613f` / `#d97757`), also used for the active line number (and for the cursor in the light themes; the dark themes use a warm yellow `#ffe500` cursor, the one hue the syntax colors never use), and the `claude-chat-light` / `claude-chat-dark` syntax themes that claude.ai uses for code blocks, plus extra rules for Markdown, diffs, log files, `.env` keys, CSS values and variables, INI sections, SQL names and constants.

| Surface | Light V1 | Light V2 | Dark V1 | Dark V2 |
| --- | --- | --- | --- | --- |
| Editor | `#faf9f5` | `#fcfcfb` | `#262624` | `#151515` |
| Side bar, title bar, status bar, panels | `#f5f4ed` | `#f9f9f7` | `#1f1e1d` | `#0b0b0b` |
| Menus, inputs, floating widgets | `#ffffff` | `#ffffff` | `#30302e` | `#20201f` |
| Text | `#141413` | `#0b0b0b` | `#dedcd1` | `#e1e0d9` |
| Secondary text | `#73726c` | `#7b7974` | `#9c9a92` | `#97958d` |

### About the syntax colors

The syntax colors come straight from claude.ai and are not warm like the UI: text and comments are blue-gray and the accents are vivid. Comparing the hues, `claude-chat-dark` looks like a more saturated take on **Atom One Dark** (this is an inference from the colors, not something Anthropic states):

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

### V1 and V2

The V2 themes are generated from the V1 themes: palette colors are mapped one to one, and every other gray is recomputed so that it keeps the same contrast ratio it has in V1 against the side bar (input placeholders: against the input background).

## Structure

- `themes/claude-{light,dark}-{v1,v2}.json`: the themes. Keys that are not listed fall back to the VS Code defaults, which are often derived from the colors that are set. Thanks to the `$schema` at the top of each file, VS Code autocompletes and documents every available color key while you edit.
- `package.json`: the extension manifest.
- `media/icon.svg`: source of the extension icon; `media/icon.png` (128×128) is what the manifest uses.
- `tools/`: maintenance scripts (Node.js, no dependencies), excluded from the packaged extension.

## Editing the themes

Edit the **V1** themes, then regenerate the V2 themes and check everything:

```sh
npm run build:v2   # rewrites themes/claude-*-v2.json from the V1 themes
npm run check      # validates all four themes
```

`npm run check` fails when:

- a theme is not valid JSON, or does not match its entry in `package.json`;
- a color that VS Code requires to be transparent is opaque (the "This color must be transparent or it will obscure content" warning);
- text, borders or syntax colors fall below a minimum contrast ratio;
- a V2 theme is out of sync with its V1 theme.

To compare the syntax colors with VS Code's Light/Dark 2026, token by token:

```sh
npm run audit      # node tools/audit-syntax.js [--all]
```

It tokenizes the files in `tools/audit-samples/` with VS Code's own TextMate engine and grammars (extracted from the installed app) and lists the tokens that the default themes color but the Claude themes leave as plain text. Cases left uncolored on purpose are listed in `ACCEPTED` in the script; anything else makes it fail. Run it after VS Code updates, or add a sample file to cover a new language.

The list of colors that must be transparent is in `tools/needs-transparency.json`. After a VS Code update, refresh it from the installed app with `node tools/check.js --update-transparency-list`.

The tools work on macOS, Windows and Linux. The two that read VS Code's internals (`npm run audit` and `--update-transparency-list`) look for VS Code in the standard install locations, then through the `code` command on the PATH; if yours is elsewhere, set `VSCODE_APP` to its `resources/app` folder (and `VSCODE_EXTENSIONS` for a non-standard extensions folder).

Theme files must keep the `.json` extension: VS Code parses any other extension (including `.jsonc`) as a TextMate XML theme. Comments and trailing commas are allowed anyway.

## Trying out changes

Press <kbd>F5</kbd> (launch configuration *Run theme*): an *Extension Development Host* window opens with the extension loaded. There, run *Preferences: Color Theme* and pick one of the *Claude* themes. Changes to the theme files show up as soon as you save; after editing `package.json`, restart the debug session (<kbd>⇧⌘F5</kbd>).

## Installing

```sh
npm run package   # runs the checks, then builds the .vsix
code --install-extension basic-theme-0.2.4.vsix
```

After each change, bump `version` in `package.json`, run both commands again and reload the window (*Developer: Reload Window*).
