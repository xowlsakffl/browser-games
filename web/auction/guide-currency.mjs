import { prices, rateNote, watchRate } from './currency.mjs';

const lang = document.documentElement.lang;
watchRate(fx => {
  for (const row of document.querySelectorAll('.archive-price[data-usd]')) {
    const value = prices(Number(row.dataset.usd), lang, fx);
    row.querySelector('strong').textContent = value.primary;
    row.querySelector('small').textContent = value.secondary;
  }
  document.querySelector('.guide-rate').textContent = rateNote(lang, fx);
});
