/* OKS shared frontend v3. Sheet-driven via publicConfig. Prices and contact
   details come from the Sheet settings; fallbacks are used only inside links. */
const OKS_API_URL = 'https://script.google.com/macros/s/AKfycby6_yxsf4YQLo5qWSh4LnQGeZN0yciP4akwcNGqFhOMzayh2w_OTE7HxSqhT2upF462/exec';
async function api(action, payload, tokenKey) {
  const body = Object.assign({}, payload || {}, { action });
  if (tokenKey) { try { body.token = sessionStorage.getItem(tokenKey) || ''; } catch (e) { body.token = ''; } }
  let res;
  try {
    res = await fetch(OKS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
  } catch (e) { throw new Error('Network error. Please check your connection and try again.'); }
  let data;
  try { data = await res.json(); } catch (e) { throw new Error('Server response error. Please try again.'); }
  if (!data || data.ok !== true) throw new Error((data && data.error) || 'Something went wrong. Please try again.');
  return data.data;
}
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = (v) => '₹' + Number(v || 0).toLocaleString('en-IN');
const num = (v, d) => { const n = Number(v); return isFinite(n) ? n : (d || 0); };
const todayStr = () => new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
function greeting(name) { const h = new Date().getHours();
  const g = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  return g + (name ? ', ' + name : ''); }

/* ---------- config (Sheet-driven, fallbacks only) ---------- */
const CFG_FALLBACK = {
  brandName:'OKS', oksName:'OKS', name:'OKS', tagline:'Ofbuzz Kitty System',
  logoUrl:'data:image/png;base64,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',
  heroTitle:'Your kitty. Your rules. One permanent system.',
  heroSubtitle:'11+1, 12+1, 10+2, lucky draw, gift or no gift — every jeweller builds their own scheme, in their own branding. Member installments go straight to your UPI. No gateway, no KYC hassle.',
  announcement:'', subscriptionPrice:'', price:'', pricePerGroupMonthly:'', pricePerGroupYearly:'', publicBaseUrl:'https://oks.ofbuzztechnology.in',
  supportEmail:'ofbuzztechnologycare@gmail.com', demoPhone:'+91 7827201014', supportPhone:'+91 7827201014',
  footerText:'OKS — Ofbuzz Kitty System · Member payments always go to the jeweller\'s own UPI.',
  themeColor:'#c2410c', pricingNote:'Priced per group. Choose monthly or yearly billing and the number of groups you need. Unlimited members in every plan. The portal goes live after OfBuzz approval.',
  featuresJson:'', faqJson:''
};
let OKS_CFG = { ...CFG_FALLBACK };
let OKS_CFG_LIVE = false;
function cfgGet() { for (const k of arguments) { const v = OKS_CFG[k]; if (v !== undefined && v !== null && String(v) !== '') return v; } return ''; }
function cfgPricePerGroup(period) {
  if (!OKS_CFG_LIVE) return null;
  const v = period === 'monthly' ? cfgGet('pricePerGroupMonthly')
    : cfgGet('pricePerGroupYearly','subscriptionPrice','price','planPrice');
  const n = Number(v);
  return isFinite(n) && n > 0 ? n : null;
}
function cfgPrice() { return cfgPricePerGroup('yearly'); }
function priceLoadingHtml() {
  return '<span class="price-loading">' + spinnerHtml('Loading price') + '</span>';
}
function pricingHtml() {
  const m = cfgPricePerGroup('monthly'), y = cfgPricePerGroup('yearly');
  if (m == null && y == null) return priceLoadingHtml();
  let h = '';
  if (y != null) h += '<div class="price-line"><span class="price-amt">' + money(y) + '</span>' +
    '<span class="per"> per group / year</span></div>';
  if (m != null) h += '<div class="price-line price-line-sm"><span class="price-amt-sm">' + money(m) + '</span>' +
    '<span class="per"> per group / month</span></div>';
  return h;
}
function portalUrl(slug) {
  const base = String(cfgGet('publicBaseUrl') || '').trim().replace(/\/+$/, '');
  if (base) return base + '/customer.html?shop=' + encodeURIComponent(slug || '');
  return location.origin + location.pathname.replace(/[^/]*$/, '') + 'customer.html?shop=' + encodeURIComponent(slug || '');
}
function portalCardHtml(t) {
  const link = portalUrl(t.slug);
  const active = t.subscriptionStatus === 'active' && t.subscriptionExpiry && new Date(t.subscriptionExpiry) > new Date();
  const limit = Number(t.groupLimit) > 0 ? Number(t.groupLimit) + ' group(s)' : 'Unlimited groups';
  return '<div class="portal-card"><div class="portal-card-head"><div class="portal-card-title">' +
    '<span class="portal-shop">' + esc(t.name || t.slug) + '</span>' +
    '<span class="portal-label">Customer Portal</span></div>' +
    badge(active ? 'active' : (t.subscriptionStatus || 'pending')) + '</div>' +
    '<div class="portal-link">' + esc(link) + '</div>' +
    '<div class="portal-meta">' + esc(limit) + ' · Unlimited members' +
    (t.subscriptionExpiry ? ' · Active till ' + esc(String(t.subscriptionExpiry).slice(0,10)) : '') + '</div>' +
    '<div class="portal-actions"><button type="button" class="small secondary" data-copy-link="' + esc(link) + '">Copy Link</button>' +
    '<a class="btn small secondary" target="_blank" rel="noopener" href="https://wa.me/?text=' +
    encodeURIComponent('Your kitty passbook portal: ' + link) + '">Share on WhatsApp</a>' +
    '<a class="btn small" target="_blank" rel="noopener" href="' + esc(link) + '">Open Portal</a></div></div>';
}
document.addEventListener('click', (ev) => {
  const b = ev.target.closest && ev.target.closest('[data-copy-link]');
  if (b) copyText(b.dataset.copyLink, 'Portal link copied');
});
const HINDI_MARKERS = ['kaise','mein','bhool','aapka','kripya','sampark','dobara','hoga','chahiye','jhanjhat','banao','karein','pehli','sawaal','jawaab','dega'];
function looksHindi(v) {
  const t = ' ' + String(v || '').toLowerCase() + ' ';
  return HINDI_MARKERS.some(w => t.includes(w));
}
/* No UPI ID in the frontend or public config: it is fetched from the
   server only at payment time (paymentDetails, logged-in users only). */
function cfgSupportEmail() { return String(cfgGet('supportEmail','support') || 'ofbuzztechnologycare@gmail.com'); }
function cfgDemoPhone() { return String(cfgGet('demoPhone','supportPhone','demo') || '+91 7827201014'); }
function parseListCfg(v) {
  if (Array.isArray(v)) return v;
  if (!v) return [];
  const s = String(v).trim();
  if (s[0] === '[' || s[0] === '{') { try { const p = JSON.parse(s); return Array.isArray(p) ? p : [p]; } catch (e) { return []; } }
  return s.split(/\n|;/).map(x => x.trim()).filter(Boolean).map(line => {
    const i = line.indexOf('|'); return i > -1 ? { title: line.slice(0,i).trim(), text: line.slice(i+1).trim() } : { title: line, text: '' };
  });
}
async function loadPublicConfig() {
  try {
    let d = null;
    try { d = await api('publicConfig'); } catch (e1) { d = await api('publicInfo'); }
    const map = (d && (d.settings || d.config || d)) || {};
    if (map && typeof map === 'object') { OKS_CFG = { ...CFG_FALLBACK, ...map }; OKS_CFG_LIVE = true; }
  } catch (e) {
    OKS_CFG = { ...CFG_FALLBACK }; OKS_CFG_LIVE = false;
    showCfgNotice();
  }
  applyConfig(); return OKS_CFG;
}
function showCfgNotice() {
  if ($('cfgNotice')) return;
  const bar = document.createElement('div'); bar.id = 'cfgNotice'; bar.className = 'cfg-notice';
  bar.innerHTML = 'Live settings could not be loaded — showing default OKS settings. Check your internet and refresh. ' +
    '<button type="button" class="small secondary" id="cfgRetry" data-icon="refresh">Retry</button>';
  document.body.prepend(bar);
  $('cfgRetry').onclick = () => { bar.remove(); loadPublicConfig(); };
}
function applyConfig() {
  document.querySelectorAll('[data-cfg]').forEach(el => { const v = cfgGet(el.dataset.cfg);
    if (v !== '' && !looksHindi(v)) { const ic = el.querySelector('.ic');
      el.textContent = v; if (ic) el.prepend(ic); } });
  document.querySelectorAll('[data-cfg-logo]').forEach(el => { if (el.dataset.tenantLogo) return; el.onerror = () => { el.onerror = null; el.src = CFG_FALLBACK.logoUrl; }; el.src = cfgGet('logoUrl','logo') || CFG_FALLBACK.logoUrl; el.alt = cfgGet('brandName','oksName','name') || 'OKS'; });
  document.querySelectorAll('[data-cfg-price]').forEach(el => { el.innerHTML = pricingHtml(); });
  document.querySelectorAll('[data-cfg-support]').forEach(el => {
    if (el.tagName === 'A') el.href = 'mailto:' + cfgSupportEmail();
    if (!el.textContent.trim()) el.textContent = 'Support'; });
  document.querySelectorAll('[data-cfg-demo]').forEach(el => {
    if (el.tagName === 'A') el.href = 'tel:' + cfgDemoPhone().replace(/[^+\d]/g,'');
    if (!el.textContent.trim()) el.textContent = 'Book a Demo'; });
  let ann = cfgGet('announcement','announcementText'); if (looksHindi(ann)) ann = '';
  document.querySelectorAll('[data-cfg-announcement]').forEach(el => { el.textContent = ann; el.classList.toggle('hidden', !ann); });
  const color = cfgGet('themeColor','color','brandColor');
  if (/^#[0-9a-fA-F]{6}$/.test(String(color))) document.documentElement.style.setProperty('--brand', color);
  const feat = $('cfgFeatures');
  if (feat) { let items = parseListCfg(cfgGet('featuresJson','features'));
    if (items.some(f => looksHindi(f.title || f.name || f) || looksHindi(f.text || f.description || ''))) items = [];
    if (items.length) feat.innerHTML = items.map(f => '<div class="card feature"><h3>' + esc(f.title || f.name || f) +
      '</h3><p class="muted">' + esc(f.text || f.description || f.detail || '') + '</p></div>').join(''); }
  const faq = $('cfgFaq');
  if (faq) { let items = parseListCfg(cfgGet('faqJson','faq'));
    if (items.some(f => looksHindi(f.q || f.question || '') || looksHindi(f.a || f.answer || ''))) items = [];
    if (items.length) faq.innerHTML = items.map(f => '<details class="card faq"><summary>' + esc(f.q || f.question || f.title || '') +
      '</summary><p class="muted">' + esc(f.a || f.answer || f.text || '') + '</p></details>').join('');
    else if (!faq.innerHTML.trim()) faq.innerHTML = defaultFaqHtml(); }
}
function defaultFaqHtml() {
  return [['How do I create a kitty scheme?','Choose a plan template in the signup wizard — 11+1, 12+1, 10+2, lucky draw, or your own custom pay + bonus combination. Change it anytime later from the admin panel.'],
    ['Where does the member\'s money go?','Straight to the jeweller\'s own UPI. OKS uses no payment gateway, so there is no gateway KYC hassle.'],
    ['When does the portal go live?','After signup, submit the UTR of your subscription UPI payment. The portal goes live once OfBuzz approves it.'],
    ['What is the subscription price?','OKS is priced per group, with monthly and yearly billing. The live price is shown in the pricing section on this page. Members are unlimited.'],
    ['Want a demo?','Tap the Book a Demo button on this page to call us, or tap Support to write to us.']]
    .map(x => '<details class="card faq"><summary>' + esc(x[0]) + '</summary><p class="muted">' + esc(x[1]) + '</p></details>').join('');
}

/* ---------- animated motion icons (inline SVG, no emoji) ---------- */
const ICON_PATHS = {
  refresh:'<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path class="hand-h" d="M12 7v5l3 2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5"/><path d="M16 5.2a3.5 3.5 0 0 1 0 5.9M18.5 15.4c1.6.7 2.6 2.2 3 4.6"/>',
  layers:'<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="M3 13l9 5 9-5"/>',
  wallet:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1.1" fill="currentColor"/>',
  gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.8-4.8"/>',
  download:'<path d="M12 3v12m0 0 4.5-4.5M12 15 7.5 10.5"/><path d="M4 19h16"/>',
  upload:'<path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5"/><path d="M4 19h16"/>',
  edit:'<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m14.5 6.5 3 3"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  check:'<path class="draw" d="m4.5 12.5 5 5 10-11"/>',
  warning:'<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r="1" fill="currentColor"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.3" fill="currentColor"/>',
  eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19"/>',
  moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',
  chat:'<path d="M4 5h16v11H9l-5 4V5Z"/><path d="M8 9.5h8M8 13h5"/>',
  phone:'<path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  gift:'<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8a3 3 0 1 1 3-3c0 2-3 3-3 3Zm0 0a3 3 0 1 0-3-3c0 2 3 3 3 3Z"/>',
  trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 5H4a3 3 0 0 0 3.2 5M17 5h3a3 3 0 0 1-3.2 5M12 14v3M8.5 20h7M10 17h4l.7 3H9.3L10 17Z"/>',
  logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  back:'<path d="M19 12H5m0 0 6-6m-6 6 6 6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  filter:'<path d="M3 5h18l-7 8v6l-4-2v-4L3 5Z"/>',
  print:'<path d="M7 8V3h10v5"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 13h10v8H7z"/>',
  copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  home:'<path d="m3 11 9-8 9 8"/><path d="M5.5 9.5V21h13V9.5M10 21v-6h4v6"/>',
  star:'<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8L12 3Z"/>',
  shield:'<path d="M12 3 5 5.5v6c0 4.6 3 7.7 7 9.5 4-1.8 7-4.9 7-9.5v-6L12 3Z"/><path class="draw" d="m9 11.5 2.2 2.2L15.5 9.5"/>',
  file:'<path d="M6 2h8l5 5v15H6z"/><path d="M14 2v5h5M9 13h7M9 17h7"/>',
  banknote:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9.5h.01M18 14.5h.01"/>',
  x:'<path d="m5 5 14 14M19 5 5 19"/>',
  send:'<path d="m21 3-9.5 9.5M21 3l-6.8 18-2.7-8.5L3 9.8 21 3Z"/>',
  sparkles:'<path d="M12 3l1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7L12 3Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r="1" fill="currentColor"/>',
  queue:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/>',
  ticket:'<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2.5 2.5 0 0 0 0 5v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1a2.5 2.5 0 0 0 0-5V8Z"/><path d="M13 6v2M13 11v2M13 16v2"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>'
};
function icon(name, cls) {
  return '<span class="ic ic-' + name + (cls ? ' ' + cls : '') + '" aria-hidden="true">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
    (ICON_PATHS[name] || ICON_PATHS.sparkles) + '</svg></span>';
}
function spinnerHtml(label) {
  return '<span class="spinner" aria-hidden="true"><span></span><span></span><span></span></span>' +
    (label ? '<span>' + esc(label) + '</span>' : '');
}
/* Add a matching animated icon to every button and link-button. */
const ICON_RULES = [
  [/refresh|reload|retry/i,'refresh'],[/logout|sign out/i,'logout'],[/home|dashboard/i,'home'],
  [/member|customer|staff|referral|user/i,'users'],[/plan|scheme|template/i,'layers'],
  [/group/i,'users'],[/queue|pending/i,'queue'],[/overdue|calendar|month|date/i,'calendar'],
  [/lucky|draw|winner|win/i,'trophy'],[/gift|bonus/i,'gift'],[/settlement|maturity/i,'banknote'],
  [/export|download/i,'download'],[/backup|upload|screenshot|document|photo|logo/i,'upload'],
  [/setting|manage|more|config/i,'gear'],[/audit|history|statement|record|log/i,'file'],
  [/search|filter/i,'search'],[/delete|remove|archive|reject|suspend|clear/i,'trash'],[/coupon|promo|discount/i,'ticket'],
  [/edit|update|change|rename/i,'edit'],[/approve|activate|verify|confirm|save|submit|continue|yes/i,'check'],
  [/copy/i,'copy'],[/print/i,'print'],[/pay|upi|wallet|payment|deposit|price|pricing|subscription/i,'wallet'],
  [/login|password|mpin|otp|lock|secure/i,'lock'],[/view|open|passbook|detail/i,'eye'],
  [/demo|call|phone/i,'phone'],[/mail|email|support/i,'mail'],[/help|chat|ask/i,'chat'],
  [/enroll|add|new|create|start|signup|join|plus/i,'plus'],[/back|prev/i,'back'],
  [/next|send/i,'send'],[/chart|report|stat/i,'chart'],[/close|cancel|no\b/i,'x']
];
function iconForText(text) {
  for (const [re, name] of ICON_RULES) if (re.test(text)) return name;
  return 'sparkles';
}
function decorateIcons(root) {
  (root || document).querySelectorAll('button, a.btn, .tabs button, .bottom-nav button').forEach((el) => {
    if (el.dataset.iconDone) return;
    if (el.querySelector('.ic')) { el.dataset.iconDone = '1'; el.classList.add('has-ic'); return; }
    el.dataset.iconDone = '1';
    const name = el.dataset.icon || iconForText(el.textContent || '');
    el.insertAdjacentHTML('afterbegin', icon(name));
    el.classList.add('has-ic');
  });
  (root || document).querySelectorAll('[data-icon-slot]').forEach((el) => {
    if (el.dataset.iconDone) return; el.dataset.iconDone = '1';
    if (el.textContent.trim()) el.insertAdjacentHTML('afterbegin', icon(el.dataset.iconSlot));
    else el.innerHTML = icon(el.dataset.iconSlot);
  });
}
/* Live date and time with animated clock, updated every second. */
function initClock() {
  const els = document.querySelectorAll('[data-clock]');
  if (!els.length) return;
  const tick = () => {
    const now = new Date();
    const html = icon('calendar') + '<span>' + now.toLocaleDateString('en-IN',
      { weekday:'short', day:'numeric', month:'short', year:'numeric' }) + '</span>' +
      icon('clock','clock-live') + '<span class="clock-time">' +
      now.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit', second:'2-digit' }) + '</span>';
    els.forEach((el) => { el.innerHTML = html; });
  };
  tick(); setInterval(tick, 1000);
}
function markUpdated() {
  const el = $('lastUpdated'); if (!el) return;
  el.innerHTML = icon('refresh') + '<span>Last updated ' +
    new Date().toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit', second:'2-digit' }) + '</span>';
}
/* Refresh button: spins while the page refresh handler runs. */
document.addEventListener('click', async (ev) => {
  const btn = ev.target.closest('#pageRefresh, [data-refresh-btn]');
  if (!btn) return;
  btn.disabled = true; btn.classList.add('spinning');
  try {
    if (typeof window.OKS_REFRESH === 'function') await window.OKS_REFRESH();
    else await loadPublicConfig();
    markUpdated();
    statusMsg('Refreshed. You are seeing the latest data.', 'ok');
  } catch (e) { statusMsg(e.message, 'err'); }
  btn.classList.remove('spinning'); btn.disabled = false;
});

/* ---------- theme ---------- */
function initTheme() {
  const saved = localStorage.getItem('oks_theme');
  document.documentElement.dataset.theme = saved || 'light';
  document.querySelectorAll('[data-theme-toggle]').forEach(b => {
    const dark = document.documentElement.dataset.theme === 'dark';
    b.innerHTML = icon(dark ? 'sun' : 'moon','theme-ic') + '<span>' + (dark ? 'Light' : 'Dark') + '</span>'; b.dataset.iconDone = '1';
    b.onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = t; localStorage.setItem('oks_theme', t); initTheme(); };
  });
}

/* ---------- inline status + modal (on-screen only) ---------- */
let statusTimer = null;
function statusMsg(msg, kind) {
  let bar = $('statusBar');
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'statusBar'; bar.className = 'status-bar hidden';
    bar.setAttribute('role', 'status'); bar.setAttribute('aria-live', 'polite');
    const header = document.querySelector('header.top');
    if (header && header.parentNode) header.parentNode.insertBefore(bar, header.nextSibling);
    else document.body.prepend(bar);
  }
  const name = kind === 'ok' ? 'check' : kind === 'err' ? 'warning' : 'info';
  bar.className = 'status-bar show ' + (kind || 'info');
  bar.innerHTML = icon(name, 'status-ic') + '<span class="status-text">' + esc(msg) + '</span>' +
    '<button type="button" class="status-close" aria-label="Close message">' + icon('x') + '</button>';
  bar.querySelector('.status-close').onclick = () => bar.classList.add('hidden');
  bar.querySelector('.status-close').dataset.iconDone = '1';
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => bar.classList.add('hidden'), kind === 'err' ? 9000 : 5500);
  if (kind === 'err') bar.scrollIntoView({ behavior:'smooth', block:'nearest' });
}
function showModal(html) {
  let m = $('oksModal');
  if (!m) { m = document.createElement('div'); m.id = 'oksModal'; m.className = 'modal hidden';
    m.innerHTML = '<div class="box" id="oksModalBox"></div>'; document.body.appendChild(m);
    m.addEventListener('click', (e) => { if (e.target === m) hideModal(); }); }
  $('oksModalBox').innerHTML = html; m.classList.remove('hidden'); return $('oksModalBox');
}
function hideModal() { const m = $('oksModal'); if (m) m.classList.add('hidden'); }
/* Custom yes/no + optional text input modal. Resolves {ok, value}. */
function askModal(title, text, opts) {
  opts = opts || {};
  return new Promise((resolve) => {
    const box = showModal('<h3>' + esc(title) + '</h3><p class="muted">' + esc(text || '') + '</p>' +
      (opts.input ? '<label>' + esc(opts.inputLabel || 'Note') + '</label><input id="askInput" value="' + esc(opts.inputValue || '') + '">' : '') +
      '<p class="modal-actions"><button type="button" id="askYes" class="' + (opts.danger ? 'danger' : '') + '">' + esc(opts.yes || 'Yes, continue') + '</button>' +
      '<button type="button" class="secondary" id="askNo">' + esc(opts.no || 'Cancel') + '</button></p>');
    box.querySelector('#askYes').onclick = () => { const v = opts.input ? box.querySelector('#askInput').value : ''; hideModal(); resolve({ ok:true, value:v }); };
    box.querySelector('#askNo').onclick = () => { hideModal(); resolve({ ok:false, value:'' }); };
  });
}
function skeleton(el, n) { if (el) el.innerHTML = '<div class="loading-row">' + spinnerHtml('Loading…') + '</div>' + Array.from({length:n||3}, () => '<div class="skeleton"></div>').join(''); }
function emptyState(msg) { return '<div class="empty"><div class="empty-icon">' + icon('compass','empty-ic') + '</div><p>' + esc(msg || 'No records yet.') + '</p></div>'; }
async function copyText(text, label) {
  try { await navigator.clipboard.writeText(String(text)); statusMsg((label || 'Copied') + ': ' + text); }
  catch (e) { statusMsg('Copy failed — please copy manually: ' + text); }
}
function busy(btn, on, label) { if (!btn) return;
  if (on) { btn.dataset.old = btn.innerHTML; btn.disabled = true; btn.classList.add('busy');
    btn.innerHTML = spinnerHtml(label || 'Please wait…'); }
  else { btn.disabled = false; btn.classList.remove('busy');
    if (btn.dataset.old) { btn.innerHTML = btn.dataset.old; delete btn.dataset.old; } } }
