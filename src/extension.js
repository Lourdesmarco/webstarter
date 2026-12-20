
const vscode = require('vscode');
const fs = require('fs/promises');
const path = require('path');

// Extension activation
function activate(context) {

    // Permanent button in the status bar
    const statusBarButton = vscode.window.createStatusBarItem(
        vscode.StatusBarAlignment.Right,
        100
    );

    statusBarButton.text = '$(rocket) WebStarter';
    statusBarButton.tooltip = 'Create a new web project';
    statusBarButton.command = 'webstarter.createProject';
    statusBarButton.show();

    context.subscriptions.push(statusBarButton);

    // Register the main command
    const createProjectCommand = vscode.commands.registerCommand(
        'webstarter.createProject',
        async () => {
            await createWebProject();
        }
    );

    context.subscriptions.push(createProjectCommand);
}

// Create project
async function createWebProject() {

    try {

        // 1. Select template
        const templates = [
            {
                label: '$(file-code) HTML only',
                description: 'Main folder + index.html',
                value: 'html'
            },
            {
                label: '$(symbol-color) HTML + CSS',
                description: 'HTML + assets/css folder',
                value: 'css'
            },
            {
                label: '$(code) HTML + CSS + JS',
                description: 'HTML + CSS + JavaScript',
                value: 'js'
            },
            {
                label: '$(atom) React',
                description: 'Minimal React app (CDN)',
                value: 'react'
            }
        ];

        const selectedTemplate = await vscode.window.showQuickPick(
            templates,
            {
                placeHolder: 'Select the template you want to create',
                title: 'WebStarter'
            }
        );

        if (!selectedTemplate) {
            return;
        }

        // 2. Enter the project name
        const projectName = await vscode.window.showInputBox({
            title: 'Project name',
            prompt: 'Enter the name of the main folder',
            placeHolder: 'my-project',
            validateInput: (value) => {
                if (!value || !value.trim()) {
                    return 'The name cannot be empty.';
                }

                if (
                    value === '.' ||
                    value === '..' ||
                    /[<>:"/\\|?*\x00-\x1F]/.test(value)
                ) {
                    return 'The name contains invalid characters.';
                }

                return null;
            }
        });

        if (!projectName) {
            return;
        }

        // 3. Select location
        const selectedFolder = await vscode.window.showOpenDialog({
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false,
            openLabel: 'Select location',
            title: 'Where do you want to create the project?'
        });

        if (!selectedFolder || selectedFolder.length === 0) {
            return;
        }

        const parentFolder = selectedFolder[0].fsPath;
        const projectPath = path.join(parentFolder, projectName.trim());

        // 4. Check whether the folder already exists
        try {
            await fs.access(projectPath);

            vscode.window.showWarningMessage(
                `A folder named "${projectName}" already exists.`
            );

            return;

        } catch (error) {
            if (error.code !== 'ENOENT') {
                throw error;
            }
        }

        // 5. Create the main folder
        await fs.mkdir(projectPath);

        // 6. Create files according to the selected template
        let htmlContent = '';
        let cssContent = '';
        let jsContent = '';

        // HTML template
        if (selectedTemplate.value === 'html') {

            htmlContent = createHTML(
                projectName,
                false,
                false
            );

        }

        // HTML + CSS template
        if (selectedTemplate.value === 'css') {

            await fs.mkdir(path.join(projectPath, 'assets', 'css'), {
                recursive: true
            });

            htmlContent = createHTML(
                projectName,
                true,
                false
            );

            cssContent = createCSS();

            await fs.writeFile(
                path.join(projectPath, 'assets', 'css', 'styles.css'),
                cssContent,
                'utf8'
            );
        }

        // HTML + CSS + JS template
        if (selectedTemplate.value === 'js') {

            await fs.mkdir(path.join(projectPath, 'assets', 'css'), {
                recursive: true
            });

            await fs.mkdir(path.join(projectPath, 'assets', 'js'), {
                recursive: true
            });

            htmlContent = createHTML(
                projectName,
                true,
                true
            );

            cssContent = createCSS();
            jsContent = createJS();

            await fs.writeFile(
                path.join(projectPath, 'assets', 'css', 'styles.css'),
                cssContent,
                'utf8'
            );

            await fs.writeFile(
                path.join(projectPath, 'assets', 'js', 'code.js'),
                jsContent,
                'utf8'
            );
        }

        // React template
        if (selectedTemplate.value === 'react') {

            await fs.mkdir(path.join(projectPath, 'src', 'components'), {
                recursive: true
            });

            htmlContent = createReactHTML(projectName);

            await fs.writeFile(
                path.join(projectPath, 'src', 'components', 'Header.jsx'),
                createReactHeaderJSX(),
                'utf8'
            );

            await fs.writeFile(
                path.join(projectPath, 'src', 'components', 'Main.jsx'),
                createReactMainJSX(),
                'utf8'
            );

            await fs.writeFile(
                path.join(projectPath, 'src', 'components', 'Footer.jsx'),
                createReactFooterJSX(),
                'utf8'
            );

            await fs.writeFile(
                path.join(projectPath, 'src', 'App.jsx'),
                createReactAppJSX(),
                'utf8'
            );
        }

        // 7. Create index.html
        await fs.writeFile(
            path.join(projectPath, 'index.html'),
            htmlContent,
            'utf8'
        );

        // 8. Open the created project
        const openProject = 'Open project';

        const result = await vscode.window.showInformationMessage(
            `Project "${projectName}" created successfully!`,
            openProject
        );

        if (result === openProject) {
            const projectUri = vscode.Uri.file(projectPath);

            await vscode.commands.executeCommand(
                'vscode.openFolder',
                projectUri,
                {
                    forceNewWindow: true
                }
            );
        }

    } catch (error) {

        vscode.window.showErrorMessage(
            `WebStarter: Error creating the project: ${error.message}`
        );

    }
}

// Generate HTML
function createHTML(projectName, includeCSS, includeJS) {

    const title = escapeHTML(projectName.trim());

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Web project created with WebStarter">
    <title>${title}</title>
    ${includeCSS ? '<link rel="stylesheet" href="assets/css/styles.css">' : ''}
    ${includeJS ? '<script src="assets/js/code.js" defer></script>' : ''}
</head>
<body>
    <a class="skip-link" href="#main-content">Skip to main content</a>

    <header>
        <h1>${title}</h1>
        <p>Project created with WebStarter.</p>
    </header>

    <main id="main-content" tabindex="-1">
        <section aria-labelledby="welcome-heading">
            <h2 id="welcome-heading">Welcome</h2>
            <p>Start building your page here.</p>
        </section>
    </main>

    <footer>
        <p>Generated with WebStarter.</p>
    </footer>
</body>
</html>
`;
}

// Generate CSS
function createCSS() {

    return `/* Main website styles */

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: Arial, sans-serif;
    background-color: #f5f5f5;
    color: #333;
    line-height: 1.6;
}

.skip-link {
    position: absolute;
    top: 0;
    left: -9999px;
    z-index: 100;
    padding: 0.75rem 1rem;
    background-color: #fff;
    color: #000;
}

.skip-link:focus {
    top: 1rem;
    left: 1rem;
}

header,
main,
footer {
    margin-inline: auto;
    padding: 2rem 1rem;
}

h1,
h2 {
    margin-bottom: 0.5rem;
}
`;
}

// Generate JavaScript
function createJS() {

    return `// Main website JavaScript

document.addEventListener('DOMContentLoaded', () => {

    console.log('WebStarter: project started successfully.');

});
`;
}

// Generate React index.html
function createReactHTML(projectName) {

    const title = escapeHTML(projectName.trim());

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="React project created with WebStarter">
    <title>${title}</title>
    <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
    <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
</head>
<body>
    <div id="app"></div>

    <script type="text/babel" src="src/components/Header.jsx"></script>
    <script type="text/babel" src="src/components/Main.jsx"></script>
    <script type="text/babel" src="src/components/Footer.jsx"></script>
    <script type="text/babel" src="src/App.jsx"></script>
</body>
</html>
`;
}

