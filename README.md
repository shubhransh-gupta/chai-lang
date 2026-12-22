<p align="center">
  <img src="assets/chai-banner.svg" alt="Chai (.chai) — Warm Steaming Banner" width="100%" />
</p>

<p align="center">
  <a href="https://shubhransh-gupta.github.io/chai-lang/"><img src="https://img.shields.io/badge/Website-Live_Site-e07b39?style=flat-square" alt="Website" /></a>
  <a href="https://shubhransh-gupta.github.io/chai-lang/docs.html"><img src="https://img.shields.io/badge/Docs-Full_Guide-d4a359?style=flat-square" alt="Full Documentation" /></a>
  <a href="chai-rs/"><img src="https://img.shields.io/badge/Compiler-Rust-1e1510?style=flat-square" alt="Rust Compiler" /></a>
  <a href="https://github.com/shubhransh-gupta/chai-lang/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/shubhransh-gupta/chai-lang/ci.yml?style=flat-square&label=CI" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-22c55e?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  ☕ <strong>Ek garma-garam, compiled, everyday Hinglish programming language.</strong><br/>
  Write clean <code>.chai</code> files once — Chai's native Rust compiler builds them into <strong>native binaries</strong>, <strong>iOS (Xcode / SwiftUI)</strong>, <strong>Android (Gradle / Jetpack Compose)</strong>, and <strong>Web apps</strong>.
</p>

<p align="center">
  <a href="https://shubhransh-gupta.github.io/chai-lang/">Website</a> &nbsp;·&nbsp;
  <a href="https://shubhransh-gupta.github.io/chai-lang/docs.html">Full Docs</a> &nbsp;·&nbsp;
  <a href="samples/">.chai Sample Apps</a> &nbsp;·&nbsp;
  <a href="specs/">Agent .md Specs</a> &nbsp;·&nbsp;
  <a href="docs/daily/INDEX.md">Daily Chai Journal</a>
</p>

---

## ☕ How Chai Works

```text
  Your App (written in .chai files)
              │
              ▼
  Chai Compiler (chai-rs — written in Rust)
              │
   ┌──────────┼──────────┬──────────┐
   ▼          ▼          ▼          ▼
 Native     iOS        Android     Web / LLM
 Binary   (Xcode)     (Gradle)      Backend
```

You **write `.chai` source files** — never Swift or Kotlin by hand. The compiler automatically translates your `.chai` app into the native project for whichever platform you pick.

---

## 🔥 Language Highlights

- **☕ Everyday Hinglish syntax** — Natural words like `pakka`, `badlo`, `kaam`, `agar`, `warna`, `wapas`, `likho`.
- **⚡ Native Rust compiler (`chai-rs/`)** — Zero external crates, tiny **444 KB** release binary.
- **🧹 ARC & clean memory** — `kamzor` (weak), `binaMalik` (unowned), and `aakhir` (defer cleanup).
- **🧵 Concurrency & GCD** — `saath kaam` (`async`) and `intezar` (`await`) with Dispatch/GCD support.
- **🛡️ Optionals & safety** — `Text?`, `khali`, `??`, `?.`, and `pakkaDekh` early-exit checks.
- **📱 Declarative cross-platform UI** — `parda` & `dikhao` compile directly to iOS, Android, and Web UI.
- **🤖 Agent-friendly `.md` specs** — Describe a feature in Markdown (`specs/`) and run `chai agent` with **Anthropic, OpenAI, OpenRouter, Gemini, local/offline models (Ollama / LM Studio)**, or zero-key fallback.
- **🫖 LLM-ready backend** — Built-in `puchho(prompt)` async helper inside `server` blocks.

---

## 🫖 Quick Taste of `.chai`

```chai
pakka naam: Text = "Shubhransh"
badlo cups: Int = 2

kaam serveChai(cups: Int) {
    aakhir {
        likho("Counter saaf ho gaya! ☕")
    }
    pakkaDekh cups > 0 warna {
        likho("Kam se kam 1 cup order karo bhai!")
        wapas
    }
    likho("\(naam) ke liye \(cups) Masala Chai ready hai!")
}

parda ChaiCounter {
    badlo cups: Int = 0
    dikhao {
        uparNeeche {
            text("Chai Counter: \(cups) cup")
            aajuBaju {
                button("Ek aur Chai!") { cups = cups + 1 }
                button("Reset") { cups = 0 }
            }
        }
    }
}
```

