<p align="center">
  <img src="assets/chai-hero.svg" alt="Chai — Animated Steaming Cup Banner" width="100%" />
</p>

<p align="center">
  <a href="https://shubhransh-gupta.github.io/chai-lang/"><img src="https://img.shields.io/badge/Website-Live_Demo-e07b39?style=for-the-badge&logo=safari&logoColor=white" alt="Marketing Website" /></a>
  <a href="https://shubhransh-gupta.github.io/chai-lang/docs.html"><img src="https://img.shields.io/badge/Docs-Read_Online-d4a359?style=for-the-badge&logo=readthedocs&logoColor=white" alt="Online Documentation" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge" alt="MIT License" /></a>
  <a href="https://github.com/shubhransh-gupta/chai-lang/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/shubhransh-gupta/chai-lang/ci.yml?style=for-the-badge&label=Tests&color=22c55e" alt="CI Tests" /></a>
  <a href="vscode-chai/"><img src="https://img.shields.io/badge/VS_Code-.chai_Extension-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white" alt="VS Code Extension" /></a>
</p>

<p align="center">
  <strong>A compiled, everyday Hinglish programming language blending the best of modern iOS &amp; Android development.</strong><br/>
  (Initially Swift-inspired, evolving organically with ARC, Concurrency, Optionals, Declarative UI, and Agent-Friendly <code>.md</code> Specs.)
</p>

<p align="center">
  <a href="https://shubhransh-gupta.github.io/chai-lang/"><strong>Website</strong></a> &nbsp;&bull;&nbsp;
  <a href="https://shubhransh-gupta.github.io/chai-lang/docs.html"><strong>Docs</strong></a> &nbsp;&bull;&nbsp;
  <a href="samples/"><strong>iOS &amp; Android Samples</strong></a> &nbsp;&bull;&nbsp;
  <a href="specs/"><strong>Agent .md Specs</strong></a> &nbsp;&bull;&nbsp;
  <a href="docs/daily/INDEX.md"><strong>Daily Chai Journal</strong></a>
</p>

---

## Highlights

- **Everyday Hinglish Syntax** — Write code using words you already speak: `pakka`, `badlo`, `kaam`, `agar`, `warna`, `wapas`, `likho`.
- **Compiled Native Performance** — `chai compile` builds `.chai` straight to optimized native machine code.
- **ARC & Clean Memory** — Use `kamzor` (weak), `binaMalik` (unowned), and `aakhir` (defer cleanup) with zero bloat.
- **Concurrency & GCD** — `saath kaam` (`async`) + `intezar` (`await`) backed by native threading and Dispatch/GCD.
- **Optionals & Safety** — `Text?`, `khali`, `??`, `?.`, and `pakkaDekh` early-exit checks.
- **Write UI Once, Ship Everywhere** — `parda` & `dikhao` compile to native iOS, Android Compose, and interactive Web apps.
- **Agent-Friendly `.md` Plugin System** — Describe features in classified Markdown files ([`specs/`](specs/)) and run `chai agent <spec.md>` to generate `.chai` code + platform targets automatically.
- **Daily Auto-Brewed Docs** — Powered by **[Helios](https://github.com/shubhransh-gupta/helios)** & Gemini AI in [`docs/daily/`](docs/daily/INDEX.md).

---

## Quick Start

```bash
# 1. Run a .chai program directly
node src/cli.js run examples/hello.chai

# 2. Compile to a native optimized binary
node src/cli.js compile examples/concurrency.chai -o dist/concurrency
./dist/concurrency

# 3. Scaffold runnable iOS & Android app projects
node src/cli.js init ios     samples/ios-chai-counter     examples/chai-counter.chai
node src/cli.js init android samples/android-chai-counter examples/chai-counter.chai

# 4. Run an agent-friendly .md feature spec
node src/cli.js agent specs/profile-screen.md -o generated/profile

# 5. Run the test suite
npm test
```

---

## Ready-to-Run Mobile Samples

- **iOS Sample:** [`samples/ios-chai-counter/`](samples/ios-chai-counter/) — open `Package.swift` in Xcode and press **Cmd + R**.
- **Android Sample:** [`samples/android-chai-counter/`](samples/android-chai-counter/) — open the folder in Android Studio and press **Run**.

---

## Plugins & Marketplace

- **VS Code Extension:** [`vscode-chai/`](vscode-chai/) — `.chai` syntax highlighting, auto-closing pairs, and Hinglish snippets.
- **GitHub Marketplace Action:** [`action.yml`](action.yml) — run Chai compiles or `agent` `.md` specs inside any repository workflow via `shubhransh-gupta/chai-lang@main`.

<p align="center">
  <img src="assets/chai-footer.svg" alt="Animated Chai Wave Footer" width="100%" />
</p>
