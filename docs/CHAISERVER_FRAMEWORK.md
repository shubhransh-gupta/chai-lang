# ChaiServer — Backend Framework

**ChaiServer** (`frameworks/backend/chaiserver.js`) is Chai's lightweight, zero-dependency, secure-by-default HTTP backend framework.

## Complete Platform Framework Coverage

| Platform | Framework | Location |
| --- | --- | --- |
| **iOS / macOS** | `ChaiUI` (Swift Package) | [`frameworks/apple/ChaiUI/`](../frameworks/apple/ChaiUI/) |
| **Android** | `ChaiUI` (Kotlin / Compose) | [`frameworks/android/chaiui/ChaiUI.kt`](../frameworks/android/chaiui/ChaiUI.kt) |
| **Web (Browser)** | `ChaiUI` (ES Module) | [`frameworks/web/chaiui.js`](../frameworks/web/chaiui.js) |
| **Backend (HTTP API)** | `ChaiServer` (Zero-dep Node) | [`frameworks/backend/chaiserver.js`](../frameworks/backend/chaiserver.js) |

## Quick Example

```js
import { ChaiServer } from './frameworks/backend/chaiserver.js';

const app = new ChaiServer({ port: 3000 }).sabkoAllow();

// Middleware (runs before every route)
app.pehle((req) => {
  console.log(`${req.method} ${req.path}`);
});

// Simple GET route
app.laao('/health', () => ({ status: 'ok', framework: 'ChaiServer' }));

// Dynamic route params
app.laao('/chai/:flavour', (req) => ({
  flavour: req.params.flavour,
  price: 20,
}));

// Provider-agnostic AI route (Anthropic, OpenAI, OpenRouter, Gemini, or local Ollama)
app.laao('/ask', async (req) => app.puchho(req.query.q ?? 'Ek line mein Chai!'));

await app.chaluKaro();
```

## API Reference

| Method | Description |
| --- | --- |
| `new ChaiServer({ port, host })` | Create a new server instance (defaults to `127.0.0.1:3000`) |
| `app.pehle(fn)` | Register middleware; return `false` to stop the pipeline |
| `app.sabkoAllow(origin)` | Enable CORS headers + automatic `OPTIONS` handling |
| `app.rasta(method, pattern, handler)` | Register a route with optional `:param` dynamic segments |
| `app.get / post / put / delete` | Shorthand HTTP method helpers |
| `app.puchho(prompt)` | Provider-agnostic LLM helper (auto-detects configured key or offline fallback) |
| `await app.chaluKaro()` | Start listening |
| `await app.bandKaro()` | Gracefully stop the server |
| `app.bulao(name, fn)` / `app.rpcChaluKaro('/rpc')` | Register & serve **JSON-RPC 2.0** procedures |
| `app.dhaar(path, (send) => ...)` | Live **Server-Sent Events (SSE)** streaming endpoint |
| `app.seemaaLagao({ max, windowMs })` | Built-in sliding-window rate limiter (`429`) |
| `app.gintiChaluKaro('/ginti')` | Built-in uptime, request count, error count & route stats |

## JSON-RPC 2.0 Example

```js
app.bulao('chai.bill', ({ cups = 1, price = 20 }) => ({
  cups,
  total: cups * price,
})).rpcChaluKaro('/rpc');
```

```bash
curl -X POST http://127.0.0.1:3000/rpc \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","method":"chai.bill","params":{"cups":3},"id":1}'
```

## API Feature Comparison Chart

| Capability | ChaiServer | Express | Fastify | Standalone RPC |
| --- | --- | --- | --- | --- |
| REST (`GET/POST/PUT/DELETE` + `:params`) | Built-in | Built-in | Built-in | Needs add-on |
| JSON-RPC 2.0 (`rpc` + `rpcChaluKaro`) | **Built-in** | Add-on | Add-on | Built-in |
| Live Streaming (SSE `stream`) | **Built-in** | Manual | Plugin | Stream RPC |
| Rate Limiting (`seemaaLagao`) | **Built-in** | Add-on | Plugin | Proxy/Add-on |
| Metrics (`/ginti`) | **Built-in** | Add-on | Plugin | Add-on |
| Request ID (`X-Request-Id`) | **Built-in** | Add-on | Built-in | Add-on |
| Security Headers (default) | **Built-in** | `helmet` | Plugin | Manual |
| Multi-Provider LLM (`puchho`) | **Built-in** | Manual | Manual | Manual |
| External npm dependencies | **0** | 30+ | 20+ | Varies |

## Built-in Security Headers

Every response automatically sets:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Content-Type: application/json; charset=utf-8`
