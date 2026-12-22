// ChaiUI Complete Kit — Forms, Pickers, Feedback, Navigation, Layout & Commerce Widgets
// Zero-dependency ES Module, pure everyday Hinglish naming.

const mk = (tag, style = {}) => {
  const el = document.createElement(tag);
  Object.assign(el.style, style);
  return el;
};

// --- 1. Forms & Pickers ---
export function ChaiInput({ placeholder = 'Likho...', value = '', type = 'text', onInput = () => {} } = {}) {
  const el = mk('input', {
    padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(244,189,130,0.2)',
    background: '#140e0a', color: '#f7efe6', fontSize: '14px', width: '100%',
  });
  el.type = type; el.placeholder = placeholder; el.value = value;
  el.addEventListener('input', (e) => onInput(e.target.value));
  return el;
}

export function ChaiSearch({ placeholder = 'Khojo...', onSearch = () => {} } = {}) {
  return ChaiInput({ placeholder, type: 'search', onInput: onSearch });
}

export function ChaiCheck({ label = '', checked = false, onChange = () => {} } = {}) {
  const wrap = mk('label', { display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#f7efe6' });
  const cb = mk('input'); cb.type = 'checkbox'; cb.checked = checked;
  cb.addEventListener('change', (e) => onChange(e.target.checked));
  wrap.append(cb, document.createTextNode(label));
  return wrap;
}

export function ChaiSwitch({ label = '', checked = false, onChange = () => {} } = {}) {
  return ChaiCheck({ label, checked, onChange });
}

export function ChaiRadio({ name = 'chai-radio', options = [], value = null, onChange = () => {} } = {}) {
  const wrap = mk('div', { display: 'flex', flexDirection: 'column', gap: '6px' });
  options.forEach((opt) => {
    const label = typeof opt === 'string' ? opt : opt.label;
    const val = typeof opt === 'string' ? opt : opt.value;
    const row = mk('label', { display: 'flex', alignItems: 'center', gap: '8px', color: '#f7efe6', cursor: 'pointer' });
    const r = mk('input'); r.type = 'radio'; r.name = name; r.value = val; r.checked = val === value;
    r.addEventListener('change', () => onChange(val));
    row.append(r, document.createTextNode(label));
    wrap.appendChild(row);
  });
  return wrap;
}

export function ChaiChuno({ options = [], value = '', onChange = () => {} } = {}) {
  const sel = mk('select', {
    padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(244,189,130,0.2)',
    background: '#140e0a', color: '#f7efe6', fontSize: '14px',
  });
  options.forEach((opt) => {
    const o = mk('option');
    o.value = typeof opt === 'string' ? opt : opt.value;
    o.textContent = typeof opt === 'string' ? opt : opt.label;
    if (o.value === value) o.selected = true;
    sel.appendChild(o);
  });
  sel.addEventListener('change', (e) => onChange(e.target.value));
  return sel;
}

export function ChaiSlider({ min = 0, max = 100, value = 50, onInput = () => {} } = {}) {
  const el = mk('input', { width: '100%', accentColor: '#e07b39' });
  el.type = 'range'; el.min = String(min); el.max = String(max); el.value = String(value);
  el.addEventListener('input', (e) => onInput(Number(e.target.value)));
  return el;
}

export function ChaiTaareekh({ value = '', onChange = () => {} } = {}) {
  return ChaiInput({ type: 'date', value, onInput: onChange });
}

export function ChaiSamay({ value = '', onChange = () => {} } = {}) {
  return ChaiInput({ type: 'time', value, onInput: onChange });
}

// --- 2. Commerce & Interactive Widgets ---
export function ChaiStepper({ value = 0, min = 0, max = 99, onChange = () => {} } = {}) {
  let count = value;
  const wrap = mk('div', { display: 'inline-flex', alignItems: 'center', gap: '10px', background: '#1e1510', padding: '4px 8px', borderRadius: '10px' });
  const minus = mk('button', { background: '#e07b39', color: '#140e0a', border: 'none', borderRadius: '6px', width: '28px', height: '28px', cursor: 'pointer', fontWeight: '700' });
  const label = mk('span', { color: '#fff4e6', minWidth: '24px', textAlign: 'center', fontWeight: '600' });
  const plus = mk('button', { background: '#e07b39', color: '#140e0a', border: 'none', borderRadius: '6px', width: '28px', height: '28px', cursor: 'pointer', fontWeight: '700' });
  minus.textContent = '-'; label.textContent = String(count); plus.textContent = '+';
  minus.onclick = () => { if (count > min) { count--; label.textContent = String(count); onChange(count); } };
  plus.onclick = () => { if (count < max) { count++; label.textContent = String(count); onChange(count); } };
  wrap.append(minus, label, plus);
  return wrap;
}

export function ChaiRating({ value = 0, max = 5, onChange = () => {} } = {}) {
  const wrap = mk('div', { display: 'inline-flex', gap: '4px' });
  for (let i = 1; i <= max; i++) {
    const s = mk('button', { background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: i <= value ? '#d4a359' : '#524337' });
    s.textContent = '★';
    s.onclick = () => onChange(i);
    wrap.appendChild(s);
  }
  return wrap;
}

// --- 3. Feedback & Overlays ---
export function ChaiToast(message, { durationMs = 3000 } = {}) {
  const el = mk('div', {
    position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
    background: '#1e1510', color: '#fff4e6', border: '1px solid #e07b39',
    padding: '10px 18px', borderRadius: '10px', zIndex: '1000', fontSize: '14px',
  });
  el.textContent = String(message);
  if (typeof document !== 'undefined' && document.body) {
    document.body.appendChild(el);
    if (durationMs > 0) setTimeout(() => el.remove(), durationMs);
  }
  return el;
}

export function ChaiDialog({ title = '', message = '', okLabel = 'Theek hai', cancelLabel = 'Radd karo', onOk = () => {}, onCancel = () => {} } = {}) {
  const overlay = mk('div', {
    position: 'fixed', inset: '0', background: 'rgba(0,0,0,0.65)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: '1000',
  });
  const box = mk('div', { background: '#1e1510', color: '#f7efe6', padding: '24px', borderRadius: '14px', width: 'min(420px, 92%)' });
  const h = mk('h3', { marginBottom: '8px', color: '#fff4e6' }); h.textContent = title;
  const p = mk('p', { marginBottom: '16px', color: '#b8a390' }); p.textContent = message;
  const row = mk('div', { display: 'flex', gap: '10px', justifyContent: 'flex-end' });
  const cancel = mk('button', { padding: '8px 14px', borderRadius: '8px', border: '1px solid rgba(244,189,130,0.2)', background: 'transparent', color: '#f7efe6', cursor: 'pointer' });
  const ok = mk('button', { padding: '8px 14px', borderRadius: '8px', border: 'none', background: '#e07b39', color: '#140e0a', fontWeight: '600', cursor: 'pointer' });
  cancel.textContent = cancelLabel; ok.textContent = okLabel;
  cancel.onclick = () => { overlay.remove(); onCancel(); };
  ok.onclick = () => { overlay.remove(); onOk(); };
  row.append(cancel, ok); box.append(h, p, row); overlay.appendChild(box);
  return overlay;
}

export function ChaiTooltip(child, text) {
  const wrap = mk('span');
  wrap.title = String(text);
  wrap.appendChild(child);
  return wrap;
}

export function ChaiSpinner(size = 24) {
  const el = mk('div', {
    width: `${size}px`, height: `${size}px`, borderRadius: '50%',
    border: '3px solid rgba(224,123,57,0.25)', borderTopColor: '#e07b39',
  });
  el.setAttribute('role', 'status');
  return el;
}

export function ChaiProgress({ value = 0, max = 100 } = {}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const track = mk('div', { width: '100%', height: '8px', borderRadius: '999px', background: '#261b14', overflow: 'hidden' });
  const bar = mk('div', { width: `${pct}%`, height: '100%', background: '#e07b39' });
  track.appendChild(bar);
  return track;
}

export function ChaiSkeleton({ lines = 3 } = {}) {
  const wrap = mk('div', { display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' });
  for (let i = 0; i < lines; i++) {
    wrap.appendChild(mk('div', { height: '14px', borderRadius: '6px', background: 'rgba(244,189,130,0.12)', width: i === lines - 1 ? '65%' : '100%' }));
  }
  return wrap;
}

export function ChaiKhaali({ title = 'Kuch nahi mila', subtitle = '' } = {}) {
  const wrap = mk('div', { textAlign: 'center', padding: '28px', color: '#b8a390' });
  const h = mk('h4', { color: '#fff4e6', marginBottom: '6px' }); h.textContent = title;
  const p = mk('p'); p.textContent = subtitle;
  wrap.append(h, p);
  return wrap;
}

// --- 4. Navigation & Layout ---
export function ChaiDrawer(content, { open = false } = {}) {
  const panel = mk('aside', {
    position: 'fixed', top: '0', left: '0', height: '100vh', width: '280px',
    background: '#1e1510', borderRight: '1px solid rgba(244,189,130,0.14)',
    padding: '20px', display: open ? 'block' : 'none', zIndex: '998',
  });
  panel.appendChild(content);
  return panel;
}

export function ChaiBreadcrumbs(items = []) {
  const nav = mk('nav', { display: 'flex', gap: '8px', fontSize: '13px', color: '#b8a390' });
  items.forEach((item, i) => {
    const s = mk('span'); s.textContent = i < items.length - 1 ? `${item} /` : item;
    nav.appendChild(s);
  });
  return nav;
}

export function ChaiPagination({ page = 1, totalPages = 1, onChange = () => {} } = {}) {
  const wrap = mk('div', { display: 'inline-flex', gap: '8px', alignItems: 'center' });
  const prev = mk('button', { padding: '6px 12px', borderRadius: '8px', background: '#1e1510', color: '#f7efe6', border: '1px solid rgba(244,189,130,0.2)', cursor: 'pointer' });
  const info = mk('span', { color: '#b8a390', fontSize: '13px' });
  const next = mk('button', { padding: '6px 12px', borderRadius: '8px', background: '#1e1510', color: '#f7efe6', border: '1px solid rgba(244,189,130,0.2)', cursor: 'pointer' });
  prev.textContent = 'Peeche'; info.textContent = `${page} / ${totalPages}`; next.textContent = 'Aage';
  prev.onclick = () => { if (page > 1) onChange(page - 1); };
  next.onclick = () => { if (page < totalPages) onChange(page + 1); };
  wrap.append(prev, info, next);
  return wrap;
}

export function ChaiDivider() {
  return mk('hr', { width: '100%', border: 'none', borderTop: '1px solid rgba(244,189,130,0.14)', margin: '8px 0' });
}

export function ChaiSpacer(size = 16) {
  return mk('div', { height: `${size}px`, width: `${size}px`, flexShrink: '0' });
}

export function ChaiScroll(children = [], maxHeight = 400) {
  const el = mk('div', { maxHeight: `${maxHeight}px`, overflowY: 'auto', width: '100%' });
  children.filter(Boolean).forEach((c) => el.appendChild(c));
  return el;
}

export function ChaiGrid(children = [], { minCol = 240, gap = 16 } = {}) {
  const el = mk('div', { display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${minCol}px, 1fr))`, gap: `${gap}px`, width: '100%' });
  children.filter(Boolean).forEach((c) => el.appendChild(c));
  return el;
}

export function ChaiFab(label = '+', onClick = () => {}) {
  const btn = mk('button', {
    position: 'fixed', right: '24px', bottom: '24px', width: '56px', height: '56px',
    borderRadius: '50%', border: 'none', background: '#e07b39', color: '#140e0a',
    fontSize: '24px', fontWeight: '700', cursor: 'pointer', zIndex: '995',
  });
  btn.textContent = label;
  btn.onclick = onClick;
  return btn;
}

// --- 5. Data Display ---
export function ChaiBadge(text, color = '#d4a359') {
  const el = mk('span', { display: 'inline-block', padding: '2px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '600', color: '#140e0a', background: color });
  el.textContent = String(text);
  return el;
}

export function ChaiChip(label, { active = false, onClick = () => {} } = {}) {
  const btn = mk('button', {
    padding: '6px 14px', borderRadius: '999px', fontSize: '13px', cursor: 'pointer',
    border: '1px solid rgba(244,189,130,0.2)',
    background: active ? '#e07b39' : '#1e1510',
    color: active ? '#140e0a' : '#f7efe6',
  });
  btn.textContent = label;
  btn.onclick = onClick;
  return btn;
}

export function ChaiAvatar(name = 'C', size = 40) {
  const initials = String(name).trim().split(/\s+/).map((w) => w[0]?.toUpperCase() ?? '').slice(0, 2).join('');
  const el = mk('div', {
    width: `${size}px`, height: `${size}px`, borderRadius: '50%', background: '#e07b39',
    color: '#140e0a', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700',
  });
  el.textContent = initials || 'C';
  return el;
}

export function ChaiAccordion(title, content) {
  const det = mk('details', { background: '#1e1510', borderRadius: '10px', padding: '12px 16px', color: '#f7efe6', border: '1px solid rgba(244,189,130,0.14)' });
  const sum = mk('summary', { cursor: 'pointer', fontWeight: '600' }); sum.textContent = title;
  det.append(sum, content);
  return det;
}

export function ChaiTalika(headers = [], rows = []) {
  const tbl = mk('table', { width: '100%', borderCollapse: 'collapse', color: '#f7efe6', fontSize: '14px' });
  const thead = mk('thead'); const hr = mk('tr');
  headers.forEach((h) => { const th = mk('th', { textAlign: 'left', padding: '10px', borderBottom: '1px solid rgba(244,189,130,0.2)', color: '#d4a359' }); th.textContent = h; hr.appendChild(th); });
  thead.appendChild(hr); tbl.appendChild(thead);
  const tbody = mk('tbody');
  rows.forEach((r) => {
    const tr = mk('tr');
    r.forEach((cell) => { const td = mk('td', { padding: '10px', borderBottom: '1px solid rgba(244,189,130,0.1)' }); td.textContent = String(cell); tr.appendChild(td); });
    tbody.appendChild(tr);
  });
  tbl.appendChild(tbody);
  return tbl;
}

export function ChaiStat({ label = '', value = '', hint = '' } = {}) {
  const card = mk('div', { background: '#1e1510', padding: '18px', borderRadius: '12px', border: '1px solid rgba(244,189,130,0.14)' });
  const l = mk('div', { fontSize: '12px', color: '#b8a390', textTransform: 'uppercase' }); l.textContent = label;
  const v = mk('div', { fontSize: '28px', fontWeight: '700', color: '#fff4e6', margin: '4px 0' }); v.textContent = String(value);
  const h = mk('div', { fontSize: '12px', color: '#d4a359' }); h.textContent = hint;
  card.append(l, v, h);
  return card;
}
