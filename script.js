const $ = (s) => document.querySelector(s);

// Ціни в гривнях, тривалість у хвилинах. Послуги з однаковою group не поєднуються
const SERVICES = [
  { id: "cut", price: 450, min: 45, group: "hair", name: ["Чоловіча стрижка", "Men's haircut", "Мужская стрижка"], note: ["ножиці, машинка, укладка", "scissors, clipper, styling", "ножницы, машинка, укладка"] },
  { id: "clipper", price: 300, min: 30, group: "hair", name: ["Стрижка машинкою", "Clipper cut", "Стрижка машинкой"], note: ["одна-дві насадки", "one or two guards", "одна-две насадки"] },
  { id: "beard", price: 300, min: 30, name: ["Оформлення бороди", "Beard trim", "Оформление бороды"], note: ["форма, контур, олія", "shape, line-up, oil", "форма, контур, масло"] },
  { id: "shave", price: 400, min: 40, name: ["Королівське гоління", "Royal shave", "Королевское бритьё"], note: ["небезпечна бритва, гарячий рушник", "straight razor, hot towel", "опасная бритва, горячее полотенце"] },
  { id: "grey", price: 350, min: 30, name: ["Камуфляж сивини", "Grey blending", "Камуфляж седины"], note: ["природний відтінок", "natural shade", "естественный оттенок"] },
  { id: "kid", price: 350, min: 30, name: ["Дитяча стрижка", "Kids' haircut", "Детская стрижка"], note: ["до 12 років", "under 12", "до 12 лет"] },
  { id: "wax", price: 150, min: 15, name: ["Воскова депіляція", "Waxing", "Восковая депиляция"], note: ["ніс і вуха", "nose and ears", "нос и уши"] }
];
// Стрижка + борода разом зі знижкою
const COMBO = 0.1;

const PHOTOS = ["1593702275687-f8b402bf1fb5", "1599011176306-4a96f1516d4d", "1517832606299-7ae9b720a186", "1630827020718-3433092696e7", "1783908688260-0c47404926f3", "1503951914875-452162b0f3f1"];

const dict = {
  uk: { navPrice: "Послуги", navWorks: "Роботи", navContacts: "Контакти", kicker: "Чоловічий барбершоп", lead: "Без зайвих розмов. Рівний перехід, гостре лезо, гарячий рушник.", cta: "Порахувати візит", priceTitle: "Збери свій візит", priceSub: "Познач послуги — одразу побачиш ціну і час.", yourVisit: "Твій візит", time: "Час", total: "До сплати", call: "Записатися дзвінком", copy: "Скопіювати вибір", copied: "Скопійовано", worksTitle: "Роботи", contactsTitle: "Приходь", addressLabel: "Адреса", address: "вул. Демонстраційна, 1", hoursLabel: "Графік", hours: "щодня 10:00–20:00", phoneLabel: "Телефон", footer: "Демонстраційний сайт. Барбершоп, адреса, телефон і ціни вигадані.", empty: "Поки нічого не вибрано", discount: "Комбо «стрижка + борода»", min: "хв", hour: "год", open: "Зараз відчинено, до 20:00", closed: "Зараз зачинено, працюємо з 10:00", photo: "Фото роботи" },
  en: { navPrice: "Services", navWorks: "Work", navContacts: "Contacts", kicker: "Barbershop for men", lead: "No small talk. A clean fade, a sharp blade, a hot towel.", cta: "Price your visit", priceTitle: "Build your visit", priceSub: "Tick the services to see the price and time at once.", yourVisit: "Your visit", time: "Time", total: "Total", call: "Book by phone", copy: "Copy selection", copied: "Copied", worksTitle: "Our work", contactsTitle: "Drop by", addressLabel: "Address", address: "1 Demonstration St.", hoursLabel: "Hours", hours: "daily 10:00–20:00", phoneLabel: "Phone", footer: "Demo website. The barbershop, address, phone and prices are fictional.", empty: "Nothing selected yet", discount: "Haircut + beard combo", min: "min", hour: "h", open: "Open now, until 20:00", closed: "Closed now, open from 10:00", photo: "Work photo" },
  ru: { navPrice: "Услуги", navWorks: "Работы", navContacts: "Контакты", kicker: "Мужской барбершоп", lead: "Без лишних разговоров. Ровный переход, острое лезвие, горячее полотенце.", cta: "Посчитать визит", priceTitle: "Собери свой визит", priceSub: "Отметь услуги — сразу увидишь цену и время.", yourVisit: "Твой визит", time: "Время", total: "К оплате", call: "Записаться звонком", copy: "Скопировать выбор", copied: "Скопировано", worksTitle: "Работы", contactsTitle: "Приходи", addressLabel: "Адрес", address: "ул. Демонстрационная, 1", hoursLabel: "График", hours: "ежедневно 10:00–20:00", phoneLabel: "Телефон", footer: "Демонстрационный сайт. Барбершоп, адрес, телефон и цены вымышлены.", empty: "Пока ничего не выбрано", discount: "Комбо «стрижка + борода»", min: "мин", hour: "ч", open: "Сейчас открыто, до 20:00", closed: "Сейчас закрыто, работаем с 10:00", photo: "Фото работы" }
};
const LANGS = ["uk", "en", "ru"];
let lang = localStorage.getItem("barber-lang");
if (!LANGS.includes(lang)) lang = "uk";
const chosen = new Set();
const t = (key) => dict[lang][key];
const local = (values) => values[LANGS.indexOf(lang)];

