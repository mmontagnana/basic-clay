# Basic Clay

A light and a dark theme for VS Code, made to be easy on the eyes and to go
together: switch from one to the other and everything stays where it was, clay
accent included.

- **Basic Clay Light** has an ivory editor and a slightly darker side bar, for
  those who find the pure white of most light themes too harsh. White is left
  to menus and input boxes.
- **Basic Clay Dark** has neutral dark grays, neither black nor blue, and a
  yellow cursor that is easy to find.

<p>
<img src="images/code-light.png" width="49%" alt="Basic Clay Light: a TypeScript file on an ivory editor, with the Explorer on the left and test results in the terminal">
<img src="images/code-dark.png" width="49%" alt="Basic Clay Dark: the same window, on neutral dark grays">
</p>
<p>
<img src="images/languages-light.png" width="49%" alt="Basic Clay Light: a Python file and a Markdown file side by side">
<img src="images/languages-dark.png" width="49%" alt="Basic Clay Dark: the same Python and Markdown files">
</p>

Inspired by the look of Claude. Not affiliated with, or endorsed by, Anthropic.

## Using the themes

Run `Preferences: Color Theme` from the Command Palette and choose
**Basic Clay Light** or **Basic Clay Dark**.

To follow the system, light by day and dark by night, add this to your
`settings.json`:

```json
"window.autoDetectColorScheme": true,
"workbench.preferredLightColorTheme": "Basic Clay Light",
"workbench.preferredDarkColorTheme": "Basic Clay Dark"
```

## What they color

- **The whole window**: editor, side bars, tabs, terminal, diffs, notebooks,
  chat and the Agents window.
- **Modern UI and classic UI**: whichever you prefer, or VS Code gives you.
  The rounded cards and tabs of the modern UI have colors of their own, and the
  classic layout keeps its borders and its tabs. The pictures above show the
  modern UI.
- **Code** in vivid colors on a quiet background, with rules of their own for
  Markdown, CSS, SQL, shell scripts, `.env` and INI files, diffs and logs.
- **Contrast** is checked at every version: at least 7:1 for the editor's
  text, 4:1 for every syntax color, comments included, in the editor and on the
  added and removed lines of a diff.

They start from VS Code's own Light 2026 and Dark 2026, and follow what changes
in those from one release to the next. The [SPEC](SPEC.md) says where the
colors come from, and why each was chosen.

## Without borders

The modern UI draws a thin border around the activity bar, the side bars,
the editor and the panel. To remove it, add this to your `settings.json`:

```json
"workbench.colorCustomizations": {
    "[Basic Clay Light][Basic Clay Dark]": {
        "surface.border": "#00000000",
        "modernActivityBar.border": "#00000000"
    }
}
```

In the classic UI the colors are `activityBar.border` and `sideBar.border`.
[SPEC](SPEC.md#borders) says how to remove only some of them.

## Feedback

Something hard to read, or left without a color? Open an
[issue](https://github.com/mmontagnana/basic-clay/issues), with a screenshot if
you can. What changed in each version is in the [changelog](CHANGELOG.md).