function formData(form) { const o = {}; new FormData(form).forEach((v, k) => { if (typeof v === 'string') o[k] = v; }); return o; }
function download(name, text, mime) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime || 'text/csv' }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function downloadExport(d, fallbackName) {
  if (!d) throw new Error('Export data was not received.');
  if (typeof d === 'string') { download(fallbackName + '.csv', d); return; }
  if (d.csv) { download(d.filename || fallbackName + '.csv', d.csv); return; }
  if (d.json) { download(d.filename || fallbackName + '.json', typeof d.json === 'string' ? d.json : JSON.stringify(d.json, null, 2), 'application/json'); return; }
  if (d.content) { download(d.filename || fallbackName, d.content, d.mime || 'text/plain'); return; }
  download((d.filename || fallbackName + '.json'), JSON.stringify(d.data || d, null, 2), 'application/json');
}
/* Compress images in browser before upload. */
async function filePayload(file) {
  if (!file || !file.size) return {};
  if (file.type === 'application/pdf') {
    if (file.size > 400 * 1024) throw new Error('PDF must be under 400 KB.');
    const b64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(file); });
    return { fileData: b64, fileMime: file.type, fileName: file.name };
  }
  if (!file.type.startsWith('image/')) throw new Error('Only image or PDF files allowed.');
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
  const scale = Math.min(1, 900 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
  return { fileData: dataUrl.split(',')[1], fileMime: 'image/jpeg', fileName: file.name.replace(/\.\w+$/, '') + '.jpg' };
}
function prefixedPayload(prefix, p) { const o = {}; if (!p || !p.fileData) return o;
  o[prefix + 'Data'] = p.fileData; o[prefix + 'Mime'] = p.fileMime; o[prefix + 'Name'] = p.fileName; return o; }
