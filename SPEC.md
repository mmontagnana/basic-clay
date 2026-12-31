# SPEC: Basic Clay, a light and a dark theme for VS Code

What the themes are made of, and why. How to work on them (scripts, checks, versions) is in [CONTRIBUTING.md](CONTRIBUTING.md); the complete list of colors is in [`themes/`](themes), and is not repeated here.

## Purpose

- **A pair**, to switch between by day and by night: same accent, same roles for the syntax colors.
- **Easy on the eyes**: a light theme without the glare of a pure white editor, a dark one that is neither black nor tinted.
- **Close to VS Code**: Light 2026 and Dark 2026 recolored. What a color is used for is decided there; which color it is, here.

The look is inspired by Claude. The themes are not affiliated with Anthropic, hence a name of their own: clay is the accent they share.

## Surfaces

| Surface | Basic Clay Light | Basic Clay Dark |
| --- | --- | --- |
| Editor, Agents chat | `#faf9f5` | `#191919` |
| Side bar, title bar, status bar, panels | `#f0eee6` | `#1f1f1f` |
| Menus, inputs, floating widgets | `#ffffff` | `#303030` |
| Editor text | `#141413` | `#e0e0e0` |
| Secondary text | `#73726c` | `#959595` |

- **Light is warm.** It uses the gray scale of anthropic.com (`--color-gray-*`), whose base is the ivory of the editor. It does not follow the claude.ai app, whose light palette has a pure white page and neutral grays: too harsh. White is left to what floats or is typed in, which it sets apart.
- **Dark is neutral.** It uses claude.ai's dark palette, grays without a hue. The warm scale of the light theme was tried here too, and looked brown, above all in the editor.
- **The side bar** is a step darker than the editor in Light, a step lighter in Dark, as in claude.ai's dark palette.

## Clay and the other accents

| Use | Basic Clay Light | Basic Clay Dark |
| --- | --- | --- |
| Buttons, badges, status bar while debugging | `#c6613f` | `#c6613f` |
| Buttons under the mouse | `#a14a2f` | `#a14a2f` |
| Active line number, lines of the active tab and panel title | `#c6613f` | `#d97757` |
| Links | `#b4583a` | `#d97757` |
| Selection in the editor | `#c6613f40` | `#82432bdd` |
| Cursor | `#c6613f` | `#ffe500` |

- **White text wants the darker clay.** On `#d97757` it has a contrast of 3.1:1, on `#c6613f` 4.05:1. The lighter clay is for lines and text on dark grays.
- **Buttons turn darker under the mouse** in both themes, by enough to notice. Lighter would lose the text; `#b4583a`, tried first, could hardly be told from the usual color. VS Code uses the same color for a button with the keyboard focus, so the default button of a dialog opens already dark.
- **The dark cursor is yellow** because a clay one got lost in the clay selection, and yellow is the one hue the syntax colors never use.
- **Text selected outside the editor** (chat, input boxes) is clay too. In Dark it takes the softer tone of the unfocused editor selection, `#82432b60`: VS Code has a single color for these, focused or not. The Markdown preview and other webviews keep the system's color, which VS Code does not let a theme change.

## Syntax

The colors are those of claude.ai's code blocks (`claude-chat-light` and `claude-chat-dark`): vivid accents on blue-gray text.

| Role | Basic Clay Light | Basic Clay Dark |
| --- | --- | --- |
| Keywords, storage, `this` | `#8100c2` | `#cc7bf4` |
| Strings | `#008000` | `#9be963` |
| Numbers, constants, CSS values, SQL names, shell options | `#008080` | `#5eeded` |
| Functions, headings, INI sections | `#0051c2` | `#70b8ff` |
| Types and classes, shell, `.env`, CSS and SCSS variables, inline code | `#b34a00` | `#fbad60` |
| Parameters | `#b84f05` | `#f7ab5f` |
| Tags, properties, JSON keys | `#b80a18` | `#f47b85` |
| Comments, quotes | `#6e7687` | `#818898` |

- **Ordinary variables have no color**, as in claude.ai. This holds for TypeScript's `const` and class fields too, although Light and Dark 2026 color them: it would change the look of every JavaScript and TypeScript file.
- **What claude.ai leaves plain and VS Code colors** was compared token by token, in 16 languages, and given one of the roles above, never a new color. The exceptions are in `ACCEPTED`, in `tools/audit-syntax.js`: besides the variables, Python's `...`, YAML's `---`, PowerShell's `$_` and `.Length`.
- **Shell options** (`-v`, `--prefix`) are constants and not functions, because the commands next to them are already blue.

`claude-chat-dark` looks like a more saturated take on **Atom One Dark**. This is an inference from the hues, not something Anthropic states:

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

## Contrast

`npm run check` enforces these minimums, as WCAG contrast ratios:

| Text | Minimum |
| --- | --- |
| Editor text, and text on the side bar | 7:1 |
| Links | 4.5:1 |
| Syntax colors, comments included, in the editor and on the added and removed lines of a diff | 4:1 |
| Buttons, badges, status bar and their hovers, names of changed files, secondary text | 4:1 |
| Inactive tabs of an editor group without focus | 3.4:1 |

- **Not 4.5:1 everywhere**, the WCAG AA level: white on clay stops at 4.05:1, and the comments of claude.ai's light palette at 4.33:1. Going further would mean giving up those colors.
- **The tabs without focus** are dimmer on purpose, as in Light and Dark 2026, where they are dimmer still.
- **The changed words** of a diff are not checked: a comment there is between 2.5:1 and 3.4:1. More would take a background too pale to show the change.

Numbers are not enough. A hover must also stand out from the color at rest, and a scroll bar can pass every check and still be heavy: look at them.

## Where the themes leave Light and Dark 2026

Keep these when following a release of VS Code:

- **Scroll bar and minimap slider** in Light have an opacity of 40%, 55% under the mouse and 70% while dragging, instead of 75% and more: in a diff, where the bar is wide, it was a dark block.
- **Diff lines** in Light have a faint tint of the theme's own green and red. Light 2026 sets none, and VS Code's defaults, an olive and a strong red, made the code hard to read.
- **Tab dividers** (`tab.divider`) are visible in Dark too, where Dark 2026 does not set them.
- **The confetti** have the syntax colors of Basic Clay Dark in both themes, with the yellow of the cursor instead of the teal in Dark. They are not text: the syntax colors of Light, darkened to be read, looked heavy.
- **Colors with a fixed default**, such as the Agents window's banner, are set to colors of the palette: a color a theme does not set gets VS Code's default, which may ignore the theme. `npm run diff-defaults` finds the new ones.

## Borders

The thin borders keep surfaces apart whose grays are close. Who prefers none can remove them in `settings.json`, without touching the themes. The keys depend on the layout. In the **modern UI** layout (VS Code 1.147), where the activity bar, the side bars, the editor and the panel are rounded cards, they are:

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

## Not included

- **High contrast themes.** There were two, generated from these. Who needs high contrast deserves themes tried in daily use, and VS Code's own are.
- **Other palettes.** Two themes after Google's Gemini were an experiment, not used day to day.

## History

The extension was called Basic Theme up to 0.6.0, and its themes Claude Light and Claude Dark. The Gemini and high contrast themes were there up to 0.5.5: they are in the `v0.5.5` tag. The first versions had two pairs, one with warm and one with neutral grays; today's Light and Dark come from the neutral one, Light with the warm grays of anthropic.com since 0.4.2. From 1.0.0 on, the changelog of the versions before it is only in the git history.
