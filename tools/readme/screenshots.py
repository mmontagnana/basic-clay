"""Remakes the README's screenshots in images/.

Opens the demo project in tools/readme/workspace/ in a VS Code of its own, with a new profile and only
this extension installed, and photographs it through Playwright in both themes. The window closes by itself.

Needs VS Code, Playwright for Python (its browsers are not needed) and git.
Usage: python tools/readme/screenshots.py     (after `npm run package`; VSCODE_APP as for the other tools)
"""

import json
import os
import shutil
import subprocess
import tempfile
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
RESOURCES = Path(os.environ.get("VSCODE_APP", "/Applications/Visual Studio Code.app/Contents/Resources/app"))
CLI = RESOURCES / "bin" / "code"
APP = next(p for p in (RESOURCES.parents[1] / "MacOS").iterdir() if p.is_file())
PORT = 9339
SIZE = {"width": 1200, "height": 760}
THEMES = {"light": "Basic Clay Light", "dark": "Basic Clay Dark"}

SETTINGS = {
    "chat.disableAIFeatures": True,
    "editor.cursorBlinking": "solid",
    "editor.fontSize": 12,
    "editor.minimap.enabled": False,
    "editor.occurrencesHighlight": "off",
    "editor.stickyScroll.enabled": False,
    "extensions.ignoreRecommendations": True,
    "git.openRepositoryInParentFolders": "never",
    "security.workspace.trust.enabled": False,
    "telemetry.telemetryLevel": "off",
    "terminal.integrated.defaultProfile.osx": "demo",
    "terminal.integrated.profiles.osx": {"demo": {"path": "/bin/sh", "env": {"PS1": "$ "}}},
    "terminal.integrated.shellIntegration.enabled": False,
    "update.mode": "none",
    "window.autoDetectColorScheme": False,
    "window.restoreWindows": "none",
    "window.title": "pantry",
    "workbench.secondarySideBar.defaultVisibility": "hidden",
    "workbench.startupEditor": "none",
    "workbench.tips.enabled": False,
}


def git(folder, *args):
    subprocess.run(["git", "-c", "user.name=demo", "-c", "user.email=demo@example.com", "-c", "commit.gpgsign=false", *args], cwd=folder, check=True, capture_output=True)


def prepare(work):
    """The demo project as a git repo with a few uncommitted changes, so that the editor has some to show."""
    workspace = work / "pantry"
    shutil.copytree(ROOT / "tools" / "readme" / "workspace", workspace)
    stock, styles = workspace / "src" / "stock.ts", workspace / "styles" / "shop.css"
    final, css = stock.read_text(), styles.read_text()
    stock.write_text(final.replace("const LOW_STOCK = 20;", "const LOW_STOCK = 10;").replace("\t// Cheapest first, so that the next order starts from there\n", ""))
    styles.unlink()
    git(workspace, "init", "-q", "-b", "main")
    git(workspace, "add", "-A")
    git(workspace, "commit", "-q", "-m", "Keep track of the stock")
    stock.write_text(final)
    styles.write_text(css)
    return workspace


def write_settings(work, theme):
    folder = work / "user" / "User"
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "settings.json").write_text(json.dumps({**SETTINGS, "workbench.colorTheme": theme}, indent=2))


def pick(page, keys, text):
    """Types in the Command Palette or Quick Open, and accepts the first result."""
    page.keyboard.press(keys)
    page.wait_for_selector(".quick-input-widget input", state="visible")
    page.keyboard.type(text)
    page.locator(".quick-input-list .monaco-list-row.focused", has_text=text).first.wait_for()
    page.wait_for_timeout(200)
    page.keyboard.press("Enter")
    page.wait_for_selector(".quick-input-widget", state="hidden")


