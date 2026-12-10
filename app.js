const ROOT = new URL("./", document.querySelector('script[src$="app.js"]').src);
const appRoot = document.querySelector("#app");
const cityNames = {cheboksary:"Чебоксары","5gorsk":"Пятигорск",novoross:"Новороссийск",voronezh:"Воронеж",krasnodar:"Краснодар"};
const cityColors = {cheboksary:"#562510",novoross:"#244B72",krasnodar:"#C49A45",voronezh:"#426348","5gorsk":"#826BA0"};
const cityOrder = ["cheboksary","novoross","krasnodar","voronezh","5gorsk"];
const ESC = {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ESC[c]);
const asset = p => {
  const path = typeof p === "string" ? p : p?.url || p?.src || p?.path;
  return path ? new URL("assets/" + String(path).replace(/^\//, ""), ROOT).href : "";
};
const logoUrl = "https://pridem.cc/pridem-logo-clean.png";
const pinUrl = new URL("assets/coffee-ornament-pin.webp", ROOT).href;
function monumentSrc(data) {
  const path = data?.artwork?.monument;
  if (!path) return asset("/monument-hero-warm.webp");
  if (/^(https?:|data:)/.test(path)) return path;
  return asset(path);
}
const outdoorIcon = new URL("assets/original-icons/outdoor-chair-sun.png", ROOT).href;
const cafes = d => (d?.catalog?.shops || []).filter(c => c && !c.hidden && !c.demo);
const aliases = {
  "Specialty":"Качественное зерно","Отборный кофе":"Качественное зерно",
  "Pet-friendly":"Можно с питомцами","Dog-friendly":"Можно с питомцами","Можно с животными":"Можно с питомцами",
  "Веранда":"Есть столики на улице","Летняя веранда":"Есть столики на улице",
  "Еда":"Полноценная еда","Сытные блюда":"Полноценная еда","Интересный интерьер":"Необычный интерьер"
};
const featureName = n => aliases[n] || n;
const tagsOf = c => (Array.isArray(c.tags) ? c.tags : []).map(t => featureName(typeof t === "string" ? t : t?.label || t?.name || "")).filter(Boolean);
const FEATURE_ICONS = {
  "Качественное зерно": '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
  "Завтраки": '<circle cx="12" cy="12" r="5"/><path d="M2 3v6c0 2 3 2 3 0V3M3.5 3v18M22 3c-3 3-3 8 0 8V3Zm0 8v10"/>',
  "Десерты": '<path d="M16 13H3"/><path d="M16 17H3"/><path d="m7.2 7.9-3.388 2.5A2 2 0 0 0 3 12.01V20a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-8.654c0-2-2.44-6.026-6.44-8.026a1 1 0 0 0-1.082.057L10.4 5.6"/><circle cx="9" cy="7" r="2"/>',
  "Полноценная еда": '<path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M7 21h10"/><path d="M19.5 12 22 6"/><path d="M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62"/><path d="M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62"/><path d="M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62"/>',
  "Можно с ноутбуком": '<path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z"/><path d="M20.054 15.987H3.946"/>',
  "Можно с питомцами": '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>',
  "Необычный интерьер": '<path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/>'
};
function featureIcon(name) {
  const n = featureName(name);
  if (n === "Есть столики на улице") return '<img class="feature-icon" src="' + esc(outdoorIcon) + '" alt="" width="18" height="18">';
  const path = FEATURE_ICONS[n] || '<circle cx="12" cy="12" r="8"/>';
  return '<svg class="feature-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
}
function labelFeature(t) { return t === "Качественное зерно" ? "Спешелти-кофе" : t; }
function citySlug() {
  return decodeURIComponent(location.pathname.slice(ROOT.pathname.length).replace(/^\/+|\/+$/g, "")) || null;
}
function sortCities(cities) {
  return [...cities].sort((a, b) => {
    const ia = cityOrder.indexOf(a.slug); const ib = cityOrder.indexOf(b.slug);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
}
function setHeader(citySlugVal) {
  const header = document.querySelector("header.site-header");
  if (!header) return;
  const homeHref = ROOT.href;
  const brandHref = citySlugVal ? new URL(citySlugVal + "/", ROOT).href : homeHref;
  header.innerHTML =
    '<a class="brand-logo" href="' + esc(brandHref) + '" aria-label="Придём"><img src="' + esc(logoUrl) + '" alt="Придём" width="180" height="90"></a>' +
    '<nav class="guide-nav" aria-label="Навигация">' +
      (citySlugVal
        ? '<a href="#map-section">Карта</a><a href="#cafes-section">Список</a><a href="' + esc(homeHref) + '">Сменить город</a>'
        : '<a href="#cities">Города</a><a href="#support">О проекте</a>') +
    '</nav>';
}
function cityLink(city) {
  const color = city.color || cityColors[city.slug] || "#562510";
  const status = city.template ? '<span class="city-status">Гид пополняется</span>' : "";
  return '<a class="city-link" href="' + esc(city.slug) + '/" style="--city-accent:' + esc(color) + '">' +
    '<span class="city-name">' + esc(city.name || cityNames[city.slug] || city.slug) + '</span>' +
    '<span class="city-end">' + status +
    '<span class="city-arrow" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></span>' +
    '</span></a>';
}
function cafeCard(c, i) {
  const photos = Array.isArray(c.photos) ? c.photos : [];
  const first = photos[0] || c.photo || c.image;
  const name = c.name || c.title || "Кофейня";
  const address = c.address || "";
  const tags = tagsOf(c).slice(0, 4);
  return '<article class="cafe-card" role="button" tabindex="0" data-cafe-index="' + i + '" aria-label="Подробнее о кофейне ' + esc(name) + '">' +
    (first ? '<img loading="lazy" src="' + esc(asset(first)) + '" alt="' + esc(name) + '">' : '<img alt="" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7">') +
    '<div class="cafe-info"><h2>' + esc(name) + '</h2>' +
    (address ? '<p class="cafe-address">' + esc(address) + '</p>' : '') +
    (c.description ? '<p class="cafe-preview">' + esc(c.description) + '</p>' : '') +
    (tags.length ? '<div class="mini-tags">' + tags.map(t => '<span class="tag">' + featureIcon(t) + esc(labelFeature(t)) + '</span>').join('') + '</div>' : '') +
    '<div class="card-actions"><span>Подробнее →</span></div>' +
    '</div></article>';
}
function cafeDetails(c, list) {
  const photos = (Array.isArray(c.photos) ? c.photos : []).map(p => typeof p === "string" ? p : p?.url || p?.src).filter(Boolean);
  const tags = tagsOf(c);
  const mapLink = c.mapUrl || (Number.isFinite(c.lat) && Number.isFinite(c.lon) ? "https://yandex.ru/maps/?pt=" + c.lon + "," + c.lat + "&z=17&l=map" : "");
  const route = Number.isFinite(c.lat) && Number.isFinite(c.lon) ? "https://yandex.ru/maps/?rtext=~" + c.lat + "," + c.lon + "&rtt=pedestrian" : mapLink;
  const siblings = c.branchGroup ? list.filter(x => x.branchGroup === c.branchGroup && x.id !== c.id) : [];
  const n = siblings.length;
  const word = n === 1 ? "кофейня" : (n > 1 && n < 5 ? "кофейни" : "кофеен");
  const gallery = photos.length ? (
    '<div class="carousel">' +
      '<img class="car-main" src="' + esc(asset(photos[0])) + '" alt="' + esc(c.name || "") + '">' +
      (photos.length > 1 ? '<button type="button" class="car-nav car-prev" aria-label="Предыдущее фото">‹</button><button type="button" class="car-nav car-next" aria-label="Следующее фото">›</button><span class="car-count">1 / ' + photos.length + '</span>' : '') +
    '</div>' +
    (photos.length > 1 ? '<div class="thumbs">' + photos.map((p, i) => '<button type="button" class="thumb' + (i === 0 ? ' on' : '') + '" data-slide="' + i + '"><img src="' + esc(asset(p)) + '" alt=""></button>').join('') + '</div>' : '')
  ) : '';
  const branches = n ? (
    '<button type="button" class="branches-toggle" aria-expanded="false">' +
      '<span class="branches-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg></span>' +
      '<span class="branches-copy"><strong>Все филиалы</strong><span>Ещё ' + n + ' ' + word + ' в городе</span></span>' +
      '<span class="branches-arrow" aria-hidden="true">→</span>' +
    '</button>' +
    '<div class="branches-list" hidden>' + siblings.map(s => '<button type="button" class="branch-item" data-cafe-id="' + esc(s.id) + '"><strong>' + esc(s.name) + '</strong><span>' + esc(s.address || "") + '</span></button>').join('') + '</div>'
  ) : '';
  return '<div class="cafe-detail-content"><div class="detail-heading"><div><h2>' + esc(c.name || "Кофейня") + '</h2></div>' +
    '<button class="detail-close" type="button" aria-label="Закрыть">×</button></div>' +
    (c.address ? '<p class="detail-address">' + esc(c.address) + '</p>' : '') +
    (Number.isFinite(c.lat) && Number.isFinite(c.lon) ? '<button type="button" class="copy-coords" data-coords="' + esc(c.lat + ", " + c.lon) + '">Скопировать координаты</button>' : '') +
    (route ? '<a class="detail-route" href="' + esc(route) + '" target="_blank" rel="noopener">Построить маршрут</a>' : '') +
    gallery +
    (c.description ? '<p class="detail-description">' + esc(c.description) + '</p>' : '') +
    branches +
    (tags.length ? '<div class="detail-features">' + tags.map(t => '<span class="tag">' + featureIcon(t) + esc(labelFeature(t)) + '</span>').join('') + '</div>' : '') +
    (c.hours ? '<div class="detail-field"><span>Часы работы</span><p>' + esc(c.hours) + '</p></div>' : '') +
    '<div class="detail-contacts">' +
      (c.telegram ? '<a class="detail-link" href="' + esc(c.telegram) + '" target="_blank" rel="noopener"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>Telegram</a>' : '') +
      (c.vk ? '<a class="detail-link" href="' + esc(c.vk) + '" target="_blank" rel="noopener"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 7.5h2.2c.1 3.4 1.6 5.1 2.8 5.6V7.5H11v3.2c1.2-.1 2.4-1.7 2.8-3.2H16c-.4 2.1-2 3.7-3.1 4.3 1.1.5 2.9 1.9 3.6 4.2h-2.2c-.5-1.6-1.8-2.8-3.3-3v3H9.1v-3c-1.6.2-3.1 1.5-3.6 3H3.4c.8-2.5 2.7-4 3.6-4.5C6 10.8 4.3 9.2 4 7.5Z"/></svg>ВКонтакте</a>' : '') +
      (c.website ? '<a class="detail-link" href="' + esc(c.website) + '" target="_blank" rel="noopener">Сайт</a>' : '') +
      (mapLink ? '<a class="detail-link" href="' + esc(mapLink) + '" target="_blank" rel="noopener">Яндекс Карты</a>' : '') +
    '</div></div>';
}
const YANDEX_MAPS_KEY = "3cda0ee1-5c11-410f-bce8-f35a2441b304";
function initMap(list, onPick, places) {
  const el = document.getElementById("city-map");
  if (!el) return;
  const valid = list.map((c, i) => ({ c, i })).filter(({ c }) => Number.isFinite(c.lat) && Number.isFinite(c.lon));
  const venues = [];
  for (const place of places || []) {
    for (const v of place.venues || []) {
      if (v && v.visible !== false && Number.isFinite(v.lat) && Number.isFinite(v.lon)) venues.push({ v, place });
    }
  }
  if (!valid.length && !venues.length) return;
  const load = () => new Promise((resolve, reject) => {
    if (window.ymaps) return resolve();
    const s = document.createElement("script");
    s.src = "https://api-maps.yandex.ru/2.1/?apikey=" + encodeURIComponent(YANDEX_MAPS_KEY) + "&lang=ru_RU";
    s.onload = () => window.ymaps.ready(resolve);
    s.onerror = reject;
    document.head.appendChild(s);
  });
  load().then(() => {
    const first = valid[0]?.c || venues[0].v;
    const map = new ymaps.Map(el, {
      center: [first.lat, first.lon],
      zoom: 13,
      controls: ["zoomControl"]
    }, { suppressMapOpenBlock: true });
    map.behaviors.disable("scrollZoom");
    const clusterer = new ymaps.Clusterer({
      preset: "islands#redClusterIcons",
      groupByCoordinates: false,
      clusterDisableClickZoom: false,
      gridSize: 64
    });
    const marks = valid.map(({ c, i }) => {
      const mark = new ymaps.Placemark([c.lat, c.lon], {
        hintContent: c.name || ""
      }, {
        iconLayout: "default#image",
        iconImageHref: pinUrl,
        iconImageSize: [36, 36],
        iconImageOffset: [-18, -18]
      });
      mark.events.add("click", () => { if (onPick) onPick(i); });
      return mark;
    });
    clusterer.add(marks);
    map.geoObjects.add(clusterer);
    venues.forEach(({ v, place }) => {
      const href = place.logo ? asset(place.logo) : pinUrl;
      const mark = new ymaps.Placemark([v.lat, v.lon], {
        hintContent: place.name || v.name || "",
        balloonContent: "<strong>" + esc(place.name || "") + "</strong><br>" + esc(v.name || "") + "<br>" + esc(v.address || "")
      }, {
        iconLayout: "default#image",
        iconImageHref: href,
        iconImageSize: [44, 44],
        iconImageOffset: [-22, -22]
      });
      map.geoObjects.add(mark);
    });
    const all = [
      ...valid.map(({ c }) => [c.lat, c.lon]),
      ...venues.map(({ v }) => [v.lat, v.lon])
    ];
    if (all.length > 1) map.setBounds(ymaps.util.bounds.fromPoints(all), { checkZoomRange: true, zoomMargin: 36 });
  }).catch(() => { el.innerHTML = '<div class="map-unavailable">Карта временно недоступна</div>'; });
}

async function render() {
  try {
    const slug = citySlug();
    setHeader(slug);
    if (!slug) {
      const index = await fetch(new URL("data/index.json", ROOT)).then(r => { if (!r.ok) throw Error(); return r.json(); });
      const cities = sortCities(index.cities || []);
      appRoot.innerHTML =
        '<section class="home-hero"><div class="eyebrow">Независимые городские гиды</div>' +
        '<h1>Куда придём?</h1><p>Открывай кофейни и интересные места своего города.</p></section>' +
        '<div class="city-list" id="cities">' + cities.map(cityLink).join("") + '</div>' +
        '<section class="home-support" id="support"><div><h2>Город раскрывается за чашкой кофе.</h2>' +
        '<p>У каждой кофейни свой характер. «Придём» помогает открывать новые места и находить те, в которые хочется возвращаться.</p></div>' +
        '<div class="support-card"><p>Поддержи «Придём», чтобы на карте появлялось больше кофеен, новых городов и авторских маршрутов.</p>' +
        '<a class="support-btn" href="https://t.tb.ru/pm_short/8mNPPGO7CQ7" target="_blank" rel="noopener">Поддержать проект ♡</a></div></section>';
      return;
    }
    const data = await fetch(new URL("data/" + encodeURIComponent(slug) + ".json", ROOT)).then(r => { if (!r.ok) throw Error(); return r.json(); });
    const list = cafes(data);
    const title = data.city?.name || cityNames[slug] || slug;
    const allTags = [...new Set(list.flatMap(tagsOf))].sort((a, b) => a.localeCompare(b, "ru"));
    const placesCount = (data.catalog?.places || []).filter(p => p && p.name).length;
    appRoot.innerHTML =
      '<div class="city-page">' +
      '<a class="back" href="' + esc(ROOT.href) + '">← Все города</a>' +
      '<section class="city-hero">' +
        '<div class="eyebrow">Независимый городской гид</div>' +
        '<h1><span class="title-accent">Кофейни</span> <span class="city-title-muted">' + esc(title) + '</span></h1>' +
        '<img class="hero-monument" src="' + esc(monumentSrc(data)) + '" alt="" aria-hidden="true" onerror="this.style.display=\'none\'">' +
      '</section>' +
      '<div class="toolbar-row">' +
        '<div class="search-box">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3-3"/></svg>' +
          '<input id="search" type="search" placeholder="Название или адрес" aria-label="Поиск">' +
        '</div>' +
        '<span class="stats-muted" id="result-count">' + list.length + ' кофеен' + (placesCount ? ' · ' + placesCount + ' места' : '') + '</span>' +
        '<div class="view-toggle">' +
          '<button type="button" id="view-map" class="on">На карте</button>' +
          '<button type="button" id="view-list">Списком</button>' +
        '</div>' +
        '<button type="button" class="features-toggle" id="features-toggle">Особенности</button>' +
      '</div>' +
      '<div class="feature-row" id="feature-row">' +
        allTags.map(t => '<button type="button" data-tag="' + esc(t) + '" aria-pressed="false">' + featureIcon(t) + '<span>' + esc(labelFeature(t)) + '</span></button>').join('') +
      '</div>' +
      '<section id="map-section"><div id="city-map" class="city-map" role="region" aria-label="Карта кофеен"></div></section>' +
      '<section id="cafes-section"><div class="cafe-grid" id="cafes">' + list.map((c, i) => cafeCard(c, i)).join('') + '</div></section>' +
      '<dialog id="cafe-dialog" class="cafe-dialog" aria-label="Карточка кофейни"></dialog>' +
      '</div>';

    const grid = document.querySelector("#cafes");
    const dialog = document.querySelector("#cafe-dialog");
    const input = document.querySelector("#search");
    const featureRow = document.querySelector("#feature-row");
    let activeTag = "";

    let slides = [];
    let slide = 0;
    function showSlide(n) {
      if (!slides.length) return;
      slide = (n + slides.length) % slides.length;
      const img = dialog.querySelector(".car-main");
      if (img) img.src = asset(slides[slide]);
      const count = dialog.querySelector(".car-count");
      if (count) count.textContent = (slide + 1) + " / " + slides.length;
      dialog.querySelectorAll(".thumb").forEach((b, i) => b.classList.toggle("on", i === slide));
    }
    function openCard(i) {
      const cafe = list[i];
      if (!cafe) return;
      slides = (Array.isArray(cafe.photos) ? cafe.photos : []).map(p => typeof p === "string" ? p : p?.url || p?.src).filter(Boolean);
      slide = 0;
      dialog.innerHTML = cafeDetails(cafe, list);
      if (!dialog.open) dialog.showModal();
    }
    function applyFilters() {
      const q = input.value.trim().toLocaleLowerCase("ru");
      const filtered = list.map((c, i) => ({ c, i })).filter(({ c }) =>
        (!q || [c.name, c.title, c.address, c.description].some(v => String(v || "").toLocaleLowerCase("ru").includes(q))) &&
        (!activeTag || tagsOf(c).includes(activeTag))
      );
      grid.innerHTML = filtered.map(({ c, i }) => cafeCard(c, i)).join("") || '<p class="empty">Ничего не найдено.</p>';
      document.querySelector("#result-count").textContent = filtered.length + " из " + list.length + " кофеен";
    }
    grid.addEventListener("click", e => {
      const card = e.target.closest("[data-cafe-index]");
      if (card) openCard(Number(card.dataset.cafeIndex));
    });
    dialog.addEventListener("click", e => {
      if (e.target === dialog || e.target.closest(".detail-close")) { dialog.close(); return; }
      if (e.target.closest(".car-prev")) { showSlide(slide - 1); return; }
      if (e.target.closest(".car-next")) { showSlide(slide + 1); return; }
      const thumb = e.target.closest(".thumb");
      if (thumb) { showSlide(Number(thumb.dataset.slide)); return; }
      const copy = e.target.closest(".copy-coords");
      if (copy) {
        const text = copy.dataset.coords || "";
        const done = () => { copy.textContent = "Координаты скопированы"; };
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done).catch(done);
        else done();
        return;
      }
      const toggle = e.target.closest(".branches-toggle");
      if (toggle) {
        const box = dialog.querySelector(".branches-list");
        const open = box.hidden;
        box.hidden = !open;
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        return;
      }
      const branch = e.target.closest(".branch-item");
      if (branch) {
        const idx = list.findIndex(c => c.id === branch.dataset.cafeId);
        if (idx >= 0) openCard(idx);
      }
    });
    input.addEventListener("input", applyFilters);
    featureRow.addEventListener("click", e => {
      const btn = e.target.closest("button[data-tag]");
      if (!btn) return;
      const tag = btn.dataset.tag;
      activeTag = activeTag === tag ? "" : tag;
      featureRow.querySelectorAll("button").forEach(b => {
        const on = b.dataset.tag === activeTag;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyFilters();
    });
    document.querySelector("#features-toggle")?.addEventListener("click", () => {
      featureRow.classList.toggle("open");
    });
    const mapBtn = document.querySelector("#view-map");
    const listBtn = document.querySelector("#view-list");
    const mapSection = document.querySelector("#map-section");
    const listSection = document.querySelector("#cafes-section");
    mapBtn.addEventListener("click", () => {
      mapBtn.classList.add("on"); listBtn.classList.remove("on");
      mapSection.hidden = false; listSection.hidden = true;
    });
    listBtn.addEventListener("click", () => {
      listBtn.classList.add("on"); mapBtn.classList.remove("on");
      mapSection.hidden = true; listSection.hidden = false;
    });
    listSection.hidden = true;
    initMap(list, openCard, data.catalog?.places || []);
  } catch (e) {
    console.error(e);
    appRoot.innerHTML = '<p class="empty">Не удалось загрузить каталог. Обновите страницу.</p>';
  }
}
render();
