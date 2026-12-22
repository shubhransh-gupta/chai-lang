// Runnable ChaiServer backend demo
// Run with: node examples/backend-framework-demo.mjs
import { ChaiServer } from '../frameworks/backend/chaiserver.js';

const app = new ChaiServer({ port: 3000 }).cors();

app.pehle((req) => {
  console.log(`[ChaiServer] ${req.method} ${req.path}`);
});

app.get('/health', () => ({ status: 'ok', framework: 'ChaiServer' }));

app.get('/chai/:flavour', (req) => ({
  flavour: req.params.flavour,
  price: 20,
  status: 'garma-garam',
}));

app.get('/ask', async (req) => {
  const prompt = req.query.q ?? 'Ek line mein Masala Chai describe karo';
  return app.puchho(prompt);
});

await app.chaluKaro();
console.log(`ChaiServer chal raha hai: http://127.0.0.1:${app.port}`);
