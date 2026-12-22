// ChaiUI for Web (Zero-dependency ES Module — Pure Everyday Hinglish APIs)
// Parity with Apple (frameworks/apple/ChaiUI) and Android (frameworks/android/chaiui/ChaiUI.kt)
export * from './chaiui-kit.js';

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

// --- 6. Large-Scale Commerce & App APIs (Swiggy / Zomato / DoorDash / MakeMyTrip) ---

/** Windowed lazy list (ChaiSoochi) — renders only the visible slice for 500+ items */
export function ChaiSoochi(items = [], renderItem, { height = 420, windowSize = 16 } = {}) {
  const wrap = document.createElement('div');
  wrap.style.maxHeight = `${height}px`;
  wrap.style.overflowY = 'auto';
  wrap.style.display = 'flex';
  wrap.style.flexDirection = 'column';
  wrap.style.gap = '10px';
  wrap.style.width = '100%';

  let loaded = Math.min(items.length, windowSize);
  const paintMore = () => {
    while (wrap.childElementCount < loaded) {
      const idx = wrap.childElementCount;
      wrap.appendChild(renderItem(items[idx], idx));
    }
  };
  paintMore();

  wrap.addEventListener('scroll', () => {
    if (wrap.scrollTop + wrap.clientHeight >= wrap.scrollHeight - 80 && loaded < items.length) {
      loaded = Math.min(items.length, loaded + windowSize);
      paintMore();
    }
  });
  return wrap;
}

/** Lazy-loaded image (ChaiTasveer) with smooth fallback */
export function ChaiTasveer(src, alt = '', { width = '100%', radius = 12 } = {}) {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.style.width = typeof width === 'number' ? `${width}px` : width;
  img.style.borderRadius = `${radius}px`;
  img.style.objectFit = 'cover';
  return img;
}

/** Tab bar (ChaiTabBaar) — switches cleanly between app sections */
export function ChaiTabBaar(tabs = [], onSelect = () => {}) {
  const bar = document.createElement('div');
  bar.style.display = 'flex';
  bar.style.gap = '8px';
  bar.style.padding = '8px';
  bar.style.background = '#1e1510';
  bar.style.borderRadius = '12px';
  bar.style.border = '1px solid rgba(244, 189, 130, 0.14)';

  tabs.forEach((tab, idx) => {
    const label = typeof tab === 'string' ? tab : tab.label;
    const id = typeof tab === 'string' ? tab : tab.id;
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.style.flex = '1';
    btn.style.padding = '8px 14px';
    btn.style.border = 'none';
    btn.style.borderRadius = '8px';
    btn.style.cursor = 'pointer';
    btn.style.fontWeight = '600';
    btn.style.background = idx === 0 ? '#e07b39' : 'transparent';
    btn.style.color = idx === 0 ? '#140e0a' : '#b8a390';
    btn.addEventListener('click', () => {
      [...bar.children].forEach((c) => {
        c.style.background = 'transparent';
        c.style.color = '#b8a390';
      });
      btn.style.background = '#e07b39';
      btn.style.color = '#140e0a';
      onSelect(id, idx);
    });
    bar.appendChild(btn);
  });
  return bar;
}

/** Bottom / modal sheet (ChaiSheet) */
export function ChaiSheet(content, { open = false, onClose = () => {} } = {}) {
  const overlay = document.createElement('div');
  overlay.style.position = 'fixed';
  overlay.style.inset = '0';
  overlay.style.background = 'rgba(0,0,0,0.6)';
  overlay.style.display = open ? 'flex' : 'none';
  overlay.style.alignItems = 'flex-end';
  overlay.style.justifyContent = 'center';
  overlay.style.zIndex = '999';

  const panel = ChaiDabba([content]);
  panel.style.width = 'min(520px, 100%)';
  panel.style.borderBottomLeftRadius = '0';
  panel.style.borderBottomRightRadius = '0';
  overlay.appendChild(panel);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      overlay.style.display = 'none';
      onClose();
    }
  });
  return overlay;
}

/** Map / live rider tracking slot (ChaiNaksha) — drop-in hook for MapKit / Google Maps / Mapbox */
export function ChaiNaksha({ lat = 12.9716, lng = 77.5946, label = 'Live Location' } = {}) {
  const box = ChaiDabba([
    ChaiShabd(`📍 ${label}`),
    ChaiShabd(`Lat: ${Number(lat).toFixed(4)} • Lng: ${Number(lng).toFixed(4)}`),
  ]);
  box.dataset.chaiNaksha = 'true';
  box.dataset.lat = String(lat);
  box.dataset.lng = String(lng);
  return box;
}

/** Lightweight Navigation Stack Router (ChaiYatra) */
export class ChaiYatra {
  constructor(initial = 'home') {
    this._stack = [initial];
    this._listeners = [];
  }
  aage(screen, params = {}) {
    this._stack.push(typeof params === 'object' && Object.keys(params).length ? { screen, params } : screen);
    this._notify();
  }
  peeche() {
    if (this._stack.length > 1) {
      this._stack.pop();
      this._notify();
    }
    return this.abhi();
  }
  abhi() {
    return this._stack[this._stack.length - 1];
  }
  gahrai() {
    return this._stack.length;
  }
  suno(fn) {
    this._listeners.push(fn);
  }
  _notify() {
    const current = this.abhi();
    for (const fn of this._listeners) fn(current, [...this._stack]);
  }
}