function duration(minutes) {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return [h && `${h} ${t("hour")}`, (m || !h) && `${m} ${t("min")}`].filter(Boolean).join(" ");
}

function visit() {
  const list = SERVICES.filter((s) => chosen.has(s.id));
  const sum = list.reduce((a, s) => a + s.price, 0);
  const hair = list.find((s) => s.group === "hair");
  const off = hair && chosen.has("beard") ? Math.round((hair.price + SERVICES.find((s) => s.id === "beard").price) * COMBO) : 0;
  return { list, off, total: sum - off, minutes: list.reduce((a, s) => a + s.min, 0) };
}

function renderSummary() {
  const v = visit();
  $("#chosen").innerHTML = v.list.length
    ? v.list.map((s) => `<li><span>${local(s.name)}</span><span>${s.price} ₴</span></li>`).join("")
    : `<li class="empty">${t("empty")}</li>`;
  $("#discount").hidden = !v.off;
  $("#discount").textContent = `${t("discount")}: −${v.off} ₴`;
  $("#time").textContent = duration(v.minutes);
  $("#total").textContent = `${v.total} ₴`;
  $("#copy").disabled = !v.list.length;
  $("#copy").textContent = t("copy");
}

function renderServices() {
  $("#services").innerHTML = SERVICES.map((s) => `
    <li><label class="service">
      <input type="checkbox" value="${s.id}"${chosen.has(s.id) ? " checked" : ""}>
      <div><b>${local(s.name)}</b><small>${local(s.note)} · ${duration(s.min)}</small></div>
      <span class="price">${s.price} ₴</span>
    </label></li>`).join("");
}

function renderStatus() {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Kyiv" }).format(new Date()));
  const open = hour >= 10 && hour < 20;
  $("#open-status").textContent = t(open ? "open" : "closed");
  $("#open-status").classList.toggle("is-open", open);
}

function setLanguage(next) {
  lang = next;
  localStorage.setItem("barber-lang", lang);
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  document.querySelectorAll("#gallery button").forEach((b, i) => b.setAttribute("aria-label", `${t("photo")} ${i + 1}`));
  renderServices();
  renderSummary();
  renderStatus();
}

$("#gallery").innerHTML = PHOTOS.map((id) => `<button type="button" data-id="${id}"><img src="https://images.unsplash.com/photo-${id}?w=600&h=750&fit=crop&q=70&auto=format" alt="" loading="lazy"></button>`).join("");
$("#gallery").addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  $("#viewer-img").src = `https://images.unsplash.com/photo-${button.dataset.id}?w=1400&q=75&auto=format`;
  $("#viewer").showModal();
});
$("#viewer").addEventListener("click", () => $("#viewer").close());

$("#services").addEventListener("change", (e) => {
  const service = SERVICES.find((s) => s.id === e.target.value);
  if (e.target.checked) {
    if (service.group) SERVICES.filter((s) => s.group === service.group && s !== service).forEach((s) => {
      chosen.delete(s.id);
      $(`#services input[value="${s.id}"]`).checked = false;
    });
    chosen.add(service.id);
  } else chosen.delete(service.id);
  renderSummary();
});

$("#copy").addEventListener("click", async () => {
  const v = visit();
  const text = `Бритва: ${v.list.map((s) => local(s.name)).join(", ")}. ${duration(v.minutes)}, ${v.total} ₴`;
  try {
    await navigator.clipboard.writeText(text);
    $("#copy").textContent = t("copied");
  } catch {
    prompt(t("copy"), text); // буфер обміну недоступний — даємо скопіювати вручну
  }
});

$("#lang").addEventListener("click", (e) => { if (e.target.dataset.lang) setLanguage(e.target.dataset.lang); });
setLanguage(lang);
