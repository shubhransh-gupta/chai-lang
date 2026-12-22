// ChaiServer — Lightweight, zero-dependency, Hinglish backend framework for Chai
import http from 'node:http';
import crypto from 'node:crypto';
import { generateWithAnyLLM } from '../../src/agent/providers.js';

export class ChaiServer {
  constructor(options = {}) {
    this.port = options.port ?? 3000;
    this.host = options.host ?? '127.0.0.1';
    this.routes = [];
    this.rpcMethods = new Map();
    this.middlewares = [];
    this.server = null;
    this.ginti = { requests: 0, errors: 0, startedAt: Date.now() };
    this._rateBuckets = new Map();
  }

  /** Register a JSON-RPC 2.0 procedure */
  bulao(name, handler) {
    this.rpcMethods.set(name, handler);
    return this;
  }

  /** Mount the built-in JSON-RPC 2.0 endpoint (POST /rpc) */
  rpcChaluKaro(path = '/rpc') {
    return this.bhejo(path, async (req, res) => {
      const payload = req.body;
      if (!payload || payload.jsonrpc !== '2.0' || typeof payload.method !== 'string') {
        this._sendJSON(res, {
          jsonrpc: '2.0',
          error: { code: -32600, message: 'Galat JSON-RPC 2.0 request' },
          id: payload?.id ?? null,
        }, 400);
        return;
      }
      const fn = this.rpcMethods.get(payload.method);
      if (!fn) {
        this._sendJSON(res, {
          jsonrpc: '2.0',
          error: { code: -32601, message: `Kaam nahi mila: ${payload.method}` },
          id: payload.id ?? null,
        }, 404);
        return;
      }
      try {
        const result = await fn(payload.params ?? {}, req);
        return { jsonrpc: '2.0', result, id: payload.id ?? null };
      } catch (err) {
        this._sendJSON(res, {
          jsonrpc: '2.0',
          error: { code: -32000, message: err.message },
          id: payload.id ?? null,
        }, 500);
      }
    });
  }

  /** Built-in sliding-window rate limiter middleware */
  seemaaLagao({ max = 60, windowMs = 60_000 } = {}) {
    return this.pehle((req, res) => {
      const key = req.headers['x-forwarded-for'] ?? 'local';
      const now = Date.now();
      let bucket = this._rateBuckets.get(key);
      if (!bucket || now > bucket.resetAt) {
        bucket = { count: 0, resetAt: now + windowMs };
        this._rateBuckets.set(key, bucket);
      }
      bucket.count++;
      if (bucket.count > max) {
        this._sendJSON(res, { error: 'Bahut zyada requests — thoda ruk jao bhai!' }, 429);
        return false;
      }
      return true;
    });
  }

  /** Mount built-in metrics endpoint (default /ginti) */
  gintiChaluKaro(path = '/ginti') {
    return this.laao(path, () => ({
      chalteHueSeconds: Math.round((Date.now() - this.ginti.startedAt) / 1000),
      requests: this.ginti.requests,
      errors: this.ginti.errors,
      rpcKaam: Array.from(this.rpcMethods.keys()),
      raste: this.routes.length,
    }));
  }

  /** Register a Server-Sent Events (SSE) live stream endpoint */
  dhaar(path, handler) {
    return this.laao(path, async (req, res) => {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      const bhejoEvent = (event, data) => {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      };
      await handler(bhejoEvent, req, res);
      if (!res.writableEnded) res.end();
    });
  }

  /** Register middleware that runs before every route handler */
  pehle(fn) {
    this.middlewares.push(fn);
    return this;
  }

  /** Enable CORS headers cleanly */
  sabkoAllow(origin = '*') {
    return this.pehle((req, res) => {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.end();
        return false;
      }
      return true;
    });
  }

  /** Register a route with optional :param dynamic segments */
  rasta(method, pattern, handler) {
    const paramNames = [];
    const regexStr = pattern
      .replace(/\/+$/, '')
      .replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g, (_, name) => {
        paramNames.push(name);
        return '([^/]+)';
      });
    const regex = new RegExp(`^${regexStr || '/'}/?$`);
    this.routes.push({
      method: method.toUpperCase(),
      pattern,
      regex,
      paramNames,
      handler,
    });
    return this;
  }

  // Hinglish HTTP method helpers
  laao(pattern, handler) { return this.rasta('GET', pattern, handler); }
  bhejo(pattern, handler) { return this.rasta('POST', pattern, handler); }
  badloRasta(pattern, handler) { return this.rasta('PUT', pattern, handler); }
  hataao(pattern, handler) { return this.rasta('DELETE', pattern, handler); }

  /** Provider-agnostic LLM helper (Anthropic, OpenAI, OpenRouter, Gemini, Ollama/LM Studio) */
  async puchho(prompt, env = process.env) {
    const { provider, text } = await generateWithAnyLLM(String(prompt), env);
    return { provider, text: text ?? `[offline] ${prompt}` };
  }

  _applySecurityHeaders(res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
  }

  _sendJSON(res, data, status = 200) {
    if (res.writableEnded) return;
    res.statusCode = status;
    res.end(JSON.stringify(data));
  }

  async _readBody(req) {
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
      return null;
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString('utf8').trim();
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  }

  _matchRoute(method, pathname) {
    for (const r of this.routes) {
      if (r.method !== method) continue;
      const m = pathname.match(r.regex);
      if (m) {
        const params = {};
        r.paramNames.forEach((name, idx) => {
          params[name] = decodeURIComponent(m[idx + 1]);
        });
        return { route: r, params };
      }
    }
    return null;
  }

  chaluKaro() {
    return new Promise((resolve) => {
      this.server = http.createServer(async (rawReq, res) => {
        try {
          this.ginti.requests++;
          this._applySecurityHeaders(res);
          res.setHeader('X-Request-Id', crypto.randomUUID());
          const url = new URL(rawReq.url, `http://${this.host}:${this.port}`);
          const body = await this._readBody(rawReq);
          const req = {
            method: rawReq.method,
            path: url.pathname,
            query: Object.fromEntries(url.searchParams),
            headers: rawReq.headers,
            params: {},
            body,
          };

          for (const mw of this.middlewares) {
            const proceed = await mw(req, res);
            if (proceed === false || res.writableEnded) return;
          }

          const matched = this._matchRoute(req.method, req.path);
          if (!matched) {
            this._sendJSON(res, { error: 'Rasta nahi mila!', path: req.path }, 404);
            return;
          }
          req.params = matched.params;

          const result = await matched.route.handler(req, res);
          if (!res.writableEnded && result !== undefined) {
            this._sendJSON(res, result, 200);
          }
        } catch (err) {
          this.ginti.errors++;
          this._sendJSON(res, { error: 'Server galti', message: err.message }, 500);
        }
      });

      this.server.listen(this.port, this.host, () => {
        const addr = this.server.address();
        this.port = addr.port;
        resolve(this);
      });
    });
  }

  bandKaro() {
    return new Promise((resolve, reject) => {
      if (!this.server) return resolve();
      this.server.close((err) => (err ? reject(err) : resolve()));
    });
  }
}
