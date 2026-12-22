# Chai Deep-Dive Guide — Web, Backend, RPC, iOS & Android

This guide explains **every framework, every API, and every technical term** in simple English so both beginners and experienced engineers can build with Chai across all five surfaces:

1. **Glossary of Core Terms (Plain English)**
2. **Web Framework (`ChaiUI` ES Module + Browser Loader + CSP)**
3. **Backend Framework (`ChaiServer` REST, Middleware, CORS, Rate Limit, Metrics, LLM)**
4. **RPC Framework (`JSON-RPC 2.0` Procedures, Error Codes & Clients)**
5. **iOS / macOS (`ChaiUI` Swift Package, ARC, GCD, Defer, Guard, Async/Await)**
6. **Android (`ChaiUI` Kotlin/Compose, Lifecycle, Pub/Sub, Gradle Scaffolding)**
7. **GitHub Packages (`@shubhransh-gupta/chai-lang`)**

---

## 1. Glossary of Core Terms (Plain English)

| Term | Plain English Explanation |
| --- | --- |
| **Compiler (`chai-rs`)** | A program that reads your `.chai` file and translates it into fast machine code (or iOS/Android/Web code) *before* your users run it. |
| **AST (Abstract Syntax Tree)** | The structured tree representation of your code after parsing (e.g., "this line is a function named `bill` with parameter `cups`"). |
| **ARC (Automatic Reference Counting)** | A memory-management system that counts how many variables point to an object and frees it immediately when the count hits `0` — no heavy garbage-collector pauses. |
| **`kamzor` (`weak`)** | A reference that does **not** keep an object alive in memory. Used to prevent two objects from holding onto each other forever (memory leak / retain cycle). |
| **`binaMalik` (`unowned`)** | Like `weak`, does not keep an object alive, but assumes the object always exists while in use. |
| **`aakhir` (`defer`)** | Code guaranteed to run right before a function finishes — even if it returns early. Great for closing files or cleaning up state. |
| **`pakkaDekh` (`guard`)** | A safety check at the top of a function: if a condition is false, exit early immediately. |
| **Optional (`Text?` / `khali`)** | A box that either holds a value or is intentionally empty (`khali`). Prevents surprise null-pointer crashes. |
| **GCD (Grand Central Dispatch)** | Apple's built-in thread pool system. Lets you push slow work to a background thread (`peecheChalaao`) and update UI on the main thread (`mukhyaMeinChalaao`). |
| **Pub/Sub (`ChaiPrasar`)** | Publish/Subscribe messaging: one sender broadcasts (`bhejo`) an event and many listeners (`suno`) react simultaneously. |
| **Middleware (`pehle`)** | Functions that run *before* every backend route handler — used for logging, auth checks, CORS, and rate limiting. |
| **CORS** | Browser security rule controlling which websites are allowed to call your backend API. |
| **Rate Limiting (`seemaaLagao`)** | Caps how many requests one client can send in a time window (returns HTTP `429 Too Many Requests`). |
| **SSE (Server-Sent Events)** | A one-way live HTTP stream from server to browser/client (`app.dhaar(...)`) for real-time updates like order status or token streaming. |
| **JSON-RPC 2.0** | A lightweight remote-procedure-call protocol over HTTP POST where clients call named functions (`"method": "chai.bill"`) instead of REST URLs. |
| **CSP (Content Security Policy)** | A browser security policy meta tag that restricts what scripts/resources a webpage can load, reducing XSS risks. |
| **Request ID (`X-Request-Id`)** | A unique UUID attached to every HTTP response so you can trace any single request in logs. |

---

## 2. Web Framework (`frameworks/web/chaiui.js`)

**What it is:** A zero-dependency ES module giving browsers the exact same ChaiUI APIs as iOS and Android.

### All Web APIs
- `ChaiUparNeeche(children, spacing)` — vertical flexbox column.
- `ChaiAajuBaju(children, spacing)` — horizontal flexbox row.
- `ChaiDabba(children)` — warm rounded card container (`#1e1510`).
- `ChaiShabd(value)` — clean paragraph element.
- `ChaiDabaao(label, onClick)` — amber action button.
- `jeevanJodo(delegate)` — hooks `visibilitychange` (`appPeecheGaya` / `appSaamneAaya`) and `beforeunload` (`appBandHua`).
- `ChaiPrasar` — multi-subscriber events (`suno`, `bhejo`, `sunneWaleGinti`).
- `peecheChalaao(work)` / `mukhyaMeinChalaao(work)` — `queueMicrotask` / `requestAnimationFrame`.
- `rakhoData(key, value)` / `laoData(key)` — `localStorage` with automatic in-memory fallback.

