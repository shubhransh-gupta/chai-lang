# Chai Enterprise Scale Blueprint (Swiggy • Zomato • DoorDash • MakeMyTrip)

An honest engineering gap analysis and architectural pitch for running **10M+ DAU consumer apps** on Chai — staying **radically lightweight** instead of repeating Flutter Web's multi-MB pixel-engine bloat.

---

## 1. Why Chai Avoids Flutter Web's Scaling Trap

| Dimension | Flutter Web | Chai (`.chai`) |
| --- | --- | --- |
| **Rendering** | Ships a custom Skia/Impeller GPU canvas engine & draws every pixel | Uses **real browser DOM** + native **SwiftUI** (iOS) + native **Jetpack Compose** (Android) |
| **Initial web bundle** | Often **2–5+ MB** before first paint | Single-digit **KB** HTML/JS + tiny optional `chai-wasm` core |
| **Accessibility & SEO** | Hard (canvas text requires semantic mirrors) | Native out of the box |
| **Scroll & input feel** | Simulated physics | Real OS scroll physics & keyboard handling |

---

## 2. Real Gap Analysis — What Big Apps Actually Require

| Requirement (Swiggy / DoorDash / MakeMyTrip) | Status in Chai Today | What Must Be Built for Production 1.0 |
| --- | --- | --- |
| **Lightweight Web bundle budgets** | **Added:** `src/runtime/budget.js` enforces KB limits in CI | Wire into every PR for `site/` & `dist/web/` |
| **Fast native backend & RPC throughput** | **Added:** `chaiserver-rs` (pooled `ThreadPool` + `keep-alive` + `TCP_NODELAY`) + `benchmarks/server-bench.mjs` | Async `io_uring`/`epoll`/`kqueue` runtime + HTTP/2 & HTTP/3 + binary RPC |
| **Infinite / virtualized lists** (500+ restaurants, flights) | Missing in compiler | Add `soochi` lazy/virtualized list primitive (maps to `LazyVStack`, `LazyColumn`, virtual DOM window) |
| **Live rider tracking & order status** | `dhaar` SSE streaming exists in `ChaiServer` | Add auto-reconnect, backpressure, and native WebSocket support |
| **Offline-first & weak 3G resilience** | `rakhoData`/`laoData` + `surakshitAdapter` + `urjaChalaao` | Add SQLite/IndexedDB sync queue + conflict resolution for `saanjhaModel` |
| **Money / booking correctness** | `niyamCheck` invariant checker + static `typecheck.rs` | Compile-time decimal money type + exhaustive pattern matching |
| **Multi-team modularity & packages** | Single-repo modules + `action.yml` + GitHub Packages workflow | First-class package manager (`chai pkg`) with semantic versioning |
| **Crash reporting & profiling** | `X-Request-Id` + `/ginti` metrics + `chai-wasm` time-travel ring buffer | Source maps from `.chai` → Swift/Kotlin/JS + OpenTelemetry export |
| **One-command multi-platform deploy** | `chai ship` emits Web (CSP), iOS, Android & JS | Add automated signing/upload pipelines (`xcodebuild`, Gradle Play upload, CDN edge deploy) |

---

## 3. How DoorDash / Swiggy Would Structure a Chai App

```text
food-app/
├── specs/
│   ├── checkout.md          # Invariants: total >= 0, items > 0 (verified by niyamCheck)
│   └── rider-tracking.md    # Classification: ui + backend
├── shared/
│   └── Order.chai           # saanjhaModel → .chai model + RPC + cache + SSE stream
├── screens/
│   ├── Menu.chai            # parda using ChaiUparNeeche / ChaiDabba / ChaiShabd
│   └── OrderStatus.chai     # Live updates via ChaiPrasar (suno / bhejo)
├── backend/
│   └── api.chai             # chaiserver-rs REST + JSON-RPC 2.0 (bulao) + dhaar SSE
└── chai.config.json         # One command: `chai ship` → Android, iOS & Web
```

---

## 4. Measuring Performance (Never Guessing)

Run real latency & throughput benchmarks locally:

```bash
# Compute + compile cache benchmark
./benchmarks/run.sh

# Backend req/sec, p50, p95, p99 latency benchmark
node benchmarks/server-bench.mjs
```
