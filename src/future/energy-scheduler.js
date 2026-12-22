// Feature 4: Energy-Aware & Edge-Native Task Scheduler (Hinglish API: urjaChalaao)
// Chooses the best execution target based on task weight ('halka' | 'bhaari') and device state.

export function chooseTarget({ weight = 'halka', batteryPct = 100, charging = false, online = true } = {}) {
  const w = String(weight).toLowerCase();
  if (w === 'halka') {
    return 'on-device';
  }
  // Heavy ('bhaari') work adapts to battery, charging, and network state
  if (charging && batteryPct >= 20) {
    return 'on-device-npu';
  }
  if (batteryPct < 20 && online) {
    return 'edge-server';
  }
  if (batteryPct < 15 && !online) {
    return 'defer-charging';
  }
  return 'peeche-thread';
}

export async function urjaChalaao(task, options = {}) {
  const target = chooseTarget(options);
  if (target === 'defer-charging') {
    return { target, deferred: true, result: null };
  }
  const result = await task(target);
  return { target, deferred: false, result };
}
