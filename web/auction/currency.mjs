// ECB reference rate via Frankfurter. Static guides use the dated snapshot until refreshed.
export const referenceRate = { date: '2026-12-08', rate: 1318.96 };
const rateKey = 'auction-faceoff.ecb.usd-krw.v1';
const rateUrl = 'https://api.frankfurter.dev/v2/rate/USD/KRW?providers=ECB';
const hour = 3600000;
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const integers = new Intl.NumberFormat('ko-KR');

export function prices(usd, lang, fx = referenceRate) {
  const dollar = (Number.isInteger(usd) ? dollars : cents).format(usd);
  const won = integers.format(Math.round(usd * fx.rate));
  return lang === 'ko' ? { primary: '약 ' + won + '원', secondary: dollar }
    : { primary: dollar, secondary: '≈ ₩' + won };
}

export function rateNote(lang, fx) {
  const rate = fx.rate.toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-US', { maximumFractionDigits: 5 });
  return (lang === 'ko' ? '기준환율' : 'Reference rate') + ' · ' + fx.date + ' · 1 USD ≈ ' +
    (lang === 'ko' ? rate + '원' : '₩' + rate);
}

function valid(r) {
  if (!Number.isFinite(r?.rate) || r.rate <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) return false;
  const d = new Date(r.date + 'T00:00:00Z');
  return Number.isFinite(d.valueOf()) && d.toISOString().slice(0, 10) === r.date;
}

export function watchRate(update) {
  let fx = referenceRate, pending = false, lastAttempt = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(rateKey));
    if (valid(saved) && saved.date >= fx.date) fx = saved;
  } catch {}
  update(fx, false);
  async function refresh(force = false) {
    const now = Date.now(), age = now - (fx.checkedAt || 0);
    if (pending || (!force && ((age >= 0 && age < hour) || now - lastAttempt < 300000))) return;
    pending = true;
    lastAttempt = now;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    let failed = false;
    try {
      const response = await fetch(rateUrl, { signal: controller.signal, cache: 'no-store', credentials: 'omit' });
      if (!response.ok) throw Error('Exchange rate unavailable');
      const r = await response.json();
      if (r.base !== 'USD' || r.quote !== 'KRW' || !valid(r) || r.date < fx.date) throw Error('Invalid rate');
      fx = { date: r.date, rate: r.rate, checkedAt: Date.now() };
      try { localStorage.setItem(rateKey, JSON.stringify(fx)); } catch {}
    } catch { failed = true; }
    finally { clearTimeout(timeout); pending = false; }
    update(fx, failed);
  }
  void refresh();
  window.setInterval(() => { if (!document.hidden) void refresh(); }, hour);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void refresh(); });
  return () => refresh(true);
}