---

## 📱 `.chai`-First Sample Apps (iOS & Android)

Every sample project is written **100% in `.chai` files** — run `./build.sh` inside the folder and the Chai compiler generates the full Xcode (iOS) or Gradle (Android) project automatically!

| Sample Project | Source `.chai` Files | How to Build |
| --- | --- | --- |
| **iOS App** ([`samples/ios-chai-counter/`](samples/ios-chai-counter/)) | `app/Models.chai`, `app/ChaiCounter.chai` | `cd samples/ios-chai-counter && ./build.sh` → generates Xcode SwiftUI app in `build/` |
| **Android App** ([`samples/android-chai-counter/`](samples/android-chai-counter/)) | `app/Models.chai`, `app/ChaiCounter.chai` | `cd samples/android-chai-counter && ./build.sh` → generates Android Gradle Compose app in `build/` |

---

## 🚀 Install Chai (`v0.3.0`)

```bash
# 1. One-line curl installer (macOS Apple Silicon)
curl -fsSL https://raw.githubusercontent.com/shubhransh-gupta/chai-lang/release/scripts/install.sh | bash

# 2. Homebrew (macOS)
brew install --formula https://raw.githubusercontent.com/shubhransh-gupta/chai-lang/release/packaging/homebrew/chai.rb

# 3. Direct download from GitHub Releases
#    https://github.com/shubhransh-gupta/chai-lang/releases/tag/v0.3.0
tar -xzf chai-v0.3.0-macos-arm64.tar.gz
sudo mv chai /usr/local/bin/chai
```

## 🚀 Getting Started

```bash
# Build the native Rust compiler
cd chai-rs
cargo test
cargo build --release

# Check & compile a .chai file to a native binary
./target/release/chai check   ../examples/hello.chai
./target/release/chai compile ../examples/concurrency.chai -o ../dist/concurrency

# Or build straight from any .chai-first sample app
cd ../samples/ios-chai-counter && ./build.sh
```

> Want to run `.chai` files instantly without Rust installed? The zero-dependency Node CLI also works:
> `node src/cli.js run examples/hello.chai`

---

## 🔌 Plugins (VS Code & GitHub Action)

### VS Code Extension (`vscode-chai/`)
```bash
npm install -g @vscode/vsce
cd vscode-chai && vsce package
code --install-extension chai-lang-0.1.0.vsix

# Publish live to VS Code Marketplace (requires publisher PAT)
vsce login chai-lang && vsce publish
```

### GitHub Action (`action.yml`)
```yaml
- uses: shubhransh-gupta/chai-lang@release
  with:
    file: specs/profile-screen.md
    target: agent
    out: generated/profile
    gemini_api_key: ${{ secrets.GEMINI_API_KEY }}
```

---

## 📚 Documentation & Daily Brew

- **[Full Website Documentation](https://shubhransh-gupta.github.io/chai-lang/docs.html)** — Simple English, wider layout, visual diagrams, complete examples
- **[ChaiUI APIs (Website)](https://shubhransh-gupta.github.io/chai-lang/chaiui.html)** — Pure Hinglish UI, lifecycle, Pub/Sub & storage across iOS, Android & Web
- **[Deep-Dive Guide (Website)](https://shubhransh-gupta.github.io/chai-lang/deep-dive.html)** — Web, Backend, RPC, iOS, Android, Compile-Time `.md` & Chai 2040
- **[Chai 2040 Features](docs/CHAI_2040_FEATURES.md)** & **[Hinglish API Map](docs/HINGLISH_API_MAP.md)**
- **[Language Cheat Sheet](docs/LANGUAGE_GUIDE.md)** — Keyword reference table
- **[Daily Chai Journal](docs/daily/INDEX.md)** — Brewed daily via Helios & Gemini AI

## ☕ Credits

Created by **Shubhransh Gupta** (`@shubhransh-gupta`) with foundational concept credit to **Sayana Chand.K** (`@schand-k`).

## License

[MIT](LICENSE)
