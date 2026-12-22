# ChaiTapri ☕ — Flagship Full-Stack `.chai` Demo App

A mini Swiggy/Zomato-style chai & snacks ordering app written **100% in pure `.chai`** (zero hand-written Swift or Kotlin).

## Structure

- `app/Models.chai` — Shared value types (`ChaiItem`, `CartLine`), `OrderStatus` enum, and delivery fee logic.
- `app/TapriApp.chai` — Declarative cross-platform ordering screen (`parda TapriApp`) targeting **iOS SwiftUI** and **Android Jetpack Compose**.
- `backend/api.chai` — Lightweight order billing & async confirmation API (`calculateBill`, `placeOrder`).
- `chai.toml` — Package manifest compatible with `chai pkg list`.
- `build.sh` — Checks all `.chai` files and generates iOS & Android outputs via `chai-rs`.

## Quick Start

```bash
# Check syntax, types & Hinglish diagnostics
chai check app/Models.chai
chai check app/TapriApp.chai
chai check backend/api.chai

# Scaffold runnable iOS & Android projects
./build.sh
```