/* Stored file viewer: modal with blob img/iframe (embed-safe, no popups). */
async function openStoredFile(ref, tokenKey) {
  if (!ref || !String(ref).startsWith('file:')) { statusMsg('No file attached.'); return; }
  const box = showModal('<h3>File</h3>' + '<div class="skeleton"></div><p><button type="button" class="secondary" onclick="hideModal()">Close</button></p>');
  try {
    const f = await api('getFile', { fileId: ref }, tokenKey);
    const bytes = Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: f.mime }));
    const isImg = String(f.mime || '').startsWith('image/');
    box.innerHTML = '<h3>' + esc(f.name || 'Attached file') + '</h3>' +
      (isImg ? '<img class="file-view" src="' + url + '" alt="Attached file">'
             : '<iframe class="file-frame" src="' + url + '" title="Attached file"></iframe>') +
      '<p><a class="btn secondary" href="' + url + '" download="' + esc(f.name || 'file') + '">Download</a>' +
      '<button type="button" onclick="hideModal()">Close</button></p>';
  } catch (e) { box.innerHTML = '<h3>File</h3><p class="muted">' + esc(e.message) + '</p><p><button type="button" onclick="hideModal()">Close</button></p>'; }
}
function upiLink(upiId, name, amount, note) {
  return 'upi://pay?pa=' + encodeURIComponent(upiId || '') + '&pn=' + encodeURIComponent(name || '') +
    '&am=' + encodeURIComponent(amount || '') + '&cu=INR&tn=' + encodeURIComponent(note || '');
}

