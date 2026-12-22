<p align="center">
  <img src="https://raw.githubusercontent.com/shubhransh-gupta/chai-lang/release/assets/chai-banner.svg" alt="Chai (.chai) — Warm Steaming Banner" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/shubhransh-gupta/chai-lang/releases/tag/v0.5.0"><img src="https://img.shields.io/badge/Release-v0.5.0-e07b39?style=flat-square" alt="Release v0.5.0" /></a>
  <a href="https://shubhransh-gupta.github.io/chai-lang/"><img src="https://img.shields.io/badge/Website-Live_Site-d4a359?style=flat-square" alt="Website" /></a>
  <a href="https://shubhransh-gupta.github.io/chai-lang/playground.html"><img src="https://img.shields.io/badge/Playground-Try_in_Browser-86c79a?style=flat-square" alt="Playground" /></a>
  <a href="https://github.com/shubhransh-gupta/chai-lang/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/shubhransh-gupta/chai-lang/ci.yml?style=flat-square&label=CI" alt="CI" /></a>
  <a href="https://github.com/shubhransh-gupta/chai-lang/blob/release/LICENSE"><img src="https://img.shields.io/badge/License-MIT-22c55e?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  ☕ <strong>Ek garma-garam, compiled, everyday Hinglish programming language.</strong><br/>
  Write clean <code>.chai</code> files once — Chai's zero-dependency Rust compiler builds them into <strong>native binaries</strong>, <strong>iOS (SwiftUI)</strong>, <strong>Android (Jetpack Compose)</strong>, <strong>Web (Wasm + ChaiUI)</strong>, and <strong>high-speed HTTP/JSON-RPC servers</strong>.
</p>

<p align="center">
  <a href="https://shubhransh-gupta.github.io/chai-lang/#download">Download v0.5.0</a> &nbsp;·&nbsp;
  <a href="https://shubhransh-gupta.github.io/chai-lang/playground.html">Playground</a> &nbsp;·&nbsp;
  <a href="https://shubhransh-gupta.github.io/chai-lang/docs.html">Full Docs</a> &nbsp;·&nbsp;
  <a href="https://github.com/shubhransh-gupta/chai-lang/tree/release/samples/chai-tapri/">ChaiTapri Demo</a> &nbsp;·&nbsp;
  <a href="https://github.com/shubhransh-gupta/chai-lang/blob/release/docs/daily/INDEX.md">Daily Chai Journal</a>
</p>

---

## 🚀 Download & Install (`v0.5.0`)

