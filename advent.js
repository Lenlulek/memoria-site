/* The order matches the twelve windows confirmed by the founder. */
const adventContents = [
  ["MEM-009", "Цепочка с круглым фианитом"],
  ["MEM-027", "Многослойная цепь 3 в 1"],
  ["MEM-016", "Цепочка «Солнце и Луна»"],
  ["MEM-095", "Серебристые серьги-кольца с подвеской в фианитах"],
  ["MEM-034", "Серьги-кольца с голубем"],
  ["MEM-029", "Серьги с круглым фианитом"],
  ["MEM-041", "Браслет из бусин с подвеской с фианитом"],
  ["MEM-046", "Теннисный браслет с дорожкой фианитов"],
  ["MEM-086", "Открытый жёсткий браслет"],
  ["MEM-055", "Кольцо с фианитами"],
  ["MEM-061", "Разомкнутое кольцо с двумя фианитами"],
  ["MEM-099", "Серебристое двойное кольцо-петля"]
];
const adventPrice = 12990;
const adventMoney = value => value.toLocaleString("ru-RU") + " ₽";
const adventProducts = adventContents.map(([sku, name]) => ({
  ...items.find(item => item.sku === sku), name
}));
const adventBySku = Object.fromEntries(adventProducts.map(item => [item.sku, item]));
const adventRetail = adventProducts.reduce((total, item) => total + item.price, 0);
document.getElementById("av-retail").textContent = adventMoney(adventRetail);
document.getElementById("av-saving").textContent = adventMoney(adventRetail - adventPrice);

function adventPhoto(item, caption = "") {
  return `<button class="av-photo-button" type="button" data-advent-product="${item.sku}" aria-label="Рассмотреть: ${item.name}"><img src="/${item.th || item.photos[0]}" alt="${item.name}" loading="lazy" decoding="async" width="600" height="800">${caption ? `<span>${caption}</span>` : ""}</button>`;
}
document.getElementById("av-products").innerHTML = adventProducts.map((item, index) =>
  `<article class="av-product">${adventPhoto(item)}<p class="av-product-meta">Окошко ${index + 1} · ${item.sku}</p><h3>${item.name}</h3><p class="av-product-price">${adventMoney(item.price)}<small>при покупке отдельно</small></p></article>`
).join("");

const adventLooks = [
  ["Круглые фианиты в золотистом обрамлении", "009", "029", "041"],
  ["Серебристый комплект", "027", "095", "046"],
  ["Солнце и Луна с золотистыми акцентами", "016", "086", "061"],
  ["К любимому свитеру", "009", "034", "055"],
  ["Блеск к вечернему платью", "027", "095", "061"],
  ["Золотистые детали на каждый день", "009", "086", "061"],
  ["Серьги с голубем и два оттенка металла", "034", "046", "055"],
  ["Многослойная цепь и серебристые кольца", "027", "055", "099"],
  ["Солнце, Луна и голубь", "016", "034", "041"],
  ["Фианиты и серебристая петля", "095", "046", "099"],
  ["Тёплый оттенок к белой рубашке", "009", "029", "086"],
  ["Сочетание колец и жёсткого браслета", "086", "055", "061"],
  ["Серебристые украшения с золотистым акцентом", "027", "034", "099"],
  ["Браслеты в двух оттенках", "016", "041", "046"],
  ["Акцент на серьги", "095", "086", "055"],
  ["Многослойная цепь с круглыми фианитами", "027", "029", "041"],
  ["Цепочка и два кольца", "009", "055", "061"],
  ["Солнце и Луна с теннисным браслетом", "016", "046", "099"],
  ["Золотистый комплект с голубем", "034", "086", "061"],
  ["Круглые фианиты и серебристый блеск", "009", "095", "046"],
  ["Три украшения к жакету", "027", "086", "099"],
  ["Солнце и Луна с серьгами-кольцами", "016", "095", "055"],
  ["Серьги и браслеты с фианитами", "029", "041", "046"],
  ["Два кольца с серьгами-кольцами", "034", "055", "099"],
  ["Золотистые украшения к праздничному образу", "016", "029", "061"]
];
const adventTrack = document.getElementById("av-looks");
adventTrack.innerHTML = adventLooks.map(([name, ...codes]) =>
  `<article class="av-look"><h3>${name}</h3><div class="av-look-images">${codes.map(code => {
    const item = adventBySku["MEM-" + code];
    return adventPhoto(item, item.name);
  }).join("")}</div></article>`
).join("");
let adventLookIndex = 0;
function updateAdventPosition() {
  const slides = [...adventTrack.children];
  const origin = slides[0].offsetLeft;
  adventLookIndex = slides.reduce((nearest, slide, index) =>
    Math.abs(slide.offsetLeft - origin - adventTrack.scrollLeft) < Math.abs(slides[nearest].offsetLeft - origin - adventTrack.scrollLeft) ? index : nearest, 0);
  document.getElementById("av-look-count").textContent = `${adventLookIndex + 1} / ${adventLooks.length}`;
  document.querySelector('[data-look-step="-1"]').disabled = adventLookIndex === 0;
  document.querySelector('[data-look-step="1"]').disabled = adventLookIndex === adventLooks.length - 1;
}
adventTrack.addEventListener("scroll", updateAdventPosition, { passive: true });
document.querySelectorAll("[data-look-step]").forEach(button => button.addEventListener("click", () => {
  const index = Math.max(0, Math.min(adventLooks.length - 1, adventLookIndex + Number(button.dataset.lookStep)));
  const left = adventTrack.children[index].offsetLeft - adventTrack.children[0].offsetLeft;
  adventTrack.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}));
window.addEventListener("resize", updateAdventPosition);
updateAdventPosition();
let adventPhotoTrigger;
document.querySelector(".av-page").addEventListener("click", event => {
  if (event.target.closest("[data-advent-preorder]")) {
    const message = encodeURIComponent("Здравствуйте! Хочу сделать предзаказ адвент-календаря MEMORIA за 12 990 ₽.");
    document.getElementById("ask").click();
    document.getElementById("sh-t").textContent = "Предзаказ адвента";
    document.getElementById("sh-p").textContent = "Выберите мессенджер и отправьте нам сообщение. Мы подтвердим предзаказ и уточним условия.";
    document.getElementById("sh-tg").href = "https://t.me/ellaMua?text=" + message;
    document.getElementById("sh-wa").href = "https://wa.me/79266159309?text=" + message;
    return;
  }
  const button = event.target.closest("[data-advent-product]");
  if (!button) return;
  adventPhotoTrigger = button;
  openP(items.findIndex(item => item.sku === button.dataset.adventProduct));
});
document.getElementById("pv-x").addEventListener("click", () => adventPhotoTrigger?.focus());
