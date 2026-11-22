# Changelog

## 0.4.3

- Claude Dark: text selected outside the editor (the Agents chat, inputs) uses the softer clay of the unfocused editor selection (`#82432b60`): the full editor selection was too heavy on the dark chat. VS Code has a single color for these selections, focused or not.

## 0.4.2

- Claude Light: warm grays again, from the gray scale of anthropic.com (`--color-gray-*`) instead of claude.ai's neutral grays. Editor and Agents chat `#faf9f5` (the site's base color), side bar, activity bar, title bar, status bar, panels, tab bar and Agents session list `#f0eee6`, menus, widgets and inputs stay white, text `#141413`, secondary text `#73726c`, borders `#e8e6dc` / `#dedcd1`. Every other gray is the step of the site's scale closest in lightness.
- Text selected outside the editor (the Agents chat, inputs) is clay, as in the editor (`selection.background`), instead of the macOS blue. Webviews such as the Markdown preview keep the system color: VS Code passes them no selection color.
- 0.4.1 left the Agents session list at `#f9f9f9`, although its entry said otherwise; it now follows the side bar.

## 0.4.1

- Claude Light: darker chrome, as the side bar of Claude Desktop looks on macOS: side bar, activity bar, title bar, status bar, panels, tab bar, Agents session list and peek views `#ececec` (were `#f9f9f9`). Borders, hovers and secondary text on them are recomputed with the same contrast as before (secondary text `#707070`, `surface.border` `#d8d8d8`); the editor, the Agents chat and widgets keep their colors.

## 0.4.0

- One light/dark pair: the classic V1 themes (Claude Light V1, Claude Dark V1) are gone, and the V2 themes are now **Claude Light** and **Claude Dark** (`themes/claude-{light,dark}.json`). Settings that name the old themes (`workbench.colorTheme`, `workbench.preferredLightColorTheme`, `workbench.preferredDarkColorTheme`, `[Claude Light V2]` blocks in `workbench.colorCustomizations`) need the new names.
- Neutral grays, as claude.ai now uses them (its gray scale has lost its warm tint, saturation 0). Claude Light: editor `#fcfcfc`, side bar `#f9f9f9`, secondary text `#797979`. Claude Dark: text `#e0e0e0`, secondary text `#959595`.
- Claude Dark: lighter surfaces, from claude.ai's new dark surfaces (`--cds-surface-*`): editor and Agents chat `#191919`, side bar, title bar, status bar, panels and Agents session list `#1f1f1f` (a shade lighter than the editor, as in claude.ai; it was `#0b0b0b`), menus, inputs and widgets `#303030`.
- Every other gray (borders, hovers, selections) is recomputed as a neutral gray with the same contrast as before.
- Claude Light and Claude Dark are edited directly: `npm run build:v2` (`tools/make-v2.js`) is gone. The high contrast themes are generated from them, so their terminal colors are now those of Claude Light/Dark.
- `npm run audit` and `npm run diff-defaults` compare Light/Dark 2026 with Claude Light/Dark.

## 0.3.5

- Light themes: chart axes and guides (`chart.axis`, `chart.guide`) use the text color at 40% and 20%, as the dark themes do, instead of VS Code's black.
- `npm run diff-defaults` no longer marks fully transparent defaults with ✗: they draw nothing.

## 0.3.4

- VS Code 1.147: the marker of agent sessions that need input (`agentSessionNeedsInput.foreground`) uses the olive warning color in the light themes, instead of VS Code's fixed amber; the dark themes already follow `list.warningForeground`.
- `npm run diff-defaults` also tracks VS Code's color registry (the defaults of every registered color, `tools/lib/color-registry.js`): it lists the colors a release adds, removes or changes, and marks the fixed defaults a V1 theme does not set.

## 0.3.3

- VS Code 1.146: the placeholder text of an empty editor (`editor.placeholder.foreground`, new in Light/Dark 2026) uses the secondary text gray of each palette.

## 0.3.2