| Method | Platform | Command / Link |
| --- | --- | --- |
| **curl** | macOS `arm64`, Linux `x86_64` | `curl -fsSL https://raw.githubusercontent.com/shubhransh-gupta/chai-lang/release/scripts/install.sh \| bash` |
| **Homebrew** | macOS `arm64` | `brew install --formula https://raw.githubusercontent.com/shubhransh-gupta/chai-lang/release/packaging/homebrew/chai.rb` |
| **GitHub Packages** | Node / CLI | `npm install @shubhransh-gupta/chai-lang@0.5.0 --registry=https://npm.pkg.github.com` |
| **Direct Binary** | macOS `arm64` (281 KB) | [`chai-macos-arm64.tar.gz`](https://github.com/shubhransh-gupta/chai-lang/releases/download/v0.5.0/chai-macos-arm64.tar.gz) |
| **Direct Binary** | Linux `x86_64` (304 KB) | [`chai-linux-x86_64.tar.gz`](https://github.com/shubhransh-gupta/chai-lang/releases/download/v0.5.0/chai-linux-x86_64.tar.gz) |
| **Direct Binary** | Windows `x86_64` (252 KB) | [`chai-windows-x86_64.zip`](https://github.com/shubhransh-gupta/chai-lang/releases/download/v0.5.0/chai-windows-x86_64.zip) |

All release assets live on **[Releases → v0.5.0](https://github.com/shubhransh-gupta/chai-lang/releases/tag/v0.5.0)**.

---

## ⚡ Why Chai v0.5.0 Stands Out

- **☕ Everyday Hinglish syntax** — `pakka`, `badlo`, `kaam`, `agar`, `warna`, `wapas`, `likho`, `parda`, `dikhao`.
- **🦀 Zero-dependency Rust stack** — Three native crates: `chai-rs` (compiler), `chaiserver-rs` (HTTP/JSON-RPC 2.0 server), and `chai-wasm` (WebAssembly signal engine).
- **💬 Friendly Hinglish diagnostics** — Reassigning a `pakka` constant tells you: *"Arre! immutable 'pakka' constant 'x' ko dobara assign nahi kar sakte — Kya aap 'badlo x' likhna chahte the?"*
- **🧠 Pure-Rust LSP (`chai lsp`)** — Built-in stdio JSON-RPC 2.0 Language Server with live diagnostics and Hinglish keyword completion.
- **📦 Lightweight package manager (`chai pkg`)** — `init`, `list`, `add`, and `install` with `chai.toml` + deterministic `chai.lock`.
- **🌐 Try without installing** — Interactive **[Browser Playground](https://shubhransh-gupta.github.io/chai-lang/playground.html)** with live **`.md Spec`**, **Run / Swift / Kotlin / AST** tabs.
- **🧹 ARC, Concurrency & Safety** — `kamzor` (weak), `binaMalik` (unowned), `aakhir` (defer), `saath kaam` / `intezar` (async/await), optionals (`Text?`, `khali`, `??`, `pakkaDekh`).
- **📄 Full-stack compile-time `.md` specs** — Compile `model`, `ui`, `api`, `rpc`, `test`, `## Rules`, and `## Invariants` straight into `.chai`, Swift, Kotlin, IR, or SQLite DDL (`chai schema`) at **zero AI cost**, or pair with `chai agent` across Anthropic, OpenAI, OpenRouter, Gemini, and local/offline models.

### Measured Benchmarks (Apple Silicon)

| Metric | Result |
| --- | --- |
| `chai-macos-arm64.tar.gz` release archive | **281 KB** |
| `ChaiServer` keep-alive throughput (1,000 req, 20 concurrent) | **15,178 req/sec** (`p50 1.07 ms`, `p95 1.55 ms`) |
| Live `.chai` docs bundle (`site/chai-live-docs.html`) | **16.07 KB raw / 5.10 KB gzip** |
| `fib(35)` native binary (`-O`) vs Node VM | **5.1× faster** (`0.33s` vs `1.69s`) |
| Cached rebuild (`.chai-cache/`) | **0.00s** |

---

## 🫖 Quick Taste of `.chai`

```swift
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

## 🧰 CLI Cheat Sheet

```bash
chai check <file.chai>                         # Syntax & Hinglish type diagnostics
chai run <file.chai>                           # Compile (cached) & run natively
chai test <file.chai|spec.md>                  # Check .chai or compile/check .md test spec
chai ir <file.chai>                            # Optimized Chai IR + stats
chai md <spec.md|dir> [-t swift|kotlin|ir] [-o out_dir]  # Full-stack .md compiler
chai schema <spec.md>                          # Generate SQLite DDL from a .md spec
chai build <file.chai> -t <swift|kotlin|ast>   # Transpile to target platform
chai compile <file.chai> [-o <binary>]         # Native machine-code binary (cached)
chai init <ios|android> <dir> [file.chai]      # Scaffold Xcode or Android Gradle project
chai lsp                                       # Start stdio JSON-RPC 2.0 Language Server
chai pkg <init|list|add|install> [args...]     # Manage chai.toml & chai.lock
```

---

## 📱 Flagship & `.chai`-First Sample Apps

Every sample is written in pure **`.chai`** — never Swift or Kotlin by hand.

| Sample Project | What It Shows | How to Build |
| --- | --- | --- |
| **[ChaiTapri](https://github.com/shubhransh-gupta/chai-lang/tree/release/samples/chai-tapri/)** | Mini Swiggy/Zomato-style ordering app (`Models.chai`, `TapriApp.chai`, `backend/api.chai`, `chai.toml`) | `cd samples/chai-tapri && ./build.sh` |
| **[iOS Counter](https://github.com/shubhransh-gupta/chai-lang/tree/release/samples/ios-chai-counter/)** | Declarative iOS SwiftUI app generated from `.chai` | `cd samples/ios-chai-counter && ./build.sh` |
| **[Android Counter](https://github.com/shubhransh-gupta/chai-lang/tree/release/samples/android-chai-counter/)** | Declarative Android Jetpack Compose app generated from `.chai` | `cd samples/android-chai-counter && ./build.sh` |

---

## 🔌 Plugins (VS Code & GitHub Action)

### VS Code Extension (`vscode-chai/`)
```bash
npm install -g @vscode/vsce
cd vscode-chai && vsce package
code --install-extension chai-lang-0.1.0.vsix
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

## 📚 Documentation

- **[Interactive Playground](https://shubhransh-gupta.github.io/chai-lang/playground.html)** — Run `.chai` & inspect Swift/Kotlin/AST in browser
- **[Full Website Documentation](https://shubhransh-gupta.github.io/chai-lang/docs.html)** — Simple English, visual diagrams, complete examples
- **[ChaiUI Complete Kit](https://shubhransh-gupta.github.io/chai-lang/chaiui.html)** — 40+ cross-platform Hinglish UI components & APIs
- **[Deep-Dive Guide](https://shubhransh-gupta.github.io/chai-lang/deep-dive.html)** — Web, Backend, RPC, iOS, Android, Compile-Time `.md` & Chai 2040
- **[Hinglish API Map](https://github.com/shubhransh-gupta/chai-lang/blob/release/docs/HINGLISH_API_MAP.md)** & **[Language Guide](https://github.com/shubhransh-gupta/chai-lang/blob/release/docs/LANGUAGE_GUIDE.md)**
- **[Chai 2040 Features](https://github.com/shubhransh-gupta/chai-lang/blob/release/docs/CHAI_2040_FEATURES.md)** & **[Enterprise Scale Blueprint](https://github.com/shubhransh-gupta/chai-lang/blob/release/docs/ENTERPRISE_SCALE_BLUEPRINT.md)**
- **[Daily Chai Journal](https://github.com/shubhransh-gupta/chai-lang/blob/release/docs/daily/INDEX.md)** — Brewed daily via Helios & Gemini AI

## ☕ Credits

Created by **Shubhransh Gupta** (`@shubhransh-gupta`).

## License

[MIT](https://github.com/shubhransh-gupta/chai-lang/blob/release/LICENSE)
