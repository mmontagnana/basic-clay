# Changelog

## 0.7.4

- Basic Clay Light: lighter scroll bars and minimap slider, which were a heavy dark gray, above all in diffs. They get darker under the mouse and while dragging.
- Basic Clay Light: buttons turn clearly darker under the mouse (`#a14a2f`), as in Basic Clay Dark.

## 0.7.3

- Basic Clay Dark: buttons turn clearly darker under the mouse (`#a14a2f`). The `#b4583a` of 0.7.2 was too close to their usual color to notice.

## 0.7.2

Easier to read:

- Diffs in Basic Clay Light: added and removed lines have a light tint of the theme's green and red, instead of VS Code's olive and strong red, and the code on them stays readable.
- New files in Basic Clay Light have a darker green name in the Explorer and in Source Control (`#007100`, was `#009300`).
- Basic Clay Dark: the status bar while debugging and its prominent items are a darker clay (`#c6613f`), and buttons turn darker, not lighter, under the mouse (`#b4583a`), so that their white text stands out. Prominent items are solid clay in Basic Clay Light too.
- White text on an error item of the status bar under the mouse (Basic Clay Light) and on the labels of the Source Control graph (Basic Clay Dark), and a darker red for the error badge in Basic Clay Dark.
- The inactive tabs of an editor group without focus are less faded in both themes.

## 0.7.1

- Basic Clay Light: in the classic UI, the line above the active tab and the one under the active panel title are clay `#c6613f`, as in Basic Clay Dark, instead of near black.

## 0.7.0

- New name: the extension is now **Basic Clay** (`mmontagnana.basic-clay`), after the accent color its themes share, and the themes are **Basic Clay Light** and **Basic Clay Dark**, formerly Claude Light and Claude Dark. The colors are unchanged. VS Code sees it as a different extension: uninstall `mmontagnana.basic-theme`, and use the new names in the settings that select or customize the themes (`workbench.preferredLightColorTheme`, `workbench.preferredDarkColorTheme`, `workbench.colorTheme`, `[Claude Light]` blocks in `workbench.colorCustomizations`).

## 0.6.0

- Back to one light/dark pair, **Claude Light** and **Claude Dark**, both unchanged. **Gemini Light**, **Gemini Dark**, **Claude HC Dark** and **Claude HC Light** are gone; they remain in the `v0.5.5` tag. If your settings name one of them (`workbench.colorTheme` and the `workbench.preferred*ColorTheme` settings), pick another theme.
- The maintenance tools no longer cover high contrast: `npm run build:hc` is gone, and `npm run check`, `npm run audit` and `npm run diff-defaults` look only at the light and dark themes.

## 0.5.5

- Follows VS Code 1.151, which fills the current find match in high contrast themes (`editor.findMatchBackground`) with the focus color at 60% and white or black text: in Claude HC Dark that gave white text on dark yellow at 3.5:1. The current match is now yellow `#ccb700` with black text in Claude HC Dark (10.3:1) and light clay `#c79282` with black text in Claude HC Light (7.9:1); the other matches keep VS Code's lighter fill.
- `npm run check` checks the find match text of the high contrast themes at 7:1.

## 0.5.4

- The publisher is now `mmontagnana`, the GitHub account, instead of `marcom`, so the identifier is now `mmontagnana.basic-theme`. VS Code sees it as a different extension: uninstall `marcom.basic-theme`. Settings that select the themes by name (`workbench.colorTheme`, `workbench.preferredLightColorTheme`, `workbench.preferredDarkColorTheme`, `[Claude Light]` blocks in `workbench.colorCustomizations`) are unchanged.

## 0.5.3

- Follows VS Code 1.149: a hover color for the remote indicator in the status bar (`statusBarItem.remoteHoverBackground` / `remoteHoverForeground`), the button hover color of each theme, and in the dark themes a border around the current find match (`editor.findMatchBorder`), `#d97757` in Claude Dark and `#a8c7fa` in Gemini Dark.
- The new banner of the Agents window for pull requests with failing checks (`agentsCIBanner.*`) uses the theme palette instead of VS Code's fixed orange: clay in the Claude themes, Google yellow in the Gemini themes.
- `npm run diff-defaults` reads the new color transform of 1.149 (the value the theme sets, ignoring `workbench.colorCustomizations`).

## 0.5.2

- Follows Light 2026 in VS Code 1.148: visible dividers between inactive tabs in the modern UI (`tab.divider`), `#d1cfc5` in Claude Light and `#dfdfdf` in Gemini Light, and a lighter connected tab strip in Claude Light (`editorGroupHeader.connectedTabsBackground` `#e8e6dc`, was `#dedcd1`).
- The same dividers in the dark themes, where Dark 2026 does not set them and VS Code used `tab.border`, darker than the connected tab strip in Claude Dark and barely visible in Gemini Dark: `#5a5a5a` in Claude Dark and `#595959` in Gemini Dark, the color of their chat checkpoint separator.
- `npm run diff-defaults` reads color defaults stored in a variable before their registration (such as the new `editorSuggestWidget.focusHighlightForeground`), which it showed as `?`.

## 0.5.0