### Direct `.chai` in Browser (Prototyping)
Include [`src/runtime/chai-browser.js`](../src/runtime/chai-browser.js) to load raw `.chai` files directly:
```html
<div id="app"></div>
<script type="text/chai" src="app.chai"></script>
<script type="module" src="./src/runtime/chai-browser.js"></script>
```

### Default Web Security
Every HTML page built by `chai build -t html` or `chai ship` automatically includes:
- `<meta http-equiv="Content-Security-Policy" content="default-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self';" />`
- `<meta name="referrer" content="strict-origin-when-cross-origin" />`

---

## 3. Backend Framework (`frameworks/backend/chaiserver.js`)

**What it is:** A zero-dependency Node.js HTTP framework with REST routing, middleware, CORS, rate limiting, live SSE streaming, metrics, security headers, and multi-provider AI.

### Full Lifecycle of a Request
1. Request arrives → `metrics.requests++`.
2. Default security headers set (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `X-Request-Id`).
3. Body parsed automatically (JSON when valid, raw string otherwise).
4. Every `pehle(fn)` middleware runs in order; returning `false` stops the pipeline immediately.
5. Route matched (`method` + `:param` extraction). Unmatched routes return `404` JSON.
6. Handler return value automatically serialized as JSON (`200`). Uncaught errors return `500` JSON and increment `metrics.errors`.

### Complete Example
```js
import { ChaiServer } from './frameworks/backend/chaiserver.js';

const app = new ChaiServer({ port: 3000 })
  .sabkoAllow('*')
  .seemaaLagao({ max: 60, windowMs: 60_000 })
  .gintiChaluKaro('/ginti');

app.pehle((req) => {
  console.log(`${req.method} ${req.path}`);
});

app.laao('/health', () => ({ status: 'ok' }));

app.laao('/chai/:flavour', (req) => ({
  flavour: req.params.flavour,
  price: 20,
}));

app.dhaar('/live-orders', async (send) => {
  send('status', { step: 'boiling' });
  send('status', { step: 'ready' });
});

app.laao('/ask', async (req) => {
  return app.puchho(req.query.q ?? 'Best chai for rain?');
});

await app.chaluKaro();
```

---

## 4. RPC Framework (JSON-RPC 2.0)

**When to use RPC instead of REST:** When your clients want to invoke named actions (`"order.create"`, `"chai.bill"`, `"user.sync"`) with typed parameter objects instead of designing many URL paths and HTTP verbs.

### Registering Procedures
```js
app
  .bulao('chai.bill', ({ cups = 1, price = 20 }) => ({
    cups,
    total: cups * price,
  }))
  .bulao('order.place', async ({ flavour, cups }) => ({
    id: crypto.randomUUID(),
    flavour,
    cups,
    status: 'confirmed',
  }))
  .rpcChaluKaro('/rpc');
```

### Standard Error Codes Returned Automatically
| Code | Meaning | When It Happens |
| --- | --- | --- |
| `-32600` (`400`) | Invalid Request | Missing `jsonrpc: "2.0"` or string `method` |
| `-32601` (`404`) | Method Not Found | Called method was never registered with `app.bulao(...)` |
| `-32000` (`500`) | Server / Handler Error | The RPC handler threw an exception |

### Calling from `curl` or JS
```bash
curl -X POST http://127.0.0.1:3000/rpc \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","method":"chai.bill","params":{"cups":3,"price":20},"id":1}'
```
```json
{ "jsonrpc": "2.0", "result": { "cups": 3, "total": 60 }, "id": 1 }
```

---

## 5. iOS / macOS Deep Dive (`frameworks/apple/ChaiUI/`)

- **Format:** Real Swift Package (`Package.swift`, iOS 16+ / macOS 13+).
- **Import:** `import ChaiUI`.
- **UI Components:** `ChaiUparNeeche`, `ChaiAajuBaju`, `ChaiDabba`, `ChaiShabd`, `ChaiDabaao` (all native SwiftUI `View` types).
- **Lifecycle:** `AppJeevanNiyam` (`appShuruHua`, `appSaamneAaya`, `appPeecheGaya`, `appBandHua`, `memoryKamHai`).
- **Memory:** Native Swift **ARC** — use `kamzor` (`weak`) and `binaMalik` (`unowned`) in `.chai` classes to avoid retain cycles.
- **Concurrency:** `saath kaam` / `intezar` compile to native Swift `async` / `await`; `peecheChalaao` / `mukhyaMeinChalaao` use `DispatchQueue`.
- **Storage:** `rakhoData(key:value:)` / `laoData(key:)` use `UserDefaults.standard`.
- **Sample App:** [`samples/ios-chai-counter/`](../samples/ios-chai-counter/) — written 100% in `.chai`, run `./build.sh` to generate `build/Package.swift` for Xcode.