def open_file(page, name, line):
    pick(page, "Meta+P", name)
    page.locator(".tab.active", has_text=name).first.wait_for()
    page.keyboard.press("Control+G")
    page.wait_for_selector(".quick-input-widget input", state="visible")
    page.keyboard.type(str(line))
    page.keyboard.press("Enter")
    page.wait_for_selector(".quick-input-widget", state="hidden")


def shoot(page, work, name):
    for kind, theme in THEMES.items():
        write_settings(work, theme)
        # The workbench has a class with the name of the theme's file
        page.wait_for_selector(f'.monaco-workbench[class*="basic-clay-{kind}-json"]')
        page.mouse.move(SIZE["width"] / 2, SIZE["height"] - 2)
        page.wait_for_timeout(1000)
        page.screenshot(path=ROOT / "images" / f"{name}-{kind}.png")
        print(f"images/{name}-{kind}.png")


def workbench(browser):
    for _ in range(60):
        for context in browser.contexts:
            for page in context.pages:
                if "workbench" in page.url and page.query_selector(".monaco-workbench"):
                    return page
        time.sleep(0.5)
    raise RuntimeError("the VS Code window did not open")


def main():
    version = json.loads((ROOT / "package.json").read_text())["version"]
    # Under /tmp: the macOS temp folder makes a path too long for VS Code's socket
    work = Path(tempfile.mkdtemp(prefix="basic-clay-", dir="/tmp"))
    workspace = prepare(work)
    write_settings(work, THEMES["light"])
    env = {k: v for k, v in os.environ.items() if not k.startswith(("VSCODE_", "ELECTRON_"))}
    dirs = [f"--user-data-dir={work / 'user'}", f"--extensions-dir={work / 'extensions'}"]
    subprocess.run([CLI, *dirs, "--install-extension", ROOT / f"basic-clay-{version}.vsix"], check=True, capture_output=True, env=env)
    vscode = subprocess.Popen([APP, *dirs, f"--remote-debugging-port={PORT}", "--skip-welcome", "--skip-release-notes", "--use-inmemory-secretstorage", str(workspace)], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(60):
            try:
                urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json/version")
                break
            except OSError:
                time.sleep(0.5)
        with sync_playwright() as p:
            browser = p.chromium.connect_over_cdp(f"http://127.0.0.1:{PORT}")
            page = workbench(browser)
            page.set_default_timeout(8000)
            page.context.new_cdp_session(page).send("Emulation.setDeviceMetricsOverride", {**SIZE, "deviceScaleFactor": 2, "mobile": False})
            page.locator(".explorer-folders-view .monaco-list-row", has_text="README.md").wait_for()

            open_file(page, "report.py", 1)
            pick(page, "F1", "View: Keep Editor")
            open_file(page, "stock.ts", 37)
            pick(page, "F1", "Terminal: Create New Terminal")
            page.wait_for_selector(".terminal.xterm.focus")
            page.wait_for_timeout(1000)
            page.keyboard.type("clear; node --test")
            page.keyboard.press("Enter")
            # A shorter panel leaves more room to the code
            panel = page.locator(".part.panel").bounding_box()
            x = panel["x"] + panel["width"] / 3
            page.mouse.move(x, panel["y"] - 1)
            page.wait_for_timeout(500)
            page.mouse.down()
            page.mouse.move(x, SIZE["height"] - 32 - 225, steps=5)
            page.mouse.up()
            pick(page, "F1", "View: Focus Active Editor Group")
            page.wait_for_timeout(1500)  # the tests, the language service and git
            shoot(page, work, "code")

            pick(page, "F1", "View: Hide Panel")
            pick(page, "F1", "View: Close All Editors")
            open_file(page, "report.py", 19)
            pick(page, "F1", "View: Split Editor")
            page.locator(".editor-group-container").nth(1).wait_for()
            open_file(page, "README.md", 15)
            page.wait_for_timeout(1000)
            shoot(page, work, "languages")
    finally:
        vscode.terminate()
        vscode.wait(timeout=20)
        shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    main()
