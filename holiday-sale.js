/* All campaign boundaries are explicit Moscow instants; product prices stay unchanged. */
window.memoriaHoliday = (() => {
  const start = Date.parse("2026-12-21T00:00:00+03:00");
  const end = Date.parse("2026-12-26T00:00:00+03:00");
  const active = (now = Date.now()) => now >= start && now < end;
  const eligible = item => !!item && !item.cert && !item.excludePromo && item.sku !== "MEM-200";
  const money = value => Math.round((value + Number.EPSILON) * 100) / 100;
  function totals(lines, products, promoRate = 0, now = Date.now()) {
    const count = lines.reduce((sum, line) => sum + (eligible(products[line.sku]) ? line.q : 0), 0);
    const campaignRate = active(now) ? (count >= 5 ? .20 : count >= 3 ? .15 : 0) : 0;
    const rate = Math.max(campaignRate, promoRate);
    const before = money(lines.reduce((sum, line) => sum + products[line.sku].price * line.q, 0));
    const total = money(lines.reduce((sum, line) => {
      const item = products[line.sku];
      return sum + line.q * (eligible(item) ? money(item.price * (1 - rate)) : item.price);
    }, 0));
    return { before, total, discount: money(before - total), rate, campaignRate, count };
  }
  let timer;
  function sync() {
    const now = Date.now();
    let banner = document.getElementById("holiday-banner");
    if (!banner && typeof PAGE !== "undefined" && ["home", "katalog"].includes(PAGE)) {
      banner = document.createElement("section");
      banner.id = "holiday-banner";
      banner.className = "holiday-banner wrap";
      banner.setAttribute("aria-label", "Предновогодняя акция MEMORIA");
      banner.innerHTML = '<div><p class="holiday-date">21–25 декабря 2026</p><h2>Подарки себе и близким</h2><p class="holiday-offer">От 3 украшений — <strong>−15%</strong><span>От 5 украшений — <strong>−20%</strong></span></p><p class="holiday-note">Скидка рассчитывается в корзине автоматически. Адвент-календари не участвуют. Скидки не суммируются.</p></div><a class="btn ghost" href="/katalog/#catalog">Выбрать украшения</a>';
      document.querySelector("main").prepend(banner);
    }
    if (banner) banner.hidden = !active(now);
    if (typeof cartEl !== "undefined" && !cartEl.hidden) upd();
    clearTimeout(timer);
    const boundary = now < start ? start : now < end ? end : null;
    if (boundary !== null) timer = setTimeout(sync, Math.min(boundary - now + 5, 2147483647));
  }
  document.addEventListener("DOMContentLoaded", sync);
  window.addEventListener("pageshow", sync);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); });
  return { start, end, active, eligible, totals, sync };
})();
