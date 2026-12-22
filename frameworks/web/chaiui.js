// ChaiUI for Web (Zero-dependency ES Module — Pure Everyday Hinglish APIs)
// Parity with Apple (frameworks/apple/ChaiUI) and Android (frameworks/android/chaiui/ChaiUI.kt)

// --- 1. App Jeevan (Browser Lifecycle) ---
export function jeevanJodo(delegate = {}) {
  if (typeof delegate.appShuruHua === 'function') delegate.appShuruHua();
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        delegate.appPeecheGaya?.();
      } else {
        delegate.appSaamneAaya?.();
      }
    });
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', () => delegate.appBandHua?.());
  }
}

// --- 2. ChaiPrasar (Multi-Subscriber Pub/Sub) ---
export class ChaiPrasar {
  constructor() {
    this._sunneWale = [];
  }
  suno(handler) {
    this._sunneWale.push(handler);
  }
  bhejo(value) {
    for (const sub of this._sunneWale) sub(value);
  }
  sunneWaleGinti() {
    return this._sunneWale.length;
  }
}

// --- 3. Threading / Async Helpers ---
export function peecheChalaao(kaam) {
  queueMicrotask(kaam);
}

export function mukhyaMeinChalaao(kaam) {
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(kaam);
  } else {
    queueMicrotask(kaam);
  }
}

// --- 4. Local Key-Value Storage (localStorage with in-memory fallback) ---
const _memStore = new Map();

export function rakhoData(key, value) {
  const str = String(value);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(key, str);
  } else {
    _memStore.set(key, str);
  }
}

export function laoData(key) {
  if (typeof localStorage !== 'undefined') {
    return localStorage.getItem(key);
  }
  return _memStore.get(key) ?? null;
}

// --- 5. Declarative UI Components (HTML DOM) ---
export function ChaiUparNeeche(children = [], spacing = 12) {
  const el = document.createElement('div');
  el.style.display = 'flex';
  el.style.flexDirection = 'column';
  el.style.gap = `${spacing}px`;
  el.style.alignItems = 'center';
  children.filter(Boolean).forEach((c) => el.appendChild(c));
  return el;
}

export function ChaiAajuBaju(children = [], spacing = 12) {
  const el = document.createElement('div');
  el.style.display = 'flex';
  el.style.flexDirection = 'row';
  el.style.gap = `${spacing}px`;
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  children.filter(Boolean).forEach((c) => el.appendChild(c));
  return el;
}

export function ChaiDabba(children = []) {
  const el = document.createElement('div');
  el.style.padding = '20px';
  el.style.borderRadius = '14px';
  el.style.background = '#1e1510';
  el.style.border = '1px solid rgba(244, 189, 130, 0.16)';
  el.style.display = 'flex';
  el.style.flexDirection = 'column';
  el.style.gap = '12px';
  el.style.color = '#fff4e6';
  children.filter(Boolean).forEach((c) => el.appendChild(c));
  return el;
}

export function ChaiShabd(value) {
  const el = document.createElement('p');
  el.textContent = String(value);
  el.style.margin = '0';
  el.style.fontSize = '16px';
  el.style.color = '#f7efe6';
  return el;
}

export function ChaiDabaao(label, onClick) {
  const btn = document.createElement('button');
  btn.textContent = String(label);
  btn.style.padding = '10px 20px';
  btn.style.borderRadius = '10px';
  btn.style.border = 'none';
  btn.style.background = '#e07b39';
  btn.style.color = '#140e0a';
  btn.style.fontWeight = '600';
  btn.style.cursor = 'pointer';
  btn.addEventListener('click', onClick);
  return btn;
}