- New `npm run diff-defaults`: compares Light/Dark 2026 and the high contrast themes of the installed VS Code with a snapshot (`tools/default-themes.json`, taken from VS Code 1.145.0) and lists what a release added, removed or changed, plus the UI colors Light/Dark 2026 set and the V1 themes do not.
- Colors added in recent VS Code releases: the confetti colors (Claude red, clay, yellow, green, blue and purple, as the charts) and a darker red for hovering the status bar error item.

## 0.3.1

- Shell: command options (`-v`, `--prefix`, `-rf`) use the constant color (teal) instead of the string green of the arguments around them, as the default themes set them apart.
- `npm run audit` also reports tokens that the default theme sets apart from strings but that a Claude theme colors as strings.

## 0.3.0

- New **Claude HC Dark** and **Claude HC Light** high contrast themes, generated from V1 (`npm run build:hc`): pure black / white backgrounds; HC Dark has clay borders and a warm yellow focus, HC Light warm dark gray borders and a dark clay focus; syntax colors at 7:1 or more.
- `npm run check` validates the HC themes with stricter contrast; `npm run audit` also compares them with VS Code's high contrast themes.
- Tools: `npm run audit` and `check.js --update-transparency-list` find VS Code on macOS, Windows (including versioned install folders) and Linux, or through `code` on the PATH; `VSCODE_APP` overrides the location.

## 0.2.4

Compared token by token with Light/Dark 2026 (VS Code's own TextMate engine, 16 sample languages) and colored the cases the Claude syntax left as plain text:

- CSS: property values, color and font names, media types, hex colors and keyframe offsets use the constant color (teal).
- CSS custom properties, SCSS and Less variables use the variable orange.
- INI/properties section titles are blue and bold, like Markdown headings.
- Python UPPER_CASE constants, enum members and Markdown reference-link labels use the constant color.
- SQL table, column, database and alias names use the constant color.

TypeScript `const` declarations and class fields stay uncolored on purpose: the Claude syntax does not color variables.

- `npm run audit` (`tools/audit-syntax.js`) repeats this comparison; it fails on any new difference not listed as accepted.

## 0.2.3

- `.env` files: keys and `${VAR}` interpolations use the shell-variable orange (`#b34a00` light, `#fbad60` dark), like the default themes color them.

## 0.2.2

- Extension icon: a light/dark circle on the clay accent (original artwork, source in `media/icon.svg`).

## 0.2.1

- Dark V2: side bar and chrome darkened to `#0b0b0b` (the deepest v2 level) so they stand apart from the editor (contrast 1.03 → 1.08).
- V2 generator: each gray keeps its contrast against the surface it is drawn on (editor, floating widget or side bar), not always against the side bar.
- Dark themes: cursor changed from clay to warm yellow `#ffe500`, which stays visible inside clay selections (contrast 2.4 → 5.9).

## 0.2.0

- `tools/`: `npm run build:v2` regenerates the V2 themes, `npm run check` validates JSON, manifest, transparency-required colors, contrast and V1/V2 sync; `npm run package` checks before packaging.
- Fixed the "must be transparent" warnings on `chat.linesAddedForeground` / `chat.linesRemovedForeground`.
- New **Claude Light V2** and **Claude Dark V2** themes with the current (v2) claude.ai palette, generated from the V1 themes.
- Light V1: borders, separators and hover grays recomputed to keep the contrast they had in Light 2026 against the darker ivory chrome (they had become nearly invisible).
- Themes renamed to **Claude Light V1** and **Claude Dark V1** (files `themes/claude-*-v1.json`).
- UI recolored with the classic claude.ai palette (light and dark).
- Syntax colors replaced with claude.ai's `claude-chat-light` / `claude-chat-dark` themes.
- Explicit colors for the terminal, bracket pairs, modified tabs, errors/info, symbol icons and a few surfaces previously left to the VS Code defaults.
- Cursor and active line number now use the clay accent (`#c6613f` light, `#d97757` dark) instead of red/yellow.
- Removed the commented-out default colors from the theme files.
- Set 27 derived colors per theme that were still cold or neutral (toolbar hover, keybinding labels, overview ruler, chat, diff, snippets).

## 0.1.0

- First version: Basic Dark and Basic Light, derived from Dark 2026 and Light 2026.
