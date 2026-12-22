// Runnable ChaiServer backend demo (Pure Everyday Hinglish APIs)
// Run with: node examples/backend-framework-demo.mjs
import { ChaiServer } from '../frameworks/backend/chaiserver.js';

const app = new ChaiServer({ port: 3000 })
  .sabkoAllow()
  .seemaaLagao({ max: 60, windowMs: 60_000 })
  .gintiChaluKaro('/ginti');

app.pehle((req) => {
  console.log(`[ChaiServer] ${req.method} ${req.path}`);
});

app.laao('/sehat', () => ({ status: 'badiya', framework: 'ChaiServer' }));

app.laao('/chai/:flavour', (req) => ({
  flavour: req.params.flavour,
  daam: 20,
  status: 'garma-garam',
}));

app.bulao('chai.hisaab', ({ cups = 1, daam = 20 }) => ({
  cups,
  kul: cups * daam,
})).rpcChaluKaro('/rpc');

app.dhaar('/taaza', async (bhejoEvent) => {
  bhejoEvent('update', { kadam: 'ubal rahi hai' });
  bhejoEvent('update', { kadam: 'ready hai!' });
});

app.laao('/ask', async (req) => {
  const sawal = req.query.q ?? 'Ek line mein Masala Chai describe karo';
  return app.puchho(sawal);
});

await app.chaluKaro();
console.log(`ChaiServer chal raha hai: http://127.0.0.1:${app.port}`);
