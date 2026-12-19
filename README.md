# WebStarter

A VS Code extension that scaffolds basic web projects in seconds, without leaving the editor.

Create a folder with an `index.html`, optionally add a stylesheet and a JavaScript file, and open the result directly in VS Code.

Until it is published, you can build a `.vsix` package locally and install it manually. See [Development](#development) for details.

## Features

- Three ready-to-use templates: plain HTML, HTML + CSS, and HTML + CSS + JS.
- Generates a clean folder structure with starter content.
- Uses an accessible HTML structure: skip link, semantic landmarks and a logical heading hierarchy.
- Validates the project name and prevents overwriting an existing folder.
- Opens the new project in a separate window with one click.
- Available from the Command Palette or the `$(rocket) WebStarter` button in the status bar.

## Templates

### HTML only

```text
my-project/
└── index.html
```

### HTML + CSS

```text
my-project/
├── index.html
└── assets/
    └── css/
        └── styles.css
```

### HTML + CSS + JS

```text
my-project/
├── index.html
└── assets/
    ├── css/
    │   └── styles.css
    └── js/
        └── code.js
```

Every `index.html` includes a `<!DOCTYPE html>` declaration, UTF-8 encoding, a responsive viewport, a description, and the title set to the project name. It also follows an accessible suggested structure: a **skip link** to `#main-content`, semantic `header`, `main` and `footer` landmarks, a labelled `section` and a clear `h1` → `h2` heading order. The main landmark uses `tabindex="-1"` so keyboard focus moves there when the skip link is activated.

The CSS template provides a minimal reset, base styles and rules that keep the skip link off-screen until it receives focus. The JavaScript template includes a `DOMContentLoaded` handler.

> In the **HTML only** template the skip link remains visible, since no stylesheet is generated. It is still fully keyboard-accessible.

## Usage

1. Open the Command Palette with `Ctrl+Shift+P` (`Cmd+Shift+P` on macOS).
2. Run **WebStarter: Create Web Project**.
3. Choose one of the three templates.
4. Enter the project name (invalid characters are rejected automatically).
5. Select the parent folder where the project will be created.

Alternatively, click the **WebStarter** item in the right side of the status bar.

Once the project is created, choose **Open project** in the notification to open it in a new VS Code window.

## Requirements

Visual Studio Code `^1.85.0` or newer.

## Development

Clone the repository and open it in VS Code:

```bash
git clone <repository-url>
cd webstarter
```

Press `F5` to launch an Extension Development Host with the extension loaded. The launch configuration uses `codium` (VSCodium) as the runtime executable; change `runtimeExecutable` in `.vscode/launch.json` to `code` if you use standard VS Code.

To build a `.vsix` package locally:

```bash
npx @vscode/vsce package
```

Install the generated package with:

```bash
code --install-extension webstarter-0.0.1.vsix
```

## License

Distributed under the MIT License. See the `LICENSE` file in the repository root for details.