---

## 6. Android Deep Dive (`frameworks/android/chaiui/ChaiUI.kt`)

- **Format:** Native Kotlin & Jetpack Compose library (`package dev.chai.ui`).
- **Import:** `import dev.chai.ui.*`.
- **UI Components:** `ChaiUparNeeche` (`Column`), `ChaiAajuBaju` (`Row`), `ChaiDabba` (`Surface` + `Column`), `ChaiShabd` (`Text`), `ChaiDabaao` (Material 3 `Button`).
- **Lifecycle & Pub/Sub:** Identical `AppJeevanNiyam` and `ChaiPrasar<T>` APIs.
- **Storage:** `rakhoData(key, value)` / `laoData(key)` (ready to swap to `SharedPreferences` / DataStore).
- **Sample App:** [`samples/android-chai-counter/`](../samples/android-chai-counter/) — written 100% in `.chai`, run `./build.sh` to generate the full Gradle project (`settings.gradle.kts`, `app/build.gradle.kts`, `AndroidManifest.xml`, `MainActivity.kt`) for Android Studio.

---

## 7. Installing from GitHub Packages

Once `.github/workflows/publish-package.yml` publishes **`@shubhransh-gupta/chai-lang`**:

```bash
# Configure npm to resolve @shubhransh-gupta from GitHub Packages
echo "@shubhransh-gupta:registry=https://npm.pkg.github.com" >> ~/.npmrc

# Install Chai CLI + ChaiUI Web + ChaiServer
npm install @shubhransh-gupta/chai-lang
```

---

## 8. Chai 2040, Compile-Time `.md` & Performance Upgrades

| Feature | API / Command | Description |
| --- | --- | --- |
| **Compile-Time `.md`** | `chai md spec.md -t chai\|swift\|kotlin\|ir` | Deterministic Markdown → native compilation inside `chai-rs` (zero AI cost). |
| **Intent-First Invariants** | `niyamCheck(md, values)` | Validates `## Invariants` rules before shipping. |
| **Self-Healing Contracts** | `surakshitAdapter(payload, schema)` | Heals drifted API keys/types with a full `driftLog`. |
| **Time-Travel Debugging** | `chai_ishara_itihaas_ginti()` / `chai_ishara_peeche(slot, steps)` | Lock-free 64-slot ring buffer inside `chai-wasm` (zero heap). |
| **Energy-Aware Scheduler** | `urjaChalaao(task, opts)` | Routes `halka` / `bhaari` tasks by battery, charging & network. |
| **Distributed State** | `saanjhaModel({ name, fields })` | Generates `.chai` model, `ChaiServer` RPC, cache & SSE stream. |
| **Voice-to-`.md`** | `vaaniSeMd(transcript)` | Converts spoken Hinglish/English into a typed `.md` spec. |
| **Pooled `chaiserver-rs`** | `CHAI_WORKERS` + `keep-alive` | Bounded `ThreadPool`, HTTP/1.1 `keep-alive` & `TCP_NODELAY`. |

See full details in [`docs/CHAI_2040_FEATURES.md`](CHAI_2040_FEATURES.md) and [`docs/HINGLISH_API_MAP.md`](HINGLISH_API_MAP.md).

---

## 9. Rust SDK & Native FFI Ecosystem

Because **`chai-rs`**, **`chaiserver-rs`**, and **`chai-wasm`** are standard Rust crates, developers can integrate **any Rust crate from crates.io** or any C/C++ library over `extern "C"` FFI directly:

| Category | Standard Rust SDKs | How Chai Integrates |
| --- | --- | --- |
| **Databases & Cache** | `sqlx`, `rusqlite`, `diesel`, `redis` | Add to `chaiserver-rs/Cargo.toml` and expose via `rasta` / `bulao` (RPC) |
| **Networking & gRPC** | `tokio`, `reqwest`, `tonic`, `serde_json` | Power async I/O, binary RPC, and streaming `dhaar` endpoints |
| **Payments & Cloud** | `async-stripe`, `aws-sdk-*`, `jsonwebtoken`, `argon2` | Wrap inside Rust functions exposed to `.chai` via Hinglish API names |
| **AI / Local ML** | `ort` (ONNX Runtime), `candle-core`, `qdrant-client` | Runs on-device or edge alongside `urjaChalaao` scheduling |
| **Observability** | `tracing`, `opentelemetry` | Attach straight to `/ginti` and `X-Request-Id` middleware |
| **Mobile & Native FFI** | C ABI (`extern "C"`) | Compile shared Chai + SDK logic into `.xcframework` (iOS), `.so` (Android JNI), or `.wasm` (Web) |
