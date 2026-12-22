# Chai Language for VS Code (`.chai`)

Official VS Code extension (`v0.5.0`) for **Chai**, the compiled everyday Hinglish programming language.

## Features
- Syntax highlighting for `.chai` files (including `"\(expr)"` string interpolation)
- Auto-closing brackets & comment toggling
- Snippets for `pakka`, `badlo`, `kaam`, `skaam`, `model`, `parda`, and `server`
- **Live Hinglish diagnostics & keyword completion** via the built-in zero-dependency stdio JSON-RPC 2.0 client wired to `chai lsp` (`extension.js`)
- Configurable binary path via `chai.lspPath` (defaults to `"chai"`)

## Install Locally
```bash
npm install -g @vscode/vsce
cd vscode-chai
vsce package
code --install-extension chai-lang-0.5.0.vsix
```

## Publish Live to VS Code Marketplace
Requires a VS Code Marketplace Publisher Personal Access Token (Azure DevOps):
```bash
cd vscode-chai
vsce login chai-lang
vsce publish
```