/* ---------- local QR code (no external service) ----------
   Compact byte-mode QR encoder, error correction level M, versions 1-20.
   The payment string never leaves the browser: the QR image is drawn here
   as inline SVG, so it works inside a Google Sites embed too. */
const QR_ECC_M = [0,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26];
const QR_BLOCKS_M = [0,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16];
const QR_ALIGN = [[],[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],
  [6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],
  [6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90]];
function qrGfMul(x, y) { let z = 0;
  for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D);
    if (((y >>> i) & 1) !== 0) z ^= x; } return z; }
function qrRsDivisor(deg) { const res = new Array(deg - 1).fill(0).concat([1]); let root = 1;
  for (let i = 0; i < deg; i++) {
    for (let j = 0; j < res.length; j++) { res[j] = qrGfMul(res[j], root);
      if (j + 1 < res.length) res[j] ^= res[j + 1]; }
    root = qrGfMul(root, 2); } return res; }
function qrRsRemainder(data, div) { const res = new Array(div.length).fill(0);
  for (const b of data) { const factor = b ^ res.shift(); res.push(0);
    div.forEach((coef, i) => { res[i] ^= qrGfMul(coef, factor); }); } return res; }
function qrRawModules(ver) { let result = (16 * ver + 128) * ver + 64;
  if (ver >= 2) { const numAlign = Math.floor(ver / 7) + 2;
    result -= (25 * numAlign - 10) * numAlign - 55;
    if (ver >= 7) result -= 36; } return result; }
