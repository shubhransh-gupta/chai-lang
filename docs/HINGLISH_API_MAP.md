# Chai Pure Hinglish API Naming Map

Chai's core USP is **everyday Hinglish everywhere** — not just in syntax keywords, but across every UI, lifecycle, backend, RPC, and WebAssembly API.

## 1. `ChaiUI` (iOS, Android & Web)

| Previous (English) | New (Pure Hinglish) | Meaning |
| --- | --- | --- |
| `AppLifecycleDelegate` | `AppJeevanNiyam` | App lifecycle protocol / interface |
| `registerAppLifecycle` | `jeevanJodo` | Register browser lifecycle listener |
| `appActiveHua` | `appSaamneAaya` | App entered foreground |
| `appBackgroundGaya` | `appPeecheGaya` | App moved to background |
| `ChaiPublisher` | `ChaiPrasar` | Multi-subscriber Pub/Sub broadcaster |
| `subscriberCount` | `sunneWaleGinti` | Active subscriber count |
| `backgroundMein` | `peecheChalaao` | Run work on background queue/thread |
| `mainMein` | `mukhyaMeinChalaao` | Dispatch back to main / UI thread |
| `ChaiCard` | `ChaiDabba` | Card container |
| `ChaiText` | `ChaiShabd` | Text element |
| `ChaiButton` | `ChaiDabaao` | Action button |
| `ChaiUparNeeche` | `ChaiUparNeeche` | Vertical stack |
| `ChaiAajuBaju` | `ChaiAajuBaju` | Horizontal row |
| `rakhoData` / `laoData` | `rakhoData` / `laoData` | Save / load local key-value data |

## 2. `ChaiServer` (Backend HTTP & RPC)

| Previous (English) | New (Pure Hinglish) | Meaning |
| --- | --- | --- |
| `rpc(name, fn)` | `bulao(name, fn)` | Register JSON-RPC 2.0 procedure |
| `enableRPC('/rpc')` | `rpcChaluKaro('/rpc')` | Mount JSON-RPC 2.0 endpoint |
| `rateLimit({ max, windowMs })` | `seemaaLagao({ max, windowMs })` | Sliding-window rate limiter (`429`) |
| `enableMetrics('/metrics')` | `gintiChaluKaro('/ginti')` | Built-in server metrics endpoint |
| `stream(path, fn)` | `dhaar(path, fn)` | Live Server-Sent Events (SSE) stream |
| `cors(origin)` | `sabkoAllow(origin)` | Enable CORS headers |
| `get` / `post` / `put` / `delete` | `laao` / `bhejo` / `badloRasta` / `hataao` | HTTP method shortcuts |
| `pehle` / `rasta` / `puchho` / `chaluKaro` / `bandKaro` | *(already Hinglish)* | Middleware, route, LLM, start, stop |

## 3. `chai-wasm` (WebAssembly Engine)

| Previous (English) | New (Pure Hinglish) | Meaning |
| --- | --- | --- |
| `chai_bill` | `chai_hisaab` | Compute bill |
| `chai_fib` | `chai_shreni` | Iterative Fibonacci |
| `chai_signal_get` | `chai_ishara_lo` | Read reactive `ChaiIshara` slot |
| `chai_signal_set` | `chai_ishara_rakho` | Write reactive `ChaiIshara` slot |
