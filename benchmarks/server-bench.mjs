// Real HTTP throughput & tail-latency benchmark (req/sec, p50, p95, p99)
// Usage: node benchmarks/server-bench.mjs [requests] [concurrency]
import http from 'node:http';
import { ChaiServer } from '../frameworks/backend/chaiserver.js';

const TOTAL_REQUESTS = Number(process.argv[2] ?? 1000);
const CONCURRENCY = Number(process.argv[3] ?? 20);

const app = new ChaiServer({ port: 0 }).laao('/sehat', () => ({ status: 'badiya' }));
await app.chaluKaro();

const agent = new http.Agent({ keepAlive: true, maxSockets: CONCURRENCY });
const latencies = [];
let completed = 0;

function hitOnce() {
  return new Promise((resolve, reject) => {
    const start = process.hrtime.bigint();
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: app.port,
        path: '/sehat',
        method: 'GET',
        agent,
      },
      (res) => {
        res.resume();
        res.on('end', () => {
          const ms = Number(process.hrtime.bigint() - start) / 1e6;
          latencies.push(ms);
          resolve();
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

const t0 = process.hrtime.bigint();
const workers = Array.from({ length: CONCURRENCY }, async () => {
  while (true) {
    const idx = completed++;
    if (idx >= TOTAL_REQUESTS) break;
    await hitOnce();
  }
});

await Promise.all(workers);
const totalSec = Number(process.hrtime.bigint() - t0) / 1e9;
agent.destroy();
await app.bandKaro();

latencies.sort((a, b) => a - b);
const pct = (p) => latencies[Math.min(latencies.length - 1, Math.floor((p / 100) * latencies.length))].toFixed(2);

console.log(`=== ChaiServer Keep-Alive Benchmark ===`);
console.log(`Requests:    ${TOTAL_REQUESTS} (${CONCURRENCY} concurrent)`);
console.log(`Throughput:  ${Math.round(TOTAL_REQUESTS / totalSec)} req/sec`);
console.log(`p50 latency: ${pct(50)} ms`);
console.log(`p95 latency: ${pct(95)} ms`);
console.log(`p99 latency: ${pct(99)} ms`);
