// ChaiServer — Lightweight, zero-dependency, secure-by-default backend framework for Chai
import http from 'node:http';
import { generateWithAnyLLM } from '../../src/agent/providers.js';

export class ChaiServer {
  constructor(options = {}) {
    this.port = options.port ?? 3000;
    this.host = options.host ?? '127.0.0.1';
    this.routes = [];
    this.middlewares = [];
    this.server = null;
  }

  /** Register middleware that runs before every route handler */
  pehle(fn) {
    this.middlewares.push(fn);
    return this;
  }

  /** Enable CORS headers cleanly */
  cors(origin = '*') {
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

  get(pattern, handler) { return this.rasta('GET', pattern, handler); }
  post(pattern, handler) { return this.rasta('POST', pattern, handler); }
  put(pattern, handler) { return this.rasta('PUT', pattern, handler); }
  delete(pattern, handler) { return this.rasta('DELETE', pattern, handler); }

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
          this._applySecurityHeaders(res);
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
          this._sendJSON(res, { error: 'Server error', message: err.message }, 500);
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
