<p align="center">
  <img src="assets/chai-hero.svg" alt="Chai — Animated Steaming Cup Banner" width="100%" />
</p>

<p align="center">
  <a href="https://shubhransh-gupta.github.io/chai-lang/"><img src="https://img.shields.io/badge/Website-Live_Demo-e07b39?style=for-the-badge&logo=safari&logoColor=white" alt="Marketing Website" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-d4a359?style=for-the-badge" alt="MIT License" /></a>
  <a href="https://github.com/shubhransh-gupta/chai-lang/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/shubhransh-gupta/chai-lang/ci.yml?style=for-the-badge&label=Tests&color=22c55e" alt="CI Tests" /></a>
  <a href="https://github.com/shubhransh-gupta/chai-lang/actions/workflows/helios-daily.yml"><img src="https://img.shields.io/badge/Helios-Daily_Docs-ff8c3a?style=for-the-badge&logo=githubactions&logoColor=white" alt="Helios Daily" /></a>
  <a href="vscode-chai/"><img src="https://img.shields.io/badge/VS_Code-.chai_Extension-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white" alt="VS Code Extension" /></a>
</p>

<p align="center">
  <strong>Ek garma-garam, compiled, Swift-inspired, everyday Hinglish programming language.</strong><br/>
  Built with real <strong>ARC</strong>, <strong>GCD &amp; Structured Concurrency</strong>, <strong>Optionals</strong>, and <strong>Declarative UI</strong> for iOS, Android, Web &amp; Backend.
</p>

<p align="center">
  <a href="https://shubhransh-gupta.github.io/chai-lang/"><strong>Explore Website</strong></a> &nbsp;&bull;&nbsp;
  <a href="docs/LANGUAGE_GUIDE.md"><strong>Language Guide</strong></a> &nbsp;&bull;&nbsp;
  <a href="docs/daily/INDEX.md"><strong>Daily Chai Journal</strong></a> &nbsp;&bull;&nbsp;
  <a href="vscode-chai/"><strong>VS Code Extension</strong></a>
</p>

---

## Why Chai Feels Like the Future

- **Everyday Hinglish Syntax** — No heavy textbook Hindi. Code using the words you actually think and speak: `pakka`, `badlo`, `kaam`, `agar`, `warna`, `wapas`, `likho`.
- **Native Compiled Speed** — `chai compile` builds `.chai` straight to an optimized native binary via **Swift/LLVM** (`swiftc -O`).
- **Real ARC Memory Management** — Zero junk hanging around. Use `kamzor` (`weak`), `binaMalik` (`unowned`), and `aakhir` (`defer` cleanup).
- **GCD & Structured Concurrency** — Write `saath kaam` (`async func`) + `intezar` (`await`) backed by Apple Dispatch / GCD.
- **Optionals & Safety** — `Text?`, `khali` (`nil`), `??` nil coalescing, `?.` optional chaining, and `pakkaDekh` (`guard`).
- **Write UI Once, Ship Everywhere** — Declare screens with `parda` & `dikhao` to generate **SwiftUI** (iOS), **Jetpack Compose** (Android), and **Interactive HTML** (Web).
- **Daily Auto-Brewed Docs** — Powered by **[Helios](https://github.com/shubhransh-gupta/helios)** & **Gemini AI**, publishing a fresh Chai journal entry every morning in [`docs/daily/`](docs/daily/INDEX.md).

---

## A Quick Sip of `.chai`

```chai
pakka naam: Text = "Shubhransh"
badlo nickname: Text? = khali
likho("Namaste \(nickname ?? naam)!")

// Native ARC + Defer + Guard
class Cup {
    pakka flavour: Text
    kamzor badlo owner: Person? = khali
}

kaam serveChai(cups: Int) {
    aakhir {
        likho("Counter saaf ho gaya!")
    }

    pakkaDekh cups > 0 warna {
        likho("Kam se kam 1 cup order karo bhai!")
        wapas
    }

    likho("\(cups) garma-garam Masala Chai ready hai!")
}

// Declarative Cross-Platform UI (SwiftUI • Jetpack Compose • HTML)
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

## Quick Start

```bash
# 1. Run a .chai file directly
node src/cli.js run examples/hello.chai

# 2. Compile to a native optimized binary (ARC + GCD + Concurrency)
node src/cli.js compile examples/concurrency.chai -o dist/concurrency
./dist/concurrency

# 3. Generate iOS, Android, and Web targets
node src/cli.js build examples/chai-counter.chai -t swift  -o dist/ChaiCounter.swift
node src/cli.js build examples/chai-counter.chai -t kotlin -o dist/ChaiCounter.kt
node src/cli.js build examples/chai-counter.chai -t html   -o dist/chai-counter.html

# 4. Run full test suite
npm test
```

---

## Platform Targets

| Target | Command / Flag | Output |
| --- | --- | --- |
| **Native Binary** | `chai compile` / `-t native` | Machine code via `swiftc -O` (ARC, GCD, Concurrency) |
| **iOS / macOS** | `-t swift` | Idiomatic Swift & SwiftUI |
| **Android** | `-t kotlin` | Idiomatic Kotlin & Jetpack Compose |
| **Web / Browser** | `-t html` | Standalone interactive HTML app |
| **JavaScript** | `-t js` | Zero-dependency ES module |
| **Backend API** | `-t backend` | Node.js HTTP server (`server` / `rasta`) |

---

## VS Code Extension

Grab syntax highlighting for `.chai`, bracket auto-closing, and Hinglish snippets inside [`vscode-chai/`](vscode-chai/):

```bash
npm install -g @vscode/vsce
cd vscode-chai && vsce package
```

## Contributing

Star the repo, open an issue, or vote on new Hinglish keywords in Discussions! PRs are always welcome.

<p align="center">
  <img src="assets/chai-footer.svg" alt="Animated Chai Wave Footer" width="100%" />
</p>
