# Chai

A compiled, everyday Hinglish programming language with a native **Rust compiler** (`chai-rs/`) targeting native machine code, **iOS (SwiftUI)**, **Android (Jetpack Compose)**, and **Web**.

[![Website](https://img.shields.io/badge/Website-chai--lang-222?style=flat-square)](https://shubhransh-gupta.github.io/chai-lang/)
[![Docs](https://img.shields.io/badge/Docs-Read_Online-222?style=flat-square)](https://shubhransh-gupta.github.io/chai-lang/docs.html)
[![Rust](https://img.shields.io/badge/Compiler-Rust-222?style=flat-square)](chai-rs/)
[![CI](https://img.shields.io/github/actions/workflow/status/shubhransh-gupta/chai-lang/ci.yml?style=flat-square&label=CI)](https://github.com/shubhransh-gupta/chai-lang/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-222?style=flat-square)](LICENSE)

---

## Architecture

```text
.chai source
   │
   ▼
chai-rs (Rust: Lexer → Parser → AST)
   │
   ├── Native binary (ARC, Dispatch/GCD, async/await, defer, guard)
   ├── iOS           (Swift / SwiftUI Xcode project)
   ├── Android       (Kotlin / Jetpack Compose Gradle project)
   └── Web / Backend (HTML/JS & Node HTTP with LLM helper)
```

---

## Core Language Features

- **Everyday Hinglish syntax:** `pakka`, `badlo`, `kaam`, `wapas`, `agar`, `warna`, `dekh`, `jab`, `baaki`, `har .. mein`, `likho`.
- **Memory & safety:** Automatic Reference Counting (`kamzor` weak, `binaMalik` unowned), scoped cleanup (`aakhir` / defer), early-exit guards (`pakkaDekh`), optionals (`Text?`, `khali`, `??`, `?.`).
- **Concurrency:** `saath kaam` (`async`) and `intezar` (`await`), Dispatch/GCD support on native targets.
- **Declarative UI:** Write a `parda` screen once, generate SwiftUI, Jetpack Compose, or HTML.
- **Agent-friendly specs:** Classify features in Markdown (`.md`) files under [`specs/`](specs/) and generate `.chai` + platform targets with `chai agent`.
- **LLM-friendly backend:** Built-in `puchho(prompt)` async helper inside `server` blocks ([`examples/llm-server.chai`](examples/llm-server.chai)).

---

## Quick Example

```chai
pakka naam: Text = "Shubhransh"
badlo cups: Int = 2

kaam serveChai(cups: Int) {
    aakhir {
        likho("Counter saaf ho gaya!")
    }
    pakkaDekh cups > 0 warna {
        likho("Kam se kam 1 cup order karo!")
        wapas
    }
    likho("\(naam): \(cups) Masala Chai ready hai!")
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

## Build the Native Rust Compiler (`chai-rs`)

Zero external crate dependencies — pure Rust `std`, fast compile, tiny release binary:

```bash
cd chai-rs
cargo test
cargo build --release

# Run commands using the compiled binary
./target/release/chai check   ../examples/hello.chai
./target/release/chai compile ../examples/concurrency.chai -o ../dist/concurrency
./target/release/chai build   ../examples/chai-counter.chai -t swift  -o ../dist/ChaiCounter.swift
./target/release/chai build   ../examples/chai-counter.chai -t kotlin -o ../dist/ChaiCounter.kt
./target/release/chai init ios     ../my-ios-app     ../examples/chai-counter.chai
./target/release/chai init android ../my-android-app ../examples/chai-counter.chai
```

---

## Download & Run Demo Mobile Projects

Both sample projects are pre-generated from [`examples/chai-counter.chai`](examples/chai-counter.chai) and committed in this repo:

| Platform | Sample Folder | How to Run |
| --- | --- | --- |
| **iOS (Xcode / SwiftUI)** | [`samples/ios-chai-counter/`](samples/ios-chai-counter/) | Open `Package.swift` in Xcode, pick a simulator/device, press **Cmd + R**. |
| **Android (Gradle / Jetpack Compose)** | [`samples/android-chai-counter/`](samples/android-chai-counter/) | Open the folder in Android Studio, let Gradle sync, click **Run**. |

---

## LLM-Friendly Server Programming

Build an AI-powered HTTP endpoint in a few lines with the built-in `puchho(prompt)` helper ([`examples/llm-server.chai`](examples/llm-server.chai)):

```chai
server(3000) {
    rasta GET "/ask"(req) {
        pakka sawal = req.query.q ?? "Ek line mein Chai ki tareef karo"
        pakka jawab = intezar puchho(sawal)
        wapas ["sawal": sawal, "jawab": jawab]
    }
}
```

---

## Plugins

```mermaid
flowchart LR
    A["Write .chai or .md spec"] --> B{"Choose Plugin"}
    B -->|Local Editor| C["VS Code Extension (vscode-chai/)"]
    B -->|CI / Automation| D["GitHub Action (action.yml)"]
    C --> E["Syntax Highlighting + Snippets"]
    D --> F["Auto-compile & Agent PRs"]
```

### VS Code Extension (`vscode-chai/`)
```bash
npm install -g @vscode/vsce
cd vscode-chai && vsce package
code --install-extension chai-lang-0.1.0.vsix

# Publish live to VS Code Marketplace (requires publisher PAT)
vsce login chai-lang
vsce publish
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

## Documentation

- [Online Docs (Website)](https://shubhransh-gupta.github.io/chai-lang/docs.html)
- [Language Guide (Cheat Sheet)](docs/LANGUAGE_GUIDE.md)
- [Daily Chai Journal (Helios + Gemini)](docs/daily/INDEX.md)

## Credits & Co-Authors

Created by **Shubhransh Gupta** (`@shubhransh-gupta`) with foundational concept credit to **Sayana Chand.K** (`@schand-k`).

## License

[MIT](LICENSE)
