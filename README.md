# Chai (`.chai`) ☕

**Ek garma-garam, Swift-inspired, everyday Hinglish programming language.**

Write code in the language you think and speak. Compile to **native machine code** (with real **ARC**, **GCD**, and **structured concurrency** via Swift/LLVM), or ship the same `.chai` code to **iOS (SwiftUI)**, **Android (Jetpack Compose)**, **Web/HTML**, and **Backend (Node.js)**.

---

## Why Chai?

- **Everyday Hinglish syntax** — no heavy textbook Hindi. Words you already say: `pakka`, `badlo`, `kaam`, `agar`, `warna`, `wapas`, `likho`.
- **Swift-class performance & memory** — compiles natively via `swiftc -O`, giving you real **ARC** (`kamzor` weak, `binaMalik` unowned), **`aakhir`** (`defer` cleanup), **`pakkaDekh`** (`guard` early exits), and **value types** (`model` -> `struct`).
- **Concurrency & GCD ready** — `saath kaam` (`async func`) + `intezar` (`await`) + Dispatch/GCD runtime out of the box.
- **Optionals done right** — `Text?`, `khali` (`nil`), `??` nil coalescing, and `?.` optional chaining.
- **Declarative Cross-Platform UI** — write a `parda` screen once, emit **SwiftUI**, **Jetpack Compose**, or **interactive HTML**.
- **VS Code ready** — includes [`vscode-chai/`](vscode-chai/) with syntax highlighting, brackets/comments, and snippets.

---

## Quick Taste

```chai
pakka naam: Text = "Shubhransh"
badlo cups: Int = 2
badlo nickname: Text? = khali

likho("Namaste \(nickname ?? naam)!")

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

model ChaiOrder {
    pakka flavour: Text
    badlo cups: Int

    kaam bill() -> Int {
        wapas khud.cups * 20
    }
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

## Install & Run

```bash
# Run a .chai file directly
node src/cli.js run examples/hello.chai

# Compile to a native optimized binary (real ARC + GCD + Swift Concurrency)
node src/cli.js compile examples/concurrency.chai -o dist/concurrency
./dist/concurrency

# Build for every platform
node src/cli.js build examples/chai-counter.chai -t swift -o dist/ChaiCounter.swift
node src/cli.js build examples/chai-counter.chai -t kotlin -o dist/ChaiCounter.kt
node src/cli.js build examples/chai-counter.chai -t html -o dist/chai-counter.html

# Syntax check
node src/cli.js check examples/hello.chai

# Run test suite
npm test
```

---

## Targets

| Target | Flag | Output |
| --- | --- | --- |
| **Native binary** | `chai compile` / `-t native` | Native machine code via `swiftc -O` (ARC, GCD, Concurrency) |
| **iOS / macOS** | `-t swift` | Idiomatic Swift & SwiftUI |
| **Android** | `-t kotlin` | Idiomatic Kotlin & Jetpack Compose |
| **Web / Browser** | `-t html` | Standalone interactive HTML page |
| **JavaScript** | `-t js` | Zero-dependency JS |
| **Backend API** | `-t backend` | Node.js HTTP server (`server` / `rasta`) |

---

## VS Code Extension

The official extension lives in [`vscode-chai/`](vscode-chai/) with:
- TextMate syntax highlighting for `.chai`
- Auto-closing brackets and comment toggling
- Snippets (`pakka`, `badlo`, `kaam`, `skaam`, `model`, `parda`, `server`)

```bash
npm install -g @vscode/vsce
cd vscode-chai && vsce package
```

## Documentation

- [Language Guide (Hinglish Cheat Sheet)](docs/LANGUAGE_GUIDE.md)
- [Marketing Site](site/index.html)

## License

MIT — Made with ☕ in India.
