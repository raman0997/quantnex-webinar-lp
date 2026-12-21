const WA_GROUP = "https://chat.whatsapp.com/LVh4CmpbyL1Cd7sW47odCm";
const SHEET_URL = "https://script.google.com/macros/s/AKfycbyjJ68Jashvn-kf7x_PPdLInrk2xrYd-UJpQLe_o9EEB8KCUwZFwXU8wlVv7bU0AfKlJQ/exec";

document.getElementById('yr').textContent = new Date().getFullYear();

const modal = document.getElementById('modal');
const form = document.getElementById('lead');
const err = document.getElementById('err');
const sub = document.getElementById('sub');
const qs = new URLSearchParams(location.search);

const openModal = () => { modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); setTimeout(() => form.name.focus(), 50); };
const closeModal = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); };

document.querySelectorAll('.wa-link').forEach(a => {
  a.href = '#join';
  a.addEventListener('click', e => { e.preventDefault(); openModal(); });
});
document.getElementById('mclose').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

form.phone.addEventListener('input', () => { form.phone.value = form.phone.value.replace(/\D/g, '').slice(0, 10); });

form.addEventListener('submit', async e => {
  e.preventDefault();
  err.textContent = '';
  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  if (name.length < 2) { err.textContent = 'Please enter your full name.'; form.name.focus(); return; }
  if (!/^[6-9]\d{9}$/.test(phone)) { err.textContent = 'Please enter a valid 10-digit WhatsApp number.'; form.phone.focus(); return; }
  if (!form.consent.checked) { err.textContent = 'Please tick the consent box to continue.'; return; }

  sub.disabled = true; sub.textContent = 'Please wait...';
  const data = new URLSearchParams({
    name, phone: '+91' + phone, email: '', experience: 'Indicator page',
    utm_source: qs.get('utm_source') || '', utm_medium: qs.get('utm_medium') || '',
    utm_campaign: qs.get('utm_campaign') || '', utm_content: qs.get('utm_content') || '',
    fbclid: qs.get('fbclid') || '', page: location.href
  });
  try {
    await Promise.race([fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', body: data }), new Promise(r => setTimeout(r, 5000))]);
  } catch (_) {}

  let sent = false;
  try { sent = sessionStorage.getItem('qn_wa_sent') === '1'; } catch (_) {}
  if (!sent && window.fbq) {
    fbq('track', 'Lead', { content_name: 'Quantnex Liquidity Indicator' });
    fbq('track', 'Contact', { content_name: 'Quantnex Liquidity Indicator' });
    try { sessionStorage.setItem('qn_wa_sent', '1'); } catch (_) {}
  }
  setTimeout(() => { location.href = WA_GROUP; }, 500);
});

// Illustrative candlestick chart (not real data)
(function () {
  const svg = document.getElementById('chart');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const n = 34, w = 400 / n; let p = 150; const pts = [];
  for (let i = 0; i < n; i++) {
    const drift = i < 12 ? 2.2 : i < 22 ? -2.6 : 2.4;
    const o = p, c = p - drift * 2 + (rnd() - 0.5) * 10;
    const h = Math.min(o, c) - rnd() * 8, l = Math.max(o, c) + rnd() * 8;
    pts.push({ o, c, h, l }); p = c;
  }
  const mn = Math.min(...pts.map(q => q.h)), mx = Math.max(...pts.map(q => q.l));
  const sc = v => 40 + (v - mn) / (mx - mn) * 180;
  pts.forEach(q => { q.o = sc(q.o); q.c = sc(q.c); q.h = sc(q.h); q.l = sc(q.l); });
  const el = (t, at) => { const e = document.createElementNS(NS, t); for (const k in at) e.setAttribute(k, at[k]); svg.appendChild(e); return e; };
  for (let y = 40; y < 260; y += 40) el('line', { x1: 0, x2: 400, y1: y, y2: y, stroke: '#ffffff10' });
  // EMA-like line
  let ema = pts[0].c, d = '';
  pts.forEach((q, i) => { ema = ema + (q.c - ema) * 0.25; d += (i ? 'L' : 'M') + (i * w + w / 2).toFixed(1) + ' ' + ema.toFixed(1); });
  el('path', { d, fill: 'none', stroke: '#ffc83d', 'stroke-width': 2, opacity: .8 });
  pts.forEach((q, i) => {
    const x = i * w + w / 2, up = q.c < q.o, col = up ? '#00e08a' : '#ff3b4e';
    el('line', { x1: x, x2: x, y1: q.h, y2: q.l, stroke: col, 'stroke-width': 1.5 });
    el('rect', { x: x - w * 0.32, y: Math.min(q.o, q.c), width: w * 0.64, height: Math.max(2, Math.abs(q.c - q.o)), fill: col, rx: 1 });
  });
  const label = (i, txt, col, below) => {
    const q = pts[i], x = i * w + w / 2, y = below ? q.l + 22 : q.h - 22;
    el('rect', { x: x - 22, y: y - 11, width: 44, height: 20, rx: 6, fill: col });
    const t = el('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#04060c', 'font-family': 'Baloo 2, sans-serif' }); t.textContent = txt;
  };
  label(2, 'BUY', '#00e08a', true); label(13, 'SELL', '#ff3b4e', false); label(23, 'BUY', '#00e08a', true);
})();
