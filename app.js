/* CashCows demo app · static single page app, state lives in localStorage. Demo data only. */
(function () {
  'use strict';
  const C = window.CC, KEY = 'cashcows_demo_v3';
  const root = document.getElementById('root'), modalEl = document.getElementById('modal'), toastsEl = document.getElementById('toasts');

  /* ---------- state ---------- */
  function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 3) return s; } catch (e) { /* ignore */ } return C.seed(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable, state stays in memory */ } }
  let S = load();
  const ui = { tab: 'primary', fModel: 'all', fCountry: 'all', sort: 'featured', authMode: 'signup', role: 'investor', listModel: 'fattening', docs: {}, modal: null, lastRoute: '' };

  /* ---------- helpers ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const usd = (n, d = 2) => (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const px = n => usd(n, 3);
  const tiny = n => (n !== 0 && Math.abs(n) < 0.1 ? usd(n, 4) : usd(n));
  const int = n => Math.round(n).toLocaleString('en-US');
  const pc = (n, d = 1) => (n >= 0 ? '+' : '') + (n * 100).toFixed(d) + '%';
  const dateOf = d => new Date(2026, 11, 11 + d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const me = () => S.users.find(u => u.id === S.session) || null;
  const asset = id => S.assets.find(a => a.id === id);
  const farm = id => S.farms.find(f => f.id === id);
  const uid = p => p + (S.seq++);
  const myHoldings = u => S.holdings.filter(h => h.userId === u.id && h.shares > 0);
  const holding = (u, aid) => S.holdings.find(h => h.userId === u.id && h.assetId === aid);
  const listed = (u, aid) => S.orders.filter(o => o.sellerId === u.id && o.assetId === aid).reduce((s, o) => s + o.shares, 0);
  const pending = () => S.assets.filter(a => a.status === 'pending');
  const portfolioValue = (u, day) => myHoldings(u).filter(h => h.day <= day).reduce((s, h) => s + h.shares * C.nav(asset(h.assetId), day), 0);
  function addTx(userId, type, label, amount, method) { S.txs.unshift({ id: uid('t'), userId, day: S.day, type, label, amount, method: method || 'Demo balance' }); }
  function toast(msg, sub) { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = esc(msg) + (sub ? '<small>' + esc(sub) + '</small>' : ''); toastsEl.appendChild(t); setTimeout(() => { t.style.transition = 'opacity .4s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 400); }, 3800); }

  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    store: '<path d="M4 9v11h16V9"/><path d="M3 9l1.5-5h15L21 9a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M9.5 20v-5h5v5"/>',
    pie: '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18"/><circle cx="16.5" cy="15" r="1"/>',
    farm: '<path d="M12 21v-8"/><path d="M12 13c0-4-3-6-7-6 0 4 3 6 7 6z"/><path d="M12 11c0-3 2.5-5 6-5 0 3-2.5 5-6 5z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
    coins: '<circle cx="9" cy="9" r="6"/><path d="M15.5 9.5a6 6 0 1 1-6 9"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
    tag: '<path d="M12 2.5 19 8v9.5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8z"/><circle cx="12" cy="8.5" r="1.6"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    cam: '<rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 10.5l5-3v9l-5-3z"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
    scale: '<path d="M12 4v16M7 20h10M5 8h14"/><path d="M5 8l-2.5 6a3 3 0 0 0 5 0zM19 8l-2.5 6a3 3 0 0 0 5 0z"/>',
    swap: '<path d="M7 7h13l-3-3M17 17H4l3 3"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'
  };
  const I = n => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';
  const LOGO = '<svg viewBox="0 0 24 24"><path d="M12 2 20 8v9a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8z" fill="#0F2E22"/><circle cx="12" cy="8.3" r="1.9" fill="#fff"/><path d="M8.5 14h7M8.5 17.2h4.5" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></svg>';
  const logo = (href) => '<a class="logo" href="' + href + '"><span class="mark">' + LOGO + '</span>CashCows <small>Demo</small></a>';

  function art(a) {
    const h = C.hash(a.id) % 40, dairy = a.model === 'dairy';
    const c1 = dairy ? 'hsl(' + (172 + h / 4) + ' 42% 32%)' : 'hsl(' + (148 + h / 3) + ' 46% 27%)';
    const c2 = dairy ? 'hsl(' + (184 + h / 4) + ' 52% 15%)' : 'hsl(' + (156 + h / 3) + ' 56% 12%)';
    const g = 'g' + a.id + (Math.random() * 1e6 | 0);
    return '<svg class="hill" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient><radialGradient id="' + g + 's" cx=".8" cy=".15" r=".7"><stop offset="0" stop-color="rgba(255,255,255,.34)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></radialGradient></defs><rect width="400" height="200" fill="url(#' + g + ')"/><rect width="400" height="200" fill="url(#' + g + 's)"/><path d="M0 150C80 110 140 170 220 135S340 110 400 140V200H0z" fill="rgba(255,255,255,.07)"/><path d="M0 172C90 140 170 190 260 160S360 150 400 165V200H0z" fill="rgba(0,0,0,.18)"/></svg>';
  }
  function eartag(a) {
    const t = String(a.tag || 'ID').toUpperCase().split('-'); const top = t.length > 1 ? t[0] : 'TAG', bot = t.length > 1 ? t.slice(1).join('-') : t[0];
    return '<svg class="eartag" viewBox="0 0 80 104" aria-hidden="true"><path d="M40 2 70 26v54a22 22 0 0 1-22 22H32a22 22 0 0 1-22-22V26z" fill="#fff"/><circle cx="40" cy="24" r="6.5" fill="#0F2E22"/><text x="40" y="57" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="600" font-size="12" fill="#2A6F54">' + esc(top.slice(0, 6)) + '</text><text x="40" y="79" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="700" font-size="' + (bot.length > 5 ? 12 : 18) + '" fill="#0F2E22">' + esc(bot.slice(0, 8)) + '</text></svg>';
  }
  const PHASE = { funding: ['Funding open', 'warn'], fattening: ['Fattening', 'ok'], producing: ['Producing', 'ok'], settling: ['Settling', 'warn'], settled: ['Settled', ''], pending: ['In verification', 'warn'], rejected: ['Rejected', 'bad'] };
  function phaseTag(a) { const p = PHASE[C.phase(a, S.day)] || ['Live', 'ok']; return '<span class="tag ' + p[1] + '"><span class="dot' + (p[1] === 'ok' ? ' live' : '') + '"></span>' + p[0] + '</span>'; }
  const modelTag = a => '<span class="tag">' + (a.model === 'dairy' ? 'Dairy' : 'Fattening') + '</span>';

  function chart(series, o) {
    o = o || {}; const W = 640, H = o.h || 220, pl = 50, pr = 14, pt = 14, pb = 28;
    const xs = [], ys = []; series.forEach(s => s.pts.forEach(p => { xs.push(p[0]); ys.push(p[1]); }));
    let x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    if (y1 - y0 < 1e-9) { y1 += 1; y0 -= 1; } const pad = (y1 - y0) * 0.14; y0 -= pad; y1 += pad; if (x1 === x0) x1 = x0 + 1;
    const X = x => pl + (x - x0) / (x1 - x0) * (W - pl - pr), Y = y => H - pb - (y - y0) / (y1 - y0) * (H - pt - pb);
    const fy = o.fy || (v => int(v)); let out = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || 'chart') + '"><defs><linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>';
    for (let i = 0; i <= 3; i++) { const v = y0 + (y1 - y0) * i / 3, y = Y(v); out += '<line class="gridl" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (pl - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + fy(v) + '</text>'; }
    (o.xl || []).forEach((l, i, arr) => { out += '<text x="' + X(l[0]) + '" y="' + (H - 8) + '" text-anchor="' + (i === 0 ? 'start' : i === arr.length - 1 ? 'end' : 'middle') + '">' + esc(l[1]) + '</text>'; });
    series.forEach(s => {
      if (!s.pts.length) return; let d = '', len = 0;
      s.pts.forEach((p, i) => { const x = X(p[0]), y = Y(p[1]); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); if (i) { const q = s.pts[i - 1]; len += Math.hypot(x - X(q[0]), y - Y(q[1])); } });
      if (s.area) out += '<path class="area" d="' + d + 'L' + X(s.pts[s.pts.length - 1][0]).toFixed(1) + ' ' + (H - pb) + 'L' + X(s.pts[0][0]).toFixed(1) + ' ' + (H - pb) + 'Z" fill="url(#ar)"/>';
      if (s.dots) s.pts.forEach(p => { out += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="4.5" class="wdot"/>'; });
      else out += '<path class="line ' + (s.cls || '') + '" style="--len:' + Math.ceil(len + 4) + '" d="' + d + '"/>';
      if (s.end) { const p = s.pts[s.pts.length - 1]; out += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="4" fill="currentColor"/>'; }
    });
    return out + '</svg>';
  }
  function bars(vals, fy) {
    const W = 640, H = 200, pl = 50, pb = 24, pt = 12, max = Math.max.apply(null, vals) * 1.15 || 1, bw = (W - pl - 10) / vals.length;
    let out = '<svg class="chart bars" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Daily payouts">';
    for (let i = 0; i <= 2; i++) { const v = max * i / 2, y = H - pb - (v / max) * (H - pb - pt); out += '<line class="gridl" x1="' + pl + '" x2="' + (W - 10) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (pl - 8) + '" y="' + (y + 4) + '" text-anchor="end">' + fy(v) + '</text>'; }
    vals.forEach((v, i) => { const h = (v / max) * (H - pb - pt); out += '<rect x="' + (pl + i * bw + 2) + '" y="' + (H - pb - h) + '" width="' + (bw - 4) + '" height="' + h + '" rx="3" fill="currentColor" opacity="' + (i === vals.length - 1 ? '.95' : '.34') + '" style="animation-delay:' + (i * 0.02) + 's"/>'; });
    return out + '<text x="' + pl + '" y="' + (H - 6) + '">30 days ago</text><text x="' + (W - 10) + '" y="' + (H - 6) + '" text-anchor="end">Today</text></svg>';
  }

  /* ---------- engine ---------- */
  function settle(a) {
    const finalKg = a.entryKg + C.adgEff(a) * a.cycleDays, profit = C.profitAt(a, finalKg);
    const pps = (C.raise(a) + C.investorGain(profit)) / a.shares;
    S.holdings.filter(h => h.assetId === a.id && h.shares > 0).forEach(h => {
      const u = S.users.find(x => x.id === h.userId); if (!u) return; const amt = h.shares * pps;
      u.balance += amt; u.earned += amt - h.cost; (u.closed = u.closed || []).unshift({ tag: a.tag, breed: a.breed, shares: h.shares, cost: h.cost, proceeds: amt, day: S.day });
      addTx(u.id, 'settlement', 'Cycle settled · ' + a.tag + ' · ' + int(finalKg) + ' kg avg', amt, 'Sale proceeds');
    });
    S.holdings = S.holdings.filter(h => h.assetId !== a.id); S.orders = S.orders.filter(o => o.assetId !== a.id);
    const f = farm(a.farmId), owner = f && S.users.find(x => x.id === f.ownerId);
    if (owner && profit > 0) { const fs = profit * C.FEES.farmerShare; owner.balance += fs; addTx(owner.id, 'farm', 'Farm performance share · ' + a.tag, fs, 'Sale proceeds'); }
    a.status = 'settled'; a.finalKg = finalKg; a.settledDay = S.day; a.settlePps = pps;
  }
  function fillOrder(o) {
    const u = S.users.find(x => x.id === o.sellerId), h = u && holding(u, o.assetId); if (!u || !h) { S.orders = S.orders.filter(x => x !== o); return; }
    const a = asset(o.assetId), gross = o.shares * o.price, net = gross * (1 - C.FEES.secondary), costPart = h.cost * (o.shares / h.shares);
    u.balance += net; u.earned += net - costPart; h.cost -= costPart; h.shares -= o.shares;
    addTx(u.id, 'sale', 'Sold ' + int(o.shares) + ' shares · ' + a.tag, net, 'Marketplace');
    S.orders = S.orders.filter(x => x !== o); S.holdings = S.holdings.filter(x => x.shares > 0);
  }
  function advance(n) {
    const u = me(), agg = {}; let settledN = 0, filled = 0, before = u ? u.balance : 0;
    for (let i = 0; i < n; i++) {
      S.day++;
      S.holdings.forEach(h => { const a = asset(h.assetId); if (a && a.status === 'live' && a.model === 'dairy' && h.shares > 0) { const k = h.userId + '|' + a.id; agg[k] = (agg[k] || 0) + h.shares * C.dailyPayoutPerShare(a, S.day); } });
      S.assets.forEach(a => { if (a.model === 'fattening' && a.status === 'live' && S.day >= a.startDay + a.cycleDays) { settle(a); settledN++; } });
      S.orders.slice().forEach(o => { if (!o.sellerId) return; const a = asset(o.assetId); if (!a || a.status !== 'live') return; if (o.price <= C.nav(a, S.day) * 1.04 && C.rnd(o.id + 'f' + S.day) < 0.34) { fillOrder(o); filled++; } });
    }
    Object.keys(agg).forEach(k => { const p = k.split('|'), x = S.users.find(y => y.id === p[0]), a = asset(p[1]); if (!x) return; x.balance += agg[k]; x.earned += agg[k]; addTx(x.id, 'payout', 'Milk revenue · ' + a.tag + ' · ' + n + (n > 1 ? ' days' : ' day'), agg[k], 'Daily payout'); });
    save(); render(true);
    const bits = []; if (u && u.balance - before > 0.00005) bits.push(tiny(u.balance - before) + ' credited'); if (settledN) bits.push(settledN + ' cycle' + (settledN > 1 ? 's' : '') + ' settled'); if (filled) bits.push(filled + ' sell offer' + (filled > 1 ? 's' : '') + ' filled');
    toast('Demo day ' + S.day + ' · ' + dateOf(S.day), bits.join(' · ') || 'Weights and payouts updated');
  }

  function newUser(o) {
    const u = { id: uid('u'), name: o.name, email: o.email.toLowerCase(), pw: C.hash('cc:' + o.email.toLowerCase() + ':' + o.password), role: o.role, country: o.country || '', balance: C.START_BALANCE, earned: 0, farmId: null, closed: [], createdDay: S.day };
    S.users.push(u); addTx(u.id, 'deposit', 'Demo balance credited', C.START_BALANCE, 'Demo'); return u;
  }
  function makeFarm(u, name, region, country) { const f = { id: uid('f'), name: name || (u.name + ' Farm'), region: region || 'Region not set', country: country || u.country || 'Country not set', ha: 0, herd: 0, since: 2026, verified: false, cams: 0, ownerId: u.id }; S.farms.push(f); u.farmId = f.id; u.role = 'farmer'; return f; }
  function demoLogin(role) {
    const email = 'demo-' + role + '@cashcows.demo'; let u = S.users.find(x => x.email === email);
    if (!u) {
      u = newUser({ name: role === 'farmer' ? 'Luisa Fernández' : 'Alex Morgan', email, password: 'demo', role, country: role === 'farmer' ? 'Venezuela' : 'United Arab Emirates' });
      if (role === 'farmer') { const f = farm('f1'); f.ownerId = u.id; u.farmId = 'f1'; }
      else {
        u.balance = 6420.5; S.txs = S.txs.filter(t => t.userId !== u.id);
        [['a2', 2500, -80], ['a1', 1200, -40], ['a6', 150, -55], ['a7', 300, -150], ['a10', 600, -200]].forEach(r => {
          const a = asset(r[0]); if (!a || a.status !== 'live') return; const cost = r[1] * C.sharePrice(a) * (1 + C.FEES.primary); S.holdings.push({ userId: u.id, assetId: a.id, shares: r[1], cost, day: r[2] });
          if (a.model === 'dairy') for (let d = r[2]; d <= 0; d++) u.earned += r[1] * C.dailyPayoutPerShare(a, d);
        });
        const T = (day, type, label, amount, method) => S.txs.push({ id: uid('t'), userId: u.id, day, type, label, amount, method });
        T(0, 'payout', 'Milk revenue · HERD-0210 · 7 days', 600 * 7 * asset('a10').netDay / 6000, 'Daily payout');
        T(0, 'payout', 'Milk revenue · BF-000101 · 7 days', 300 * 7 * 0.45 / 1000, 'Daily payout');
        T(-40, 'buy', 'Bought 1,200 shares · LOT-2041', -1200 * C.sharePrice(asset('a1')) * 1.015, 'Card');
        T(-55, 'buy', 'Bought 150 shares · NE-0931', -150 * C.sharePrice(asset('a6')) * 1.015, 'Demo balance');
        T(-80, 'buy', 'Bought 2,500 shares · LOT-0317', -2500 * C.sharePrice(asset('a2')) * 1.015, 'USDC · Solana');
        T(-200, 'deposit', 'Demo balance credited', 10000, 'Demo');
      }
    }
    S.session = u.id; save(); location.hash = role === 'farmer' ? '#/app/farm' : '#/app/dashboard'; render();
    toast('Welcome, ' + u.name.split(' ')[0], 'You are in the demo as ' + (role === 'farmer' ? 'a farmer' : 'an investor'));
  }

  /* ---------- views: public ---------- */
  function ribbon() { return '<div class="ribbon"><b>Demo environment.</b> Sample data, simulated payments, no real money and no real assets.</div>'; }
  function vLanding() {
    const a = asset('a1'), u = me();
    return '<div class="land"><nav class="land-nav">' + logo('#/') + '<div style="display:flex;gap:10px">' + (u ? '<a class="btn primary sm" href="#/app/dashboard">Open app</a>' : '<a class="btn ghost sm" href="#/auth" data-act="auth-mode" data-mode="login">Sign in</a><a class="btn primary sm" href="#/auth" data-act="auth-mode" data-mode="signup">Create account</a>') + '</div></nav>' +
      '<header class="hero"><div class="stagger"><span class="tag ok card" style="padding:0 10px"><span class="dot live"></span>Fattening cycles and marketplace now in demo</span><h1 class="card" style="padding:0;margin-top:18px">Own real livestock.<br><em>Earn from real growth.</em></h1><p class="lead card" style="padding:0">CashCows lets anyone buy verified shares in cattle being fattened and in dairy buffalo, pay by card or crypto, and trade positions on an open marketplace. Farmers list pre-verified animals and get funded directly.</p><div class="cta card" style="padding:0"><button class="btn primary lg glow" data-act="demo" data-role="investor">Enter as investor ' + I('arrow') + '</button><button class="btn ghost lg" data-act="demo" data-role="farmer">Enter as farmer</button></div><div class="facts card" style="padding:0"><div><b>$10,000</b>demo balance on sign up</div><div><b>5 checks</b>before any listing goes live</div><div><b>2 models</b>fattening and dairy</div></div></div>' +
      '<div class="hero-stack"><div class="glass strong hero-card hs-a card"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div><div class="xs muted">Fattening cycle · ' + esc(a.tag) + '</div><div style="font-family:var(--display);font-size:22px;font-weight:600;margin-top:4px">' + esc(a.breed) + '</div><div class="small muted">' + esc(farm(a.farmId).name) + ', ' + esc(farm(a.farmId).country) + '</div></div><div style="width:54px">' + eartag(a).replace('class="eartag"', 'style="width:54px;display:block"') + '</div></div><div class="stats" style="margin:18px 0 14px"><div><span>Entry</span><b>' + a.entryKg + ' kg</b></div><div><span>Today</span><b>' + int(C.kgAt(a, S.day)) + ' kg</b></div><div><span>Target</span><b>' + int(C.targetKg(a)) + ' kg</b></div></div><div class="bar-l"><span>Cycle progress</span><span>Day ' + C.elapsed(a, S.day) + ' of ' + a.cycleDays + '</span></div><div class="bar"><i style="width:' + (C.progress(a, S.day) * 100).toFixed(0) + '%"></i></div></div>' +
      '<div class="glass strong hs-b card" style="animation-delay:.18s"><div class="xs muted">Milk revenue paid today</div><div style="font-family:var(--display);font-size:32px;font-weight:600;margin:6px 0 2px">$0.44</div><div class="small up">3 dairy buffalo · paid in USDT</div></div>' +
      '<div class="glass strong hs-c card" style="animation-delay:.3s"><div class="xs muted" style="margin-bottom:8px">Pre-verification</div>' + C.CHECKS.slice(1, 5).map(c => '<div style="display:flex;gap:9px;align-items:center;font-size:13px;padding:4px 0"><span class="up">' + I('check') + '</span>' + esc(c.label) + '</div>').join('') + '</div></div></header>' +
      '<section class="section"><h2>Two ways to own, one marketplace to trade</h2><p class="sub">Pick short fattening cycles that end in a sale, long term dairy animals that pay out from milk revenue, or both.</p><div class="cols-2 stagger">' +
      '<div class="glass card lift feat"><div class="ico">' + I('scale') + '</div><h3>Fattening cycles</h3><p>Fund young cattle or buffalo through a 110 to 180 day finishing cycle. Weigh-ins are logged in the app. At the end the lot is sold by live weight and proceeds are split: 70% of profit to share holders, 20% to the farmer, 10% to the platform.</p></div>' +
      '<div class="glass card lift feat"><div class="ico">' + I('drop') + '</div><h3>Dairy ownership</h3><p>Hold shares in producing dairy buffalo and cows. Net milk revenue is distributed daily in stablecoin to holders. The original CashCows model, now side by side with fattening.</p></div></div></section>' +
      '<section class="section band"><h2>How it works</h2><p class="sub">Supply is gated by verification. Demand needs nothing more than a name, an email and a password.</p><div class="cols-3 stagger">' +
      [['Farmers list', 'A farmer registers, describes the animal or lot, and uploads ownership, vet and tag documents.'], ['CashCows verifies', 'Five checks run before publication, including an on-site inspection with a calibrated scale. Unverified assets cannot be bought.'], ['Users buy and trade', 'Buy shares from $1 by card, crypto or balance. Sell any time to other users on the secondary market.']].map((s, i) => '<div class="glass card lift feat"><div class="step-n">' + (i + 1) + '</div><h3>' + s[0] + '</h3><p>' + s[1] + '</p></div>').join('') + '</div>' +
      '<div style="margin-top:34px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn primary lg" href="#/auth" data-act="auth-mode" data-mode="signup">Create a demo account</a><button class="btn ghost lg" data-act="demo" data-role="investor">Skip sign up</button></div></section>' +
      '<footer class="foot">CashCows demo. This is a product demonstration running entirely in your browser. All farms, animals, prices, weights, payouts and returns shown are illustrative sample data. Nothing here is an offer, a solicitation or investment advice. Projected figures are not guaranteed and real livestock outcomes depend on animal health, feed costs and market prices.</footer></div>';
  }
  function vAuth() {
    const su = ui.authMode === 'signup';
    return '<div class="auth"><div class="glass strong auth-card card">' + logo('#/') + '<h2>' + (su ? 'Create your account' : 'Welcome back') + '</h2><p class="muted small" style="margin-bottom:20px">' + (su ? 'No email verification in the demo. You start with a $10,000 demo balance.' : 'Sign in with the account you created in this browser.') + '</p>' +
      '<div class="seg wide" style="margin-bottom:18px"><button class="' + (su ? 'on' : '') + '" data-act="auth-mode" data-mode="signup">Sign up</button><button class="' + (su ? '' : 'on') + '" data-act="auth-mode" data-mode="login">Sign in</button></div>' +
      '<form data-form="auth" style="display:flex;flex-direction:column;gap:14px" novalidate>' +
      (su ? '<div class="role-pick"><button type="button" class="' + (ui.role === 'investor' ? 'on' : '') + '" data-act="role" data-role="investor">' + I('trend') + '<b>Investor</b><span>Buy and trade shares</span></button><button type="button" class="' + (ui.role === 'farmer' ? 'on' : '') + '" data-act="role" data-role="farmer">' + I('farm') + '<b>Farmer</b><span>List animals, get funded</span></button></div><div class="field"><label for="f-name">Full name</label><input class="input" id="f-name" name="name" autocomplete="name" placeholder="Your name" required></div>' : '') +
      '<div class="field"><label for="f-email">Email</label><input class="input" id="f-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required></div>' +
      '<div class="field"><label for="f-pw">Password</label><input class="input" id="f-pw" name="password" type="password" autocomplete="' + (su ? 'new-password' : 'current-password') + '" placeholder="Any throwaway password" required></div>' +
      (su && ui.role === 'farmer' ? '<div class="field"><label for="f-farm">Farm name</label><input class="input" id="f-farm" name="farm" placeholder="e.g. Finca La Esperanza"></div><div class="grid-2"><div class="field"><label for="f-region">Region</label><input class="input" id="f-region" name="region" placeholder="State or province"></div><div class="field"><label for="f-country">Country</label><input class="input" id="f-country" name="country" placeholder="Country"></div></div>' : '') +
      '<div id="auth-err" class="small down" role="alert"></div><button class="btn primary lg block" type="submit">' + (su ? 'Create account and enter' : 'Sign in') + '</button></form>' +
      '<div class="divider">or skip the form</div><div class="grid-2"><button class="btn ghost" data-act="demo" data-role="investor">Demo investor</button><button class="btn ghost" data-act="demo" data-role="farmer">Demo farmer</button></div>' +
      '<p class="note" style="margin-top:18px">Demo only. Accounts are stored in this browser and nowhere else. Do not reuse a real password.</p></div></div>';
  }

  /* ---------- views: shell ---------- */
  const NAV = [['dashboard', 'Dashboard', 'home'], ['market', 'Marketplace', 'store'], ['portfolio', 'Portfolio', 'pie'], ['wallet', 'Wallet', 'wallet']];
  function shell(page, title, body) {
    const u = me(), pend = pending().length, on = k => (page === k ? ' class="on"' : '');
    const link = n => '<a href="#/app/' + n[0] + '"' + on(n[0]) + '>' + I(n[2]) + n[1] + '</a>';
    const clockBtns = [1, 7, 30].map(n => '<button data-act="advance" data-n="' + n + '">+' + n + 'd</button>').join('');
    return '<div class="shell"><aside class="side">' + logo('#/app/dashboard') + '<nav class="nav">' + NAV.map(link).join('') +
      (u.role === 'farmer' ? '<div class="nav-h">Farm</div>' + link(['farm', 'My farm', 'farm']) + link(['list', 'List an asset', 'plus']) : '') +
      '<div class="nav-h">Demo tools</div><a href="#/app/verify"' + on('verify') + '>' + I('shield') + 'Verification desk' + (pend ? '<span class="count">' + pend + '</span>' : '') + '</a>' + link(['settings', 'Settings', 'settings']) + '</nav>' +
      '<div class="glass soft clock"><div class="xs muted" style="display:flex;gap:7px;align-items:center">' + I('clock') + 'Time machine</div><div class="d">Day ' + S.day + '</div><div class="xs muted">' + dateOf(S.day) + '</div><div class="row">' + clockBtns + '</div></div></aside>' +
      '<main class="main"><div class="top"><h1>' + title + '</h1><div class="right"><a class="glass chip" href="#/app/wallet">' + I('wallet') + '<span class="num">' + usd(u.balance) + '</span><span class="hide-m muted small">demo balance</span></a><a class="avatar" href="#/app/settings" title="' + esc(u.name) + '">' + esc(u.name.trim().charAt(0).toUpperCase() || 'U') + '</a></div></div>' +
      '<div class="glass soft mclock"><b>Day ' + S.day + ' · ' + dateOf(S.day) + '</b>' + clockBtns + '</div>' + body + '</main>' +
      '<nav class="glass tabbar">' + NAV.concat(u.role === 'farmer' ? [['farm', 'Farm', 'farm']] : [['verify', 'Verify', 'shield']]).map(n => '<a href="#/app/' + n[0] + '"' + on(n[0]) + '>' + I(n[2]) + n[1] + '</a>').join('') + '</nav></div>';
  }
  const count = (v, o) => { const dec = (o && o.dec) != null ? o.dec : 2, pre = (v < 0 ? '-' : (o && o.plus && v > 0 ? '+' : '')) + ((o && o.prefix) != null ? o.prefix : '$'); return '<span data-count="' + Math.abs(v) + '" data-dec="' + dec + '" data-prefix="' + pre + '">' + pre + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + '</span>'; };
  const TXI = { payout: 'drop', buy: 'store', sale: 'swap', settlement: 'scale', deposit: 'down', withdraw: 'up', farm: 'farm' };
  function txRow(t) { return '<div class="li"><div class="ic">' + I(TXI[t.type] || 'coins') + '</div><div><div class="t">' + esc(t.label) + '</div><div class="m">' + dateOf(t.day) + ' · ' + esc(t.method) + '</div></div><div class="r ' + (t.amount >= 0 ? 'up' : '') + '">' + (t.amount >= 0 ? '+' : '') + tiny(t.amount) + '</div></div>'; }

  function vDashboard() {
    const u = me(), hs = myHoldings(u), val = portfolioValue(u, S.day), cost = hs.reduce((s, h) => s + h.cost, 0), pnl = val - cost;
    const pts = []; for (let d = S.day - 59; d <= S.day; d++) pts.push([d, portfolioValue(u, d)]);
    const txs = S.txs.filter(t => t.userId === u.id).slice(0, 6);
    const next = S.assets.filter(a => a.status === 'live' && a.sold < a.shares).sort((a, b) => (b.model === 'fattening') - (a.model === 'fattening') || C.projReturn(b) - C.projReturn(a)).slice(0, 3);
    return shell('dashboard', 'Hello, ' + esc(u.name.split(' ')[0]),
      '<div class="kpis stagger"><div class="glass card kpi hero-card"><div class="l">' + I('pie') + 'Portfolio value</div><div class="v">' + count(val) + '</div><div class="s">' + hs.length + ' position' + (hs.length === 1 ? '' : 's') + '</div></div>' +
      '<div class="glass card kpi lift"><div class="l">' + I('wallet') + 'Demo balance</div><div class="v">' + count(u.balance) + '</div><div class="s">Available to invest</div></div>' +
      '<div class="glass card kpi lift"><div class="l">' + I('coins') + 'Earnings to date</div><div class="v">' + count(u.earned) + '</div><div class="s">Payouts and realised gains</div></div>' +
      '<div class="glass card kpi lift"><div class="l">' + I('trend') + 'Unrealised result</div><div class="v ' + (pnl >= 0 ? 'up' : 'down') + '">' + count(pnl, { plus: true }) + '</div><div class="s">' + (cost ? pc(pnl / cost) + ' vs cost, fees included' : 'No open positions yet') + '</div></div></div>' +
      '<div class="row-2"><div class="glass card"><div class="card-h"><h3>Portfolio value</h3><span class="xs muted">Last 60 demo days</span></div>' + (hs.length ? chart([{ pts, area: true, end: true }], { fy: v => '$' + int(v), xl: [[S.day - 59, dateOf(S.day - 59)], [S.day, 'Today']], label: 'Portfolio value over time' }) : '<div class="empty"><b>Nothing invested yet</b>Buy your first shares and this chart starts moving.<div style="margin-top:16px"><a class="btn primary" href="#/app/market">Open marketplace</a></div></div>') + '</div>' +
      '<div class="glass card"><div class="card-h"><h3>Positions</h3><a class="link small" href="#/app/portfolio">View all</a></div><div class="list">' + (hs.length ? hs.slice().sort((a, b) => b.shares * C.nav(asset(b.assetId), S.day) - a.shares * C.nav(asset(a.assetId), S.day)).slice(0, 5).map(h => { const a = asset(h.assetId), v = h.shares * C.nav(a, S.day); return '<a class="li" href="#/app/asset/' + a.id + '"><div class="ic">' + I(a.model === 'dairy' ? 'drop' : 'scale') + '</div><div><div class="t">' + esc(a.tag) + '</div><div class="m">' + esc(a.breed) + '</div></div><div class="r">' + usd(v) + '<div class="m ' + (v - h.cost >= 0 ? 'up' : 'down') + '" style="font-family:var(--body);font-weight:500">' + pc((v - h.cost) / h.cost) + '</div></div></a>'; }).join('') : '<div class="empty">No positions yet.</div>') + '</div></div></div>' +
      '<div class="row-eq"><div class="glass card"><div class="card-h"><h3>Recent activity</h3><a class="link small" href="#/app/wallet">All transactions</a></div><div class="list">' + (txs.map(txRow).join('') || '<div class="empty">No activity yet.</div>') + '</div></div>' +
      '<div class="glass card"><div class="card-h"><h3>Open for funding</h3><a class="link small" href="#/app/market">Marketplace</a></div><div class="list">' + next.map(a => '<a class="li" href="#/app/asset/' + a.id + '"><div class="ic">' + I('tag') + '</div><div><div class="t">' + esc(a.breed) + ' · ' + esc(a.tag) + '</div><div class="m">' + esc(farm(a.farmId).name) + ' · ' + (a.model === 'dairy' ? 'Dairy' : a.cycleDays + ' day cycle') + '</div></div><div class="r">' + px(C.price(a, S.day)) + '<div class="m" style="font-family:var(--body);font-weight:500">per share</div></div></a>').join('') + '</div></div></div>');
  }

  /* ---------- views: market ---------- */
  function assetCard(a) {
    const f = farm(a.farmId), left = a.shares - a.sold, fund = a.sold / a.shares;
    const st = a.model === 'dairy'
      ? '<div><span>Share price</span><b>' + px(C.price(a, S.day)) + '</b></div><div><span>Milk per day</span><b>' + a.litersDay + ' L</b></div><div><span>Net per day</span><b>' + usd(a.netDay) + '</b></div>'
      : '<div><span>Share price</span><b>' + px(C.price(a, S.day)) + '</b></div><div><span>Projected</span><b class="up">' + pc(C.projReturn(a)) + '</b></div><div><span>Cycle</span><b>' + a.cycleDays + ' d</b></div>';
    return '<a class="glass card lift asset" href="#/app/asset/' + a.id + '"><div class="art">' + art(a) + eartag(a) + '<div class="meta">' + modelTag(a) + phaseTag(a) + '</div><div class="name"><b>' + esc(a.breed) + '</b><span>' + esc(f.name) + ' · ' + esc(f.country) + '</span></div></div><div class="body"><div class="stats">' + st + '</div><div style="margin-top:auto"><div class="bar-l"><span>' + (fund * 100).toFixed(0) + '% funded</span><span>' + (left ? int(left) + ' shares left' : 'Sold out') + '</span></div><div class="bar"><i style="width:' + (fund * 100).toFixed(0) + '%"></i></div></div></div></a>';
  }
  function vMarket() {
    const live = S.assets.filter(a => a.status === 'live'), countries = Array.from(new Set(live.map(a => farm(a.farmId).country))).sort();
    let list = live.filter(a => (ui.fModel === 'all' || a.model === ui.fModel) && (ui.fCountry === 'all' || farm(a.farmId).country === ui.fCountry));
    const sorters = { featured: (a, b) => (b.createdDay - a.createdDay) || (a.sold / a.shares) - (b.sold / b.shares), price: (a, b) => C.price(a, S.day) - C.price(b, S.day), funded: (a, b) => b.sold / b.shares - a.sold / a.shares, ret: (a, b) => (b.model === 'fattening' ? C.projReturn(b) : -1) - (a.model === 'fattening' ? C.projReturn(a) : -1) };
    list.sort(sorters[ui.sort]);
    const seg = '<div class="seg"><button class="' + (ui.tab === 'primary' ? 'on' : '') + '" data-act="tab" data-tab="primary">Farm listings</button><button class="' + (ui.tab === 'secondary' ? 'on' : '') + '" data-act="tab" data-tab="secondary">User offers <span class="faint">' + S.orders.length + '</span></button></div>';
    let body;
    if (ui.tab === 'primary') {
      body = '<div class="filters">' + seg + '<div class="seg">' + [['all', 'All'], ['fattening', 'Fattening'], ['dairy', 'Dairy']].map(m => '<button class="' + (ui.fModel === m[0] ? 'on' : '') + '" data-act="fmodel" data-m="' + m[0] + '">' + m[1] + '</button>').join('') + '</div><select class="input" data-change="fcountry" aria-label="Country"><option value="all">All countries</option>' + countries.map(c => '<option' + (ui.fCountry === c ? ' selected' : '') + '>' + esc(c) + '</option>').join('') + '</select><select class="input" data-change="sort" aria-label="Sort">' + [['featured', 'Newest first'], ['ret', 'Projected result'], ['price', 'Share price'], ['funded', 'Most funded']].map(o => '<option value="' + o[0] + '"' + (ui.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div>' +
        (list.length ? '<div class="assets stagger">' + list.map(assetCard).join('') + '</div>' : '<div class="glass card empty"><b>No listings match</b>Change the filters to see more assets.</div>') +
        '<p class="note" style="margin-top:20px">Every listing here passed the five point pre-verification. Projected results are illustrative, not guaranteed, and depend on weight gain, feed cost and sale price.</p>';
    } else {
      const u = me();
      body = '<div class="filters">' + seg + '<a class="btn ghost sm" href="#/app/portfolio">' + I('swap') + 'Sell my shares</a></div><div class="glass card" style="padding:8px 10px"><div class="scroll-x"><table class="t"><thead><tr><th>Asset</th><th>Seller</th><th class="r">Shares</th><th class="r">Price</th><th class="r">vs fair value</th><th class="r">Total</th><th></th></tr></thead><tbody>' +
        (S.orders.map(o => { const a = asset(o.assetId), fair = C.nav(a, S.day), d = o.price / fair - 1, mine = o.sellerId === u.id; return '<tr><td><a href="#/app/asset/' + a.id + '"><b>' + esc(a.tag) + '</b><div class="xs muted">' + esc(a.breed) + ' · ' + (a.model === 'dairy' ? 'Dairy' : 'Fattening') + '</div></a></td><td class="muted">' + (mine ? 'You' : esc(o.sellerName)) + '</td><td class="r num">' + int(o.shares) + '</td><td class="r num">' + px(o.price) + '</td><td class="r num ' + (d <= 0 ? 'up' : 'muted') + '">' + pc(d) + '</td><td class="r num">' + usd(o.shares * o.price) + '</td><td class="r">' + (mine ? '<button class="btn ghost sm" data-act="cancel-order" data-id="' + o.id + '">Cancel</button>' : '<button class="btn primary sm" data-act="buy" data-asset="' + a.id + '" data-order="' + o.id + '">Buy</button>') + '</td></tr>'; }).join('') || '<tr><td colspan="7"><div class="empty">No user offers right now.</div></td></tr>') +
        '</tbody></table></div></div><p class="note" style="margin-top:20px">User offers are peer to peer. Fair value is the platform estimate from logged weights or the reference asset value. Sellers pay a 1% fee.</p>';
    }
    return shell('market', 'Marketplace', body);
  }

  function vAsset(id) {
    const a = asset(id), u = me(); if (!a) return shell('market', 'Marketplace', '<div class="glass card empty"><b>Asset not found</b><a class="link" href="#/app/market">Back to marketplace</a></div>');
    const f = farm(a.farmId), fat = a.model === 'fattening', price = C.price(a, S.day), left = a.shares - a.sold, h = holding(u, a.id), ph = C.phase(a, S.day), buyable = a.status === 'live' && left > 0 && ph !== 'settling';
    let facts, chartCard, econ = '';
    if (fat) {
      const el = C.elapsed(a, S.day), act = []; for (let d = 0; d <= el; d += Math.max(1, Math.round(a.cycleDays / 40))) act.push([d, C.kgAt(a, a.startDay + d)]); if (el > 0 && act[act.length - 1][0] !== el) act.push([el, C.kgAt(a, a.startDay + el)]);
      const ser = [{ pts: [[0, a.entryKg], [a.cycleDays, C.targetKg(a)]], cls: 'dash' }]; if (el > 0) ser.push({ pts: act, area: true, end: true });
      const wi = (a.weighIns || []).filter(w => w.day >= a.startDay).map(w => [w.day - a.startDay, w.kg]); if (wi.length) ser.push({ pts: wi, dots: true });
      const cur = a.status === 'settled' ? a.finalKg : C.kgAt(a, S.day);
      facts = [['Entry weight', a.entryKg + ' kg'], [a.status === 'settled' ? 'Final weight' : 'Weight today', int(cur) + ' kg'], ['Target weight', int(C.targetKg(a)) + ' kg'], ['Planned daily gain', a.adg.toFixed(2) + ' kg']];
      chartCard = '<div class="glass card"><div class="card-h"><h3>Weight per head</h3><span class="xs muted">' + (ph === 'funding' ? 'Cycle starts ' + dateOf(a.startDay) : 'Day ' + el + ' of ' + a.cycleDays + ' · solid: logged, dashed: plan') + '</span></div>' + chart(ser, { fy: v => int(v) + ' kg', xl: [[0, 'Day 0'], [a.cycleDays / 2, 'Day ' + Math.round(a.cycleDays / 2)], [a.cycleDays, 'Day ' + a.cycleDays]], label: 'Weight over the cycle' }) + '</div>';
      const R = C.raise(a), sale = a.lot * C.targetKg(a) * a.salePriceKg, pr = sale - R;
      econ = '<div class="glass card"><div class="card-h"><h3>Cycle economics</h3><span class="xs muted">' + a.lot + ' head · plan figures</span></div><div class="grid-2"><div><div class="kv"><span>Animal purchase</span><b>' + usd(a.lot * a.entryKg * a.buyPriceKg) + '</b></div><div class="kv"><span>Feed and care budget</span><b>' + usd(a.lot * a.careDay * a.cycleDays) + '</b></div><div class="kv"><span>Vet and insurance</span><b>' + usd(a.lot * a.fixedCost) + '</b></div><div class="kv"><span>Shares issued</span><b>' + int(a.shares) + '</b></div><div class="kv total"><span>Total raise</span><b>' + usd(R) + '</b></div></div><div><div class="kv"><span>Planned sale, ' + usd(a.salePriceKg) + ' per kg</span><b>' + usd(sale) + '</b></div><div class="kv"><span>Planned profit</span><b>' + usd(pr) + '</b></div><div class="kv"><span>Farmer 20% · Platform 10%</span><b>' + usd(pr * 0.3) + '</b></div><div class="kv"><span>Holders share, 70%</span><b>' + usd(pr * 0.7) + '</b></div><div class="kv total"><span>Projected result for holders</span><b class="up">' + pc(C.projReturn(a)) + '</b></div></div></div><p class="note" style="margin-top:12px">If the lot sells below cost, holders carry the loss. Projections are not guaranteed.</p></div>';
    } else {
      const vals = []; for (let d = S.day - 29; d <= S.day; d++) vals.push(C.dailyPayoutPerShare(a, d) * a.shares);
      facts = [['Milk per day', a.litersDay + ' L'], ['Net revenue per day', usd(a.netDay)], ['Animals', String(a.lot)], ['Producing since', dateOf(a.startDay)]];
      chartCard = '<div class="glass card"><div class="card-h"><h3>Net milk revenue per day</h3><span class="xs muted">Whole asset · last 30 demo days</span></div>' + bars(vals, v => usd(v)) + '</div>';
    }
    const offers = S.orders.filter(o => o.assetId === a.id);
    const left_col = '<div style="display:flex;flex-direction:column;gap:16px"><div class="detail-art art card">' + art(a) + eartag(a) + '<div class="meta">' + modelTag(a) + phaseTag(a) + '' + (a.status === 'pending' || a.status === 'rejected' ? '' : '<span class="tag ok">' + I('shield').replace('class="i"', 'class="i" style="width:13px;height:13px"') + 'Verified</span>') + '</div><div class="name"><b>' + esc(a.breed) + '</b><span>' + esc(a.species) + ' · ' + a.lot + ' head · ' + esc(f.name) + ', ' + esc(f.region) + ', ' + esc(f.country) + '</span></div></div>' +
      '<div class="facts-g stagger">' + facts.map(x => '<div class="glass soft fact card"><span>' + x[0] + '</span><b>' + x[1] + '</b></div>').join('') + '</div>' + chartCard + econ +
      '<div class="row-eq" style="margin-top:0"><div class="glass card checks"><div class="card-h"><h3>Pre-verification</h3><span class="tag ' + (C.CHECKS.every(c => a.checks[c.key]) ? 'ok' : 'warn') + '">' + C.CHECKS.filter(c => a.checks[c.key]).length + ' of 5 passed</span></div><div class="list">' + C.CHECKS.map(c => '<div class="li"><div class="ic' + (a.checks[c.key] ? '' : ' wait') + '">' + I(a.checks[c.key] ? 'check' : 'clock') + '</div><div><div class="t">' + c.label + '</div><div class="m">' + c.hint + '</div></div></div>').join('') + '</div></div>' +
      '<div class="glass card"><div class="card-h"><h3>The farm</h3>' + (f.verified ? '<span class="tag ok">Verified farm</span>' : '<span class="tag warn">Review pending</span>') + '</div><div style="font-family:var(--display);font-size:20px;font-weight:600">' + esc(f.name) + '</div><div class="small muted" style="display:flex;gap:6px;align-items:center;margin:4px 0 14px">' + I('pin') + esc(f.region) + ', ' + esc(f.country) + '</div><div class="kv"><span>Land</span><b>' + (f.ha ? int(f.ha) + ' ha' : 'Not set') + '</b></div><div class="kv"><span>Herd</span><b>' + (f.herd ? int(f.herd) + ' head' : 'Not set') + '</b></div><div class="kv"><span>Operating since</span><b>' + f.since + '</b></div><div class="kv"><span>Farm cameras</span><b>' + (f.cams ? f.cams + ' feeds' : 'None yet') + '</b></div><div style="margin-top:12px;padding:12px;border-radius:12px;display:flex;gap:10px;align-items:center;font-size:13px;color:var(--txt-2);background:var(--chip)">' + I('cam') + 'Live camera feeds are switched off in the demo.</div></div></div>' +
      (offers.length ? '<div class="glass card"><div class="card-h"><h3>User offers for this asset</h3></div><div class="list">' + offers.map(o => '<div class="li"><div class="ic">' + I('user') + '</div><div><div class="t">' + int(o.shares) + ' shares at ' + px(o.price) + '</div><div class="m">' + (o.sellerId === u.id ? 'Your offer' : esc(o.sellerName)) + ' · ' + pc(o.price / C.nav(a, S.day) - 1) + ' vs fair value</div></div><div class="r">' + (o.sellerId === u.id ? '<button class="btn ghost sm" data-act="cancel-order" data-id="' + o.id + '">Cancel</button>' : '<button class="btn ghost sm" data-act="buy" data-asset="' + a.id + '" data-order="' + o.id + '">Buy</button>') + '</div></div>').join('') + '</div></div>' : '') + '</div>';
    let box;
    if (a.status === 'settled') box = '<div class="card-h"><h3>Cycle settled</h3><span class="tag">Closed</span></div><div class="kv"><span>Settled on</span><b>' + dateOf(a.settledDay) + '</b></div><div class="kv"><span>Final weight</span><b>' + int(a.finalKg) + ' kg</b></div><div class="kv"><span>Paid per share</span><b>' + px(a.settlePps) + '</b></div><div class="kv total"><span>Result for holders</span><b class="up">' + pc(a.settlePps / C.sharePrice(a) - 1) + '</b></div>';
    else if (a.status !== 'live') box = '<div class="card-h"><h3>Not on sale yet</h3>' + phaseTag(a) + '</div><p class="muted small">This listing is waiting for pre-verification. It becomes buyable once all five checks pass.</p><a class="btn primary block" style="margin-top:16px" href="#/app/verify">Open verification desk</a>';
    else box = '<div class="card-h"><h3>Buy shares</h3><span class="xs muted">' + int(left) + ' available</span></div><div style="display:flex;align-items:baseline;gap:8px"><span class="num" style="font-size:34px;font-weight:600">' + px(price) + '</span><span class="muted small">per share</span></div>' + (fat && price > C.sharePrice(a) + 1e-9 ? '<div class="xs muted">Issue price ' + px(C.sharePrice(a)) + ' · now priced at fair value</div>' : '') +
      '<div class="field" style="margin-top:16px"><label for="qty">Number of shares</label><input class="input" id="qty" type="number" min="1" max="' + left + '" step="1" value="' + Math.min(100, left) + '" inputmode="numeric" data-input="qty" data-asset="' + a.id + '"></div><div style="display:flex;gap:6px;margin-top:8px">' + [50, 250, 1000].map(v => '<button class="btn ghost sm" style="flex:1" data-act="qty-usd" data-v="' + v + '" data-asset="' + a.id + '">$' + int(v) + '</button>').join('') + '</div><div id="buy-sum" style="margin-top:12px">' + buySum(a, Math.min(100, left)) + '</div><button class="btn primary lg block glow" style="margin-top:14px" data-act="buy" data-asset="' + a.id + '"' + (buyable ? '' : ' disabled') + '>' + (buyable ? 'Continue to payment' : left ? 'Cycle is settling' : 'Sold out') + '</button><p class="note" style="margin-top:12px;text-align:center">Card, crypto or demo balance. Simulated in this demo.</p>';
    const pos = h && h.shares > 0 ? '<div class="glass card" style="margin-top:16px;padding:20px"><div class="card-h" style="margin-bottom:8px"><h3>Your position</h3></div><div class="kv"><span>Shares</span><b>' + int(h.shares) + '</b></div><div class="kv"><span>Value</span><b>' + usd(h.shares * C.nav(a, S.day)) + '</b></div><div class="kv"><span>Result vs cost</span><b class="' + (h.shares * C.nav(a, S.day) - h.cost >= 0 ? 'up' : 'down') + '">' + pc((h.shares * C.nav(a, S.day) - h.cost) / h.cost) + '</b></div><button class="btn ghost block" style="margin-top:10px" data-act="sell" data-asset="' + a.id + '">' + I('swap') + 'Sell on marketplace</button></div>' : '';
    return shell('market', esc(a.tag), '<a class="back" href="#/app/market">' + I('arrow') + 'Marketplace</a><div class="detail">' + left_col + '<div><div class="glass strong card buybox hero-card">' + box + '</div>' + pos + '</div></div>');
  }
  function buySum(a, q) { const p = C.price(a, S.day), sub = q * p, fee = sub * C.FEES.primary; return '<div class="kv"><span>' + int(q) + ' shares</span><b>' + usd(sub) + '</b></div><div class="kv"><span>Platform fee 1.5%</span><b>' + usd(fee) + '</b></div><div class="kv total"><span>Total</span><b>' + usd(sub + fee) + '</b></div>' + (a.model === 'fattening' ? '<div class="kv"><span>Projected at settlement</span><b class="up">' + usd(q * (C.raise(a) + C.investorGain(C.profitAt(a, C.targetKg(a)))) / a.shares) + '</b></div>' : '<div class="kv"><span>Avg. payout per day</span><b class="up">' + tiny(q * a.netDay / a.shares) + '</b></div>'); }

  /* ---------- views: portfolio and wallet ---------- */
  function vPortfolio() {
    const u = me(), hs = myHoldings(u), val = portfolioValue(u, S.day), cost = hs.reduce((s, h) => s + h.cost, 0), mine = S.orders.filter(o => o.sellerId === u.id);
    const rows = hs.map(h => { const a = asset(h.assetId), v = h.shares * C.nav(a, S.day), l = listed(u, a.id); return '<tr><td><a href="#/app/asset/' + a.id + '"><b>' + esc(a.tag) + '</b><div class="xs muted">' + esc(a.breed) + '</div></a></td><td>' + modelTag(a) + '</td><td class="r num">' + int(h.shares) + (l ? '<div class="xs muted">' + int(l) + ' on offer</div>' : '') + '</td><td class="r num">' + px(h.cost / h.shares) + '</td><td class="r num">' + usd(v) + '</td><td class="r num ' + (v - h.cost >= 0 ? 'up' : 'down') + '">' + pc((v - h.cost) / h.cost) + '</td><td style="min-width:130px">' + (a.model === 'fattening' ? '<div class="bar-l"><span>Day ' + C.elapsed(a, S.day) + '/' + a.cycleDays + '</span></div><div class="bar"><i style="width:' + (C.progress(a, S.day) * 100).toFixed(0) + '%"></i></div>' : '<span class="small muted">' + tiny(h.shares * a.netDay / a.shares) + ' per day</span>') + '</td><td class="r"><button class="btn ghost sm" data-act="sell" data-asset="' + a.id + '">Sell</button></td></tr>'; }).join('');
    return shell('portfolio', 'Portfolio',
      '<div class="kpis stagger" style="grid-template-columns:repeat(3,1fr)"><div class="glass card kpi hero-card"><div class="l">Value</div><div class="v">' + count(val) + '</div></div><div class="glass card kpi"><div class="l">Cost, fees included</div><div class="v">' + count(cost) + '</div></div><div class="glass card kpi"><div class="l">Earnings to date</div><div class="v up">' + count(u.earned) + '</div></div></div>' +
      '<div class="glass card" style="margin-top:16px;padding:10px 12px"><div class="card-h" style="padding:10px 10px 0;margin-bottom:6px"><h3>Open positions</h3><a class="btn primary sm" href="#/app/market">' + I('plus') + 'Buy more</a></div><div class="scroll-x"><table class="t"><thead><tr><th>Asset</th><th>Model</th><th class="r">Shares</th><th class="r">Avg. cost</th><th class="r">Value</th><th class="r">Result</th><th>Status</th><th></th></tr></thead><tbody>' + (rows || '<tr><td colspan="8"><div class="empty"><b>No positions yet</b>Your shares appear here after your first purchase.</div></td></tr>') + '</tbody></table></div></div>' +
      (mine.length ? '<div class="glass card" style="margin-top:16px"><div class="card-h"><h3>Your sell offers</h3><span class="xs muted">Simulated buyers fill fair offers as demo days pass</span></div><div class="list">' + mine.map(o => { const a = asset(o.assetId); return '<div class="li"><div class="ic">' + I('swap') + '</div><div><div class="t">' + int(o.shares) + ' shares · ' + esc(a.tag) + ' at ' + px(o.price) + '</div><div class="m">Listed ' + dateOf(o.day) + ' · ' + pc(o.price / C.nav(a, S.day) - 1) + ' vs fair value</div></div><div class="r"><button class="btn ghost sm" data-act="cancel-order" data-id="' + o.id + '">Cancel</button></div></div>'; }).join('') + '</div></div>' : '') +
      ((u.closed || []).length ? '<div class="glass card" style="margin-top:16px"><div class="card-h"><h3>Settled cycles</h3></div><div class="list">' + u.closed.map(c => '<div class="li"><div class="ic">' + I('scale') + '</div><div><div class="t">' + esc(c.tag) + ' · ' + esc(c.breed) + '</div><div class="m">' + int(c.shares) + ' shares · settled ' + dateOf(c.day) + '</div></div><div class="r">' + usd(c.proceeds) + '<div class="m ' + (c.proceeds - c.cost >= 0 ? 'up' : 'down') + '" style="font-family:var(--body);font-weight:500">' + pc((c.proceeds - c.cost) / c.cost) + '</div></div></div>').join('') + '</div></div>' : ''));
  }
  function vWallet() {
    const u = me(), txs = S.txs.filter(t => t.userId === u.id);
    return shell('wallet', 'Wallet',
      '<div class="row-2" style="margin-top:0"><div class="glass strong card hero-card"><div class="muted small">Demo balance</div><div class="num" style="font-size:44px;font-weight:600;margin:6px 0 4px">' + count(u.balance) + '</div><div class="small muted">Held as USDC in the demo. Not real funds.</div><div style="display:flex;gap:10px;margin-top:22px;flex-wrap:wrap"><button class="btn primary" data-act="deposit">' + I('down') + 'Add funds</button><button class="btn ghost" data-act="withdraw">' + I('up') + 'Withdraw</button></div></div>' +
      '<div class="glass card"><div class="card-h"><h3>Payment methods</h3></div><div class="list"><div class="li"><div class="ic">' + I('card') + '</div><div><div class="t">Card</div><div class="m">Visa, Mastercard, Apple Pay · 2.9% processing</div></div><span class="tag">Test mode</span></div><div class="li"><div class="ic">' + I('coins') + '</div><div><div class="t">Crypto</div><div class="m">USDC or USDT on Solana · no platform fee</div></div><span class="tag">Test mode</span></div><div class="li"><div class="ic">' + I('wallet') + '</div><div><div class="t">Balance</div><div class="m">Instant, no fee</div></div><span class="tag ok">Active</span></div></div></div></div>' +
      '<div class="glass card" style="margin-top:16px"><div class="card-h"><h3>Transactions</h3><span class="xs muted">' + txs.length + ' entries</span></div><div class="list">' + (txs.slice(0, 40).map(txRow).join('') || '<div class="empty">No transactions yet.</div>') + '</div></div>');
  }

  /* ---------- views: farmer ---------- */
  function vFarm() {
    const u = me(); if (u.role !== 'farmer' || !u.farmId) return shell('farm', 'My farm', '<div class="glass card empty"><b>You are signed in as an investor</b>Switch to a farmer profile in Settings to list animals.<div style="margin-top:16px"><a class="btn primary" href="#/app/settings">Open settings</a></div></div>');
    const f = farm(u.farmId), as = S.assets.filter(a => a.farmId === f.id), live = as.filter(a => a.status === 'live'), raised = as.filter(a => a.status === 'live' || a.status === 'settled').reduce((s, a) => s + a.sold * C.sharePrice(a), 0), pend = as.filter(a => a.status === 'pending');
    const fatLive = live.filter(a => a.model === 'fattening' && S.day >= a.startDay);
    return shell('farm', esc(f.name),
      '<div class="kpis stagger"><div class="glass card kpi hero-card"><div class="l">' + I('coins') + 'Capital raised</div><div class="v">' + count(raised) + '</div><div class="s">Across all listings</div></div><div class="glass card kpi lift"><div class="l">' + I('store') + 'Live listings</div><div class="v">' + count(live.length, { dec: 0, prefix: '' }) + '</div><div class="s">' + int(live.reduce((s, a) => s + a.lot, 0)) + ' head funded or funding</div></div><div class="glass card kpi lift"><div class="l">' + I('shield') + 'In verification</div><div class="v">' + count(pend.length, { dec: 0, prefix: '' }) + '</div><div class="s">' + (pend.length ? 'Waiting for the five checks' : 'Nothing waiting') + '</div></div><div class="glass card kpi lift"><div class="l">' + I('pin') + 'Farm status</div><div class="v" style="font-size:22px;margin-top:14px">' + (f.verified ? 'Verified' : 'In review') + '</div><div class="s">' + esc(f.region) + ', ' + esc(f.country) + '</div></div></div>' +
      '<div class="glass card" style="margin-top:16px;padding:10px 12px"><div class="card-h" style="padding:10px 10px 0;margin-bottom:6px"><h3>Your listings</h3><a class="btn primary sm" href="#/app/list">' + I('plus') + 'List an asset</a></div><div class="scroll-x"><table class="t"><thead><tr><th>Asset</th><th>Model</th><th>Status</th><th class="r">Head</th><th class="r">Raise</th><th style="min-width:150px">Funded</th><th></th></tr></thead><tbody>' +
      (as.map(a => '<tr><td><b>' + esc(a.tag) + '</b><div class="xs muted">' + esc(a.breed) + '</div></td><td>' + modelTag(a) + '</td><td>' + phaseTag(a) + '</td><td class="r num">' + a.lot + '</td><td class="r num">' + usd(C.raise(a)) + '</td><td><div class="bar-l"><span>' + (a.sold / a.shares * 100).toFixed(0) + '%</span><span>' + usd(a.sold * C.sharePrice(a), 0) + '</span></div><div class="bar"><i style="width:' + (a.sold / a.shares * 100).toFixed(0) + '%"></i></div></td><td class="r">' + (a.status === 'pending' ? '<a class="btn ghost sm" href="#/app/verify">Verification</a>' : '<a class="btn ghost sm" href="#/app/asset/' + a.id + '">View</a>') + '</td></tr>').join('') || '<tr><td colspan="7"><div class="empty"><b>No listings yet</b>List your first animal or lot. It goes live after pre-verification.</div></td></tr>') + '</tbody></table></div></div>' +
      '<div class="row-eq"><div class="glass card"><div class="card-h"><h3>Log a weigh-in</h3><span class="xs muted">Shown to holders on the weight chart</span></div>' + (fatLive.length ? '<form data-form="weigh" class="grid-2" style="align-items:end"><div class="field"><label for="w-a">Lot</label><select class="input" id="w-a" name="asset">' + fatLive.map(a => '<option value="' + a.id + '">' + esc(a.tag) + ' · ' + esc(a.breed) + '</option>').join('') + '</select></div><div class="field"><label for="w-kg">Average weight, kg</label><input class="input" id="w-kg" name="kg" type="number" min="50" max="1200" step="0.1" placeholder="e.g. ' + int(C.kgAt(fatLive[0], S.day)) + '" required></div><button class="btn primary" type="submit" style="grid-column:1/-1">' + I('scale') + 'Save weigh-in</button></form>' : '<div class="empty">No fattening cycle is running yet.</div>') + '</div>' +
      '<div class="glass card"><div class="card-h"><h3>How funds reach you</h3></div><div class="list"><div class="li"><div class="ic">' + I('store') + '</div><div><div class="t">Shares sell, funds go to escrow</div><div class="m">Buyers pay by card, crypto or balance</div></div></div><div class="li"><div class="ic">' + I('tag') + '</div><div><div class="t">Purchase cost released at cycle start</div><div class="m">Feed and care budget released monthly against weigh-ins</div></div></div><div class="li"><div class="ic">' + I('scale') + '</div><div><div class="t">20% of profit at sale</div><div class="m">Your performance share, paid at settlement</div></div></div></div></div></div>');
  }
  const DOCS = [['title', 'Ownership proof'], ['vet', 'Vet health certificate'], ['tagp', 'Ear tag photo'], ['reg', 'Farm registration']];
  function vList() {
    const u = me(); if (u.role !== 'farmer' || !u.farmId) return vFarm();
    const fat = ui.listModel === 'fattening', F = (n, l, attrs, ph) => '<div class="field"><label for="l-' + n + '">' + l + '</label><input class="input" id="l-' + n + '" name="' + n + '" ' + attrs + ' placeholder="' + (ph || '') + '" required></div>';
    return shell('list', 'List an asset',
      '<div class="detail"><form class="glass card" data-form="list" novalidate style="display:flex;flex-direction:column;gap:16px"><div class="card-h" style="margin-bottom:0"><h3>Asset details</h3><button type="button" class="btn ghost sm" data-act="sample">Fill sample data</button></div>' +
      '<div class="seg wide"><button type="button" class="' + (fat ? 'on' : '') + '" data-act="lmodel" data-m="fattening">Fattening cycle</button><button type="button" class="' + (fat ? '' : 'on') + '" data-act="lmodel" data-m="dairy">Dairy animal</button></div>' +
      '<div class="grid-3"><div class="field"><label for="l-species">Species</label><select class="input" id="l-species" name="species"><option>Cattle</option><option>Water buffalo</option></select></div>' + F('breed', 'Breed and type', 'maxlength="40"', 'e.g. Brahman steers') + F('tag', 'Tag or lot ID', 'maxlength="14"', 'e.g. LOT-3050') + '</div>' +
      (fat ? '<div class="grid-3">' + F('lot', 'Head count', 'type="number" min="1" max="500" step="1"', '10') + F('entryKg', 'Avg. entry weight, kg', 'type="number" min="80" max="700" step="1"', '290') + F('adg', 'Expected daily gain, kg', 'type="number" min="0.2" max="2.5" step="0.01"', '1.25') + '</div><div class="grid-3">' + F('cycleDays', 'Cycle length, days', 'type="number" min="60" max="365" step="1"', '150') + F('buyPriceKg', 'Purchase price per kg, $', 'type="number" min="0.5" max="10" step="0.01"', '2.05') + F('salePriceKg', 'Expected sale price per kg, $', 'type="number" min="0.5" max="10" step="0.01"', '2.08') + '</div><div class="grid-2">' + F('careDay', 'Feed and care per head per day, $', 'type="number" min="0.1" max="10" step="0.01"', '1.40') + F('fixedCost', 'Vet and insurance per head, $', 'type="number" min="0" max="300" step="1"', '24') + '</div>'
        : '<div class="grid-2">' + F('lot', 'Number of animals', 'type="number" min="1" max="500" step="1"', '1') + F('price', 'Asset value, $', 'type="number" min="200" max="500000" step="1"', '1500') + '</div><div class="grid-2">' + F('litersDay', 'Milk per day, litres', 'type="number" min="1" max="5000" step="0.1"', '9.5') + F('netDay', 'Net revenue per day, $', 'type="number" min="0.05" max="2000" step="0.01"', '0.45') + '</div>') +
      '<div><div class="lbl" style="margin-bottom:8px;display:flex;justify-content:space-between"><span>Documents for pre-verification</span><button type="button" class="link xs" data-act="sample-docs">Attach sample documents</button></div><div class="grid-2">' + DOCS.map(d => '<label class="dropz' + (ui.docs[d[0]] ? ' has' : '') + '">' + I(ui.docs[d[0]] ? 'check' : 'file') + '<span>' + (ui.docs[d[0]] ? esc(ui.docs[d[0]]) : d[1]) + '</span><input type="file" data-doc="' + d[0] + '" accept=".pdf,image/*"></label>').join('') + '</div><p class="note" style="margin-top:8px">Files stay on your device in the demo. Only the file name is kept.</p></div>' +
      '<div id="list-err" class="small down" role="alert"></div><button class="btn primary lg" type="submit">' + I('shield') + 'Submit for verification</button></form>' +
      '<div><div class="glass strong card hero-card" style="position:sticky;top:22px"><div class="card-h"><h3>Listing preview</h3></div><div id="list-prev">' + listPreview(null) + '</div></div><div class="glass card" style="margin-top:16px"><div class="card-h" style="margin-bottom:8px"><h3>What happens next</h3></div><div class="list">' + C.CHECKS.map(c => '<div class="li" style="padding:9px 0"><div class="ic" style="width:30px;height:30px">' + I('shield') + '</div><div class="small">' + c.label + '</div></div>').join('') + '</div></div></div></div>');
  }
  function readList(form) {
    const g = n => (form.elements[n] ? form.elements[n].value.trim() : ''), n = k => parseFloat(g(k));
    const a = { model: ui.listModel, species: g('species') || 'Cattle', breed: g('breed'), tag: g('tag').toUpperCase(), lot: Math.round(n('lot')) };
    if (a.model === 'fattening') Object.assign(a, { entryKg: n('entryKg'), adg: n('adg'), cycleDays: Math.round(n('cycleDays')), buyPriceKg: n('buyPriceKg'), salePriceKg: n('salePriceKg'), careDay: n('careDay'), fixedCost: n('fixedCost') });
    else Object.assign(a, { price: n('price'), litersDay: n('litersDay'), netDay: n('netDay') });
    const nums = a.model === 'fattening' ? ['lot', 'entryKg', 'adg', 'cycleDays', 'buyPriceKg', 'salePriceKg', 'careDay', 'fixedCost'] : ['lot', 'price', 'litersDay', 'netDay'];
    a.valid = !!a.breed && !!a.tag && nums.every(k => isFinite(a[k]) && a[k] >= 0) && a.lot >= 1 && (a.model === 'dairy' ? a.price > 0 : a.entryKg > 0 && a.cycleDays > 0 && a.buyPriceKg > 0);
    if (a.valid) a.shares = Math.max(100, Math.round(C.raise(a)));
    return a;
  }
  function listPreview(a) {
    if (!a || !a.valid) return '<div class="empty" style="padding:18px 0">Fill in the form to see the raise, share price and split.</div>';
    if (a.model === 'dairy') return '<div class="kv"><span>Asset value</span><b>' + usd(a.price) + '</b></div><div class="kv"><span>Shares issued</span><b>' + int(a.shares) + '</b></div><div class="kv"><span>Share price</span><b>' + px(C.sharePrice(a)) + '</b></div><div class="kv total"><span>Net revenue per day</span><b class="up">' + usd(a.netDay) + '</b></div>';
    const R = C.raise(a), pr = C.profitAt(a, C.targetKg(a));
    return '<div class="kv"><span>Total raise</span><b>' + usd(R) + '</b></div><div class="kv"><span>Shares issued</span><b>' + int(a.shares) + '</b></div><div class="kv"><span>Share price</span><b>' + px(C.sharePrice(a)) + '</b></div><div class="kv"><span>Target weight</span><b>' + int(C.targetKg(a)) + ' kg</b></div><div class="kv"><span>Planned profit</span><b>' + usd(pr) + '</b></div><div class="kv"><span>Your 20% share</span><b>' + usd(Math.max(0, pr) * 0.2) + '</b></div><div class="kv total"><span>Projected for holders</span><b class="' + (pr >= 0 ? 'up' : 'down') + '">' + pc(C.projReturn(a)) + '</b></div>' + (pr < 0 ? '<p class="note down" style="margin-top:8px">This plan loses money. Check your prices and costs.</p>' : '');
  }

  function vVerify() {
    const q = pending(), done = S.assets.filter(a => a.reviewedDay != null).sort((a, b) => b.reviewedDay - a.reviewedDay).slice(0, 5);
    return shell('verify', 'Verification desk',
      '<div class="glass card dark-panel" style="display:flex;gap:14px;align-items:flex-start;margin-bottom:16px"><div class="ico">' + I('shield') + '</div><div><b style="font-family:var(--display);font-size:16.5px">Demo tool: play the CashCows verifier</b><p class="muted small" style="margin-top:4px;max-width:760px">In production this desk is run by the CashCows compliance team and partner vets, not by users. Nothing is buyable until all five checks pass. Here you can run the checks yourself to see the flow end to end.</p></div></div>' +
      (q.length ? '<div class="stagger" style="display:flex;flex-direction:column;gap:16px">' + q.map(a => { const f = farm(a.farmId), all = C.CHECKS.every(c => a.checks[c.key]); return '<div class="glass card" id="v-' + a.id + '"><div class="card-h"><div><h3>' + esc(a.breed) + ' · ' + esc(a.tag) + '</h3><div class="small muted" style="margin-top:4px">' + esc(f.name) + ', ' + esc(f.country) + ' · ' + (a.model === 'dairy' ? 'Dairy' : 'Fattening, ' + a.cycleDays + ' days') + ' · ' + a.lot + ' head · raise ' + usd(C.raise(a)) + '</div></div><span class="tag warn">Submitted ' + dateOf(a.createdDay) + '</span></div><div class="small muted" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px">' + ((a.docs || []).length ? a.docs.map(d => '<span class="tag">' + I('file').replace('class="i"', 'class="i" style="width:13px;height:13px"') + esc(d) + '</span>').join('') : '<span class="tag warn">No documents attached</span>') + '</div>' +
        C.CHECKS.map(c => '<div class="vrow"><div><div style="font-weight:600;font-size:14px">' + c.label + '</div><div class="xs muted">' + c.hint + '</div></div><div data-check="' + a.id + '-' + c.key + '">' + (a.checks[c.key] ? '<span class="tag ok">' + I('check').replace('class="i"', 'class="i" style="width:13px;height:13px"') + 'Passed</span>' : '<span class="tag">Open</span>') + '</div></div>').join('') +
        '<div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="btn ghost" data-act="run-checks" data-id="' + a.id + '"' + (all ? ' disabled' : '') + '>Run all checks</button><button class="btn primary" data-act="approve" data-id="' + a.id + '"' + (all ? '' : ' disabled') + '>Approve and publish</button><button class="btn ghost" data-act="reject" data-id="' + a.id + '" style="margin-left:auto">Reject</button></div></div>'; }).join('') + '</div>'
        : '<div class="glass card empty"><b>No listings waiting</b>Sign in as a farmer and submit an asset to see it arrive here.<div style="margin-top:16px"><button class="btn primary" data-act="demo" data-role="farmer">Switch to demo farmer</button></div></div>') +
      (done.length ? '<div class="glass card" style="margin-top:16px"><div class="card-h"><h3>Recently reviewed</h3></div><div class="list">' + done.map(a => '<a class="li" href="#/app/asset/' + a.id + '"><div class="ic">' + I(a.status === 'rejected' ? 'x' : 'check') + '</div><div><div class="t">' + esc(a.breed) + ' · ' + esc(a.tag) + '</div><div class="m">' + esc(farm(a.farmId).name) + ' · reviewed ' + dateOf(a.reviewedDay) + '</div></div><div class="r">' + phaseTag(a) + '</div></a>').join('') + '</div></div>' : ''));
  }
  function vSettings() {
    const u = me();
    return shell('settings', 'Settings',
      '<div class="row-eq" style="margin-top:0"><form class="glass card" data-form="profile" style="display:flex;flex-direction:column;gap:14px"><div class="card-h" style="margin-bottom:0"><h3>Profile</h3><span class="tag">' + (u.role === 'farmer' ? 'Farmer' : 'Investor') + '</span></div><div class="field"><label for="p-name">Full name</label><input class="input" id="p-name" name="name" value="' + esc(u.name) + '" required></div><div class="field"><label for="p-email">Email</label><input class="input" id="p-email" value="' + esc(u.email) + '" disabled></div><div class="field"><label for="p-country">Country</label><input class="input" id="p-country" name="country" value="' + esc(u.country) + '"></div><button class="btn primary" type="submit">Save profile</button></form>' +
      '<div style="display:flex;flex-direction:column;gap:16px">' + (u.role !== 'farmer' ? '<form class="glass card" data-form="become-farmer" style="display:flex;flex-direction:column;gap:14px"><div class="card-h" style="margin-bottom:0"><h3>Become a farmer</h3></div><p class="muted small">Add a farm to your account to list animals. You keep your investor portfolio.</p><div class="field"><label for="b-farm">Farm name</label><input class="input" id="b-farm" name="farm" placeholder="e.g. Finca La Esperanza" required></div><div class="grid-2"><div class="field"><label for="b-region">Region</label><input class="input" id="b-region" name="region"></div><div class="field"><label for="b-country">Country</label><input class="input" id="b-country" name="country"></div></div><button class="btn ghost" type="submit">' + I('farm') + 'Add farm profile</button></form>' : '') +
      '<div class="glass card"><div class="card-h"><h3>Demo controls</h3></div><p class="muted small">The time machine in the sidebar moves the demo forward so you can watch weight gain, daily payouts and cycle settlements.</p><div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="btn ghost" data-act="reset">Reset all demo data</button><button class="btn ghost" data-act="logout">' + I('logout') + 'Sign out</button></div></div></div></div>');
  }

  /* ---------- modals ---------- */
  function fakeAddr(seed) { const al = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'; let s = ''; for (let i = 0; i < 44; i++) s += al[Math.floor(C.rnd(seed + i) * al.length)]; return s; }
  function fakeQR(seed) { let r = ''; const n = 21, cell = 96 / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const corner = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); let on; if (corner) { const cx = x > 13 ? x - 14 : x, cy = y > 13 ? y - 14 : y; on = cx === 0 || cx === 6 || cy === 0 || cy === 6 || (cx > 1 && cx < 5 && cy > 1 && cy < 5); } else on = C.rnd(seed + x + '.' + y) > 0.52; if (on) r += '<rect x="' + (x * cell).toFixed(2) + '" y="' + (y * cell).toFixed(2) + '" width="' + (cell + 0.2).toFixed(2) + '" height="' + (cell + 0.2).toFixed(2) + '"/>'; } return '<svg class="qr" viewBox="0 0 96 96" fill="#0F2E22" aria-label="Demo QR code">' + r + '</svg>'; }
  function payPanel(m, amount) {
    const u = me();
    if (m.method === 'balance') return '<div class="glass soft" style="padding:14px;border-radius:14px"><div class="kv" style="padding:2px 0"><span>Demo balance</span><b>' + usd(u.balance) + '</b></div>' + (m.kind !== 'deposit' ? '<div class="kv" style="padding:2px 0"><span>After this payment</span><b class="' + (u.balance - amount < 0 ? 'down' : '') + '">' + usd(u.balance - amount) + '</b></div>' : '') + '</div>';
    if (m.method === 'card') return '<div class="vcard"><div style="display:flex;justify-content:space-between;align-items:center"><span class="small">Test card</span><span class="tag">Demo</span></div><div class="n">4242 4242 4242 4242</div><div style="display:flex;justify-content:space-between" class="small"><span>' + esc(u.name.toUpperCase()) + '</span><span>12/30</span></div></div><p class="note" style="margin-top:10px">A test card is pre-filled. No card data is collected and nothing is charged. Processing fee 2.9% is simulated.</p>';
    const addr = fakeAddr(u.id + 'dep');
    return '<div class="seg wide" style="margin-bottom:12px">' + ['USDC', 'USDT'].map(t => '<button class="' + (m.token === t ? 'on' : '') + '" data-act="token" data-t="' + t + '">' + t + ' · Solana</button>').join('') + '</div><div style="display:flex;gap:14px;align-items:center">' + fakeQR(addr) + '<div style="min-width:0"><div class="xs muted" style="margin-bottom:6px">Send exactly <b style="color:var(--txt)">' + usd(amount) + ' ' + m.token + '</b> to</div><div class="addr">' + addr + '</div></div></div><p class="note" style="margin-top:10px">Demo address. Do not send real funds. Press confirm to simulate the incoming transfer.</p>';
  }
  function renderModal() {
    const m = ui.modal; if (!m) { modalEl.innerHTML = ''; return; }
    const u = me(); let inner = '';
    const methods = k => '<div class="pay" style="margin:14px 0">' + [['balance', 'Balance', 'wallet'], ['card', 'Card', 'card'], ['crypto', 'Crypto', 'coins']].filter(x => !(k === 'deposit' && x[0] === 'balance')).map(x => '<button class="' + (m.method === x[0] ? 'on' : '') + '" data-act="method" data-m="' + x[0] + '">' + I(x[2]) + x[1] + '</button>').join('') + '</div>';
    if (m.done) inner = '<div class="success"><div class="ring">' + I('check') + '</div><h3>' + esc(m.done.title) + '</h3><p class="muted" style="margin:8px 0 22px">' + esc(m.done.sub) + '</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' + (m.done.href ? '<a class="btn primary" href="' + m.done.href + '" data-act="close">' + esc(m.done.cta) + '</a>' : '') + '<button class="btn ghost" data-act="close">Done</button></div></div>';
    else if (m.kind === 'buy') {
      const a = asset(m.assetId), o = m.orderId && S.orders.find(x => x.id === m.orderId), P = buyParts(m);
      inner = '<h3>' + (o ? 'Buy from ' + esc(o.sellerName) : 'Confirm purchase') + '</h3><p class="muted small" style="margin-top:4px">' + esc(a.breed) + ' · ' + esc(a.tag) + ' · ' + esc(farm(a.farmId).name) + '</p>' +
        (o ? '<div class="field" style="margin-top:14px"><label for="m-qty">Shares, max ' + int(o.shares) + '</label><input class="input" id="m-qty" type="number" min="1" max="' + o.shares + '" step="1" value="' + m.qty + '" data-input="mqty"></div>' : '') + methods('buy') + '<div id="m-pay">' + P.pay + '</div><div id="m-tot" style="margin-top:14px">' + P.tot + '</div><div id="m-err" class="small down" role="alert" style="margin-top:6px"></div><button class="btn primary lg block" style="margin-top:12px" data-act="confirm-buy" id="m-btn">' + P.btn + '</button>';
    } else if (m.kind === 'sell') {
      const a = asset(m.assetId), h = holding(u, a.id), max = h.shares - listed(u, a.id), fair = C.nav(a, S.day), gross = m.qty * m.price;
      inner = '<h3>Sell on the marketplace</h3><p class="muted small" style="margin-top:4px">' + esc(a.breed) + ' · ' + esc(a.tag) + ' · fair value ' + px(fair) + '</p><div class="grid-2" style="margin-top:16px"><div class="field"><label for="s-qty">Shares, max ' + int(max) + '</label><input class="input" id="s-qty" type="number" min="1" max="' + max + '" step="1" value="' + m.qty + '" data-input="sqty"></div><div class="field"><label for="s-px">Price per share, $</label><input class="input" id="s-px" type="number" min="0.001" step="0.001" value="' + m.price.toFixed(3) + '" data-input="sprice"></div></div><div id="sell-sum" style="margin-top:12px"><div class="kv"><span>Offer value</span><b>' + usd(gross) + '</b></div><div class="kv"><span>Seller fee 1%</span><b>' + usd(gross * C.FEES.secondary) + '</b></div><div class="kv total"><span>You receive when filled</span><b>' + usd(gross * (1 - C.FEES.secondary)) + '</b></div></div><div id="m-err" class="small down" role="alert" style="margin-top:6px"></div><button class="btn primary lg block" style="margin-top:12px" data-act="confirm-sell"' + (max < 1 ? ' disabled' : '') + '>List offer</button><p class="note" style="margin-top:12px">In the demo, simulated buyers fill offers priced at or near fair value when you advance the time machine.</p>';
    } else if (m.kind === 'deposit') {
      inner = '<h3>Add demo funds</h3><div class="field" style="margin-top:16px"><label for="d-amt">Amount, $</label><input class="input" id="d-amt" type="number" min="10" max="100000" step="10" value="' + m.amount + '" data-input="amount"></div>' + methods('deposit') + '<div id="m-pay">' + payPanel(m, m.amount) + '</div><div id="m-err" class="small down" role="alert" style="margin-top:6px"></div><button class="btn primary lg block" style="margin-top:14px" data-act="confirm-deposit">' + (m.method === 'card' ? 'Top up with test card' : 'Simulate incoming transfer') + '</button>';
    } else if (m.kind === 'withdraw') {
      inner = '<h3>Withdraw</h3><div class="field" style="margin-top:16px"><label for="d-amt">Amount, $ · available ' + usd(u.balance) + '</label><input class="input" id="d-amt" type="number" min="1" step="1" value="' + m.amount + '" data-input="amount"></div><div class="field" style="margin-top:12px"><label for="w-dest">Destination</label><select class="input" id="w-dest" data-change="dest"><option>Bank account on file (demo)</option><option>Solana wallet on file (demo)</option></select></div><div id="m-err" class="small down" role="alert" style="margin-top:6px"></div><button class="btn primary lg block" style="margin-top:14px" data-act="confirm-withdraw">Simulate withdrawal</button><p class="note" style="margin-top:12px">No real payout is made. The demo balance is reduced.</p>';
    }
    modalEl.innerHTML = '<div class="ov" data-act="close-ov"><div class="glass modal" role="dialog" aria-modal="true"><button class="x" data-act="close" aria-label="Close">' + I('x') + '</button>' + inner + '</div></div>';
  }
  function buyParts(m) {
    const a = asset(m.assetId), o = m.orderId && S.orders.find(x => x.id === m.orderId), p = o ? o.price : C.price(a, S.day), q = m.qty || 0, sub = q * p, fee = o ? 0 : sub * C.FEES.primary, cf = m.method === 'card' ? sub * C.FEES.card : 0, total = sub + fee + cf; m.total = total;
    return { pay: payPanel(m, total), tot: '<div class="kv"><span>' + int(q) + ' shares at ' + px(p) + '</span><b>' + usd(sub) + '</b></div>' + (fee ? '<div class="kv"><span>Platform fee 1.5%</span><b>' + usd(fee) + '</b></div>' : '') + (cf ? '<div class="kv"><span>Card processing 2.9%</span><b>' + usd(cf) + '</b></div>' : '') + '<div class="kv total"><span>Total</span><b>' + usd(total) + '</b></div>', btn: m.method === 'crypto' ? 'Simulate transfer and buy' : m.method === 'card' ? 'Pay ' + usd(total) + ' with test card' : 'Pay ' + usd(total) };
  }
  const openModal = m => { ui.modal = Object.assign({ method: 'balance', token: 'USDC' }, m); renderModal(); };
  const closeModal = () => { ui.modal = null; renderModal(); };
  const mErr = t => { const e = document.getElementById('m-err'); if (e) e.textContent = t; };

  /* ---------- actions ---------- */
  const A = {
    'auth-mode': el => { ui.authMode = el.dataset.mode; if (location.hash !== '#/auth') location.hash = '#/auth'; else keepAuth(); },
    role: el => { ui.role = el.dataset.role; keepAuth(); },
    demo: el => demoLogin(el.dataset.role),
    logout: () => { S.session = null; save(); location.hash = '#/'; },
    reset: () => { S = C.seed(); save(); ui.docs = {}; location.hash = '#/'; render(); toast('Demo data reset', 'Everything is back to day 0'); },
    advance: el => advance(parseInt(el.dataset.n, 10)),
    tab: el => { ui.tab = el.dataset.tab; render(true); },
    fmodel: el => { ui.fModel = el.dataset.m; render(true); },
    'qty-usd': el => { const a = asset(el.dataset.asset), q = Math.max(1, Math.min(a.shares - a.sold, Math.floor(parseFloat(el.dataset.v) / (C.price(a, S.day) * (1 + C.FEES.primary))))); const i = document.getElementById('qty'); i.value = q; document.getElementById('buy-sum').innerHTML = buySum(a, q); },
    buy: el => { const a = asset(el.dataset.asset), o = el.dataset.order && S.orders.find(x => x.id === el.dataset.order); let q; if (o) q = o.shares; else { const i = document.getElementById('qty'); q = Math.floor(parseFloat(i ? i.value : '0')); if (!(q >= 1)) return toast('Enter a number of shares'); q = Math.min(q, a.shares - a.sold); } openModal({ kind: 'buy', assetId: a.id, orderId: o ? o.id : null, qty: q }); },
    method: el => { ui.modal.method = el.dataset.m; renderModal(); },
    token: el => { ui.modal.token = el.dataset.t; renderModal(); },
    close: () => closeModal(),
    'close-ov': (el, e) => { if (e.target === el) closeModal(); },
    'confirm-buy': () => {
      const m = ui.modal, u = me(), a = asset(m.assetId), o = m.orderId && S.orders.find(x => x.id === m.orderId);
      if (m.orderId && !o) return mErr('This offer is no longer available.');
      const max = o ? o.shares : a.shares - a.sold; if (!(m.qty >= 1) || m.qty > max) return mErr('Choose between 1 and ' + int(max) + ' shares.');
      if (m.method === 'balance' && u.balance < m.total - 1e-9) return mErr('Not enough demo balance. Pick card or crypto, or add funds in the wallet.');
      const label = m.method === 'card' ? 'Card' : m.method === 'crypto' ? m.token + ' · Solana' : 'Demo balance';
      if (m.method === 'balance') u.balance -= m.total;
      let h = holding(u, a.id); if (!h) { h = { userId: u.id, assetId: a.id, shares: 0, cost: 0, day: S.day }; S.holdings.push(h); }
      h.shares += m.qty; h.cost += m.total;
      if (o) { const seller = S.users.find(x => x.id === o.sellerId); if (seller) { const sh = holding(seller, a.id), net = m.qty * o.price * (1 - C.FEES.secondary); if (sh) { const cp = sh.cost * (m.qty / sh.shares); seller.earned += net - cp; sh.cost -= cp; sh.shares -= m.qty; } seller.balance += net; addTx(seller.id, 'sale', 'Sold ' + int(m.qty) + ' shares · ' + a.tag, net, 'Marketplace'); } o.shares -= m.qty; if (o.shares <= 0) S.orders = S.orders.filter(x => x !== o); S.holdings = S.holdings.filter(x => x.shares > 0); }
      else a.sold += m.qty;
      addTx(u.id, 'buy', 'Bought ' + int(m.qty) + ' shares · ' + a.tag, -m.total, label); save(); render(true);
      ui.modal = { done: { title: 'Purchase complete', sub: int(m.qty) + ' shares of ' + a.tag + ' are in your portfolio. Paid ' + usd(m.total) + ' by ' + label.toLowerCase() + '.', href: '#/app/portfolio', cta: 'View portfolio' } }; renderModal();
    },
    sell: el => { const u = me(), a = asset(el.dataset.asset), h = holding(u, a.id); if (!h) return; const max = h.shares - listed(u, a.id); if (max < 1) return toast('All your shares are already on offer'); openModal({ kind: 'sell', assetId: a.id, qty: max, price: C.nav(a, S.day) }); },
    'confirm-sell': () => { const m = ui.modal, u = me(), a = asset(m.assetId), h = holding(u, a.id), max = h.shares - listed(u, a.id); if (!(m.qty >= 1) || m.qty > max) return mErr('Choose between 1 and ' + int(max) + ' shares.'); if (!(m.price > 0)) return mErr('Enter a price per share.'); S.orders.unshift({ id: uid('o'), assetId: a.id, sellerId: u.id, sellerName: u.name.split(' ')[0], shares: Math.floor(m.qty), price: m.price, day: S.day }); save(); render(true); ui.modal = { done: { title: 'Offer listed', sub: int(m.qty) + ' shares of ' + a.tag + ' at ' + px(m.price) + '. Advance the time machine to see buyers respond.', href: '#/app/market', cta: 'See user offers' } }; ui.tab = 'secondary'; renderModal(); },
    'cancel-order': el => { S.orders = S.orders.filter(o => !(o.id === el.dataset.id && o.sellerId === me().id)); save(); render(true); toast('Offer cancelled'); },
    deposit: () => openModal({ kind: 'deposit', amount: 1000, method: 'card' }),
    withdraw: () => openModal({ kind: 'withdraw', amount: 100 }),
    'confirm-deposit': () => { const m = ui.modal, u = me(); if (!(m.amount >= 10) || m.amount > 100000) return mErr('Enter an amount between $10 and $100,000.'); u.balance += m.amount; addTx(u.id, 'deposit', 'Demo top up', m.amount, m.method === 'card' ? 'Card' : m.token + ' · Solana'); save(); render(true); ui.modal = { done: { title: 'Funds added', sub: usd(m.amount) + ' was credited to your demo balance.' } }; renderModal(); },
    'confirm-withdraw': () => { const m = ui.modal, u = me(); if (!(m.amount >= 1)) return mErr('Enter an amount.'); if (m.amount > u.balance) return mErr('Amount is above your demo balance.'); u.balance -= m.amount; addTx(u.id, 'withdraw', 'Withdrawal (simulated)', -m.amount, 'Demo'); save(); render(true); ui.modal = { done: { title: 'Withdrawal simulated', sub: usd(m.amount) + ' left your demo balance. No real payout was made.' } }; renderModal(); },
    lmodel: el => { ui.listModel = el.dataset.m; render(true); },
    sample: () => { const f = document.querySelector('[data-form=list]'), n = 3000 + (S.seq % 900); const v = ui.listModel === 'fattening' ? { breed: 'Brahman steers', tag: 'LOT-' + n, lot: 12, entryKg: 290, adg: 1.25, cycleDays: 150, buyPriceKg: 2.05, salePriceKg: 2.08, careDay: 1.4, fixedCost: 24 } : { breed: 'Murrah dairy buffalo', tag: 'BF-' + n, lot: 1, price: 1500, litersDay: 9.5, netDay: 0.45 }; Object.keys(v).forEach(k => { if (f.elements[k]) f.elements[k].value = v[k]; }); if (ui.listModel === 'dairy') f.elements.species.value = 'Water buffalo'; document.getElementById('list-prev').innerHTML = listPreview(readList(f)); },
    'sample-docs': () => { const keep = snapshotForm(); ui.docs = { title: 'purchase-invoice.pdf', vet: 'vet-certificate.pdf', tagp: 'ear-tag.jpg', reg: 'farm-registration.pdf' }; render(true); restoreForm(keep); },
    'run-checks': el => { const a = asset(el.dataset.id); el.disabled = true; let i = 0; const todo = C.CHECKS.filter(c => !a.checks[c.key]); const step = () => { if (i >= todo.length) { save(); const card = document.getElementById('v-' + a.id); if (card) { const b = card.querySelector('[data-act=approve]'); if (b) b.disabled = false; } toast('All five checks passed', a.tag + ' is ready to publish'); return; } const c = todo[i], cell = document.querySelector('[data-check="' + a.id + '-' + c.key + '"]'); if (cell) cell.innerHTML = '<span class="spin"></span>'; setTimeout(() => { a.checks[c.key] = true; if (cell) cell.innerHTML = '<span class="tag ok">' + I('check').replace('class="i"', 'class="i" style="width:13px;height:13px"') + 'Passed</span>'; i++; step(); }, 620); }; step(); },
    approve: el => { const a = asset(el.dataset.id); if (!C.CHECKS.every(c => a.checks[c.key])) return; a.status = 'live'; a.reviewedDay = S.day; a.startDay = a.model === 'dairy' ? S.day : S.day + 14; const f = farm(a.farmId); f.verified = true; save(); render(true); toast(a.tag + ' is live', 'Now buyable on the marketplace'); },
    reject: el => { const a = asset(el.dataset.id); a.status = 'rejected'; a.reviewedDay = S.day; save(); render(true); toast(a.tag + ' rejected', 'The farmer is asked to resubmit'); }
  };
  function keepAuth() { const f = document.querySelector('[data-form=auth]'), o = {}; if (f) Array.from(f.elements).forEach(e => { if (e.name) o[e.name] = e.value; }); render(true); const g = document.querySelector('[data-form=auth]'); if (g) Object.keys(o).forEach(k => { if (g.elements[k]) g.elements[k].value = o[k]; }); }
  function snapshotForm() { const f = document.querySelector('[data-form=list]'), o = {}; if (f) Array.from(f.elements).forEach(e => { if (e.name) o[e.name] = e.value; }); return o; }
  function restoreForm(o) { const f = document.querySelector('[data-form=list]'); if (!f) return; Object.keys(o).forEach(k => { if (f.elements[k]) f.elements[k].value = o[k]; }); document.getElementById('list-prev').innerHTML = listPreview(readList(f)); }

  const FORMS = {
    auth: f => {
      const err = t => { document.getElementById('auth-err').textContent = t; }, email = f.elements.email.value.trim().toLowerCase(), pw = f.elements.password.value;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return err('Enter a valid email address.'); if (pw.length < 4) return err('Use at least 4 characters for the password.');
      if (ui.authMode === 'signup') {
        const name = f.elements.name.value.trim(); if (name.length < 2) return err('Enter your name.'); if (S.users.some(u => u.email === email)) return err('This email already has a demo account. Sign in instead.');
        const u = newUser({ name, email, password: pw, role: ui.role, country: f.elements.country ? f.elements.country.value.trim() : '' });
        if (ui.role === 'farmer') makeFarm(u, f.elements.farm.value.trim(), f.elements.region.value.trim(), f.elements.country.value.trim());
        S.session = u.id; save(); location.hash = ui.role === 'farmer' ? '#/app/farm' : '#/app/dashboard'; toast('Account created', 'No verification needed. $10,000 demo balance credited.');
      } else {
        const u = S.users.find(x => x.email === email); if (!u || u.pw !== C.hash('cc:' + email + ':' + pw)) return err('Email or password does not match a demo account in this browser.');
        S.session = u.id; save(); location.hash = '#/app/dashboard';
      }
    },
    list: f => {
      const a = readList(f), err = t => { document.getElementById('list-err').textContent = t; };
      if (!a.valid) return err('Complete every field with a valid value.'); if (S.assets.some(x => x.tag === a.tag)) return err('This tag or lot ID is already listed.');
      const u = me(); delete a.valid; Object.assign(a, { id: uid('a'), farmId: u.farmId, status: 'pending', sold: 0, weighIns: [], checks: { kyb: false, title: false, vet: false, tag: false, site: false }, createdDay: S.day, docs: Object.keys(ui.docs).map(k => ui.docs[k]), startDay: S.day + 14 });
      S.assets.push(a); ui.docs = {}; save(); location.hash = '#/app/farm'; toast('Submitted for verification', a.tag + ' goes live once all five checks pass');
    },
    weigh: f => { const a = asset(f.elements.asset.value), kg = parseFloat(f.elements.kg.value); if (!a || !(kg >= 50 && kg <= 1200)) return toast('Enter a weight between 50 and 1,200 kg'); a.weighIns.push({ day: S.day, kg }); save(); render(true); toast('Weigh-in saved', a.tag + ' · ' + kg + ' kg avg on ' + dateOf(S.day)); },
    profile: f => { const u = me(), n = f.elements.name.value.trim(); if (n.length < 2) return toast('Enter your name'); u.name = n; u.country = f.elements.country.value.trim(); save(); render(true); toast('Profile saved'); },
    'become-farmer': f => { const u = me(), n = f.elements.farm.value.trim(); if (n.length < 2) return toast('Enter a farm name'); makeFarm(u, n, f.elements.region.value.trim(), f.elements.country.value.trim()); save(); location.hash = '#/app/farm'; toast('Farm profile added', 'You can now list animals'); }
  };

  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el) return; const fn = A[el.dataset.act]; if (!fn) return; if (el.tagName === 'BUTTON' || el.dataset.act === 'close-ov') { if (el.dataset.act !== 'close-ov') e.preventDefault(); } fn(el, e); });
  document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); FORMS[f.dataset.form](f); });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.change === 'fcountry') { ui.fCountry = t.value; render(true); }
    else if (t.dataset.change === 'sort') { ui.sort = t.value; render(true); }
    else if (t.dataset.doc) { const keep = snapshotForm(); if (t.files && t.files[0]) ui.docs[t.dataset.doc] = t.files[0].name.slice(0, 40); render(true); restoreForm(keep); }
  });
  document.addEventListener('input', e => {
    const t = e.target, m = ui.modal;
    if (t.dataset.input === 'qty') { const a = asset(t.dataset.asset), q = Math.max(0, Math.min(a.shares - a.sold, Math.floor(parseFloat(t.value) || 0))); document.getElementById('buy-sum').innerHTML = buySum(a, q); }
    else if (t.dataset.input === 'mqty' && m) { m.qty = Math.floor(parseFloat(t.value) || 0); const P = buyParts(m); document.getElementById('m-pay').innerHTML = P.pay; document.getElementById('m-tot').innerHTML = P.tot; document.getElementById('m-btn').textContent = P.btn; }
    else if (t.dataset.input === 'sqty' && m) { m.qty = Math.floor(parseFloat(t.value) || 0); sellSum(); }
    else if (t.dataset.input === 'sprice' && m) { m.price = parseFloat(t.value) || 0; sellSum(); }
    else if (t.dataset.input === 'amount' && m) { m.amount = parseFloat(t.value) || 0; const pp = document.getElementById('m-pay'); if (pp) pp.innerHTML = payPanel(m, m.amount); }
    else if (t.closest('[data-form=list]')) { document.getElementById('list-prev').innerHTML = listPreview(readList(t.closest('form'))); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.modal) closeModal(); });
  function sellSum() { const m = ui.modal, g = (m.qty || 0) * (m.price || 0), el = document.getElementById('sell-sum'); if (el) el.innerHTML = '<div class="kv"><span>Offer value</span><b>' + usd(g) + '</b></div><div class="kv"><span>Seller fee 1%</span><b>' + usd(g * C.FEES.secondary) + '</b></div><div class="kv total"><span>You receive when filled</span><b>' + usd(g * (1 - C.FEES.secondary)) + '</b></div>'; }

  /* ---------- router ---------- */
  function countUps() {
    document.querySelectorAll('[data-count]').forEach(el => {
      const abs = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec, 10), prefix = el.dataset.prefix, t0 = performance.now(), dur = 1100;
      const f = v => prefix + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      const tick = now => { const t = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - t, 4); el.textContent = f(abs * e); if (t < 1) requestAnimationFrame(tick); else el.textContent = f(abs); };
      requestAnimationFrame(tick);
    });
  }
  function render(same) {
    const h = location.hash.replace(/^#/, '') || '/', p = h.split('/').filter(Boolean), u = me();
    let html;
    if (p[0] === 'app') {
      if (!u) { location.hash = '#/auth'; return; }
      const pages = { dashboard: vDashboard, market: vMarket, portfolio: vPortfolio, wallet: vWallet, farm: vFarm, list: vList, verify: vVerify, settings: vSettings };
      html = p[1] === 'asset' ? vAsset(p[2]) : (pages[p[1]] || vDashboard)();
    } else if (p[0] === 'auth') { if (u) { location.hash = '#/app/dashboard'; return; } html = vAuth(); }
    else html = vLanding();
    const keep = same === true && ui.lastRoute === h, y = window.scrollY;
    root.className = keep ? 'noanim' : ''; root.innerHTML = ribbon() + html; ui.lastRoute = h;
    if (keep) window.scrollTo(0, y); else { window.scrollTo(0, 0); countUps(); }
    document.title = (p[0] === 'app' ? 'CashCows Demo · ' + ((p[1] || 'dashboard').charAt(0).toUpperCase() + (p[1] || 'dashboard').slice(1)) : 'CashCows Demo · Livestock fattening, dairy and marketplace');
  }
  window.addEventListener('hashchange', () => { ui.modal && closeModal(); render(); });
  render();
})();