function qrDataCodewords(ver) {
  return Math.floor(qrRawModules(ver) / 8) - QR_ECC_M[ver] * QR_BLOCKS_M[ver]; }
function qrUtf8(text) { const s = unescape(encodeURIComponent(String(text)));
  const out = []; for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i)); return out; }
function qrEncodeData(bytes, ver) {
  const capBits = qrDataCodewords(ver) * 8, bits = [];
  const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  push(0x4, 4); push(bytes.length, ver <= 9 ? 8 : 16);
  bytes.forEach((b) => push(b, 8));
  push(0, Math.min(4, capBits - bits.length));
  push(0, (8 - bits.length % 8) % 8);
  for (let pad = 0xEC; bits.length < capBits; pad ^= 0xEC ^ 0x11) push(pad, 8);
  const data = [];
  for (let i = 0; i < bits.length; i += 8)
    data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  const total = Math.floor(qrRawModules(ver) / 8), eccLen = QR_ECC_M[ver],
    numBlocks = QR_BLOCKS_M[ver], shortLen = Math.floor(total / numBlocks),
    longBlocks = total % numBlocks, div = qrRsDivisor(eccLen);
  const dataBlocks = [], eccBlocks = []; let k = 0;
  for (let i = 0; i < numBlocks; i++) {
    const datLen = shortLen - eccLen + (i >= numBlocks - longBlocks ? 1 : 0);
    const block = data.slice(k, k + datLen); k += datLen;
    dataBlocks.push(block); eccBlocks.push(qrRsRemainder(block, div)); }
  const out = [];
  const interleave = (blocks) => {
    const max = Math.max(...blocks.map((b) => b.length));
    for (let i = 0; i < max; i++)
      blocks.forEach((b) => { if (i < b.length) out.push(b[i]); }); };
  interleave(dataBlocks); interleave(eccBlocks); return out; }
function qrMaskBit(mask, x, y) { switch (mask) {
  case 0: return (x + y) % 2 === 0;
  case 1: return y % 2 === 0;
  case 2: return x % 3 === 0;
  case 3: return (x + y) % 3 === 0;
  case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
  case 5: return (x * y) % 2 + (x * y) % 3 === 0;
  case 6: return ((x * y) % 2 + (x * y) % 3) % 2 === 0;
  default: return ((x + y) % 2 + (x * y) % 3) % 2 === 0; } }
function qrPenalty(m, size) { let score = 0;
  const lines = [];
  for (let y = 0; y < size; y++) lines.push(m[y]);
  for (let x = 0; x < size; x++) lines.push(m.map((row) => row[x]));
  for (const line of lines) { let run = 1;
    for (let i = 1; i <= size; i++) {
      if (i < size && line[i] === line[i - 1]) run++;
      else { if (run >= 5) score += 3 + (run - 5); run = 1; } }
    const s = line.map((v) => v ? '1' : '0').join('');
    for (let i = 0; i + 11 <= size; i++) {
      const w = s.slice(i, i + 11);
      if (w === '10111010000' || w === '00001011101') score += 40; } }
  for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++)
    if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1])
      score += 3;
  let dark = 0; m.forEach((row) => row.forEach((v) => { if (v) dark++; }));
  const percent = dark * 100 / (size * size);
  score += Math.floor(Math.abs(percent - 50) / 5) * 10; return score; }
function qrMatrix(text) {
  const bytes = qrUtf8(text); let ver = 0;
  for (let v = 1; v <= 20; v++)
    if (4 + (v <= 9 ? 8 : 16) + bytes.length * 8 <= qrDataCodewords(v) * 8) { ver = v; break; }
  if (!ver) return null;
  const size = ver * 4 + 17, data = qrEncodeData(bytes, ver);
  const build = (mask) => {
    const m = Array.from({ length: size }, () => new Array(size).fill(false));
    const fn = Array.from({ length: size }, () => new Array(size).fill(false));
    const setFn = (x, y, v) => { if (0 <= x && x < size && 0 <= y && y < size) {
      m[y][x] = !!v; fn[y][x] = true; } };
    for (let i = 0; i < size; i++) { setFn(6, i, i % 2 === 0); setFn(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) { const dist = Math.max(Math.abs(dx), Math.abs(dy));
        setFn(cx + dx, cy + dy, dist !== 2 && dist !== 4); } };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    const align = QR_ALIGN[ver];
    align.forEach((y, i) => align.forEach((x, j) => {
      if (!((i === 0 && j === 0) || (i === 0 && j === align.length - 1) ||
            (i === align.length - 1 && j === 0)))
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++)
          setFn(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
    const formatBits = (mk) => { const d = mk; let rem = d;
      for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      return ((d << 10) | rem) ^ 0x5412; };
    const drawFormat = (mk) => { const bits = formatBits(mk);
      const get = (i) => ((bits >>> i) & 1) !== 0;
      for (let i = 0; i <= 5; i++) setFn(8, i, get(i));
      setFn(8, 7, get(6)); setFn(8, 8, get(7)); setFn(7, 8, get(8));
      for (let i = 9; i < 15; i++) setFn(14 - i, 8, get(i));
      for (let i = 0; i < 8; i++) setFn(size - 1 - i, 8, get(i));
      for (let i = 8; i < 15; i++) setFn(8, size - 15 + i, get(i));
      setFn(8, size - 8, true); };
    drawFormat(0);
    if (ver >= 7) { let rem = ver;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
      const bits = (ver << 12) | rem;
      for (let i = 0; i < 18; i++) { const v = ((bits >>> i) & 1) !== 0;
        setFn(size - 11 + i % 3, Math.floor(i / 3), v);
        setFn(Math.floor(i / 3), size - 11 + i % 3, v); } }
    let idx = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, upward = ((right + 1) & 2) === 0,
          y = upward ? size - 1 - vert : vert;
        if (!fn[y][x]) {
          const bit = idx < data.length * 8
            ? ((data[idx >>> 3] >>> (7 - (idx & 7))) & 1) !== 0 : false;
          m[y][x] = bit !== qrMaskBit(mask, x, y); idx++; } } }
    drawFormat(mask); return m; };
  let best = null, bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) { const m = build(mask);
    const s = qrPenalty(m, size);
    if (s < bestScore) { bestScore = s; best = m; } }
  return { version: ver, size, modules: best }; }
