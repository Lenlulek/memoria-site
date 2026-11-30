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
const adventSaving = adventRetail - adventPrice;
const adventSavingPercent = Math.round(adventSaving / adventRetail * 100);
document.querySelectorAll("[data-advent-retail]").forEach(element => { element.textContent = adventMoney(adventRetail); });
document.querySelectorAll("[data-advent-saving]").forEach(element => { element.textContent = adventMoney(adventSaving); });
document.querySelectorAll("[data-advent-percent]").forEach(element => { element.textContent = `≈${adventSavingPercent}%`; });

const adventShoot = [
  ["1504", "Круглые фианиты в золотистом обрамлении", ["009", "029", "041"]],
  ["1508", "Браслет с круглым фианитом", ["041"]],
  ["1756", "Серьги с голубем", ["034"]],
  ["1914", "Солнце и Луна в двух оттенках металла", ["016"]],
  ["1922", "Солнце и Луна с серьгами-кольцами", ["016", "095"]],
  ["1890", "Серебристые серьги с подвеской", ["095"]],
  ["2112", "Серебристый комплект к белому жакету", ["027", "095", "046", "099"]],
  ["2109", "Многослойная цепь, браслет и кольцо", ["027", "046", "099"]],
  ["2035", "Серебристые акценты на каждый день", ["027", "095", "046", "099"]]
];
const adventShootTrack = document.getElementById("av-shoot");
adventShootTrack.innerHTML = adventShoot.map(([photo, title, codes], index) =>
  `<figure class="av-shoot-card"><button class="av-photo-button" type="button" data-advent-photo="${index}" aria-label="Открыть фото: ${title}"><img src="/img/advent/editorial/${photo}.webp" alt="${title}" width="1200" height="1800" loading="lazy" decoding="async"></button><figcaption><h3>${title}</h3><div class="av-shoot-products">${codes.map(code => `<button type="button" data-advent-product="MEM-${code}">${adventBySku["MEM-" + code].name}</button>`).join("")}</div></figcaption></figure>`
).join("");
let adventShootIndex = 0;
function updateAdventShoot() {
  const slides = [...adventShootTrack.children];
  const origin = slides[0].offsetLeft;
  adventShootIndex = slides.reduce((nearest, slide, index) => Math.abs(slide.offsetLeft - origin - adventShootTrack.scrollLeft) < Math.abs(slides[nearest].offsetLeft - origin - adventShootTrack.scrollLeft) ? index : nearest, 0);
  const end = Math.min(slides.length, adventShootIndex + Math.max(1, Math.round(adventShootTrack.clientWidth / slides[0].offsetWidth)));
  document.getElementById("av-shoot-count").textContent = `${adventShootIndex + 1}${end > adventShootIndex + 1 ? "–" + end : ""} / ${slides.length}`;
  document.querySelector('[data-shoot-step="-1"]').disabled = adventShootTrack.scrollLeft < 2;
  document.querySelector('[data-shoot-step="1"]').disabled = adventShootTrack.scrollLeft + adventShootTrack.clientWidth >= adventShootTrack.scrollWidth - 2;
}
adventShootTrack.addEventListener("scroll", updateAdventShoot, { passive: true });
document.querySelectorAll("[data-shoot-step]").forEach(button => button.addEventListener("click", () => {
  const left = adventShootTrack.scrollLeft + Number(button.dataset.shootStep) * (adventShootTrack.children[0].offsetWidth + parseFloat(getComputedStyle(adventShootTrack).gap));
  adventShootTrack.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}));
window.addEventListener("resize", updateAdventShoot);
updateAdventShoot();

const adventLightbox = document.createElement("dialog");
adventLightbox.className = "av-lightbox";
adventLightbox.setAttribute("aria-label", "Фотография украшений на модели");
adventLightbox.innerHTML = '<button class="av-lightbox-close" type="button" aria-label="Закрыть фото">×</button><img alt=""><p></p>';
document.body.append(adventLightbox);
adventLightbox.querySelector("button").addEventListener("click", () => adventLightbox.close());
adventLightbox.addEventListener("click", event => { if (event.target === adventLightbox) adventLightbox.close(); });
adventShootTrack.addEventListener("click", event => {
  const button = event.target.closest("[data-advent-photo]");
  if (!button) return;
  const [photo, title] = adventShoot[Number(button.dataset.adventPhoto)];
  adventLightbox.querySelector("img").src = `/img/advent/editorial/${photo}.webp`;
  adventLightbox.querySelector("img").alt = title;
  adventLightbox.querySelector("p").textContent = title;
  adventLightbox.showModal();
});

const adventVideo = document.getElementById("av-video");
const adventPlay = document.getElementById("av-video-play");
adventPlay.addEventListener("click", async () => {
  adventVideo.src = adventVideo.dataset.src;
  adventPlay.hidden = true;
  try { await adventVideo.play(); }
  catch { adventPlay.hidden = false; }
});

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
  if (!adventTrack.clientWidth) return;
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
document.querySelector(".av-combinations").addEventListener("toggle", updateAdventPosition);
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
