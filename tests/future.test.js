import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractInvariants,
  niyamCheck,
  surakshitAdapter,
  chooseTarget,
  urjaChalaao,
  saanjhaModel,
  vaaniSeMd,
} from '../src/future/index.js';

test('Feature 1: niyamCheck proves valid invariants and catches violations', () => {
  const md = `
# Chai Wallet
## Invariants
- balance >= 0
- cups > 0
- naam != ""
`;
  assert.equal(extractInvariants(md).length, 3);

  const ok = niyamCheck(md, { balance: 100, cups: 2, naam: 'Aarav' });
  assert.equal(ok.ok, true);
  assert.equal(ok.violations.length, 0);

  const bad = niyamCheck(md, { balance: -10, cups: 0, naam: '' });
  assert.equal(bad.ok, false);
  assert.equal(bad.violations.length, 3);

  const missing = niyamCheck(md, { balance: 50 });
  assert.equal(missing.ok, false);
  assert.equal(missing.violations.length, 2);
});

test('Feature 2: surakshitAdapter heals drifted API payloads safely', () => {
  const drifted = { user_name: 'Priya', total_cups: '5', is_vip: 'sahi' };
  const schema = {
    naam: { type: 'Text', aliases: ['user_name'] },
    cups: { type: 'Int', aliases: ['total_cups'] },
    vip: { type: 'Bool', aliases: ['is_vip'] },
    city: { type: 'Text', default: 'Bengaluru' },
  };
  const res = surakshitAdapter(drifted, schema);
  assert.equal(res.healed, true);
  assert.deepEqual(res.data, { naam: 'Priya', cups: 5, vip: true, city: 'Bengaluru' });
  assert.ok(res.driftLog.some((d) => d.kind === 'renamed' && d.from === 'user_name'));
  assert.ok(res.driftLog.some((d) => d.kind === 'coerced' && d.field === 'cups'));
  assert.ok(res.driftLog.some((d) => d.kind === 'missing' && d.field === 'city'));
});

test('Feature 4: urjaChalaao routes tasks by weight, battery, charging & network', async () => {
  assert.equal(chooseTarget({ weight: 'halka', batteryPct: 5 }), 'on-device');
  assert.equal(chooseTarget({ weight: 'bhaari', batteryPct: 80, charging: true }), 'on-device-npu');
  assert.equal(chooseTarget({ weight: 'bhaari', batteryPct: 12, online: true }), 'edge-server');
  assert.equal(chooseTarget({ weight: 'bhaari', batteryPct: 10, online: false }), 'defer-charging');
  assert.equal(chooseTarget({ weight: 'bhaari', batteryPct: 50, online: true }), 'peeche-thread');

  const deferred = await urjaChalaao(() => 123, { weight: 'bhaari', batteryPct: 10, online: false });
  assert.equal(deferred.deferred, true);
  assert.equal(deferred.result, null);

  const ran = await urjaChalaao((target) => `ran:${target}`, { weight: 'halka' });
  assert.equal(ran.deferred, false);
  assert.equal(ran.result, 'ran:on-device');
});

test('Feature 5: saanjhaModel generates .chai model, RPC, cache & SSE stream', () => {
  const out = saanjhaModel({
    name: 'ChaiOrder',
    fields: [
      { name: 'flavour', type: 'Text', default: 'Masala' },
      { name: 'cups', type: 'Int', default: 1 },
    ],
  });
  assert.match(out.chai, /model ChaiOrder/);
  assert.match(out.chai, /badlo flavour: Text = "Masala"/);
  assert.match(out.rpc, /app\.bulao\('chaiorder\.rakho'/);
  assert.match(out.rpc, /rakhoData/);
  assert.match(out.stream, /app\.dhaar\('\/chaiorder\/dhaar'/);
});

test('Feature 6: vaaniSeMd converts spoken Hinglish into valid Markdown spec', () => {
  const spec = vaaniSeMd('ek ui screen banao Chai Order with naam text aur cups int action Order Now');
  assert.match(spec, /classification: ui/);
  assert.match(spec, /title: Chai Order/);
  assert.match(spec, /- naam: Text/);
  assert.match(spec, /- cups: Int/);
  assert.match(spec, /- Order Now/);
});