function qrSvg(text) {
  const qr = qrMatrix(text); if (!qr) return '';
  let d = '';
  qr.modules.forEach((row, y) => { let x = 0;
    while (x < qr.size) { if (!row[x]) { x++; continue; }
      let w = 1; while (x + w < qr.size && row[x + w]) w++;
      d += 'M' + x + ' ' + y + 'h' + w + 'v1h-' + w + 'z'; x += w; } });
  const total = qr.size + 8;
  return '<svg class="pay-qr-svg" viewBox="-4 -4 ' + total + ' ' + total + '" ' +
    'role="img" aria-label="UPI payment QR code" shape-rendering="crispEdges">' +
    '<rect x="-4" y="-4" width="' + total + '" height="' + total + '" fill="#ffffff"/>' +
    '<path d="' + d + '" fill="#000000"/></svg>'; }
function showPaymentQr(box, text, amount) {
  const el = typeof box === 'string' ? $(box) : box; if (!el) return false;
  const svg = text ? qrSvg(text) : '';
  if (!svg) { showPaymentQrMessage(el,
    'QR code is not available for this payment. Please use the Pay button or copy the payment string below.');
    return false; }
  el.dataset.qrText = text;
  el.innerHTML = svg +
    (amount != null && amount !== '' ? '<div class="pay-qr-amount">' + money(amount) + '</div>' : '') +
    '<div class="pay-qr-label">Scan with any UPI app</div>';
  return true; }
function showPaymentQrMessage(box, msg) {
  const el = typeof box === 'string' ? $(box) : box; if (!el) return;
  delete el.dataset.qrText;
  el.innerHTML = '<div class="pay-qr-message">' + esc(msg) + '</div>'; }
function setBtnLabel(el, label) { if (!el) return;
  const ic = el.querySelector('.ic'); el.textContent = label; if (ic) el.prepend(ic); }
function humanize(v) { return String(v || '').replace(/([a-z])([A-Z])/g, '$1 $2')
  .replace(/[_-]+/g, ' ').replace(/^./, c => c.toUpperCase()); }
function fmtDate(v) { const s = String(v || '').slice(0, 10); if (!s) return '-';
  const d = new Date(s + 'T00:00:00'); return isNaN(d) ? s :
    d.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }); }
function badge(status) {
  const s = String(status || ''); const cls = ['approved','active','completed','settled'].includes(s) ? 'ok' :
    ['rejected','suspended','deleted','closed-early','archived','inactive','expired'].includes(s) ? 'bad' : 'pending';
  return '<span class="badge ' + cls + '">' + esc(s || '-') + '</span>';
}
function table(headers, rowsHtml) {
  if (!rowsHtml) return emptyState('No records yet.');
  return '<div class="table-wrap"><table><thead><tr>' + headers.map(h => '<th>' + esc(h) + '</th>').join('') +
    '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>';
}
function td(label, html) { return '<td data-label="' + esc(label) + '">' + html + '</td>'; }
/* Client-side pagination controls; onPage(page) re-renders. */
function pagerHtml(id, page, total, per) {
  const pages = Math.max(1, Math.ceil(total / per));
  if (pages <= 1) return total ? '<p class="muted pager-info">' + total + ' record(s)</p>' : '';
  return '<div class="pager"><button type="button" class="small secondary" data-pager="' + id + '" data-page="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>‹ Prev</button>' +
    '<span>Page ' + page + ' / ' + pages + ' · ' + total + ' records</span>' +
    '<button type="button" class="small secondary" data-pager="' + id + '" data-page="' + (page + 1) + '"' + (page >= pages ? ' disabled' : '') + '>Next ›</button></div>';
}
function bindPager(id, onPage) { document.querySelectorAll('[data-pager="' + id + '"]').forEach(b =>
  b.onclick = () => onPage(Math.max(1, Number(b.dataset.page)))); }
function pageSlice(list, page, per) { return list.slice((page - 1) * per, page * per); }
function purityLabel(o) { if (!o) return '';
  const p = o.purity || o.ratePurity || o.kt || ''; const u = o.rateUnit || '';
  return (p ? esc(p) + 'kt' : '') + (u ? ' · per ' + esc(u === '10g' ? '10g' : u === '1g' ? 'gram' : u) : ''); }


/* ---------- subscription coupon box (instant claim) ----------
   Apply sends the code to the server, which validates it against the
   database price and locks the claim for this jeweller at once. The
   discount % and final payable shown here always come from the server. */
