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


/* ---------- accessible brand colour guard ----------
   A tenant/config colour is never used raw: a white or very light brand
   colour would make button text white-on-white. The chosen hue is kept
   and only darkened (or lightened for dark surfaces) until text contrast
   is at least 4.5:1, so old tenants with a light colour saved in the
   Sheet look right without saving anything again. */
function parseHexColor(v) {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(String(v || '').trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function rgbToHex(c) {
  return '#' + [c.r, c.g, c.b].map(x => Math.max(0, Math.min(255, Math.round(x)))
    .toString(16).padStart(2, '0')).join('');
}
function rgbToHsl(c) {
  const r = c.r / 255, g = c.g / 255, b = c.b / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return { h, s, l };
}
function hslToRgb(hsl) {
  const h = ((hsl.h % 360) + 360) % 360 / 360, s = hsl.s, l = hsl.l;
  if (!s) { const v = Math.round(l * 255); return { r: v, g: v, b: v }; }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => {
    if (t < 0) t += 1; if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return { r: Math.round(f(h + 1 / 3) * 255), g: Math.round(f(h) * 255), b: Math.round(f(h - 1 / 3) * 255) };
}
function relativeLuminance(c) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}
function contrastRatio(a, b) {
  const ca = typeof a === 'string' ? parseHexColor(a) : a;
  const cb = typeof b === 'string' ? parseHexColor(b) : b;
  if (!ca || !cb) return 1;
  const la = relativeLuminance(ca), lb = relativeLuminance(cb);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
const BRAND_LIGHT_BGS = ['#ffffff', '#fff8ec', '#f9e8c8'];
const BRAND_DARK_BGS = ['#241a10', '#2e2114'];
function brandHsl(input) {
  const rgb = parseHexColor(input) || parseHexColor('#c2410c');
  const hsl = rgbToHsl(rgb);
  /* Pure white / near-white has no hue to preserve: fall back to the warm
     OKS brand hue instead of turning the shop grey. */
  if (hsl.l > 0.92 && hsl.s < 0.35) return { h: 17, s: 0.88, l: 0.42 };
  return hsl;
}
function accessibleBrandColor(input) {
  const hsl = brandHsl(input);
  let lo = 0, hi = hsl.l;
  const ok = (l) => BRAND_LIGHT_BGS.every(bg =>
    contrastRatio(hslToRgb({ h: hsl.h, s: hsl.s, l }), bg) >= 4.6);
  if (ok(hi)) return rgbToHex(hslToRgb(hsl));
  for (let i = 0; i < 48; i++) {
    const mid = (lo + hi) / 2;
    if (ok(mid)) lo = mid; else hi = mid;
  }
  return rgbToHex(hslToRgb({ h: hsl.h, s: hsl.s, l: lo }));
}
function brandPalette(input) {
  const brand = accessibleBrandColor(input);
  const hsl = rgbToHsl(parseHexColor(brand));
  /* Gradient top: a touch lighter, but white text on it must still pass. */
  let l2 = hsl.l;
  for (let l = hsl.l + 0.02; l <= Math.min(0.72, hsl.l + 0.09); l += 0.01) {
    if (contrastRatio(hslToRgb({ h: hsl.h, s: hsl.s, l }), '#ffffff') >= 4.6) l2 = l;
    else break;
  }
  const brand2 = rgbToHex(hslToRgb({ h: hsl.h, s: hsl.s, l: l2 }));
  /* Text colour for dark surfaces: same hue, lightened until it passes. */
  const src = brandHsl(input);
  let lo = src.l, hi = 1;
  const okDark = (l) => BRAND_DARK_BGS.every(bg =>
    contrastRatio(hslToRgb({ h: src.h, s: Math.max(src.s, 0.45), l }), bg) >= 4.6);
  if (!okDark(lo)) {
    for (let i = 0; i < 48; i++) {
      const mid = (lo + hi) / 2;
      if (okDark(mid)) hi = mid; else lo = mid;
    }
    lo = hi;
  }
  const soft = rgbToHex(hslToRgb({ h: src.h, s: Math.max(src.s, 0.45), l: lo }));
  return { brand, brand2, soft };
}
function applyBrandColor(input) {
  const pal = brandPalette(input);
  if (typeof document !== 'undefined' && document.documentElement && document.documentElement.style) {
    document.documentElement.style.setProperty('--brand', pal.brand);
    document.documentElement.style.setProperty('--brand2', pal.brand2);
    document.documentElement.style.setProperty('--brand-soft', pal.soft);
  }
  return pal;
}
function shopInitials(name) {
  const words = String(name || '').trim().split(/\s+/)
    .map(w => w.replace(/[^A-Za-z0-9]/g, '')).filter(Boolean);
  if (!words.length) return 'OKS';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
/* Shop header logo: the shop's own logo, or a clean initials monogram.
   The OfBuzz logo never stands in for a shop. */
function applyShopLogo(tenant) {
  if (typeof document === 'undefined' || !tenant) return;
  const img = document.getElementById('shopLogo');
  if (!img) return;
  img.dataset.shopLogo = '1';
  let mono = document.getElementById('shopMonogram');
  const showMonogram = () => {
    img.classList.add('hidden'); img.removeAttribute('src'); delete img.dataset.tenantLogo;
    if (!mono) {
      mono = document.createElement('span');
      mono.id = 'shopMonogram'; mono.className = 'shop-monogram';
      mono.setAttribute('aria-hidden', 'true');
      img.parentNode.insertBefore(mono, img);
    }
    mono.textContent = shopInitials(tenant.name || tenant.slug);
    mono.classList.remove('hidden');
  };
  const logo = String(tenant.logoUrl || '').trim();
  if (logo && !logo.startsWith('file:')) {
    img.dataset.tenantLogo = '1';
    img.onerror = () => { img.onerror = null; showMonogram(); };
    img.alt = (tenant.name || 'Shop') + ' logo';
    img.src = logo;
    img.classList.remove('hidden');
    if (mono) mono.classList.add('hidden');
  } else showMonogram();
}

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
function pricingMath(m, y) {
  const out = { monthly: m, yearly: y, monthlyYearTotal: null, saving: null,
    savingPct: null, yearlyPerMonth: null, yearlyPerDay: null, monthlyPerDay: null };
  if (m != null) { out.monthlyYearTotal = m * 12; out.monthlyPerDay = m / 30; }
  if (y != null) { out.yearlyPerMonth = y / 12; out.yearlyPerDay = y / 365; }
  if (m != null && y != null) {
    out.saving = m * 12 - y;
    out.savingPct = m * 12 > 0 ? Math.round(out.saving / (m * 12) * 100) : null;
  }
  return out;
}
function approxMoney(v) {
  if (v == null || !isFinite(v)) return '';
  return 'about ' + money(Math.round(v));
}
function perDayText(v) {
  if (v == null || !isFinite(v)) return '';
  if (v < 3) return 'less than ₹3 a day per group';
  return 'about ₹' + (Math.round(v * 10) / 10).toLocaleString('en-IN') + ' a day per group';
}
const pricingUiState = { period: 'yearly', groups: 1 };
function pricingHtml() {
  const m = cfgPricePerGroup('monthly'), y = cfgPricePerGroup('yearly');
  if (m == null && y == null) return priceLoadingHtml();
  const pm = pricingMath(m, y);
  let period = pricingUiState.period;
  if (period === 'monthly' && m == null) period = 'yearly';
  if (period === 'yearly' && y == null) period = 'monthly';
  pricingUiState.period = period;
  const groups = Math.min(500, Math.max(1, pricingUiState.groups || 1));
  const unit = period === 'monthly' ? m : y;
  const total = unit == null ? null : unit * groups;
  const hasSaving = pm.saving != null && pm.saving > 0;
  const toggleBtn = (p, label, badge) =>
    '<button type="button" class="pricing-toggle-btn' + (period === p ? ' on' : '') +
    '" data-pricing-period="' + p + '" data-icon-done="1" aria-pressed="' +
    (period === p) + '">' + label +
    (badge ? '<span class="best-value-badge">' + badge + '</span>' : '') + '</button>';
  let h = '<div class="pricing-box">' +
    '<div class="pricing-toggle" role="group" aria-label="Choose monthly or yearly pricing">' +
    (m != null ? toggleBtn('monthly', 'Monthly', '') : '') +
    (y != null ? toggleBtn('yearly', 'Yearly', hasSaving ? 'Best Value' : '') : '') +
    '</div>' +
    '<div class="pricing-hero"><span class="price-amt">' + money(unit) + '</span>' +
    '<span class="per"> per group / ' + (period === 'monthly' ? 'month' : 'year') + '</span></div>';
  if (period === 'yearly' && y != null) {
    h += '<p class="pricing-equiv">That is ' + approxMoney(pm.yearlyPerMonth) +
      ' per group per month — ' + perDayText(pm.yearlyPerDay) + '.</p>';
  } else if (period === 'monthly' && m != null) {
    h += '<p class="pricing-equiv">Paying monthly for a full year is ' +
      money(pm.monthlyYearTotal) + ' per group (' + money(m) + ' x 12).</p>';
  }
  if (hasSaving) {
    h += '<div class="saving-banner">' + icon('check', 'saving-ic') + '<span>' +
      (period === 'yearly'
        ? 'You save <b>' + money(pm.saving) + ' per group every year</b> (about ' +
          pm.savingPct + '% less than paying monthly: ' + money(m) + ' x 12 = ' +
          money(pm.monthlyYearTotal) + ', yearly is ' + money(y) + ').'
        : 'Switch to <b>Yearly</b> and save <b>' + money(pm.saving) +
          ' per group every year</b> (about ' + pm.savingPct + '% less: ' +
          money(y) + ' a year instead of ' + money(pm.monthlyYearTotal) + ').') +
      '</span></div>';
  }
  h += '<div class="group-calc"><label for="pricingGroups">How many groups do you need?</label>' +
    '<div class="group-stepper">' +
    '<button type="button" class="secondary" data-pricing-step="-1" data-icon-done="1" aria-label="One group less">−</button>' +
    '<input id="pricingGroups" type="number" min="1" max="500" value="' + groups +
    '" inputmode="numeric" aria-label="Number of groups">' +
    '<button type="button" class="secondary" data-pricing-step="1" data-icon-done="1" aria-label="One group more">+</button>' +
    '</div>' +
    '<div class="calc-line pricing-total"><span>' + groups + ' group' +
    (groups === 1 ? '' : 's') + ' x ' + money(unit) + ' =</span><b>' + money(total) +
    ' <small>/' + (period === 'monthly' ? 'month' : 'year') + '</small></b></div>' +
    '<p class="pricing-members">Unlimited members in every group. ' +
    'Pricing is per group — add more groups any time.</p></div></div>';
  return h;
}
function bindPricingCards(root) {
  (root || document).querySelectorAll('[data-cfg-price]').forEach(box => {
    box.querySelectorAll('[data-pricing-period]').forEach(b => {
      b.onclick = () => { pricingUiState.period = b.dataset.pricingPeriod;
        box.innerHTML = pricingHtml(); bindPricingCards(root); };
    });
    const input = box.querySelector('#pricingGroups');
    if (input) input.addEventListener('input', () => {
      if (input.value === '') return;
      const v = Math.min(500, Math.max(1, parseInt(input.value, 10) || 1));
      pricingUiState.groups = v;
      const keepFocus = document.activeElement === input;
      const sel = input.selectionStart;
      box.innerHTML = pricingHtml(); bindPricingCards(root);
      if (keepFocus) { const again = box.querySelector('#pricingGroups');
        if (again) { again.focus(); try { again.setSelectionRange(sel, sel); } catch (e) {} } }
    });
    box.querySelectorAll('[data-pricing-step]').forEach(b => {
      b.onclick = () => {
        pricingUiState.groups = Math.min(500, Math.max(1,
          (pricingUiState.groups || 1) + Number(b.dataset.pricingStep)));
        box.innerHTML = pricingHtml(); bindPricingCards(root);
      };
    });
  });
}
/* Signup / renewal plan-picker notes, always built from the live database
   price so the saving line can never go stale or lie. */
function updatePlanPickerNotes() {
  const m = cfgPricePerGroup('monthly'), y = cfgPricePerGroup('yearly');
  const pm = pricingMath(m, y);
  const hasSaving = pm.saving != null && pm.saving > 0;
  const mNote = document.getElementById('monthlyNote');
  const yNote = document.getElementById('yearlyNote');
  const badge = document.getElementById('yearlyBadge');
  if (mNote) mNote.textContent = m == null ? 'per group, billed every month'
    : 'per group, billed every month · ' + money(m) + ' x 12 = ' +
      money(pm.monthlyYearTotal) + ' a year';
  if (yNote) yNote.textContent = y == null ? 'per group, billed every year'
    : 'per group, billed every year · ' + approxMoney(pm.yearlyPerMonth) +
      '/month · ' + perDayText(pm.yearlyPerDay) +
      (hasSaving ? ' · Save ' + money(pm.saving) + ' (about ' + pm.savingPct + '%)' : '');
  if (badge) badge.classList.toggle('hidden', !hasSaving);
}
function pricingCalcText(opts) {
  const { period, groups, unit, applied, m, y } = opts;
  const pm = pricingMath(m, y);
  const span = period === 'monthly' ? 'for one month' : 'for one year';
  let text;
  if (applied) {
    text = money(unit) + ' x ' + groups + ' group(s) = ' + money(applied.originalAmount) +
      ' ' + span + ' − coupon ' + applied.couponCode + ' ' + applied.discountPercent +
      '% off (' + money(applied.discountAmount) + ')';
  } else {
    text = money(unit) + ' x ' + groups + ' group(s) = ' + money(unit * groups) + ' ' + span;
  }
  if (period === 'yearly' && pm.saving != null && pm.saving > 0)
    text += ' · Yearly saves ' + money(pm.saving * groups) +
      ' vs paying monthly (about ' + pm.savingPct + '% less)';
  return text;
}
function portalUrl(slug) {
  const base = String(cfgGet('publicBaseUrl') || '').trim().replace(/\/+$/, '');
  if (base) return base + '/customer.html?shop=' + encodeURIComponent(slug || '');
  return location.origin + location.pathname.replace(/[^/]*$/, '') + 'customer.html?shop=' + encodeURIComponent(slug || '');
}
function portalCardHtml(t) {
  const link = portalUrl(t.slug);
  const active = t.subscriptionStatus === 'active' && t.subscriptionExpiry && new Date(t.subscriptionExpiry) > new Date();
  const groups = Number(t.pendingGroups) || Number(t.subscriptionGroups) || Number(t.groupLimit) || 0;
  let meta;
  if (active) {
    meta = (Number(t.groupLimit) > 0 ? Number(t.groupLimit) + ' group(s)' : 'Group plan active') +
      ' · Unlimited members · Active till ' + esc(String(t.subscriptionExpiry).slice(0,10));
  } else if (t.subscriptionStatus === 'suspended') {
    meta = 'Subscription suspended · Please contact OfBuzz support';
  } else if (t.subscriptionStatus === 'rejected') {
    meta = 'Activation not approved · Please contact OfBuzz support';
  } else {
    meta = 'Activation pending' + (groups > 0 ? ' · ' + groups + ' group(s) selected' :
      ' · Choose your groups to activate') + ' · Unlimited members';
  }
  return '<div class="portal-card"><div class="portal-card-head"><div class="portal-card-title">' +
    '<span class="portal-shop">' + esc(t.name || t.slug) + '</span>' +
    '<span class="portal-label">Customer Portal</span></div>' +
    badge(active ? 'active' : (t.subscriptionStatus || 'pending')) + '</div>' +
    '<div class="portal-link">' + esc(link) + '</div>' +
    '<div class="portal-meta">' + esc(meta) + '</div>' +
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
  try { const cached = JSON.parse(sessionStorage.getItem('oks_cfg_cache') || 'null');
    if (cached && cached.map && Date.now() - cached.at < 10*60*1000) {
      OKS_CFG = { ...CFG_FALLBACK, ...cached.map }; OKS_CFG_LIVE = true; applyConfig(); }
  } catch (e) {}
  try {
    let d = null;
    try { d = await api('publicConfig'); } catch (e1) { d = await api('publicInfo'); }
    const map = (d && (d.settings || d.config || d)) || {};
    if (map && typeof map === 'object') { OKS_CFG = { ...CFG_FALLBACK, ...map }; OKS_CFG_LIVE = true;
      try { sessionStorage.setItem('oks_cfg_cache', JSON.stringify({ at: Date.now(), map })); } catch (e) {} }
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
  document.querySelectorAll('[data-cfg-logo]').forEach(el => { if (el.dataset.tenantLogo || el.dataset.shopLogo) return; el.onerror = () => { el.onerror = null; el.src = CFG_FALLBACK.logoUrl; }; el.src = cfgGet('logoUrl','logo') || CFG_FALLBACK.logoUrl; el.alt = cfgGet('brandName','oksName','name') || 'OKS'; });
  document.querySelectorAll('[data-cfg-price]').forEach(el => { el.innerHTML = pricingHtml(); });
  bindPricingCards(); updatePlanPickerNotes();
  document.querySelectorAll('[data-cfg-support]').forEach(el => {
    if (el.tagName === 'A') el.href = 'mailto:' + cfgSupportEmail();
    if (!el.textContent.trim()) el.textContent = 'Support'; });
  document.querySelectorAll('[data-cfg-demo]').forEach(el => {
    if (el.tagName === 'A') el.href = 'tel:' + cfgDemoPhone().replace(/[^+\d]/g,'');
    if (!el.textContent.trim()) el.textContent = 'Book a Demo'; });
  let ann = cfgGet('announcement','announcementText'); if (looksHindi(ann)) ann = '';
  document.querySelectorAll('[data-cfg-announcement]').forEach(el => { el.textContent = ann; el.classList.toggle('hidden', !ann); });
  const color = cfgGet('themeColor','color','brandColor');
  if (/^#[0-9a-fA-F]{6}$/.test(String(color))) applyBrandColor(color);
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
  const box = showModal('<h3>File</h3>' + '<div class="loading-row">' + spinnerHtml('Loading file…') + '</div><p><button type="button" class="secondary" onclick="hideModal()">Close</button></p>');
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
/* ---------- email OTP helpers ---------- */
function maskEmail(email) {
  const parts = String(email || '').trim().toLowerCase().split('@');
  if (parts.length !== 2) return '';
  return (parts[0] ? parts[0][0] : '') + '***@' + parts[1];
}
function emailTypoHint(email) {
  const domain = (String(email || '').trim().toLowerCase().split('@')[1] || '');
  const fixes = { 'gmial.com':'gmail.com', 'gamil.com':'gmail.com', 'gmal.com':'gmail.com',
    'gmail.co':'gmail.com', 'gmail.con':'gmail.com', 'gmail.c':'gmail.com',
    'hotmial.com':'hotmail.com', 'hotmal.com':'hotmail.com', 'yahooo.com':'yahoo.com',
    'yaho.com':'yahoo.com', 'outlok.com':'outlook.com', 'outloo.com':'outlook.com' };
  if (fixes[domain]) return fixes[domain];
  if (/\.(con|cmo|vom|coom)$/.test(domain)) return domain.replace(/\.(con|cmo|vom|coom)$/, '.com');
  return '';
}
function otpSentText(resp, email) {
  const masked = (resp && resp.emailMasked) || maskEmail(email);
  const mins = (resp && resp.expiresInMinutes) || 10;
  let text = 'OTP sent to ' + masked + '. It is valid for ' + mins +
    ' minutes. If it is not in your inbox, please check Spam and Promotions.';
  const hint = (resp && resp.typoHint) || emailTypoHint(email);
  if (hint) text += ' Your email domain looks like a spelling mistake — did you mean @' + hint +
    '? If the OTP does not arrive, correct the email and resend.';
  return text;
}
function startResendTimer(btn, seconds, label) {
  if (!btn) return;
  let left = Math.max(1, Math.round(seconds || 60));
  const baseLabel = label || 'Resend OTP';
  if (btn._otpTimer) clearInterval(btn._otpTimer);
  btn.disabled = true;
  const tick = () => {
    if (left <= 0) {
      clearInterval(btn._otpTimer); btn._otpTimer = null;
      btn.disabled = false; setBtnLabel(btn, baseLabel);
      return;
    }
    setBtnLabel(btn, 'Resend OTP in ' + left + 's');
    left--;
  };
  tick();
  btn._otpTimer = setInterval(tick, 1000);
}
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
  const pm = pricingMath(m, y);
  const saving = pm.saving != null && pm.saving > 0
    ? ' Yearly is the best value: it saves ' + money(pm.saving) +
      ' per group a year (about ' + pm.savingPct + '% less than paying monthly).' : '';
  return 'OKS subscription: ' + parts.join(', or ') + '.' + saving +
    ' Choose monthly or yearly billing and the number of groups you need; the total is price x groups. Members are unlimited in every group. If you have a coupon code, apply it on the payment screen and your discount and final payable will show at once. The payment QR code with the amount filled in appears on the final payment screen — scan it, submit the UTR, and the portal goes live or renews after approval.';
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

/* ---------- advertisement banners (21:9 slider) ----------
   Managed only from the OfBuzz admin panel. The poster image stays clean:
   no headline text is drawn over it, only a small "Ad" label in the
   corner. The admin's line of text sits below the banner. Views are
   counted once per ad per page load; clicks are fire-and-forget and the
   link opens in a new tab, so the portal never waits or gets stuck. */
const AD_CATEGORIES = [
  ['ofbuzz','OfBuzz (own advertisement)'], ['website-digital','Website / Digital Services'],
  ['finance','Finance / Banking'], ['insurance','Insurance'], ['fmcg','FMCG / Daily Products'],
  ['food-beverage','Food and Beverages'], ['fashion','Fashion / Clothing'],
  ['electronics','Electronics / Gadgets'], ['automobile','Automobile'],
  ['education','Education'], ['health','Health / Wellness'],
  ['real-estate','Real Estate'], ['travel','Travel / Hotels'],
  ['home-living','Home and Living'], ['other','Other (non-jewellery)'],
  ['jewellery','Jewellery Industry (not allowed on OKS)']
];
function adCategoryLabel(v) {
  const hit = AD_CATEGORIES.find(c => c[0] === v);
  return hit ? hit[1] : String(v || '-');
}
function safeAdUrl(v) {
  const s = String(v || '').trim();
  return /^https?:\/\/[^\s"'<>]+$/i.test(s) && s.length <= 1000 ? s : '';
}
function adAddDaysStr(dateStr, days) {
  const d = new Date(String(dateStr) + 'T00:00:00Z');
  if (isNaN(d.getTime())) return '';
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
function adDaysBetweenStr(fromStr, toStr) {
  const a = new Date(String(fromStr) + 'T00:00:00Z');
  const b = new Date(String(toStr) + 'T00:00:00Z');
  if (isNaN(a.getTime()) || isNaN(b.getTime())) return null;
  return Math.round((b - a) / 86400000);
}
/* A 1-day ad starting today ends today; 7 days = start .. start+6. */
function adEndDateFor(startDate, durationDays) {
  const n = Number(durationDays);
  if (!startDate || !isFinite(n) || n < 1) return '';
  return adAddDaysStr(startDate, Math.floor(n) - 1);
}
function adDurationFor(startDate, endDate) {
  const d = adDaysBetweenStr(startDate, endDate);
  return d == null || d < 0 ? null : d + 1;
}
function validAds(list) {
  return (Array.isArray(list) ? list : []).filter(a => a && a.id &&
    (safeAdUrl(a.imageUrl) || (!a.imageUrl && a.isDefault))).slice(0, 10);
}
/* Built-in OfBuzz banner design for default ads: pure CSS/SVG shapes and
   the existing light logo, no extra image download, no headline text. */
function adDefaultArtHtml() {
  return '<span class="ad-default-art" aria-hidden="true">' +
    '<svg class="ad-default-svg" viewBox="0 0 2100 900" preserveAspectRatio="xMidYMid slice" focusable="false">' +
    '<defs><linearGradient id="adGrad" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#2a1408"/><stop offset=".55" stop-color="#7c2d12"/>' +
    '<stop offset="1" stop-color="#b45309"/></linearGradient>' +
    '<linearGradient id="adGold" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-color="#f59e0b"/><stop offset="1" stop-color="#fde68a"/></linearGradient></defs>' +
    '<rect width="2100" height="900" fill="url(#adGrad)"/>' +
    '<circle cx="1830" cy="120" r="430" fill="none" stroke="url(#adGold)" stroke-width="3" opacity=".55"/>' +
    '<circle cx="1830" cy="120" r="300" fill="none" stroke="#fbbf24" stroke-width="2" opacity=".35"/>' +
    '<circle cx="1830" cy="120" r="170" fill="#f59e0b" opacity=".14"/>' +
    '<circle cx="240" cy="830" r="330" fill="none" stroke="#fbbf24" stroke-width="2" opacity=".3"/>' +
    '<path d="M0 760 C 420 640, 760 860, 1180 740 S 1900 620, 2100 700 L2100 900 L0 900 Z" fill="#000000" opacity=".22"/>' +
    '<path d="M0 800 C 460 690, 820 890, 1260 780 S 1920 680, 2100 740" fill="none" stroke="url(#adGold)" stroke-width="5" opacity=".8"/>' +
    '</svg>' +
    '<span class="ad-default-logo"><img src="' + CFG_FALLBACK.logoUrl + '" alt="" ' +
    'onerror="this.parentNode.style.display=\'none\'"></span></span>';
}
function adSlideHtml(ad) {
  const img = safeAdUrl(ad.imageUrl);
  const cta = safeAdUrl(ad.ctaUrl);
  const media = img
    ? '<img class="ad-img" src="' + esc(img) + '" alt="' +
      esc(ad.caption || 'Advertisement') + '" loading="lazy" decoding="async">'
    : adDefaultArtHtml();
  const inner = media + '<span class="ad-label">Ad</span>';
  const box = cta
    ? '<a class="ad-media" href="' + esc(cta) + '" target="_blank" rel="noopener noreferrer" ' +
      'data-ad-click="' + esc(ad.id) + '" aria-label="' +
      esc(ad.caption || 'Advertisement') + ' (opens in a new tab)">' + inner + '</a>'
    : '<div class="ad-media">' + inner + '</div>';
  return '<div class="ad-slide" data-ad-id="' + esc(ad.id) + '">' + box + '</div>';
}
function adSliderHtml(ads) {
  const dots = ads.length > 1
    ? '<div class="ad-dots" role="tablist" aria-label="Advertisement slides">' +
      ads.map((a, i) => '<button type="button" class="ad-dot' + (i === 0 ? ' on' : '') +
        '" data-ad-dot="' + i + '" data-icon-done="1" aria-label="Show advertisement ' +
        (i + 1) + ' of ' + ads.length + '"></button>').join('') + '</div>'
    : '';
  return '<div class="ad-slider" data-ad-slider tabindex="0" ' +
    'aria-roledescription="carousel" aria-label="Advertisements">' +
    '<div class="ad-viewport"><div class="ad-track">' +
    ads.map(adSlideHtml).join('') + '</div></div>' +
    '<p class="ad-caption"></p>' + dots + '</div>';
}
const adViewedThisLoad = new Set();
const adClickGuard = {};
function trackAd(id, type) {
  if (!id) return;
  if (type === 'view') {
    if (adViewedThisLoad.has(id)) return;
    adViewedThisLoad.add(id);
  } else {
    const now = Date.now();
    if (adClickGuard[id] && now - adClickGuard[id] < 1000) return;
    adClickGuard[id] = now;
  }
  try { api('adTrack', { id, type }).catch(() => {}); } catch (e) {}
}
const adControllers = {};
function createAdSlider(container, ads, opts) {
  opts = opts || {};
  ads = validAds(ads);
  if (!container || !ads.length) {
    if (container) { container.innerHTML = ''; container.classList.add('hidden'); }
    return null;
  }
  container.classList.remove('hidden');
  container.innerHTML = adSliderHtml(ads);
  const root = container.querySelector('[data-ad-slider]');
  const track = container.querySelector('.ad-track');
  const captionEl = container.querySelector('.ad-caption');
  let index = 0, timer = null, paused = false, destroyed = false, inView = true;
  const autoplayMs = opts.autoplayMs || 5000;
  const reduced = typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  function slides() { return [...container.querySelectorAll('.ad-slide')]; }
  function dots() { return [...container.querySelectorAll('[data-ad-dot]')]; }
  function render() {
    const list = slides();
    if (!list.length) { hideAll(); return; }
    index = Math.max(0, Math.min(index, list.length - 1));
    track.style.transform = 'translateX(-' + (index * 100) + '%)';
    dots().forEach((d, i) => d.classList.toggle('on', i === index));
    const ad = ads[index];
    captionEl.textContent = ad && ad.caption ? ad.caption : '';
    captionEl.classList.toggle('ad-caption-empty', !(ad && ad.caption));
    if (ad && inView && !document.hidden && opts.track !== false) trackAd(ad.id, 'view');
  }
  function hideAll() {
    stop();
    container.innerHTML = '';
    container.classList.add('hidden');
    destroyed = true;
  }
  function goTo(i) {
    const n = slides().length;
    if (!n) return;
    index = ((i % n) + n) % n;
    render();
  }
  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() {
    stop();
    if (destroyed || paused || reduced || slides().length < 2) return;
    timer = setInterval(() => {
      if (destroyed || !container.isConnected) { destroy(); return; }
      if (paused || document.hidden || !inView) return;
      next();
    }, autoplayMs);
  }
  function pause() { paused = true; stop(); }
  function resume() { paused = false; start(); }
  function destroy() {
    destroyed = true; stop();
    document.removeEventListener('visibilitychange', onVis);
    if (io) io.disconnect();
  }
  function onVis() {
    if (document.hidden) stop();
    else { render(); start(); }
  }
  document.addEventListener('visibilitychange', onVis);
  let io = null;
  if (typeof IntersectionObserver === 'function') {
    io = new IntersectionObserver((entries) => {
      inView = entries.some(e => e.isIntersecting);
      if (inView) { render(); start(); } else stop();
    }, { threshold: 0.35 });
    io.observe(container);
  }
  root.addEventListener('mouseenter', pause);
  root.addEventListener('mouseleave', resume);
  root.addEventListener('focusin', pause);
  root.addEventListener('focusout', resume);
  root.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowRight') { ev.preventDefault(); next(); }
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); prev(); }
  });
  dots().forEach(d => d.addEventListener('click', () => {
    goTo(Number(d.dataset.adDot)); start();
  }));
  /* Image that fails to load removes only its own slide; if every image
     fails the whole section disappears. No broken-image icon, no box. */
  container.querySelectorAll('img.ad-img').forEach(img => {
    img.addEventListener('error', () => {
      const slide = img.closest('.ad-slide');
      const pos = slides().indexOf(slide);
      if (pos < 0) return;
      ads.splice(pos, 1);
      slide.remove();
      const dotWrap = container.querySelector('.ad-dots');
      if (dotWrap) {
        if (ads.length < 2) dotWrap.remove();
        else dotWrap.innerHTML = ads.map((a, i) =>
          '<button type="button" class="ad-dot" data-ad-dot="' + i +
          '" data-icon-done="1" aria-label="Show advertisement ' + (i + 1) +
          ' of ' + ads.length + '"></button>').join('');
        dots().forEach(d => d.addEventListener('click', () => {
          goTo(Number(d.dataset.adDot)); start();
        }));
      }
      if (!ads.length) { hideAll(); return; }
      if (index >= ads.length) index = ads.length - 1;
      render(); start();
    });
  });
  /* Click counting never blocks the link: it opens in a new tab and the
     count is sent in the background. */
  container.querySelectorAll('[data-ad-click]').forEach(a => {
    a.addEventListener('click', () => { if (opts.track !== false) trackAd(a.dataset.adClick, 'click'); });
  });
  /* Mobile swipe (also works with a mouse drag). */
  let startX = null, startY = null;
  root.addEventListener('pointerdown', (ev) => {
    startX = ev.clientX; startY = ev.clientY; pause();
  });
  root.addEventListener('pointerup', (ev) => {
    if (startX == null) return;
    const dx = ev.clientX - startX, dy = ev.clientY - startY;
    startX = null; startY = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) next(); else prev();
    }
    resume();
  });
  root.addEventListener('pointercancel', () => { startX = null; resume(); });
  render();
  start();
  const ctrl = { next, prev, goTo, pause, resume, destroy,
    index: () => index, count: () => slides().length,
    isPaused: () => paused || !!document.hidden || !inView,
    setHidden(hidden) {
      container.classList.toggle('hidden', !!hidden);
      if (hidden) pause(); else { render(); resume(); }
    } };
  if (container.id) adControllers[container.id] = ctrl;
  return ctrl;
}
/* Fetch and mount one placement. No live ad (or any error) means the
   section stays fully hidden: never an empty box on the portal. */
async function mountAds(containerId, placement) {
  const container = $(containerId);
  if (!container || container.dataset.adsMounted === placement) return null;
  container.dataset.adsMounted = placement;
  try {
    const d = await api('adsList', { placement });
    const ads = validAds(d && d.ads);
    if (!ads.length) { container.innerHTML = ''; container.classList.add('hidden'); return null; }
    return createAdSlider(container, ads);
  } catch (e) {
    container.innerHTML = ''; container.classList.add('hidden');
    delete container.dataset.adsMounted;
    return null;
  }
}
function setAdsHidden(containerId, hidden) {
  const ctrl = adControllers[containerId];
  if (ctrl) ctrl.setHidden(hidden);
  else { const c = $(containerId); if (c && c.innerHTML) c.classList.toggle('hidden', !!hidden); }
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme(); applyConfig(); initSupport(); initClock(); decorateIcons(); markUpdated();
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