- New **Gemini Light** and **Gemini Dark** themes, from the current gemini.google.com palette ("Luminous" grays and Material 3 accents, read from the public page): editor `#faf9f9` / `#0f0f0f`, side bar and chrome a shade lighter (`#ffffff` / `#1f1f1f`), Google blue accent (`#0b57d0` / `#a8c7fa`) instead of clay, Material colors for errors, warnings and the terminal.
- Gemini syntax colors from the code blocks of gemini.google.com, with highlight.js's role grouping: Gemini Dark uses the current Luminous code colors, Gemini Light the classic light code colors that Gemini still ships (the Luminous ones are meant for a dark block in both schemes).
- No high contrast variants for Gemini yet.

## 0.4.2

- Claude Light: warm grays from the gray scale of anthropic.com (`--color-gray-*`): editor and Agents chat `#faf9f5`, side bar, title bar, status bar, panels, tab bar and Agents session list `#f0eee6`, menus, widgets and inputs white, text `#141413`, secondary text `#73726c`, borders `#e8e6dc` / `#dedcd1`.
- Text selected outside the editor (the Agents chat, inputs) is clay, as in the editor (`selection.background`), instead of the macOS blue; Claude Dark uses the softer clay of its unfocused editor selection (`#82432b60`), since VS Code has a single color for these selections, focused or not. Webviews such as the Markdown preview keep the system color: VS Code passes them no selection color.

## 0.4.0

- One light/dark pair: the classic V1 themes are gone, and the V2 themes are now **Claude Light** and **Claude Dark** (`themes/claude-{light,dark}.json`), edited directly. Settings that name the old themes (`workbench.colorTheme`, `workbench.preferredLightColorTheme`, `workbench.preferredDarkColorTheme`, `[Claude Light V2]` blocks in `workbench.colorCustomizations`) need the new names.
- Claude Dark: neutral grays and claude.ai's new dark surfaces (`--cds-surface-*`): editor and Agents chat `#191919`, side bar, title bar, status bar, panels and Agents session list `#1f1f1f` (a shade lighter than the editor, as in claude.ai), menus, inputs and widgets `#303030`, text `#e0e0e0`, secondary text `#959595`.
- The high contrast themes are generated from Claude Light/Dark, so their terminal colors are now those of Claude Light/Dark.

## 0.3.5

- Light themes: chart axes and guides (`chart.axis`, `chart.guide`) use the text color at 40% and 20%, as the dark themes do, instead of VS Code's black.
- `npm run diff-defaults` no longer marks fully transparent defaults with ✗: they draw nothing.

## 0.3.4

- VS Code 1.147: the marker of agent sessions that need input (`agentSessionNeedsInput.foreground`) uses the olive warning color in the light themes, instead of VS Code's fixed amber; the dark themes already follow `list.warningForeground`.
- `npm run diff-defaults` also tracks VS Code's color registry (the defaults of every registered color, `tools/lib/color-registry.js`): it lists the colors a release adds, removes or changes, and marks the fixed defaults a Claude theme does not set.

## 0.3.3

- VS Code 1.146: the placeholder text of an empty editor (`editor.placeholder.foreground`, new in Light/Dark 2026) uses the secondary text gray of each palette.

## 0.3.2

- New `npm run diff-defaults`: compares Light/Dark 2026 and the high contrast themes of the installed VS Code with a snapshot (`tools/default-themes.json`, taken from VS Code 1.145.0) and lists what a release added, removed or changed, plus the UI colors Light/Dark 2026 set and the Claude themes do not.
- Colors added in recent VS Code releases: the confetti colors (Claude red, clay, yellow, green, blue and purple, as the charts) and a darker red for hovering the status bar error item.

## 0.3.1

- Shell: command options (`-v`, `--prefix`, `-rf`) use the constant color (teal) instead of the string green of the arguments around them, as the default themes set them apart.
- `npm run audit` also reports tokens that the default theme sets apart from strings but that a Claude theme colors as strings.

## 0.3.0

- New **Claude HC Dark** and **Claude HC Light** high contrast themes, generated from the Claude themes (`npm run build:hc`): pure black / white backgrounds; HC Dark has clay borders and a warm yellow focus, HC Light warm dark gray borders and a dark clay focus; syntax colors at 7:1 or more.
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

## 0.2.0

- UI recolored with the claude.ai palette, in two pairs (the classic palette and the then new "v2" one, merged into a single pair in 0.4.0).
- Syntax colors replaced with claude.ai's `claude-chat-light` / `claude-chat-dark` themes.
- Explicit colors for the terminal, bracket pairs, modified tabs, errors/info, symbol icons and a few surfaces previously left to the VS Code defaults, and for 27 derived colors that were still cold or neutral (toolbar hover, keybinding labels, overview ruler, chat, diff, snippets).
- Cursor and active line number use the clay accent (`#c6613f` light, `#d97757` dark) instead of red/yellow, except the cursor of the dark themes: a warm yellow `#ffe500`, which stays visible inside clay selections.
- `tools/`: `npm run check` validates JSON, manifest, transparency-required colors and contrast; `npm run package` checks before packaging.

## 0.1.0

- First version: Basic Dark and Basic Light, derived from Dark 2026 and Light 2026.