function couponBoxHtml(prefix) {
  return '<div class="coupon-box" id="' + prefix + 'CouponBox">' +
    '<label for="' + prefix + 'CouponCode">Coupon Code (if you have one)</label>' +
    '<div class="coupon-row"><input id="' + prefix + 'CouponCode" maxlength="40" ' +
    'placeholder="Enter coupon code" autocomplete="off" autocapitalize="characters" spellcheck="false">' +
    '<button type="button" class="secondary" id="' + prefix + 'CouponApply">Apply Coupon</button>' +
    '<button type="button" class="secondary hidden" id="' + prefix + 'CouponRemove">Remove Coupon</button></div>' +
    '<div id="' + prefix + 'CouponResult" aria-live="polite"></div></div>';
}
function bindCouponBox(prefix, opts) {
  const input = $(prefix + 'CouponCode'), applyBtn = $(prefix + 'CouponApply'),
    removeBtn = $(prefix + 'CouponRemove'), result = $(prefix + 'CouponResult');
  let calc = null, checking = false, seq = 0, timer = null;
  function changed() { if (opts.onChange) opts.onChange(); }
  function claimTillText() {
    if (!calc || !calc.claimExpiresAt) return '';
    const d = new Date(calc.claimExpiresAt);
    return isNaN(d) ? '' : ' Claim reserved for you until ' +
      d.toLocaleString('en-IN', { day:'numeric', month:'short', hour:'numeric', minute:'2-digit' }) +
      ' — submit the payment before that to keep it.';
  }
  function renderSuccess() {
    result.innerHTML = '<div class="coupon-success">' + icon('check', 'coupon-ic') + '<div>' +
      '<b>Coupon claimed: ' + esc(calc.couponCode) + ' — ' + esc(calc.discountPercent) + '% off</b>' +
      '<div class="coupon-lines"><span>Original price</span><b>' + money(calc.originalAmount) + '</b>' +
      '<span>Coupon discount</span><b>- ' + money(calc.discountAmount) + '</b>' +
      '<span>Final payable</span><b>' + money(calc.payableAmount) + '</b></div>' +
      '<small>Your discount is locked for you.' + esc(claimTillText()) +
      (Number(calc.payableAmount) === 0
        ? ' No payment is needed — just submit for OfBuzz approval.'
        : ' Pay the final payable amount, then submit the UTR.') + '</small></div></div>';
    input.readOnly = true;
    applyBtn.classList.add('hidden'); removeBtn.classList.remove('hidden');
  }
  function renderError(msg) {
    result.innerHTML = '<p class="coupon-error">' + icon('warning', 'coupon-ic') +
      '<span>' + esc(msg) + '</span></p>';
    input.readOnly = false;
    applyBtn.classList.remove('hidden'); removeBtn.classList.add('hidden');
  }
  async function claim(code) {
    return api('claimCoupon', { couponCode: code, period: opts.getPeriod(), groups: opts.getGroups() },
      opts.tokenKey);
  }
  async function apply() {
    const code = input.value.trim().toUpperCase();
    if (!code) { statusMsg('Enter a coupon code first.'); input.focus(); return; }
    checking = true; changed(); busy(applyBtn, true, 'Claiming…');
    try {
      calc = await claim(code);
      input.value = calc.couponCode;
      renderSuccess();
      statusMsg('Coupon claimed. ' + calc.discountPercent + '% discount locked — final payable ' +
        money(calc.payableAmount) + '.', 'ok');
    } catch (e) { calc = null; renderError(e.message); statusMsg(e.message, 'err'); }
    checking = false; busy(applyBtn, false); changed();
  }
  async function remove() {
    checking = true; changed(); busy(removeBtn, true, 'Removing…');
    try {
      await api('releaseCoupon', { couponCode: calc ? calc.couponCode : input.value.trim(),
        claimId: calc ? calc.claimId : '' }, opts.tokenKey);
      calc = null; input.value = ''; result.innerHTML = '';
      input.readOnly = false;
      applyBtn.classList.remove('hidden'); removeBtn.classList.add('hidden');
      statusMsg('Coupon removed. The claim has been released.');
    } catch (e) { statusMsg(e.message, 'err'); }
    checking = false; busy(removeBtn, false); changed();
  }
  function revalidate() {
    if (!calc) return;
    const mySeq = ++seq;
    checking = true; changed();
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        const d = await claim(calc.couponCode);
        if (mySeq !== seq) return;
        calc = d; renderSuccess();
      } catch (e) {
        if (mySeq !== seq) return;
        calc = null; renderError(e.message); statusMsg(e.message, 'err');
      }
      checking = false; changed();
    }, 350);
  }
  applyBtn.onclick = apply;
  removeBtn.onclick = remove;
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') { ev.preventDefault(); if (!calc) apply(); } });
  input.addEventListener('input', () => { if (!calc) input.value = input.value.toUpperCase(); });
  return { getCalc: () => calc, isChecking: () => checking, revalidate,
    code: () => (calc ? calc.couponCode : '') };
}

