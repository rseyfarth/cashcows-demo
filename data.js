/* CashCows demo · seed data and economics. All figures are illustrative sample data. */
(function (g) {
  'use strict';

  const FEES = { primary: 0.015, secondary: 0.01, card: 0.029, investorShare: 0.70, farmerShare: 0.20, platformShare: 0.10 };
  const START_BALANCE = 10000;

  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rnd(seed) { let t = hash(String(seed)) + 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const CHECKS = [
    { key: 'kyb', label: 'Farm identity and business check', hint: 'Owner ID, farm registration, sanctions screening' },
    { key: 'title', label: 'Ownership and lien check', hint: 'Purchase invoice or brand registry, no pledge on the animal' },
    { key: 'vet', label: 'Veterinary health certificate', hint: 'Vaccination record, signed by a licensed vet in the last 30 days' },
    { key: 'tag', label: 'Ear tag and RFID match', hint: 'Tag photo and reader scan match the listing' },
    { key: 'site', label: 'On-site inspection and scale calibration', hint: 'Independent inspector weighs the animal on a calibrated scale' }
  ];

  function seed() {
    const farms = [
      { id: 'f1', name: 'Finca El Samán', region: 'Portuguesa', country: 'Venezuela', ha: 420, herd: 610, since: 2009, verified: true, cams: 4, ownerId: null },
      { id: 'f2', name: 'Hacienda La Ceiba', region: 'Barinas', country: 'Venezuela', ha: 780, herd: 1140, since: 1998, verified: true, cams: 6, ownerId: null },
      { id: 'f3', name: 'Fazenda Boa Vista', region: 'Mato Grosso do Sul', country: 'Brazil', ha: 1950, herd: 3200, since: 1987, verified: true, cams: 8, ownerId: null },
      { id: 'f4', name: 'Rancho Los Morichales', region: 'Casanare', country: 'Colombia', ha: 640, herd: 880, since: 2004, verified: true, cams: 3, ownerId: null },
      { id: 'f5', name: 'Estancia San Miguel', region: 'Corrientes', country: 'Argentina', ha: 1200, herd: 1700, since: 1992, verified: true, cams: 5, ownerId: null }
    ];
    const ok = { kyb: true, title: true, vet: true, tag: true, site: true };
    const A = o => Object.assign({ status: 'live', sold: 0, weighIns: [], checks: Object.assign({}, ok), createdDay: -60, docs: [] }, o);
    const assets = [
      A({ id: 'a1', farmId: 'f1', model: 'fattening', species: 'Cattle', breed: 'Brahman steers', tag: 'LOT-2041', lot: 10, shares: 8000, sold: 5120, entryKg: 285, adg: 1.25, cycleDays: 150, buyPriceKg: 2.05, salePriceKg: 2.08, careDay: 1.42, fixedCost: 24, startDay: -42 }),
      A({ id: 'a2', farmId: 'f3', model: 'fattening', species: 'Cattle', breed: 'Nelore bulls', tag: 'LOT-0317', lot: 24, shares: 20000, sold: 17400, entryKg: 320, adg: 1.45, cycleDays: 120, buyPriceKg: 2.12, salePriceKg: 2.14, careDay: 1.78, fixedCost: 22, startDay: -88 }),
      A({ id: 'a3', farmId: 'f2', model: 'fattening', species: 'Water buffalo', breed: 'Murrah cross males', tag: 'LOT-0112', lot: 6, shares: 5000, sold: 1850, entryKg: 250, adg: 0.95, cycleDays: 180, buyPriceKg: 1.92, salePriceKg: 1.96, careDay: 0.98, fixedCost: 26, startDay: 9 }),
      A({ id: 'a4', farmId: 'f5', model: 'fattening', species: 'Cattle', breed: 'Braford steers', tag: 'LOT-0788', lot: 16, shares: 15000, sold: 9300, entryKg: 300, adg: 1.35, cycleDays: 140, buyPriceKg: 2.2, salePriceKg: 2.24, careDay: 1.74, fixedCost: 28, startDay: -20 }),
      A({ id: 'a5', farmId: 'f4', model: 'fattening', species: 'Cattle', breed: 'Brangus heifers', tag: 'LOT-1503', lot: 12, shares: 9000, sold: 2700, entryKg: 265, adg: 1.1, cycleDays: 160, buyPriceKg: 2.0, salePriceKg: 2.05, careDay: 1.28, fixedCost: 22, startDay: 4 }),
      A({ id: 'a6', farmId: 'f1', model: 'fattening', species: 'Cattle', breed: 'Angus cross steer', tag: 'NE-0931', lot: 1, shares: 1000, sold: 640, entryKg: 310, adg: 1.5, cycleDays: 110, buyPriceKg: 2.15, salePriceKg: 2.2, careDay: 1.95, fixedCost: 30, startDay: -61 }),
      A({ id: 'a7', farmId: 'f1', model: 'dairy', species: 'Water buffalo', breed: 'Murrah dairy buffalo', tag: 'BF-000101', lot: 1, shares: 1000, sold: 625, price: 1500, litersDay: 9.5, netDay: 0.45, startDay: -210 }),
      A({ id: 'a8', farmId: 'f1', model: 'dairy', species: 'Water buffalo', breed: 'Murrah dairy buffalo', tag: 'BF-000102', lot: 1, shares: 1000, sold: 380, price: 1500, litersDay: 9.1, netDay: 0.43, startDay: -180 }),
      A({ id: 'a9', farmId: 'f2', model: 'dairy', species: 'Water buffalo', breed: 'Mediterranean buffalo herd', tag: 'HERD-0044', lot: 8, shares: 12000, sold: 4800, price: 12000, litersDay: 71, netDay: 3.4, startDay: -120 }),
      A({ id: 'a10', farmId: 'f3', model: 'dairy', species: 'Cattle', breed: 'Girolando dairy cows', tag: 'HERD-0210', lot: 5, shares: 6000, sold: 5400, price: 6500, litersDay: 82, netDay: 1.95, startDay: -300 }),
      A({ id: 'a11', farmId: 'f1', model: 'fattening', species: 'Cattle', breed: 'Brahman steers', tag: 'LOT-2077', lot: 14, shares: 11600, sold: 0, entryKg: 292, adg: 1.28, cycleDays: 150, buyPriceKg: 2.05, salePriceKg: 2.08, careDay: 1.42, fixedCost: 24, startDay: 14, status: 'pending', createdDay: -1, checks: { kyb: true, title: false, vet: false, tag: false, site: false }, docs: ['purchase-invoice.pdf', 'vet-certificate.pdf', 'ear-tag.jpg'] })
    ];
    const orders = [
      { id: 'o1', assetId: 'a2', sellerId: null, sellerName: 'Holder 7F3k', shares: 420, price: 1.118, day: -3 },
      { id: 'o2', assetId: 'a1', sellerId: null, sellerName: 'Holder Qm92', shares: 250, price: 1.064, day: -2 },
      { id: 'o3', assetId: 'a7', sellerId: null, sellerName: 'Holder 4tVx', shares: 60, price: 1.52, day: -6 },
      { id: 'o4', assetId: 'a6', sellerId: null, sellerName: 'Holder Lp08', shares: 90, price: 0.948, day: -1 },
      { id: 'o5', assetId: 'a10', sellerId: null, sellerName: 'Holder Zc51', shares: 300, price: 1.095, day: -4 },
      { id: 'o6', assetId: 'a4', sellerId: null, sellerName: 'Holder 9aRw', shares: 500, price: 1.041, day: -1 }
    ];
    return { v: 3, day: 0, farms, assets, orders, users: [], holdings: [], txs: [], session: null, seq: 100 };
  }

  /* ---------- economics ---------- */
  function raise(a) {
    if (a.model === 'dairy') return a.price;
    return a.lot * (a.entryKg * a.buyPriceKg + a.careDay * a.cycleDays + a.fixedCost);
  }
  function sharePrice(a) { return raise(a) / a.shares; }
  function adgEff(a) { return a.adg * (0.94 + 0.12 * rnd(a.id + 'perf')); }
  function elapsed(a, day) { return clamp(day - a.startDay, 0, a.cycleDays || 1e9); }
  function progress(a, day) { return a.model === 'dairy' ? 0 : elapsed(a, day) / a.cycleDays; }
  function kgAt(a, day) {
    const el = elapsed(a, day);
    const wob = el > 0 && el < a.cycleDays ? (rnd(a.id + 'w' + day) - 0.5) * 2.4 : 0;
    return a.entryKg + adgEff(a) * el + wob;
  }
  function targetKg(a) { return a.entryKg + a.adg * a.cycleDays; }
  function profitAt(a, kg) { return a.lot * kg * a.salePriceKg - raise(a); }
  function investorGain(p) { return p > 0 ? p * FEES.investorShare : p; }
  function projReturn(a) { return investorGain(profitAt(a, targetKg(a))) / raise(a); }
  function nav(a, day) {
    if (a.status === 'settled') return 0;
    if (a.model === 'dairy') return a.price / a.shares;
    const finalKg = a.entryKg + adgEff(a) * a.cycleDays;
    return (raise(a) + investorGain(profitAt(a, finalKg)) * progress(a, day)) / a.shares;
  }
  function price(a, day) { return Math.max(sharePrice(a), nav(a, day)); }
  function dailyPayoutPerShare(a, day) { return a.model === 'dairy' ? (a.netDay / a.shares) * (0.85 + 0.3 * rnd(a.id + 'm' + day)) : 0; }
  function phase(a, day) {
    if (a.status !== 'live') return a.status;
    if (a.model === 'dairy') return 'producing';
    if (day < a.startDay) return 'funding';
    if (day >= a.startDay + a.cycleDays) return 'settling';
    return 'fattening';
  }

  g.CC = { FEES, START_BALANCE, CHECKS, seed, rnd, hash, clamp, raise, sharePrice, adgEff, elapsed, progress, kgAt, targetKg, profitAt, investorGain, projReturn, nav, price, dailyPayoutPerShare, phase };
})(window);
