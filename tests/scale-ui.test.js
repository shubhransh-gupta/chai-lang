import test from 'node:test';
import assert from 'node:assert/strict';
import { ChaiYatra } from '../frameworks/web/chaiui.js';
import { drishyaBanao } from '../frameworks/web/chaidrishya.js';

test('ChaiYatra handles navigation stack push (aage), pop (peeche) & listeners (suno)', () => {
  const nav = new ChaiYatra('home');
  const seen = [];
  nav.suno((screen) => seen.push(screen));

  assert.equal(nav.abhi(), 'home');
  assert.equal(nav.gahrai(), 1);

  nav.aage('menu');
  nav.aage('checkout');
  assert.equal(nav.abhi(), 'checkout');
  assert.equal(nav.gahrai(), 3);

  assert.equal(nav.peeche(), 'menu');
  assert.equal(nav.peeche(), 'home');
  assert.equal(nav.peeche(), 'home'); // stays at root
  assert.deepEqual(seen, ['menu', 'checkout', 'menu', 'home']);
});

test('ChaiDrishya builds 3D scene graph, rotates shapes & runs headless cleanly', () => {
  const scene = drishyaBanao({ width: 1024, height: 640 })
    .cameraRakho({ x: 0, y: 3, z: 8, fov: 55 })
    .prakashJodo({ type: 'directional', intensity: 1.5 });

  scene.aakaarJodo({ id: 'cup', shape: 'cylinder', color: '#e07b39' });
  assert.equal(scene.ghoomao('cup', { ry: 0.5 }), true);
  assert.equal(scene.ghoomao('missing', { rx: 1 }), false);

  const info = scene.chaluDrishya(null);
  assert.equal(info.mode, 'headless');
  assert.equal(info.objects, 1);
  assert.equal(info.lights, 1);
  scene.bandDrishya();
});