/* ---------- support widget (rule-based, no external API) ---------- */
const OKS_KB = [
  { k:['onboard','signup','sign up','register','join','start','create portal','new jeweller','create account'],
    a:'Onboarding: tap Start Your Portal on the home page, complete the wizard steps (owner and shop, email OTP, address, UPI, purity, plan template, terms), then submit the UTR and screenshot of your subscription UPI payment. The portal goes live once OfBuzz approves it.' },
  { k:['approve','payment approve','utr','verify payment','queue'],
    a:'Approving a member payment: Jeweller admin, Payment Queue, set the gold rate first with Set Rate (Review), then Approve. Grams are calculated automatically. Only the OfBuzz admin approves subscriptions.' },
  { k:['11+1','10+2','12+1','plan','scheme','create kitty','template'],
    a:'Creating a plan: Admin, Plans, choose a template (11+1, 12+1, 10+2, Lucky Draw, or custom pay + bonus months), set amount, bonus, draw, purity and rate mode, write your terms, then Save Plan. Every combination is possible — for example 10+2 means 10 installments from the member and 2 bonus installments from the jeweller.' },
  { k:['mpin','forgot pin','forgot','otp','cannot login','password'],
    a:'MPIN reset: enter your mobile number on the customer portal, choose Forgot MPIN — Email OTP, enter the OTP sent to your email, and set a new 6-digit MPIN. Jewellers who forget their password can write to the support email.' },
  { k:['purity','kt','rate','22','24','gram','gold rate','booking'],
    a:'Purity and rate: choose purity (24kt, 22kt, 18kt, or custom) and rate basis — per 10g or per gram — during signup or in Admin Settings. The plan rate mode decides booking: grams on every payment, at maturity, average rate, or locked at joining. Grams calculate as soon as the rate is entered in the queue.' },
  { k:['demo','support','help','contact','call','phone','email'],
    a:'Tap the Book a Demo button on this page to call us, or tap the Support button to write to us. We will help you with OKS.' },
  { k:['lucky','draw','winner','won'],
    a:'The lucky draw is held at the shop. Record the winner under Admin, Lucky Draw (month, date and prize). The plan holds 1x, 2x and 3x winner benefits and the non-winner benefit.' },
  { k:['settlement','maturity','close','close account'],
    a:'Settlement: customers can send a request from their passbook. The jeweller processes maturity or early settlement under Admin, Settlements by entering the rate; history is shown there.' },
  { k:['export','backup','csv','excel','download data'],
    a:'Export: Admin, Export and Backup — download members, payments, plans, groups, settlements, wins and referrals as CSV or JSON, or request a full backup by email.' },
  { k:['member','enroll','customer add'],
    a:'Enrolling a member: Admin, Enroll — name, mobile, email, plan, group, monthly amount, nominee and documents. Share the customer portal link with the member; they open their passbook with mobile number and MPIN.' },
  { k:['upi','installment','installment pay','how to pay'],
    a:'Member installments go straight to the jeweller\'s UPI. In the customer passbook, tap Pay Installment — the payment QR code with the amount filled in appears there. Scan it with any UPI app, pay, then submit the UTR and screenshot. The jeweller verifies and approves it in the queue.' }
];
function pricingAnswer() {
  const m = cfgPricePerGroup('monthly'), y = cfgPricePerGroup('yearly');
  if (m == null && y == null)
    return 'The price is still loading. Please wait a moment and check the pricing section on this page, or tap the Support button and ask us.';
  const parts = [];
  if (y != null) parts.push(money(y) + ' per group per year');
  if (m != null) parts.push(money(m) + ' per group per month');
  return 'OKS subscription: ' + parts.join(', or ') + '. Choose monthly or yearly billing and the number of groups you need; the total is price x groups. Members are unlimited. If you have a coupon code, apply it on the payment screen and your discount and final payable will show at once. The payment QR code with the amount filled in appears on the final payment screen — scan it, submit the UTR, and the portal goes live or renews after approval.';
}
function couponAnswer() {
  return 'Using a coupon code: on the subscription payment screen, enter your coupon code and tap Apply Coupon. ' +
    'Your discount and final payable amount show at once and the coupon is claimed and reserved in your name. ' +
    'Tap Remove Coupon to release it. One coupon can be used only once by one jeweller, and the portal still goes ' +
    'live or renews only after OfBuzz approval. If your code is not working, tap the Support button and ask us.';
}
function supportAnswer(q) {
  const s = String(q || '').toLowerCase();
  if (['coupon','promo code','discount code','offer code'].some(k => s.includes(k)))
    return couponAnswer();
  if (['price','pricing','subscription','charge','fees','cost','renew','expiry','per group','monthly','yearly'].some(k => s.includes(k)))
    return pricingAnswer();
  const faq = parseListCfg(cfgGet('faqJson','faq'));
  for (const f of faq) { const ques = String(f.q || f.question || f.title || '').toLowerCase();
    if (ques && !looksHindi(f.a || f.answer || '') &&
        s.split(/\W+/).filter(w => w.length > 3 && ques.includes(w)).length >= 2)
      return String(f.a || f.answer || f.text || ''); }
  let best = null, bestScore = 0;
  for (const e of OKS_KB) { let sc = 0; e.k.forEach(k => { if (s.includes(k)) sc += k.length; });
    if (sc > bestScore) { bestScore = sc; best = e; } }
  if (best) return best.a;
  return 'I can only help with OKS. Please tap the Support button or the Book a Demo button on this page.';
}
function initSupport() {
  if ($('supportFab') || window.OKS_NO_SUPPORT) return;
  const fab = document.createElement('button'); fab.id = 'supportFab'; fab.type = 'button';
  fab.innerHTML = icon('chat','fab-ic') + '<span>OKS Help</span>'; fab.dataset.iconDone = '1'; fab.setAttribute('aria-label', 'OKS support help');
  const panel = document.createElement('div'); panel.id = 'supportPanel'; panel.className = 'hidden';
  panel.innerHTML = '<div class="support-head"><b>'+icon('chat')+' OKS Support</b><button type="button" class="small secondary" id="supportClose">Close</button></div>' +
    '<div id="supportLog"><div class="chat bot">Hello! I can only help with OKS — onboarding, plans, payment approval, MPIN, purity and rate, subscription and coupon codes.</div></div>' +
    '<div class="chips">' + ['How does onboarding work?','How do I create an 11+1 plan?','How do I approve a payment?','I forgot my MPIN','Purity and rate settings','Subscription price','How do I use a coupon code?','I want a demo']
      .map(c => '<button type="button" class="chip">' + esc(c) + '</button>').join('') + '</div>' +
    '<form id="supportForm"><input id="supportInput" placeholder="Ask about OKS…" autocomplete="off"><button type="submit" class="small">Send</button></form>' +
    '<p class="support-foot"><a class="btn small secondary" data-cfg-demo href="tel:' +
    esc(cfgDemoPhone().replace(/[^+\d]/g,'')) + '">Book a Demo</a> ' +
    '<a class="btn small secondary" data-cfg-support href="mailto:' + esc(cfgSupportEmail()) + '">Support</a></p>';
  document.body.appendChild(fab); document.body.appendChild(panel);
  const ask = (q) => { if (!q.trim()) return;
    $('supportLog').innerHTML += '<div class="chat me">' + esc(q) + '</div><div class="chat bot">' + esc(supportAnswer(q)) + '</div>';
    $('supportLog').scrollTop = $('supportLog').scrollHeight; };
  fab.onclick = () => panel.classList.toggle('hidden');
  panel.querySelector('#supportClose').onclick = () => panel.classList.add('hidden');
  panel.querySelectorAll('.chip').forEach(c => c.onclick = () => ask(c.textContent));
  panel.querySelector('#supportForm').onsubmit = (ev) => { ev.preventDefault();
    const v = $('supportInput').value; $('supportInput').value = ''; ask(v); };
}
document.addEventListener('DOMContentLoaded', () => {
  initTheme(); initSupport(); initClock(); decorateIcons(); markUpdated();
  let pending = false;
  new MutationObserver((muts) => {
    if (muts.every((m) => m.target.closest && m.target.closest('.timebar'))) return;
    if (pending) return; pending = true;
    requestAnimationFrame(() => { pending = false; decorateIcons(); }); })
    .observe(document.body, { childList:true, subtree:true });
});

const PLAN_TEMPLATES = {
  '11+1': { name:'Kitty 11+1', payMonths:11, bonusMonths:1, bonusType:'installments', bonusValue:100, drawEnabled:'false', rateMode:'maturity' },
  '12+1': { name:'Kitty 12+1', payMonths:12, bonusMonths:1, bonusType:'installments', bonusValue:100, drawEnabled:'false', rateMode:'maturity' },
  '10+2': { name:'Kitty 10+2', payMonths:10, bonusMonths:2, bonusType:'installments', bonusValue:100, drawEnabled:'false', rateMode:'maturity' },
  'lucky': { name:'Lucky Draw Kitty', payMonths:11, bonusMonths:0, bonusType:'fixed', bonusValue:0, drawEnabled:'true', drawType:'tiers', rateMode:'everyPayment' },
  '11+1lucky': { name:'11+1 + Lucky Draw', payMonths:11, bonusMonths:1, bonusType:'installments', bonusValue:100, drawEnabled:'true', drawType:'tiers', rateMode:'everyPayment' },
  'savings': { name:'Savings Kitty', payMonths:11, bonusMonths:0, bonusType:'fixed', bonusValue:0, drawEnabled:'false', rateMode:'everyPayment' },
  'custom': { name:'My Custom Kitty', payMonths:11, bonusMonths:1, bonusType:'installments', bonusValue:100, drawEnabled:'false', rateMode:'maturity' }
};