// Generate React Header component
function createReactHeaderJSX() {

    return `// Header component

window.WebStarter = window.WebStarter || {};

WebStarter.Header = function Header({ title }) {

    return (
        <header>
            <h1>{title}</h1>
            <p>Project created with WebStarter.</p>
        </header>
    );
};
`;
}

// Generate React Main component
function createReactMainJSX() {

    return `// Main component

window.WebStarter = window.WebStarter || {};

WebStarter.Main = function Main() {

    return (
        <main id="main-content" tabIndex={-1}>
            <section aria-labelledby="welcome-heading">
                <h2 id="welcome-heading">Welcome</h2>
                <p>Start building your React app here.</p>
            </section>
        </main>
    );
};
`;
}

// Generate React Footer component
function createReactFooterJSX() {

    return `// Footer component

window.WebStarter = window.WebStarter || {};

WebStarter.Footer = function Footer() {

    return (
        <footer>
            <p>Generated with WebStarter.</p>
        </footer>
    );
};
`;
}

// Generate React App component
function createReactAppJSX() {

    return `// App component

function App() {

    const { Header, Main, Footer } = window.WebStarter;

    return (
        <>
            <a className="skip-link" href="#main-content">Skip to main content</a>
            <Header title={document.title} />
            <Main />
            <Footer />
        </>
    );
}

ReactDOM.createRoot(document.getElementById('app')).render(<App />);
`;
}

// Prevent HTML characters in the title
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, (character) => {
        const entities = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };

        return entities[character];
    });
}

// Extension deactivation
function deactivate() {}

module.exports = {
    activate,
    deactivate
};
