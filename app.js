const ROOT = (() => {
  const current = document.currentScript && document.currentScript.src ? document.currentScript : null;
  const script = current
    || Array.from(document.scripts).find(s => /(?:^|\/)app\.js(?:[?#]|$)/.test(s.getAttribute("src") || s.src || ""))
    || document.querySelector('script[src*="app.js"]');
  const url = new URL("./", (script && script.src) || location.href);
  url.search = "";
  url.hash = "";
  return url;
})();
const appRoot = document.querySelector("#app");

const cityNames = {
  cheboksary: "Чебоксары",
  "5gorsk": "Пятигорск",
  novoross: "Новороссийск",
  voronezh: "Воронеж",
  krasnodar: "Краснодар"
};
const cityPrepositional = {
  cheboksary: "Чебоксарам",
  "5gorsk": "Пятигорску",
  novoross: "Новороссийску",
  voronezh: "Воронежу",
  krasnodar: "Краснодару"
};
const cityColors = {
  cheboksary: "#562510",
  novoross: "#244B72",
  krasnodar: "#C49A45",
  voronezh: "#426348",
  "5gorsk": "#826BA0"
};
const cityDefaultCenters = {
  cheboksary: [47.275, 56.1322],
  novoross: [37.7686, 44.7239],
  krasnodar: [38.9753, 45.0355],
  voronezh: [39.2003, 51.6608],
  "5gorsk": [43.0594, 44.0486]
};
const cityDefaultZooms = {
  cheboksary: 11.5,
  novoross: 13,
  krasnodar: 13,
  voronezh: 13,
  "5gorsk": 13
};
const cityOrder = ["cheboksary", "novoross", "krasnodar", "voronezh", "5gorsk"];

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ESC[c]);

const asset = p => {
  const path = typeof p === "string" ? p : p?.url || p?.src || p?.path;
  if (!path) return "";
  if (/^(https?:|data:)/.test(path)) return path;
  return new URL("assets/" + String(path).replace(/^\//, ""), ROOT).href;
};

const logoUrl = new URL("assets/pridem-logo-clean.png", ROOT).href;
const signatureUrl = new URL("assets/dirosn-signature.png", ROOT).href;
const pinUrl = new URL("assets/coffee-ornament-pin.webp", ROOT).href;
const outdoorIcon = new URL("assets/original-icons/outdoor-chair-sun.png", ROOT).href;
const SUPPORT_URL = "https://t.tb.ru/pm_short/8mNPPGO7CQ7";
const YANDEX_MAPS_KEY = "3cda0ee1-5c11-410f-bce8-f35a2441b304";

const SARATOV_MONUMENT_FALLBACK = "data:image/webp;base64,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";
const SARATOV_MARKER_FALLBACK = "data:image/webp;base64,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";

function monumentSrc(data) {
  const path = data?.artwork?.monument;
  if (!path) {
    if (data?.city?.slug === "saratov") return SARATOV_MONUMENT_FALLBACK;
    return asset("/monument-hero-warm.webp");
  }
  return asset(path);
}

function pluralRu(n, one, few, many) {
  const mod100 = Math.abs(n) % 100;
  const mod10 = mod100 % 10;
  if (mod100 > 10 && mod100 < 20) return many;
  if (mod10 > 1 && mod10 < 5) return few;
  if (mod10 === 1) return one;
  return many;
}

function formatRuDate(iso) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(/\s*г\.$/, "");
  } catch {
    return iso;
  }
}

const SINGLE_DAY_RE = /^(?:понедельник|вторник|среда|четверг|пятница|суббота|воскресенье|пн|вт|ср|чт|пт|сб|вс)$/i;
const DAY_START_SPLIT_RE = /\s*;\s*|\s*,\s*(?=(?:пн|вт|ср|чт|пт|сб|вс|понедельник|вторник|среда|четверг|пятница|суббота|воскресенье|ежедневно|будни|выходные)(?:[\s:—–\-,.]|$))/gi;

function normalizeHoursLabel(label) {
  let s = String(label || "").trim().replace(/[\s:,;—–\-]+$/g, "").trim();
  if (!s) return s;
  s = s.replace(/(^|[\s—–\-,])(пн|вт|ср|чт|пт|сб|вс)(?=$|[\s—–\-,])/gi, (_, sep, d) =>
    sep + d[0].toUpperCase() + d.slice(1).toLowerCase()
  );
  return s[0].toUpperCase() + s.slice(1);
}

// Group identical consecutive working hours days ("Понедельник — пятница", "Суббота — воскресенье", "Ежедневно")
function formatGroupedHours(raw) {
  if (!raw) return "";
  const lines = String(raw)
    .split(/\r?\n/)
    .flatMap(l => l.split(DAY_START_SPLIT_RE))
    .map(l => l.trim().replace(/[;,]+$/g, "").trim())
    .filter(Boolean);
  if (!lines.length) return "";
  if (lines.length >= 2) {
    const parsed = lines.map(line => {
      const m = line.match(/^([А-Яа-яЁё]+)\s*(?:[—–:\-]\s*|\s+)(\d{1,2}[:.]\d{2}.*|круглосуточно|выходной|закрыто)$/i);
      if (!m || !SINGLE_DAY_RE.test(m[1])) return null;
      return { day: normalizeHoursLabel(m[1]), time: m[2].trim() };
    });
    if (parsed.every(Boolean)) {
      const groups = [];
      for (const item of parsed) {
        const last = groups[groups.length - 1];
        if (last && last.time === item.time) {
          last.end = item.day;
          last.count++;
        } else {
          groups.push({ start: item.day, end: item.day, time: item.time, count: 1 });
        }
      }
      if (groups.length === 1 && groups[0].count >= 7) {
        return "Ежедневно " + groups[0].time;
      }
      return groups
        .map(g => (g.count === 1 ? g.start : g.start + " — " + (g.end.length <= 2 ? g.end : g.end.toLocaleLowerCase("ru"))) + " " + g.time)
        .join("\n");
    }
  }
  return lines.map(line => {
    const m = line.match(/^(.+?)\s+(\d{1,2}[:.]\d{2}.*|круглосуточно|выходной|закрыто)$/i);
    if (m) return normalizeHoursLabel(m[1]) + " " + m[2].trim();
    return line;
  }).join("\n");
}


const NEW_BADGE_DAYS = 30;
function isCafeNew(c) {
  if (!c || !c.isNewEnabled) return false;
  if (c.newBadgeStartedAt) {
    const started = Date.parse(c.newBadgeStartedAt);
    if (Number.isFinite(started) && Date.now() - started >= NEW_BADGE_DAYS * 86400000) return false;
  }
  return true;
}

const cafes = d => (d?.catalog?.shops || []).filter(c => c && !c.hidden && !c.demo);

const aliases = {
  "Specialty": "Качественное зерно",
  "Отборный кофе": "Качественное зерно",
  "Pet-friendly": "Можно с питомцами",
  "Dog-friendly": "Можно с питомцами",
  "Можно с животными": "Можно с питомцами",
  "Веранда": "Есть столики на улице",
  "Летняя веранда": "Есть столики на улице",
  "Еда": "Полноценная еда",
  "Сытные блюда": "Полноценная еда",
  "Интересный интерьер": "Необычный интерьер"
};
const featureName = n => aliases[n] || n;
const tagsOf = c =>
  (Array.isArray(c.tags) ? c.tags : [])
    .map(t => featureName(typeof t === "string" ? t : t?.label || t?.name || ""))
    .filter(Boolean);
const labelFeature = t => (t === "Качественное зерно" ? "Спешелти-кофе" : t);

const FEATURE_ORDER = [
  "Качественное зерно",
  "Завтраки",
  "Десерты",
  "Полноценная еда",
  "Можно с ноутбуком",
  "Можно с питомцами",
  "Есть столики на улице",
  "Необычный интерьер",
  "Цветочный магазин"
];

const FEATURE_ICONS = {
  "Качественное зерно": '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
  "Завтраки": '<circle cx="12" cy="12" r="5"/><path d="M2 3v6c0 2 3 2 3 0V3M3.5 3v18M22 3c-3 3-3 8 0 8V3Zm0 8v10"/>',
  "Десерты": '<path d="M16 13H3"/><path d="M16 17H3"/><path d="m7.2 7.9-3.388 2.5A2 2 0 0 0 3 12.01V20a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-8.654c0-2-2.44-6.026-6.44-8.026a1 1 0 0 0-1.082.057L10.4 5.6"/><circle cx="9" cy="7" r="2"/>',
  "Полноценная еда": '<path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M7 21h10"/><path d="M19.5 12 22 6"/><path d="M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62"/><path d="M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62"/><path d="M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.74 1.62"/>',
  "Можно с ноутбуком": '<path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z"/><path d="M20.054 15.987H3.946"/>',
  "Можно с питомцами": '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>',
  "Необычный интерьер": '<path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/>',
  "Цветочный магазин": '<path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"/><circle cx="12" cy="8" r="2"/><path d="M12 10v12"/><path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z"/><path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z"/>'
};
const COFFEE_ICON = '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>';

const UI = {
  search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  sliders: '<path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/>',
  list: '<path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  feet: '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>',
  heart: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
  phone: '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  arrowUpRight: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
  coffee: COFFEE_ICON,
  // Distinct coffee bean icon for ОБЖАРЩИК
  bean: '<ellipse cx="12" cy="12" rx="6.5" ry="9" transform="rotate(-25 12 12)"/><path d="M8.8 5.2c1.2 2.4 1.6 4.6 3.2 6.8 1.6 2.2 2 4.4 3.2 6.8"/>',
  // Distinct pour-over / funnel icon for ПРИГОТОВЛЕНИЕ
  funnel: '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
  book: '<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z"/>',
  zoomIn: '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>',
  zoomOut: '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="8" x2="14" y1="11" y2="11"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  maximize: '<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
  share: '<path d="M12 2v13"/><path d="m16 6-4-4-4 4"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>',
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>',
  externalLink: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'
};

function svgIcon(inner, size = 18, strokeWidth = 1.8) {
  return '<svg class="ui-icon" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + strokeWidth + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
}

function brandIcon(name) {
  if (name === "VK") {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false"><path d="M3 5h3.2c.3 5 2.4 7.2 4 7.6V5h3v4.4c1.6-.2 3.3-2.3 3.9-4.4h3c-.5 2.6-2.4 4.7-3.7 5.6 1.3.7 3.5 2.6 4.3 5.9h-3.3c-.7-2.2-2.3-3.9-4.2-4.1v4.1h-.4C6.1 16.5 3.2 12.1 3 5Z"/></svg>';
  }
  if (name === "Telegram") {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false"><path d="M22 3 2 10.8c-1.3.5-1.3 1.2-.2 1.5l5.1 1.6 2 6.1c.2.6.1.8.8.8.5 0 .7-.2 1-.5l2.5-2.4 5.2 3.8c1 .5 1.7.3 1.9-.9L23.5 5c.3-1.5-.6-2.2-1.5-2ZM8 13.5l11.7-7.4c.6-.4 1.2-.2.7.3l-9.6 8.7-.4 4.3Z"/></svg>';
  }
  if (name === "Instagram") {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2"/></svg>';
  }
  if (name === "Email") {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M4.5 4.5h15A2.5 2.5 0 0 1 22 7v10a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 17V7a2.5 2.5 0 0 1 2.5-2.5ZM4 7.5l8 6 8-6-1.2-1.6L12 11 5.2 5.9 4 7.5Z"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.7 7.4L3 20.5l1.4-4.7a8.5 8.5 0 1 1 16.1-4.1Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.2 7.3c-.5 0-1.1.8-1.1 1.8 0 2.5 3.7 6.1 6.6 6.6 1.2.2 2.5-.8 2.5-1.6 0-.3-2.5-1.5-2.7-1.3l-.9 1c-1.4-.5-2.8-1.7-3.4-3l.8-1c.2-.3-.9-2.5-1.2-2.5Z"/></svg>';
}

function featureIcon(name) {
  const n = featureName(name);
  if (n === "Есть столики на улице") {
    return '<svg width="19" height="19" viewBox="180 170 870 880" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="feature-icon"><image href="' + esc(outdoorIcon) + '" width="1254" height="1254"/></svg>';
  }
  const path = FEATURE_ICONS[n] || COFFEE_ICON;
  return '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="feature-icon">' + path + "</svg>";
}

function exclusiveFeaturesHtml(shop) {
  const list = (Array.isArray(shop && shop.exclusiveFeatures) ? shop.exclusiveFeatures : [])
    .filter(f => f && f.visible !== false && typeof f.text === "string" && f.text.trim());
  if (!list.length) return "";
  return '<ul class="exclusive-feature-list" role="list" aria-label="Эксклюзивные особенности">' +
    list.map((f, i) => {
      const gid = "excl-grad-" + i;
      return '<li><span class="exclusive-feature-badge">' +
        '<svg viewBox="0 0 136 128" aria-hidden="true" focusable="false">' +
          '<defs><linearGradient id="' + gid + '" x1="24%" y1="22%" x2="76%" y2="78%">' +
            '<stop stop-color="#5500b8"/>' +
            '<stop offset=".42" stop-color="#a300aa"/>' +
            '<stop offset=".76" stop-color="#31004a"/>' +
            '<stop offset="1" stop-color="#090014"/>' +
          '</linearGradient></defs>' +
          '<path d="M68 0C80 43 92 54 136 64C92 73 80 86 68 128C56 86 44 73 0 64C44 54 56 43 68 0Z" fill="url(#' + gid + ')"/>' +
        '</svg>' +
        '<span>' + esc(f.text.trim()) + '</span>' +
      '</span></li>';
    }).join("") +
  '</ul>';
}

function serviceOf(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const hit = h => host === h || host.endsWith("." + h);
    if (hit("vk.com") || hit("vk.ru")) return "VK";
    if (hit("t.me") || hit("telegram.me")) return "Telegram";
    if (hit("wa.me") || hit("whatsapp.com")) return "WhatsApp";
    if (hit("instagram.com")) return "Instagram";
  } catch {}
  return "";
}

function contactLinksHtml(c, mapLink) {
  const raw = [];
  if (c.telegram) raw.push(c.telegram);
  if (Array.isArray(c.socials)) raw.push(...c.socials);
  if (c.vk) raw.push(c.vk);
  if (c.instagram) raw.push(c.instagram);
  if (c.whatsapp) raw.push(c.whatsapp);
  if (c.website) raw.push(c.website);

  const byService = new Map();
  const seen = new Set();
  for (const val of raw) {
    const url = String(val || "").trim();
    if (!url || seen.has(url)) continue;
    seen.add(url);
    const svc = serviceOf(url);
    if (svc && !byService.has(svc)) byService.set(svc, url);
  }

  const btns = [];
  for (const svc of ["VK", "Telegram", "WhatsApp", "Instagram"]) {
    const url = byService.get(svc);
    if (url) {
      btns.push(
        '<a class="detail-social-btn" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' +
          brandIcon(svc) + "<span>" + svc + "</span>" +
        "</a>"
      );
    }
  }
  if (c.website && !serviceOf(c.website)) {
    btns.push('<a class="detail-link" href="' + esc(c.website) + '" target="_blank" rel="noopener noreferrer">' + svgIcon(UI.globe, 16) + "Сайт</a>");
  }
  if (c.phone && String(c.phone).trim()) {
    const tel = String(c.phone).trim();
    btns.push('<a class="detail-link" href="tel:' + esc(tel.replace(/[^\d+]/g, "")) + '">' + svgIcon(UI.phone, 15) + esc(tel) + "</a>");
  }
  if (mapLink) {
    btns.push('<a class="detail-link" href="' + esc(mapLink) + '" target="_blank" rel="noopener noreferrer">' + svgIcon(UI.pin, 16) + "Яндекс Карты</a>");
  }
  const nm = normalizeMenu(c);
  if (nm) {
    if (nm.type === "images") {
      btns.push('<button type="button" class="menu-button" data-open-menu="1">' + svgIcon(UI.book, 17, 2) + "Меню</button>");
    } else if (nm.type === "link" || nm.type === "pdf") {
      const href = /^https?:\/\//i.test(nm.url) ? nm.url : asset(nm.url);
      btns.push('<a class="menu-button" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + svgIcon(UI.book, 17, 2) + "Меню</a>");
    }
  }
  return btns.join("");
}

function route() {
  const basePath = ROOT.pathname.endsWith("/") ? ROOT.pathname : ROOT.pathname + "/";
  const raw = location.pathname.startsWith(basePath)
    ? location.pathname.slice(basePath.length)
    : location.pathname.replace(/^\/+/, "");
  const rest = decodeURIComponent(raw.replace(/^\/+|\/+$/g, ""));
  const parts = rest.split("/").filter(Boolean);
  return { slug: parts[0] || null, page: parts[1] || null, extra: parts[2] || null };
}

function closeNav(focus) {
  const btn = document.querySelector(".navigation-toggle");
  const menu = document.getElementById("guide-navigation");
  if (!menu) return;
  menu.classList.remove("navigation-open");
  if (btn) {
    btn.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Открыть меню");
    if (focus) btn.focus();
  }
}

if (!window.__pridemNav) {
  window.__pridemNav = true;
  document.addEventListener("pointerdown", e => {
    const box = document.querySelector(".guide-navigation");
    if (box && !box.contains(e.target)) closeNav(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeNav(true);
  });
}

function bindNavEvents() {
  const btn = document.querySelector(".navigation-toggle");
  const menu = document.getElementById("guide-navigation");
  if (!btn || !menu) return;
  btn.addEventListener("click", () => {
    const open = !menu.classList.contains("navigation-open");
    menu.classList.toggle("navigation-open", open);
    btn.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  });
  menu.addEventListener("click", e => {
    if (e.target.closest("a")) closeNav(false);
  });
}

function cityHeaderHtml(slug, cityName, opts = {}) {
  const homeHref = ROOT.href;
  const brandHref = new URL(slug + "/", ROOT).href;
  const page = opts.page || "";
  const isRoutes = page === "routes";
  const isNews = page === "news" || page === "journal";
  const headerClass = isRoutes ? ' class="walks-header"' : "";
  const mapHref = !isRoutes && !isNews ? "#explore" : brandHref + "#explore";

  return (
    "<header" + headerClass + ">" +
      '<a href="' + esc(brandHref) + '" class="brand brand-logo" aria-label="Придём — ' + esc(cityName) + ', на главную">' +
        '<img src="' + esc(logoUrl) + '" alt="Придём ' + esc(cityName) + '" width="720" height="360" fetchpriority="high"/>' +
      "</a>" +
      '<div class="guide-navigation">' +
        '<button type="button" class="navigation-toggle" aria-label="Открыть меню" aria-expanded="false" aria-controls="guide-navigation">' +
          '<svg class="lucide lucide-menu icon-menu" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/></svg>' +
          '<svg class="lucide lucide-x icon-close" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>' +
        "</button>" +
        '<nav id="guide-navigation">' +
          '<a href="' + esc(mapHref) + '">Карта</a>' +
          '<a href="' + esc(new URL(slug + "/routes/", ROOT).href) + '"' + (isRoutes ? ' aria-current="page"' : "") + ">Маршруты</a>" +
          (opts.journal ? '<a href="' + esc(new URL(slug + "/news/", ROOT).href) + '"' + (isNews ? ' aria-current="page"' : "") + ">Журнал</a>" : "") +
          '<a href="' + esc(homeHref) + '">Сменить город</a>' +
        "</nav>" +
      "</div>" +
    "</header>"
  );
}

function guideFooterHtml({ city = "", home = false } = {}) {
  const copy = city ? "Придём · " + city + " · 2026" : home ? "Придём © 2026" : "Придём · 2026";
  return (
    '<footer class="guide-footer">' +
      "<span>" + esc(copy) + "</span>" +
      '<div class="guide-footer-links">' +
        '<a class="support-footer-link" href="' + SUPPORT_URL + '" target="_blank" rel="noopener noreferrer">' +
          "<span>Поддержать проект</span>" + svgIcon(UI.heart, 16, 1.6) +
        "</a>" +
      "</div>" +
      '<div class="guide-author-credit">' +
        '<a href="https://t.me/dirosn2" target="_blank" rel="noopener noreferrer">' +
          "<span>created by</span>" +
          '<img src="' + esc(signatureUrl) + '" alt="DIROSN — автор сайта" width="1684" height="336" loading="lazy" decoding="async"/>' +
        "</a>" +
      "</div>" +
    "</footer>"
  );
}

function aboutSectionHtml(id, aboutText) {
  return (
    '<section id="' + esc(id) + '" class="about">' +
      '<div class="about-copy">' +
        "<h2>Город раскрывается за чашкой кофе<span>.</span></h2>" +
        "<p>" + esc(aboutText || "У каждой кофейни свой характер. «Придём» помогает открывать новые места и находить те, в которые хочется возвращаться.") + "</p>" +
      "</div>" +
      '<div class="project-support">' +
        "<p>Поддержи «Придём», чтобы на карте появлялось больше кофеен, новых городов и авторских маршрутов.</p>" +
        '<a class="support-button" href="' + SUPPORT_URL + '" target="_blank" rel="noopener noreferrer">' +
          "<span>Поддержать проект</span>" + svgIcon(UI.heart, 16, 1.6) +
        "</a>" +
        "<small>Добровольная поддержка через Т-Банк</small>" +
      "</div>" +
    "</section>"
  );
}

function suggestSectionHtml() {
  return (
    '<section class="suggest">' +
      "<div>" +
        "<h2>Знаешь хорошее место?</h2>" +
        "<p>Предложи кофейню или сообщи о неточности. Мы обязательно прочитаем твоё сообщение.</p>" +
      "</div>" +
      '<form class="suggest-form">' +
        "<label>" +
          '<span class="suggest-label">Расскажи нам</span>' +
          '<textarea minlength="10" maxlength="2000" required placeholder="Расскажи о месте. Контакт для ответа можно оставить по желанию."></textarea>' +
        "</label>" +
        '<button type="submit" class="primary">Отправить</button>' +
        '<p role="status"></p>' +
      "</form>" +
    "</section>"
  );
}

function bindSuggestForm(cityLabel) {
  const form = document.querySelector(".suggest-form");
  if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const ta = form.querySelector("textarea");
    const status = form.querySelector('[role="status"]');
    const text = (ta?.value || "").trim();
    if (text.length < 10) {
      if (status) status.textContent = "Напишите хотя бы 10 символов.";
      return;
    }
    const subj = encodeURIComponent("Придём — предложение" + (cityLabel ? " (" + cityLabel + ")" : ""));
    const body = encodeURIComponent(text);
    const mailto = "mailto:pridemcc@mail.ru?subject=" + subj + "&body=" + body;
    if (status) {
      status.innerHTML = 'Открываем почтовый клиент для отправки на <a href="' + mailto + '" style="text-decoration:underline">pridemcc@mail.ru</a>. Также можно написать в <a href="https://t.me/pridemcc" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">Telegram @pridemcc</a>.';
    }
    window.location.href = mailto;
  });
}

function sortCities(cities) {
  return [...cities].sort((a, b) => {
    const ia = cityOrder.indexOf(a.slug);
    const ib = cityOrder.indexOf(b.slug);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
}

const cityMonuments = {
  cheboksary: "/monument-hero-warm.webp",
  novoross: "/media/c4379132-97c5-4d78-b566-c65a28535df0.png",
  voronezh: "/media/588eb9eb-4d63-4864-b7a0-499761cb7d8d.png",
  "5gorsk": "/5gorsk-eagle-original.webp",
  krasnodar: "/krasnodar-catherine-ii-warm.webp",
  saratov: SARATOV_MONUMENT_FALLBACK
};

function cityLinkHtml(city) {
  const rawColor = city.color || cityColors[city.slug] || "#562510";
  const color = city.slug === "saratov" && rawColor === "#2E6B6B" ? "#A84A32" : rawColor;
  const monumentPath = city.monument || cityMonuments[city.slug] || "";
  const monumentUrl = monumentPath ? asset(monumentPath) : "";
  const count = Number(city.cafeCount || 0);
  const countHtml = count > 0 ? '<span class="city-count">' + count + " " + pluralRu(count, "кофейня", "кофейни", "кофеен") + "</span>" : "";
  const newBadge = city.slug === "saratov" || city.isNew ? '<span class="city-new-pill">Новое</span>' : "";
  const status = city.status === "filling" ? '<span class="city-status">Гид пополняется</span>' : "";
  return (
    "<li>" +
      '<a href="' + esc(city.slug) + '/" class="city-link-published city-row-classic" style="--city-accent:' + esc(color) + '">' +
        (monumentUrl ? '<img class="city-monument-bg" src="' + esc(monumentUrl) + '" alt="" loading="lazy" decoding="async" onerror="this.style.display=\'none\'"/>' : "") +
        '<span class="city-title-stack">' +
          '<span class="city-title-group">' +
            '<span class="city-marker-dot" aria-hidden="true"></span>' +
            '<span class="city-name">' + esc(city.name || cityNames[city.slug] || city.slug) + "</span>" +
            newBadge +
          "</span>" +
          countHtml +
        "</span>" +
        '<span class="city-end">' +
          status +
          '<span class="city-arrow" aria-hidden="true">' + svgIcon(UI.arrowUpRight, 18, 2) + "</span>" +
        "</span>" +
      "</a>" +
    "</li>"
  );
}

function sortTags(tags) {
  return [...tags].sort((a, b) => {
    const ia = FEATURE_ORDER.indexOf(a);
    const ib = FEATURE_ORDER.indexOf(b);
    if (ia >= 0 || ib >= 0) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    return a.localeCompare(b, "ru");
  });
}

const _CITY_TZ = { saratov: "Europe/Saratov", samara: "Europe/Samara", cheboksary: "Europe/Moscow", novoross: "Europe/Moscow", krasnodar: "Europe/Moscow", voronezh: "Europe/Moscow", "5gorsk": "Europe/Moscow" };

function haversineMeters(aLat, aLon, bLat, bLon) {
  const rad = d => d * Math.PI / 180;
  const dLat = rad(bLat - aLat), dLon = rad(bLon - aLon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function formatWalkDistance(m) {
  if (!Number.isFinite(m)) return "";
  if (m < 1000) return Math.max(10, Math.round(m / 10) * 10) + " м · " + Math.max(1, Math.round(m / 80)) + " мин";
  return (m / 1000).toFixed(1).replace(".", ",") + " км";
}

function cafeOpenStatus(hoursStr, slug, now = new Date()) {
  if (!hoursStr || !String(hoursStr).trim()) return null;
  const fullDays = ["понедельник","вторник","среда","четверг","пятница","суббота","воскресенье"];
  const shortDays = ["пн","вт","ср","чт","пт","сб","вс"];
  const dayIdx = s => { const l = s.toLowerCase(); const i = fullDays.indexOf(l); return i >= 0 ? i : shortDays.indexOf(l); };
  const clk = /^(?:[01]?\d|2[0-3]):[0-5]\d$|^24:00$/;
  const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const rows = [];
  for (const line of String(hoursStr).split(/\r?\n/).filter(l => l.trim())) {
    const norm = line.replace(/^(\s*(?:ежедневно|каждый день))\s*,\s*/i, "$1 ");
    const parts = norm.replace(/(\d{1,2}:\d{2}|круглосуточно|выходной|закрыто|24\/7)\s*,\s*(?=[а-яё])/gi, "$1; ").split(/;\s*/);
    for (const part of parts) {
      const listM = part.trim().match(/^((?:пн|вт|ср|чт|пт|сб|вс)(?:\s*,\s*(?:пн|вт|ср|чт|пт|сб|вс))+)(?:\s*[:–—-]\s*|\s+)(.+)$/i);
      const subparts = listM ? listM[1].split(/\s*,\s*/).map(d => d + " " + listM[2]) : [part];
      for (const sp of subparts) {
        const m = sp.trim().match(/^([а-яё]+(?:\s+день)?)(?:\.?\s*[-–—]\s*([а-яё]+))?\.?(?:\s*[:–—-]\s*|\s+)(.+)$/i);
        if (!m) continue;
        const daily = /^(ежедневно|каждый день)$/i.test(m[1]) && !m[2];
        const s = daily ? 0 : dayIdx(m[1]), e = daily ? 6 : m[2] ? dayIdx(m[2]) : s;
        if (s < 0 || e < 0) continue;
        const rng = m[3].trim().split(/\s*[-–—]\s*/);
        if (rng.length === 2 && rng.every(p => clk.test(p))) rows.push({ s, e, t: rng.map(p => p.padStart(5, "0")).join("–") });
        else if (/^(круглосуточно|выходной|закрыто|24\/7)$/i.test(m[3].trim())) rows.push({ s, e, t: m[3].trim() });
      }
    }
  }
  if (!rows.length) return null;
  const tz = _CITY_TZ[slug] || "Europe/Moscow";
  let day = 0, mins = 0;
  try {
    const ps = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
    const wk = ps.find(p => p.type === "weekday")?.value || "Mon";
    day = ({ Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 })[wk] ?? 0;
    mins = Number(ps.find(p => p.type === "hour")?.value || 0) * 60 + Number(ps.find(p => p.type === "minute")?.value || 0);
  } catch {
    const d = now.getDay(); day = d === 0 ? 6 : d - 1; mins = now.getHours() * 60 + now.getMinutes();
  }
  const matchDay = (d, s, e) => s <= e ? (d >= s && d <= e) : (d >= s || d <= e);
  const prev = (day + 6) % 7;
  for (const r of rows) {
    if (!matchDay(prev, r.s, r.e)) continue;
    const ps = r.t.split("–");
    if (ps.length === 2 && clk.test(ps[0]) && clk.test(ps[1])) {
      const a = toMin(ps[0]), b = toMin(ps[1]);
      if (b <= a && mins < b) return { open: true, label: "Открыто до " + ps[1] };
    }
  }
  for (const r of rows) {
    if (!matchDay(day, r.s, r.e)) continue;
    if (/^(круглосуточно|24\/7)$/i.test(r.t)) return { open: true, label: "Открыто · 24/7" };
    if (/^(выходной|закрыто)$/i.test(r.t)) return { open: false, label: "Закрыто" };
    const ps = r.t.split("–");
    if (ps.length === 2 && clk.test(ps[0]) && clk.test(ps[1])) {
      const a = toMin(ps[0]), b = toMin(ps[1]);
      if (b <= a) return mins >= a ? { open: true, label: "Открыто до " + ps[1] } : { open: false, label: "Откроется в " + ps[0] };
      if (mins >= a && mins < b) return { open: true, label: "Открыто до " + ps[1] };
      if (mins < a) return { open: false, label: "Откроется в " + ps[0] };
      return { open: false, label: "Закрыто" };
    }
  }
  return null;
}

function cafeCardHtml(c, origIdx, displayNum, opts = {}) {
  const photos = Array.isArray(c.photos) ? c.photos : [];
  const first = photos[0] || c.photo || c.image;
  const name = c.name || c.title || "Кофейня";
  const address = c.address || "";
  const tags = tagsOf(c).slice(0, 4);
  const numStr = String(displayNum + 1).padStart(2, "0");
  const newBadge = isCafeNew(c) ? ' <span class="cafe-new-badge">НОВАЯ</span>' : "";

  return (
    '<article id="' + esc(c.id || "cafe-" + origIdx) + '" class="coffee-card" data-cafe-index="' + origIdx + '">' +
      '<button type="button" class="photo-button" data-open-cafe="' + origIdx + '" aria-label="Подробнее: ' + esc(name) + '">' +
        (first
          ? '<img alt="' + esc(name) + '" width="960" height="720" loading="' + (displayNum < 4 ? "eager" : "lazy") + '"' + (displayNum === 0 ? ' fetchpriority="high"' : "") + ' class="pridem-photo" src="' + esc(asset(first)) + '" decoding="async"/>'
          : '<img alt="" width="960" height="720" class="pridem-photo" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"/>') +
        '<span class="photo-number">' + numStr + "</span>" +
      "</button>" +
      '<div class="coffee-info">' +
        '<div class="coffee-heading">' +
          '<h3><button type="button" data-open-cafe="' + origIdx + '">' + esc(name) + "</button>" + newBadge + "</h3>" +
          (address ? '<p class="address-line">' + svgIcon(UI.pin, 16, 1.6) + esc(address) + "</p>" : "") +
          (() => {
            const st = opts.openState;
            const dist = opts.distanceLabel;
            if (!st && !dist) return "";
            return '<div class="cafe-live-meta" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0 4px">' +
              (st ? '<span style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;line-height:16px;background:' + (st.open ? "rgba(31,122,76,0.12);color:#1d6b42" : "rgba(120,105,92,0.12);color:#6b6259") + '"><span aria-hidden="true" style="width:6px;height:6px;border-radius:50%;background:' + (st.open ? "#1f7a4c" : "#8b7f74") + '"></span>' + esc(st.label) + "</span>" : "") +
              (dist ? '<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;line-height:16px;background:rgba(32,25,20,0.07);color:var(--ink)">' + esc(dist) + "</span>" : "") +
            "</div>";
          })() +
        "</div>" +
        (c.description ? '<p class="card-description">' + esc(c.description) + "</p>" : "") +
        (tags.length
          ? '<div class="mini-tags">' + tags.map(t => "<span>" + featureIcon(t) + esc(labelFeature(t)) + "</span>").join("") + "</div>"
          : "") +
        '<div class="card-actions">' +
          '<button type="button" data-focus-map="' + origIdx + '">' + svgIcon(UI.pin, 15, 2) + "На карте</button>" +
          '<button type="button" data-open-cafe="' + origIdx + '">Подробнее' + svgIcon(UI.arrowUpRight, 15, 2) + "</button>" +
          '<button type="button" data-fav-cafe="' + esc(c.id || "") + '" aria-pressed="' + (opts.isFav ? "true" : "false") + '" aria-label="' + (opts.isFav ? "Убрать из избранного" : "Добавить в избранное") + '" style="display:inline-flex;align-items:center;justify-content:center;color:var(--accent)">' + '<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" ' + (opts.isFav ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2"') + '><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>' + "</button>" +
        "</div>" +
      "</div>" +
    "</article>"
  );
}

function normalizeMenu(c) {
  const m = c?.menu;
  const fallbackDesc = typeof c?.menuText === "string" ? c.menuText.trim() : "";
  if (m && typeof m === "object") {
    const desc = typeof m.description === "string" ? m.description.trim() : fallbackDesc;
    if ((m.type === "images" || Array.isArray(m.images)) && Array.isArray(m.images)) {
      const imgs = m.images.filter(x => typeof x === "string" && x.trim());
      if (imgs.length) return { type: "images", images: imgs, description: desc };
    }
    if (typeof m.url === "string" && m.url.trim()) {
      return { type: m.type === "pdf" ? "pdf" : "link", url: m.url.trim(), description: desc };
    }
    const txt = (typeof m.text === "string" && m.text.trim()) || desc;
    if (txt) return { type: "text", text: txt };
    return null;
  }
  if (typeof m === "string" && m.trim()) {
    const val = m.trim();
    if (/^https?:\/\//i.test(val)) return { type: "link", url: val, description: fallbackDesc };
    return { type: "text", text: val };
  }
  if (fallbackDesc) return { type: "text", text: fallbackDesc };
  return null;
}

function cafeDetailsHtml(c, list, slug, isFav = false) {
  const photos = (Array.isArray(c.photos) ? c.photos : [])
    .map(p => (typeof p === "string" ? p : p?.url || p?.src))
    .filter(Boolean);
  const tags = tagsOf(c);
  const mapLink =
    c.mapUrl ||
    (Number.isFinite(c.lat) && Number.isFinite(c.lon)
      ? "https://yandex.ru/maps/?pt=" + c.lon + "," + c.lat + "&z=17&l=map"
      : "");
  const routeUrl =
    Number.isFinite(c.lat) && Number.isFinite(c.lon)
      ? "https://yandex.ru/maps/?rtext=~" + c.lat + "," + c.lon + "&rtt=pd"
      : "";
  const siblings = c.branchGroup ? list.filter(x => x.branchGroup === c.branchGroup && x.id !== c.id) : [];
  const n = siblings.length;
  const word = pluralRu(n, "кофейня", "кофейни", "кофеен");
  const shareUrl = new URL(slug + "/?coffee=" + encodeURIComponent(c.id || ""), ROOT).href;

  const gallery = photos.length
    ? '<div class="cafe-detail-media">' +
        '<div class="carousel">' +
          '<img class="car-main" src="' + esc(asset(photos[0])) + '" alt="' + esc(c.name || "") + '">' +
          '<button type="button" class="car-fullscreen" aria-label="Открыть фото во весь экран">' + svgIcon(UI.maximize, 17, 2) + "</button>" +
          (photos.length > 1
            ? '<button type="button" class="car-nav car-prev" aria-label="Предыдущее фото">' + svgIcon(UI.left, 18) + "</button>" +
              '<button type="button" class="car-nav car-next" aria-label="Следующее фото">' + svgIcon(UI.right, 18) + "</button>" +
              '<span class="car-count">1 / ' + photos.length + "</span>"
            : "") +
        "</div>" +
        (photos.length > 1
          ? '<div class="thumbs">' +
              photos.map((p, i) => '<button type="button" class="thumb' + (i === 0 ? " on" : "") + '" data-slide="' + i + '"><img src="' + esc(asset(p)) + '" alt="" loading="eager" decoding="async"></button>').join("") +
            "</div>"
          : "") +
      "</div>"
    : "";

  const branches = n
    ? '<button type="button" class="branches-toggle" aria-expanded="false">' +
        '<span class="branches-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg></span>' +
        '<span class="branches-copy"><strong>Все филиалы</strong><span>Ещё ' + n + " " + word + " в городе</span></span>" +
        '<span class="branches-arrow" aria-hidden="true">' + svgIcon(UI.arrowRight, 16) + "</span>" +
      "</button>" +
      '<div class="branches-list" hidden>' +
        siblings.map(s => '<button type="button" class="branch-item" data-cafe-id="' + esc(s.id) + '"><strong>' + esc(s.name) + "</strong><span>" + esc(s.address || "") + "</span></button>").join("") +
      "</div>"
    : "";

  const extraFields = [];
  if (c.hours) {
    const hoursLines = String(formatGroupedHours(c.hours)).split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const hoursRows = hoursLines.map(line => {
      const m = line.match(/^(.+?)\s+(\d{1,2}[:.]\d{2}.*|круглосуточно|выходной|закрыто)$/i);
      if (m) return "<div><span>" + esc(m[1]) + "</span><span>" + esc(m[2]) + "</span></div>";
      return "<div><span>" + esc(line) + "</span></div>";
    }).join("");
    extraFields.push('<div class="detail-field"><span>' + svgIcon(UI.clock, 14) + 'Часы работы</span><div class="hours-list">' + hoursRows + "</div></div>");
  }
  if (c.roaster) {
    extraFields.push('<div class="detail-field"><span>' + svgIcon(UI.bean, 14) + "Обжарщик</span><p>" + esc(c.roaster) + "</p></div>");
  }
  if (c.methods) {
    extraFields.push('<div class="detail-field"><span>' + svgIcon(UI.funnel, 14) + "Приготовление</span><p>" + esc(c.methods) + "</p></div>");
  }
  const normalizedMenu = normalizeMenu(c);
  if (normalizedMenu && normalizedMenu.type === "text" && normalizedMenu.text) {
    extraFields.push(
      '<div class="detail-field"><span>' + svgIcon(UI.book, 14) + "Меню</span><p>" + esc(normalizedMenu.text) + "</p></div>"
    );
  }
   if (Array.isArray(c.videoReviews) && c.videoReviews.length) {
    const videoPlatformLabel = (u) => {
      try {
        const host = new URL(u, location.href).hostname.replace(/^www\./, "").toLowerCase();
        if (host === "vk.com" || host.endsWith(".vk.com") || host === "vkvideo.ru" || host.endsWith(".vkvideo.ru") || host === "vk.ru" || host.endsWith(".vk.ru")) return "Откроется в VK Видео";
        if (host === "youtube.com" || host.endsWith(".youtube.com") || host === "youtu.be") return "Откроется на YouTube";
        if (host === "t.me" || host === "telegram.me") return "Откроется в Telegram";
        if (host === "instagram.com" || host.endsWith(".instagram.com")) return "Откроется в Instagram";
        if (host === "rutube.ru" || host.endsWith(".rutube.ru")) return "Откроется на Rutube";
        if (host === "dzen.ru" || host.endsWith(".dzen.ru")) return "Откроется в Дзене";
        if (host === "tiktok.com" || host.endsWith(".tiktok.com")) return "Откроется в TikTok";
      } catch {}
      return "Откроется в новой вкладке";
    };
    const playIcon = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>';
    const links = c.videoReviews
      .map((v, idx) => {
        const u = typeof v === "string" ? v : v?.url || v?.src;
        if (!u) return "";
        const label = (typeof v === "object" && v?.title) ? v.title : (c.videoReviews.length === 1 ? "Смотреть видеообзор" : "Смотреть видеообзор " + (idx + 1) + "/" + c.videoReviews.length);
        const sub = videoPlatformLabel(u);
        return (
          '<a class="video-review-card" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="video-review-icon" aria-hidden="true">' + playIcon + '</span>' +
            '<span class="video-review-copy">' +
              '<span class="video-review-title">' + esc(label) + '</span>' +
              '<span class="video-review-sub">' + esc(sub) + '</span>' +
            '</span>' +
            '<span class="video-review-arrow" aria-hidden="true">→</span>' +
          '</a>'
        );
      })
      .filter(Boolean);
    if (links.length) {
      extraFields.push('<div class="video-review-list">' + links.join("") + '</div>');
    }
  }

  const openState = cafeOpenStatus(c.hours, slug, new Date());
  const leftMeta =
    '<div class="detail-media-meta">' +
      (openState
        ? '<div class="detail-live-status" style="margin:0 0 6px"><span style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;line-height:16px;background:' + (openState.open ? "rgba(31,122,76,0.12);color:#1d6b42" : "rgba(120,105,92,0.12);color:#6b6259") + '"><span aria-hidden="true" style="width:6px;height:6px;border-radius:50%;background:' + (openState.open ? "#1f7a4c" : "#8b7f74") + '"></span>' + esc(openState.label) + "</span></div>"
        : "") +
      (c.address ? '<p class="detail-address">' + esc(c.address) + "</p>" : "") +
      (c.entranceInfo ? '<p class="detail-entrance">' + esc(c.entranceInfo) + "</p>" : "") +
      '<div class="detail-top-actions">' +
        (Number.isFinite(c.lat) && Number.isFinite(c.lon)
          ? '<button type="button" class="copy-coords" data-coords="' + esc(c.lat + ", " + c.lon) + '">' + svgIcon(UI.copy, 14) + "Скопировать координаты</button>"
          : "") +
        '<div class="detail-action-row">' +
          (routeUrl ? '<a class="detail-route" href="' + esc(routeUrl) + '" target="_blank" rel="noopener noreferrer">' + svgIcon(UI.feet, 16) + "Построить маршрут</a>" : "") +
      '<button type="button" class="detail-fav-btn" data-fav-cafe="' + esc(c.id || "") + '" aria-pressed="' + (isFav ? "true" : "false") + '" style="display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:7px 12px;border-radius:10px;border:1px solid ' + (isFav ? "var(--accent)" : "#d8cbbd") + ';background:' + (isFav ? "var(--accent)" : "var(--paper)") + ';color:' + (isFav ? "#fff" : "var(--ink)") + ';font-size:13px;font-weight:500;cursor:pointer;white-space:nowrap"><svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" fill="' + (isFav ? "currentColor" : "var(--accent)") + '"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span>' + (isFav ? "В избранном" : "В избранное") + "</span></button>" + "</div>" + "</div>" +
    "</div>";

  return (
    '<div class="cafe-detail-content">' +
      '<div class="detail-title-row">' +
        '<h2>' + esc(c.name || "Кофейня") + (isCafeNew(c) ? ' <span class="cafe-new-badge">НОВАЯ</span>' : "") + "</h2>" +
        '<button class="detail-close" type="button" aria-label="Закрыть">' + svgIcon(UI.x, 18, 1.6) + "</button>" +
      "</div>" +
      '<div class="cafe-detail-grid' + (photos.length ? " has-photos" : "") + '">' +
        '<div class="cafe-detail-left">' + leftMeta + gallery + "</div>" +
        '<div class="cafe-detail-info">' +
          (c.description ? '<p class="detail-description">' + esc(c.description) + "</p>" : "") +
          branches +
          (tags.length ? '<div class="detail-features">' + tags.map(t => '<span class="tag">' + featureIcon(t) + esc(labelFeature(t)) + "</span>").join("") + "</div>" : "") +
          exclusiveFeaturesHtml(c) +
          extraFields.join("") +
          '<div class="detail-contacts-wrap">' + contactLinksHtml(c, mapLink) + "</div>" +
          '<div class="detail-footer-meta">' +
            '<button type="button" class="copy-link" data-share-url="' + esc(shareUrl) + '">' + svgIcon(UI.link, 14) + "Скопировать ссылку</button>" +
            (c.updated ? '<span class="detail-updated">' + svgIcon(UI.calendar, 13) + "Обновлено " + esc(formatRuDate(c.updated).replace(/января/,"янв").replace(/февраля/,"фев").replace(/марта/,"мар").replace(/апреля/,"апр").replace(/июня/,"июн").replace(/июля/,"июл").replace(/августа/,"авг").replace(/сентября/,"сен").replace(/октября/,"окт").replace(/ноября/,"ноя").replace(/декабря/,"дек")) + "</span>" : "") +
          "</div>" +
        "</div>" +
      "</div>" +
    "</div>"
  );
}

// Load Yandex Maps JS API v3 (primary), with fallback to v2.1 if blocked
function loadYmapsV3() {
  return new Promise((resolve, reject) => {
    if (window.ymaps3) {
      window.ymaps3.ready.then(() => resolve(window.ymaps3), reject);
      return;
    }
    const existing = document.querySelector('script[src*="api-maps.yandex.ru/v3"]');
    if (existing) {
      existing.addEventListener("load", () => window.ymaps3.ready.then(() => resolve(window.ymaps3), reject), { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }
    const s = document.createElement("script");
    s.src = "https://api-maps.yandex.ru/v3/?apikey=" + encodeURIComponent(YANDEX_MAPS_KEY) + "&lang=ru_RU";
    s.onload = () => {
      if (!window.ymaps3) return reject(new Error("ymaps3 missing"));
      window.ymaps3.ready.then(() => resolve(window.ymaps3), reject);
    };
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

function loadYmaps21() {
  return new Promise((resolve, reject) => {
    if (window.ymaps) return window.ymaps.ready(resolve);
    const s = document.createElement("script");
    s.src = "https://api-maps.yandex.ru/2.1/?apikey=" + encodeURIComponent(YANDEX_MAPS_KEY) + "&lang=ru_RU";
    s.onload = () => window.ymaps.ready(resolve);
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

function buildPinElement({ customMarker, slug, count = 0, isNew = false, title = "", highlight = false, label = "" }) {
  const wrap = document.createElement("div");
  wrap.className = "map-pin-wrap";
  if (highlight) wrap.classList.add("map-pin-wrap--match");
  if (title) wrap.title = title;

  const pin = document.createElement("div");
  pin.className = "map-pin";
  if (customMarker) {
    const img = document.createElement("img");
    img.className = "map-pin-custom";
    img.src = asset(customMarker);
    img.alt = "";
    pin.appendChild(img);
  } else {
    const orn = document.createElement("span");
    orn.className = "map-ornament " + (slug === "cheboksary" ? "map-ornament-cheboksary" : "map-ornament-neutral");
    pin.appendChild(orn);
  }
  if (count > 1) {
    const badge = document.createElement("span");
    badge.className = "map-cluster-count";
    badge.textContent = String(count);
    pin.appendChild(badge);
  }
  wrap.appendChild(pin);

  if (isNew && count <= 1) {
    const newEl = document.createElement("span");
    newEl.className = "map-new-badge";
    newEl.textContent = "НОВАЯ";
    wrap.appendChild(newEl);
  }
  if (label && count <= 1) {
    const lbl = document.createElement("span");
    lbl.className = "map-pin-label";
    lbl.textContent = label;
    wrap.appendChild(lbl);
  }
  return wrap;
}

// Compute tight city core center using median of valid coords so suburban outliers don't zoom out too far
function computeInitialCamera(valid, venues, slug, defaultCenter, defaultZoom) {
  if (Array.isArray(defaultCenter) && defaultCenter.length === 2) {
    return { center: [defaultCenter[0], defaultCenter[1]], zoom: defaultZoom || cityDefaultZooms[slug] || 13 };
  }
  const allLon = [...valid.map(x => x.c.lon), ...venues.map(x => x.v.lon)].sort((a, b) => a - b);
  const allLat = [...valid.map(x => x.c.lat), ...venues.map(x => x.v.lat)].sort((a, b) => a - b);
  if (allLon.length) {
    const mid = Math.floor(allLon.length / 2);
    return {
      center: [allLon[mid], allLat[mid]],
      zoom: defaultZoom || cityDefaultZooms[slug] || 13
    };
  }
  return { center: cityDefaultCenters[slug] || [47.2519, 56.1322], zoom: 13 };
}

// Simple zoom-aware spatial grid clustering for ymaps3 HTML markers
function clusterItems(items, zoom) {
  const z = Math.max(10, Math.min(18, Math.round(zoom || 13)));
  if (z >= 17) return items.map(it => ({ items: [it], lon: it.c.lon, lat: it.c.lat }));
  // Approximate grid cell in degrees for ~54px screen radius
  const cellLon = 360 / (256 * Math.pow(2, z)) * 54;
  const cellLat = cellLon * 0.65;
  const buckets = new Map();
  for (const it of items) {
    const gx = Math.floor(it.c.lon / cellLon);
    const gy = Math.floor(it.c.lat / cellLat);
    const key = gx + ":" + gy;
    let b = buckets.get(key);
    if (!b) { b = []; buckets.set(key, b); }
    b.push(it);
  }
  return [...buckets.values()].map(arr => ({
    items: arr,
    lon: arr.reduce((s, x) => s + x.c.lon, 0) / arr.length,
    lat: arr.reduce((s, x) => s + x.c.lat, 0) / arr.length
  }));
}

const _RU_MONTHS_GEN = ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"];
function todayIsoMoscow(now = new Date()) {
  try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Moscow", year: "numeric", month: "2-digit", day: "2-digit" }).format(now); }
  catch { return now.toISOString().slice(0, 10); }
}
function effectivePublishedUntil(place, venue) {
  const rx = /^\d{4}-\d{2}-\d{2}$/;
  const dates = [place && place.publishedUntil, venue && venue.publishedUntil].filter(d => typeof d === "string" && rx.test(d));
  return dates.length ? dates.sort()[0] : "";
}
function isPublishedUntilActive(dateStr, now = new Date()) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return true;
  return todayIsoMoscow(now) < dateStr;
}
function formatPublishedUntilBadge(dateStr, now = new Date()) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return "";
  const start = Date.parse(todayIsoMoscow(now) + "T00:00:00Z");
  const end = Date.parse(dateStr + "T00:00:00Z");
  if (!Number.isFinite(start) || !Number.isFinite(end)) return "";
  const days = Math.round((end - start) / 86400000);
  if (days <= 0) return "";
  const p = dateStr.split("-").map(Number);
  const label = p[2] && p[1] >= 1 && p[1] <= 12 ? p[2] + " " + _RU_MONTHS_GEN[p[1] - 1] : dateStr;
  const m10 = days % 10, m100 = days % 100;
  const unit = m10 === 1 && m100 !== 11 ? "день" : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? "дня" : "дней";
  return "До " + label + " · осталось " + days + " " + unit;
}

function createCityMapController(el, { list, onPick, places, accent, slug, customMarker, defaultCenter, defaultZoom }) {
  const shell = el.closest(".map-shell") || el.parentElement;
  let mode = null; // "v3" | "v21"
  let map = null;
  let currentFiltered = list.map((c, i) => ({ c, i })).filter(({ c }) => Number.isFinite(c.lat) && Number.isFinite(c.lon));
  let showPlaces = true;
  let v3CafeMarkers = [];
  let v3VenueMarkers = [];
  let v21Clusterer = null;
  let v21VenueMarks = [];
  let lastZoom = defaultZoom || cityDefaultZooms[slug] || 13;
  let isSearchActive = false;
  let initialCam = null;
  let focusTimer = null;

  const venues = [];
  for (const place of places || []) {
    if (!place || place.hidden === true || !isPublishedUntilActive(place.publishedUntil)) continue;
    for (const v of place.venues || []) {
      if (v && v.visible !== false && isPublishedUntilActive(effectivePublishedUntil(place, v)) && Number.isFinite(v.lat) && Number.isFinite(v.lon)) {
        venues.push({ v, place });
      }
    }
  }

  const listBox = document.createElement("div");
  listBox.className = "map-cluster-list";
  listBox.hidden = true;
  shell.appendChild(listBox);

 const venueKey = (v, place) => (place.id || "") + ":" + (v.id || "");
  let activeVenueKey = null;
  const syncActiveVenuePin = () => { el.querySelectorAll(".venue-pin-circle").forEach(btn => { btn.classList.toggle("active", !!activeVenueKey && btn.dataset.placeKey === activeVenueKey); }); };
  const venuePopup = document.createElement("section");
  venuePopup.id = "map-place-card";
  venuePopup.className = "map-place-card";
  venuePopup.setAttribute("aria-labelledby", "map-place-title");
  venuePopup.hidden = true;
  shell.appendChild(venuePopup);
  const placeDialog = document.createElement("dialog");
  placeDialog.className = "detail place-dialog place-sheet";
  placeDialog.innerHTML = '<div class="map-place-handle" aria-hidden="true"></div>';
  document.body.appendChild(placeDialog);

  const hidePopups = () => {
    listBox.hidden = true;
    listBox.innerHTML = "";
    venuePopup.hidden = true;
    venuePopup.innerHTML = "";
    if (placeDialog.open) placeDialog.close();
    if (venuePopup.parentElement !== shell) shell.appendChild(venuePopup);
    activeVenueKey = null;
    syncActiveVenuePin();
  };

  const showList = arr => {
    venuePopup.hidden = true;
    listBox.hidden = false;
    listBox.innerHTML =
      '<div class="map-cluster-list-heading"><h3>Заведения: ' + arr.length + '</h3><button type="button" class="cluster-close" aria-label="Закрыть">×</button></div>' +
      "<ul>" + arr.map(({ c, i }) => '<li><button type="button" data-cafe-index="' + i + '">' + esc(c.name || "Кофейня") + "</button></li>").join("") + "</ul>";
  };

  const formatPlaceAddress = (addr, cityName) => { const raw = String(addr || "").trim(); const city = String(cityName || "").trim(); if (!raw || !city) return raw; const prefix = city + ", "; if (raw.toLowerCase().startsWith(prefix.toLowerCase())) { const rest = raw.slice(prefix.length).trim(); return rest ? rest + ", " + city : raw; } return raw; }; const showVenuePopup = (v, place) => {
   listBox.hidden = true;
    const key = venueKey(v, place);
    activeVenueKey = key;
    syncActiveVenuePin();
    const coords = Number.isFinite(v.lat) && Number.isFinite(v.lon) ? v.lat + ", " + v.lon : "";
    const shareUrlObj = new URL(location.href);
    shareUrlObj.searchParams.set("place", key);
    const links = [];
    if (place.telegram) links.push('<a href="' + esc(place.telegram) + '" target="_blank" rel="noopener noreferrer">' + brandIcon("Telegram") + "Telegram</a>");
    if (place.vk) links.push('<a href="' + esc(place.vk) + '" target="_blank" rel="noopener noreferrer">' + brandIcon("VK") + "ВКонтакте</a>");
    if (v.mapUrl) links.push('<a href="' + esc(v.mapUrl) + '" target="_blank" rel="noopener noreferrer">' + svgIcon(UI.pin, 13, 1.8) + "Яндекс Карты</a>");
    venuePopup.innerHTML =
      '<div class="map-place-header"><div class="map-place-heading">' +
      (place.logo ? '<img src="' + esc(asset(place.logo)) + '" width="42" height="42" alt=""/>' : "") +
      '<div><h2 id="map-place-title">' + esc(place.name || v.name || "") + "</h2>" +
      (place.category ? "<p>" + esc(place.category) + "</p>" : "") +
      '</div></div><button type="button" class="map-place-close venue-card-close" aria-label="Закрыть карточку">' + svgIcon(UI.x, 17, 1.6) + "</button></div>" +
      '<div class="map-place-scroll">' +
      (v.name ? "<h3>" + esc(v.name) + "</h3>" : "") +
      (() => { const b = formatPublishedUntilBadge(effectivePublishedUntil(place, v)); return b ? '<p class="map-place-countdown" style="display:inline-flex;align-items:center;gap:6px;margin:4px 0 10px;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600;background:rgba(168,74,50,0.14);color:inherit">' + svgIcon(UI.clock, 14, 1.8) + "<span>" + esc(b) + "</span></p>" : ""; })() +
      (place.description ? '<p class="map-place-description">' + esc(place.description) + "</p>" : "") +
      (v.address ? '<p class="map-place-address">' + svgIcon(UI.pin, 14, 1.8) + "<span>" + esc(formatPlaceAddress(v.address, cityNames[slug] || "")) + "</span></p>" : "") +
      (coords ? '<button type="button" class="copy-coords" data-coords="' + esc(coords) + '">' + svgIcon(UI.copy, 14, 1.8) + "Скопировать координаты</button>" : "") +
      (links.length ? '<div class="map-place-links">' + links.join("") + "</div>" : "") +
      '<button type="button" class="copy-link" data-share-url="' + esc(shareUrlObj.href) + '">' + svgIcon(UI.link, 14, 1.8) + "Скопировать ссылку</button>" +
      "</div>";
    venuePopup.hidden = false;
    if (window.innerWidth < 768) {
      if (venuePopup.parentElement !== placeDialog) placeDialog.appendChild(venuePopup);
      if (!placeDialog.open) placeDialog.showModal();
    } else {
      if (placeDialog.open) placeDialog.close();
      if (venuePopup.parentElement !== shell) shell.appendChild(venuePopup);
    }
  };

  listBox.addEventListener("click", e => {
    if (e.target.closest(".cluster-close")) { hidePopups(); return; }
    const btn = e.target.closest("button[data-cafe-index]");
    if (!btn) return;
    hidePopups();
    if (onPick) onPick(Number(btn.dataset.cafeIndex));
  });
  venuePopup.addEventListener("click", e => {
   if (e.target.closest(".map-place-close, .venue-close")) { hidePopups(); return; }
    const copy = e.target.closest(".copy-coords");
    if (copy) {
      const text = copy.dataset.coords || "";
      const done = () => { copy.innerHTML = svgIcon(UI.copy, 14, 1.8) + "Скопировано"; setTimeout(() => { if (copy.isConnected) copy.innerHTML = svgIcon(UI.copy, 14, 1.8) + "Скопировать координаты"; }, 2000); };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done).catch(done); else done();
      return;
    }
    const copyLink = e.target.closest(".copy-link");
    if (copyLink) {
      const text = copyLink.dataset.shareUrl || location.href;
      const done = () => { copyLink.innerHTML = svgIcon(UI.link, 14, 1.8) + "Скопировано"; setTimeout(() => { if (copyLink.isConnected) copyLink.innerHTML = svgIcon(UI.link, 14, 1.8) + "Скопировать ссылку"; }, 2000); };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done).catch(done); else done();
    }
  });
  placeDialog.addEventListener("click", e => { if (e.target === placeDialog) hidePopups(); });
  placeDialog.addEventListener("cancel", e => { e.preventDefault(); hidePopups(); });

  function renderV3Markers(ymaps3) {
    if (!map) return;
    for (const m of v3CafeMarkers) map.removeChild(m);
    v3CafeMarkers = [];
    const groups = isSearchActive && currentFiltered.length > 0 && currentFiltered.length <= 5 ? currentFiltered.map(it => ({ items: [it], lon: it.c.lon, lat: it.c.lat })) : clusterItems(currentFiltered, map.zoom);
    for (const g of groups) {
      const single = g.items.length === 1 ? g.items[0] : null;
      const elPin = buildPinElement({
        customMarker,
        slug,
        count: g.items.length,
        isNew: !!(single && isCafeNew(single.c)),
        title: single ? (single.c.name || "") : ("Заведений: " + g.items.length),
        highlight: !!(single && isSearchActive && currentFiltered.length <= 5),
        label: single && isSearchActive && currentFiltered.length <= 5 ? (single.c.name || "") : ""
      });
      elPin.addEventListener("click", ev => {
        ev.stopPropagation();
        if (single) {
          hidePopups();
          if (onPick) onPick(single.i);
        } else if ((map.zoom || 13) < 16) {
          hidePopups();
          map.setLocation({ center: [g.lon, g.lat], zoom: Math.min(17, (map.zoom || 13) + 2), duration: 250 });
        } else {
          showList(g.items);
        }
      });
      const marker = new ymaps3.YMapMarker({ coordinates: [g.lon, g.lat], zIndex: 100 }, elPin);
      map.addChild(marker);
      v3CafeMarkers.push(marker);
    }
  }

  function renderV3Venues(ymaps3) {
    if (!map) return;
    for (const m of v3VenueMarkers) map.removeChild(m);
    v3VenueMarkers = [];
    if (!showPlaces) return;
    for (const { v, place } of venues) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "venue-pin-circle";
      btn.dataset.placeKey = venueKey(v, place);
      if (activeVenueKey === btn.dataset.placeKey) btn.classList.add("active");
      btn.title = place.name || v.name || "";
      btn.setAttribute("aria-label", place.name || v.name || "Интересное место");
      const img = document.createElement("img");
      img.src = place.logo ? asset(place.logo) : pinUrl;
      img.alt = "";
      btn.appendChild(img);
      btn.addEventListener("click", ev => {
        ev.stopPropagation();
        showVenuePopup(v, place);
      });
      btn.style.zIndex = "5000";
      const marker = new ymaps3.YMapMarker({ coordinates: [v.lon, v.lat], zIndex: 5000 }, btn);
      map.addChild(marker);
      v3VenueMarkers.push(marker);
    }
  }

  function buildV21Marks(items) {
    return items.map(({ c, i }) => {
      const mark = new ymaps.Placemark(
        [c.lat, c.lon],
        { hintContent: c.name || "", cafeIndex: i, isNew: isCafeNew(c) },
        {
          iconLayout: ymaps.templateLayoutFactory.createClass(
            buildPinElement({ customMarker, slug, isNew: isCafeNew(c), title: c.name || "", highlight: isSearchActive && items.length <= 5, label: isSearchActive && items.length <= 5 ? (c.name || "") : "" }).outerHTML
          ),
          iconShape: { type: "Circle", coordinates: [0, 0], radius: 24 }, zIndex: 100, zIndexHover: 200
        }
      );
      mark.events.add("click", ev => { ev.stopPropagation(); hidePopups(); if (onPick) onPick(i); });
      return mark;
    });
  }

  const ready = loadYmapsV3()
    .then(ymaps3 => {
      mode = "v3";
      const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapListener } = ymaps3;
      const cam = computeInitialCamera(currentFiltered, venues, slug, defaultCenter, defaultZoom);
      initialCam = cam;
      map = new YMap(el, { location: { center: cam.center, zoom: cam.zoom }, behaviors: ["drag", "pinchZoom", "dblClick"] });
      map.addChild(new YMapDefaultSchemeLayer({}));
      map.addChild(new YMapDefaultFeaturesLayer({}));
      map.addChild(
        new YMapListener({
          layer: "any",
          onClick: hidePopups,
          onUpdate: ({ location }) => {
            const z = Math.round((location?.zoom || 13) * 2) / 2;
            if (Math.abs(z - lastZoom) >= 0.5) {
              lastZoom = z;
              renderV3Markers(ymaps3);
            renderV3Venues(ymaps3);
            }
          }
        })
      );
      lastZoom = cam.zoom;
      renderV3Markers(ymaps3);
      renderV3Venues(ymaps3);
    })
    .catch(() =>
      loadYmaps21()
        .then(() => {
          mode = "v21";
          const cam = computeInitialCamera(currentFiltered, venues, slug, defaultCenter, defaultZoom);
      initialCam = cam;
          map = new ymaps.Map(
            el,
            { center: [cam.center[1], cam.center[0]], zoom: cam.zoom, controls: [] },
            { suppressMapOpenBlock: false }
          );
          map.behaviors.disable("scrollZoom");
          const ClusterLayout = ymaps.templateLayoutFactory.createClass(
            '<div class="map-pin-wrap"><div class="map-pin">' +
              (customMarker
                ? '<img class="map-pin-custom" src="' + esc(asset(customMarker)) + '" alt=""/>'
                : '<span class="map-ornament ' + (slug === "cheboksary" ? "map-ornament-cheboksary" : "map-ornament-neutral") + '"></span>') +
              '<span class="map-cluster-count"></span></div></div>',
            {
              build: function () {
                ClusterLayout.superclass.build.call(this);
                const geos = this.getData().properties.get("geoObjects");
                const badge = this.getElement().querySelector(".map-cluster-count");
                if (badge) badge.textContent = geos ? geos.length : "";
              }
            }
          );
          v21Clusterer = new ymaps.Clusterer({
            clusterIconLayout: ClusterLayout,
            clusterIconShape: { type: "Circle", coordinates: [0, 0], radius: 24 },
            clusterDisableClickZoom: true,
            gridSize: 64,
            groupByCoordinates: false, clusterZIndex: 150
          });
          v21Clusterer.events.add("click", e => {
            const target = e.get("target");
            if (!target.getGeoObjects) return;
            e.preventDefault?.();
            const objects = target.getGeoObjects();
            const bounds = target.getBounds && target.getBounds();
            if (bounds && map.getZoom() < 16) {
              hidePopups();
              map.setBounds(bounds, { checkZoomRange: true, zoomMargin: 48, duration: 200 });
              return;
            }
            showList(objects.map(o => ({ i: o.properties.get("cafeIndex"), c: { name: o.properties.get("hintContent") } })));
          });
          v21Clusterer.add(buildV21Marks(currentFiltered));
          map.geoObjects.add(v21Clusterer);
          map.events.add("click", hidePopups);

          v21VenueMarks = venues.map(({ v, place }) => {
            const href = place.logo ? asset(place.logo) : pinUrl;
            const layout = ymaps.templateLayoutFactory.createClass(
              '<button type="button" class="venue-pin-circle"  data-place-key="' + esc(venueKey(v, place)) +  '"aria-label="' + esc(place.name || v.name || "") + '"><img src="' + esc(href) + '" alt=""/></button>'
            );
            const mark = new ymaps.Placemark([v.lat, v.lon], { hintContent: place.name || v.name || "" }, {
              iconLayout: layout,
              iconShape: { type: "Circle", coordinates: [0, 0], radius: 21 }, zIndex: 5000, zIndexHover: 6000, zIndexActive: 6000
            });
            mark.events.add("click", ev => { ev.stopPropagation(); showVenuePopup(v, place); });
            map.geoObjects.add(mark);
            return mark;
          });
        })
        .catch(() => {
          el.innerHTML = '<div class="map-unavailable">Не удалось загрузить карту.</div>';
        })
    );

  return {
    focusCoords(lat, lon, zoom = 14) {
      ready.then(() => {
        if (!map) return;
        if (mode === "v3") map.setLocation({ center: [lon, lat], zoom, duration: 350 });
        else if (mode === "v21") map.setCenter([lat, lon], zoom, { duration: 350 });
      });
    },
    resetCamera() {
      ready.then(() => {
        if (!map || !initialCam) return;
        hidePopups();
        if (mode === "v3") map.setLocation({ center: initialCam.center, zoom: initialCam.zoom, duration: 350 });
        else if (mode === "v21") map.setCenter([initialCam.center[1], initialCam.center[0]], initialCam.zoom, { duration: 350 });
      });
    },
    openPlace(key) {
      const found = venues.find(({ v, place }) => venueKey(v, place) === key);
      if (!found) return false;
      showVenuePopup(found.v, found.place);
      ready.then(() => { if (map && mode === "v3") map.setLocation({ center: [found.v.lon, found.v.lat], zoom: 16, duration: 250 }); else if (map && mode === "v21") { map.container.fitToViewport(); map.setCenter([found.v.lat, found.v.lon], 16, { duration: 250 }); } syncActiveVenuePin(); });
      return true;
    },
    update(filteredItems, opts = {}) {
      const wasSearch = isSearchActive;
      isSearchActive = Boolean(opts && opts.hasQuery);
      if (el) el.classList.toggle("map-searching", isSearchActive);
      currentFiltered = filteredItems.filter(({ c }) => Number.isFinite(c.lat) && Number.isFinite(c.lon));
      ready.then(() => {
        if (!map) return;
        hidePopups();
        if (mode === "v3" && window.ymaps3) { renderV3Markers(window.ymaps3); renderV3Venues(window.ymaps3); }
        else if (mode === "v21" && v21Clusterer) {
          v21Clusterer.removeAll();
          v21Clusterer.add(buildV21Marks(currentFiltered));
        }
        clearTimeout(focusTimer);
        focusTimer = setTimeout(() => {
          if (!map) return;
          if (isSearchActive && currentFiltered.length === 1) {
            const c = currentFiltered[0].c;
            if (mode === "v3") map.setLocation({ center: [c.lon, c.lat], zoom: 15, duration: 300 });
            else if (mode === "v21") { map.container.fitToViewport(); map.setCenter([c.lat, c.lon], 15, { duration: 300 }); }
          } else if (isSearchActive && currentFiltered.length > 1) {
            let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
            currentFiltered.forEach(({ c }) => {
              if (c.lon < minLon) minLon = c.lon;
              if (c.lon > maxLon) maxLon = c.lon;
              if (c.lat < minLat) minLat = c.lat;
              if (c.lat > maxLat) maxLat = c.lat;
            });
            if (maxLon - minLon < 0.002 && maxLat - minLat < 0.002) {
              const midLon = (minLon + maxLon) / 2;
              const midLat = (minLat + maxLat) / 2;
              if (mode === "v3") map.setLocation({ center: [midLon, midLat], zoom: 15, duration: 300 });
              else if (mode === "v21") { map.container.fitToViewport(); map.setCenter([midLat, midLon], 15, { duration: 300 }); }
            } else if (mode === "v3") {
              const padLon = Math.max((maxLon - minLon) * 0.22, 0.004);
              const padLat = Math.max((maxLat - minLat) * 0.22, 0.003);
              map.setLocation({ bounds: [[minLon - padLon, minLat - padLat], [maxLon + padLon, maxLat + padLat]], duration: 300 });
            } else if (mode === "v21") {
              map.setBounds([[minLat, minLon], [maxLat, maxLon]], { checkZoomRange: true, zoomMargin: 56, duration: 300 });
            }
          } else if (!isSearchActive && wasSearch && initialCam) {
            if (mode === "v3") map.setLocation({ center: initialCam.center, zoom: initialCam.zoom, duration: 300 });
            else if (mode === "v21") { map.container.fitToViewport(); map.setCenter([initialCam.center[1], initialCam.center[0]], initialCam.zoom, { duration: 300 }); }
          }
        }, 200);
      });
    },
    togglePlaces(on) {
      showPlaces = on;
      ready.then(() => {
        if (!map) return;
        if (mode === "v3" && window.ymaps3) renderV3Venues(window.ymaps3);
        else if (mode === "v21") {
          for (const m of v21VenueMarks) {
            if (showPlaces) map.geoObjects.add(m);
            else map.geoObjects.remove(m);
          }
        }
      });
    },
    focusCafe(cafe) {
      ready.then(() => {
        if (!map || !Number.isFinite(cafe.lat) || !Number.isFinite(cafe.lon)) return;
        if (mode === "v3") map.setLocation({ center: [cafe.lon, cafe.lat], zoom: 16, duration: 250 });
        else if (mode === "v21") { map.container.fitToViewport(); map.setCenter([cafe.lat, cafe.lon], 16, { duration: 250 }); }
      });
    },
    resize() {
      ready.then(() => {
        if (!map) return;
        if (mode === "v21") map.container.fitToViewport();
      });
    }
  };
}

function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b[1] - a[1]) * Math.PI) / 180;
  const dLon = ((b[0] - a[0]) * Math.PI) / 180;
  const la1 = (a[1] * Math.PI) / 180;
  const la2 = (b[1] * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function extractWalkPathCoords(entry, stops) {
  if (entry.path && Array.isArray(entry.path.line) && entry.path.line.length > 1) return entry.path.line;
  if (Array.isArray(entry.path) && entry.path.length > 1) return entry.path;
  return stops.map(s => s.coordinates).filter(c => Array.isArray(c) && c.length === 2);
}

function computeWalkBounds(coords) {
  let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
  coords.forEach(c => {
    if (!Array.isArray(c) || c.length < 2) return;
    const lon = Number(c[0]), lat = Number(c[1]);
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) return;
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  });
  if (!Number.isFinite(minLon)) return null;
  const dLon = Math.max(0.002, (maxLon - minLon) * 0.16);
  const dLat = Math.max(0.0016, (maxLat - minLat) * 0.22);
  return [[minLon - dLon, minLat - dLat], [maxLon + dLon, maxLat + dLat]];
}

function walkDistanceLabel(entry) {
  const walk = entry.walk || entry;
  if (typeof walk.distance === "string" && walk.distance.trim()) return walk.distance.trim();
  if (typeof walk.distanceKm === "number" && walk.distanceKm > 0) return walk.distanceKm.toFixed(1).replace(".", ",") + " км";
  if (typeof entry.distance === "string" && entry.distance.trim()) return entry.distance.trim();
  if (entry.path && Array.isArray(entry.path.legs) && entry.path.legs.length) {
    const meters = entry.path.legs.reduce((sum, leg) => sum + (Number(leg?.meters) || 0), 0);
    if (meters > 0) return (meters / 1000).toFixed(1).replace(".", ",") + " км";
  }
  const stopCoords = (walk.stops || entry.stops || []).map(s => s.coordinates).filter(c => Array.isArray(c) && c.length === 2);
  const pathPts = extractWalkPathCoords(entry, walk.stops || entry.stops || []);
  const pts = pathPts.length > stopCoords.length ? pathPts : stopCoords;
  if (pts.length < 2) return "";
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += haversineKm(pts[i - 1], pts[i]);
  if (!Number.isFinite(total) || total <= 0) return "";
  return total.toFixed(1).replace(".", ",") + " км пешком";
}

function walkPhotoCaptionHtml(photo) {
  if (!photo || typeof photo !== "object") return "";
  const parts = [];
  const credit = photo.credit || photo.author || photo.attribution || "";
  if (credit) parts.push(esc(credit));
  const licenseUrl = photo.licenseUrl || photo.attributionUrl || photo.sourceUrl || ""; if (photo.license) parts.push(licenseUrl ? '<a href="' + esc(licenseUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(photo.license) + "</a>" : esc(photo.license));
  if (photo.changes || photo.modifications) parts.push(esc(photo.changes || photo.modifications));
  if (!photo.license && licenseUrl) {
    parts.push('<a href="' + esc(licenseUrl) + '" target="_blank" rel="noopener noreferrer">Лицензия</a>');
  }
  if (!parts.length) return "";
  return "<figcaption>" + parts.join(" · ") + "</figcaption>";
}

function walkLegMinutes(entry, stops, idx) {
  const leg = entry?.path?.legs?.[idx];
  if (leg) {
    if (Number.isFinite(Number(leg.minutes)) && Number(leg.minutes) > 0) return Math.round(Number(leg.minutes));
    if (Number.isFinite(Number(leg.durationMinutes)) && Number(leg.durationMinutes) > 0) return Math.round(Number(leg.durationMinutes));
    if (Number.isFinite(Number(leg.seconds)) && Number(leg.seconds) > 0) return Math.max(1, Math.round(Number(leg.seconds) / 60));
    if (Number.isFinite(Number(leg.meters)) && Number(leg.meters) > 0) return Math.max(1, Math.round(Number(leg.meters) / 76));
  }
  const a = stops[idx]?.coordinates;
  const b = stops[idx + 1]?.coordinates;
  if (Array.isArray(a) && a.length === 2 && Array.isArray(b) && b.length === 2) {
    const km = haversineKm(a, b);
    if (Number.isFinite(km) && km > 0) return Math.max(1, Math.round((km / 4.4) * 60));
  }
  return 0;
}

function walkCafeMarkerSrc(data, slug) {
  const custom = data?.artwork?.marker;
  if (custom) return asset(custom);
  if (slug === "cheboksary") return new URL("assets/coffee-ornament-pin.webp", ROOT).href;
  if (slug === "saratov") return SARATOV_MARKER_FALLBACK;
  return new URL("assets/coffee-marker-neutral.svg", ROOT).href;
}

function initWalkMap(el, entry, accent, opts = {}) {
  const walk = entry.walk || entry;
  const stops = (Array.isArray(entry.stops) && entry.stops.length ? entry.stops : walk.stops) || [];
  const cafeById = opts.cafeById || null;
  const cafeMarkerSrc = opts.cafeMarkerSrc || "";
  const pathCoords = extractWalkPathCoords(entry, stops);
  const stopPts = stops
    .map((s, idx) => {
      const linked = s.cafeId && cafeById ? cafeById.get(s.cafeId) : null;
      const lon = Array.isArray(s.coordinates) ? Number(s.coordinates[0]) : (linked ? Number(linked.lon) : NaN);
      const lat = Array.isArray(s.coordinates) ? Number(s.coordinates[1]) : (linked ? Number(linked.lat) : NaN);
      return {
        idx: idx + 1,
        name: s.name || linked?.name || (s.type === "cafe" ? "Кофейня" : "Достопримечательность " + (idx + 1)),
        lon,
        lat,
        isCafe: s.type === "cafe"
      };
    })
    .filter(pt => Number.isFinite(pt.lon) && Number.isFinite(pt.lat));
  if (!pathCoords.length && !stopPts.length) { el.closest(".walk-section")?.remove(); return; }

  const allCoords = [...pathCoords, ...stopPts.map(pt => [pt.lon, pt.lat])];
  const bounds = computeWalkBounds(allCoords);
  const resetBtn = opts.resetBtn || null;
  const pickerEl = opts.pickerEl || null;
  let focusStop = null;
  let resetView = null;

  const setActivePicker = idx => {
    if (!pickerEl) return;
    pickerEl.querySelectorAll("button[data-stop-idx]").forEach(btn => {
      btn.setAttribute("aria-pressed", String(Number(btn.dataset.stopIdx) === idx));
    });
  };

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      setActivePicker(0);
      if (resetView) resetView();
    });
  }
  if (pickerEl) {
    pickerEl.addEventListener("click", e => {
      const btn = e.target.closest("button[data-stop-idx]");
      if (!btn) return;
      const idx = Number(btn.dataset.stopIdx);
      setActivePicker(idx);
      if (focusStop) focusStop(idx);
    });
  }

  loadYmapsV3()
    .then(ymaps3 => {
      const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapMarker, YMapFeature } = ymaps3;
      const center = stopPts.length ? [stopPts[0].lon, stopPts[0].lat] : pathCoords[0];
      const initLoc = bounds ? { bounds } : { center, zoom: 14 };
      const map = new YMap(el, { location: initLoc, behaviors: ["drag", "pinchZoom", "dblClick"] });
      map.addChild(new YMapDefaultSchemeLayer({}));
      map.addChild(new YMapDefaultFeaturesLayer({}));
      if (pathCoords.length > 1) {
        map.addChild(new YMapFeature({
          geometry: { type: "LineString", coordinates: pathCoords },
          style: { stroke: [{ color: accent || "#562510", width: 4, opacity: 0.85 }] }
        }));
      }
      stopPts.forEach(pt => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "walk-map-pin" + (pt.isCafe ? " cafe" + (cafeMarkerSrc ? " has-icon" : "") : "");
        btn.title = pt.name;
        btn.setAttribute("aria-label", pt.idx + ". " + pt.name);
        btn.innerHTML = pt.isCafe && cafeMarkerSrc
          ? '<span><img src="' + esc(cafeMarkerSrc) + '" alt=""/></span>'
          : "<span>" + pt.idx + "</span>";
        btn.addEventListener("click", () => {
          setActivePicker(pt.idx);
          map.update({ location: { center: [pt.lon, pt.lat], zoom: 16, duration: 300 } });
        });
        map.addChild(new YMapMarker({ coordinates: [pt.lon, pt.lat] }, btn));
      });
      resetView = () => map.update({ location: bounds ? { bounds, duration: 300 } : { center, zoom: 14, duration: 300 } });
      focusStop = idx => {
        const pt = stopPts.find(p => p.idx === idx);
        if (pt) map.update({ location: { center: [pt.lon, pt.lat], zoom: 16, duration: 300 } });
      };
    })
    .catch(() =>
      loadYmaps21()
        .then(() => {
          const pts21 = pathCoords.map(p => [p[1], p[0]]);
          const map = new ymaps.Map(el, { center: pts21[0], zoom: 14, controls: [] });
          map.behaviors.disable("scrollZoom");
          if (pts21.length > 1) {
            map.geoObjects.add(new ymaps.Polyline(pts21, {}, { strokeColor: accent || "#562510", strokeWidth: 4, strokeOpacity: 0.85 }));
          }
          stopPts.forEach(pt => {
            map.geoObjects.add(new ymaps.Placemark([pt.lat, pt.lon], { iconContent: String(pt.idx), hintContent: pt.name }, { preset: pt.isCafe ? "islands#redCircleIcon" : "islands#brownCircleIcon" }));
          });
          if (pts21.length > 1) map.setBounds(ymaps.util.bounds.fromPoints(pts21), { checkZoomRange: true, zoomMargin: 36 });
          resetView = () => {
            if (pts21.length > 1) map.setBounds(ymaps.util.bounds.fromPoints(pts21), { checkZoomRange: true, zoomMargin: 36 });
          };
          focusStop = idx => {
            const pt = stopPts.find(p => p.idx === idx);
            if (pt) map.setCenter([pt.lat, pt.lon], 16);
          };
        })
        .catch(() => { el.innerHTML = '<div class="map-unavailable">Не удалось загрузить карту маршрута.</div>'; })
    );
}

function renderRoutes(data, slug, extra, journalOn) {
  const cityName = data.city?.name || cityNames[slug] || slug;
  document.title = "Маршруты: " + cityName + " — Придём"; const cityPrep = cityPrepositional[slug] || cityName;
  const accent = data.design?.local?.values?.colors?.accent || data.city?.color || cityColors[slug] || "#562510";
  const entries = (data.walks || []).filter(w => {
    const walk = w.walk || w;
    return walk && walk.title && walk.status !== "draft";
  });
  const cityCafes = cafes(data);
  const cafeById = new Map(cityCafes.map(c => [c.id, c]));

  if (extra) {
    const entry = entries.find(w => (w.walk || w).slug === extra);
    if (!entry) { location.replace(new URL(slug + "/routes/", ROOT).href); return; }
    const walk = entry.walk || entry;
    const stops = (Array.isArray(entry.stops) && entry.stops.length ? entry.stops : walk.stops) || [];
    const cafeMarkerSrc = walkCafeMarkerSrc(data, slug);
    document.title = walk.title + " — " + cityName + " — Придём"; const cafeStopsCount = stops.filter(s => s.type === "cafe").length;
    const dist = walkDistanceLabel(entry);
    const summaryText = walk.description || walk.summary || "";
    const summaryNote = walk.note || walk.pace || walk.difficulty || walk.mood || "Лёгкая городская прогулка";
    const year = new Date().getFullYear();

    const stopsHtml = stops.map((s, idx) => {
      const linkedCafe = s.cafeId ? cafeById.get(s.cafeId) : null;
      const stopTitle = s.name || linkedCafe?.name || (s.type === "cafe" ? "Кофейня" : "Остановка " + (idx + 1));
      const stopAddress = s.address || linkedCafe?.address || "";
      const cafeHref = linkedCafe ? new URL(slug + "/?coffee=" + encodeURIComponent(linkedCafe.id), ROOT).href : "";
      const numLabel = String(idx + 1).padStart(2, "0");
      const fitAttr = (s.photo?.fit === "contain" || /gorodskie-parki-flora/i.test(s.photo?.src || "")) ? ' data-fit="contain"' : "";

      let legHtml = "";
      if (idx < stops.length - 1) {
        const nextStop = stops[idx + 1];
        const mins = walkLegMinutes(entry, stops, idx);
        const nextCoords = Array.isArray(nextStop?.coordinates) && nextStop.coordinates.length === 2 ? nextStop.coordinates : null;
        const nextUrl = nextCoords
          ? "https://yandex.ru/maps/?rtext=~" + encodeURIComponent(nextCoords[1] + "," + nextCoords[0]) + "&rtt=pd"
          : "";
        if (mins || nextUrl) {
          legHtml =
            '<div class="walk-leg">' +
              (mins ? "<span>≈ " + mins + " мин пешком</span>" : "") +
              (nextUrl ? '<a href="' + esc(nextUrl) + '" target="_blank" rel="noopener noreferrer">Следующая остановка ↗</a>' : "") +
            "</div>";
        }
      }

      return (
        '<li class="walk-stop-item">' +
          '<div class="walk-stop">' +
            '<span class="walk-stop-number' + (s.type === "cafe" ? " cafe" : "") + '">' + numLabel + "</span>" +
            '<div class="walk-stop-body">' +
              '<div class="walk-stop-meta">' +
                (s.type === "cafe" ? "<span>Кофейня</span>" : "<span>Достопримечательность</span>") +
                (s.visit ? '<span class="walk-visit-time">' + svgIcon(UI.clock, 14, 1.8) + " " + esc(s.visit) + "</span>" : "") +
              "</div>" +
              "<h3>" + esc(stopTitle) + "</h3>" +
              (stopAddress ? '<p class="walk-address">' + esc(stopAddress) + "</p>" : "") +
              (s.description ? "<p>" + esc(s.description) + "</p>" : "") +
              (cafeHref ? '<a class="walk-text-link" href="' + esc(cafeHref) + '">Подробнее о кофейне</a>' : "") +
            "</div>" +
            ((() => {
              const photoSrc = s.photo?.src || (s.type === "cafe" ? linkedCafe?.photos?.[0] : "") || "";
              return photoSrc
                ? '<figure class="walk-photo"><div class="walk-photo-frame"><img src="' + esc(asset(photoSrc)) + '" alt="' + esc(s.photo?.alt || stopTitle) + '" loading="lazy"' + fitAttr + "/></div>" + walkPhotoCaptionHtml(s.photo) + "</figure>"
                : "<div></div>";
            })()) +
          "</div>" +
          legHtml +
        "</li>"
      );
    }).join("");

    const pickerBtnsHtml = stops.map((s, idx) =>
      '<button type="button" data-stop-idx="' + (idx + 1) + '" aria-pressed="false" title="' + esc(s.name || ("Остановка " + (idx + 1))) + '">' + (idx + 1) + "</button>"
    ).join("");

    appRoot.innerHTML =
      '<div data-visual-scope="' + esc(slug) + '" style="display:contents">' +
      cityHeaderHtml(slug, cityName, { page: "routes", journal: journalOn }) +
      '<main class="walks-main">' +
        '<a class="walk-back" href="' + esc(new URL(slug + "/routes/", ROOT).href) + '">' + svgIcon(UI.arrowLeft, 18, 2) + " Все маршруты</a>" +
        '<div class="walk-hero">' +
          (walk.cover?.src
            ? '<figure class="walk-photo"><div class="walk-photo-frame"><img alt="Обложка маршрута «' + esc(walk.title) + '»" loading="eager" class="pridem-photo" src="' + esc(asset(walk.cover.src)) + '"/></div>' + walkPhotoCaptionHtml(walk.cover) + "</figure>"
            : "") +
          '<div class="walk-hero-body">' +
            '<div class="walk-city">' + esc(cityName) + "</div>" +
            "<h1>" + esc(walk.title) + "</h1>" +
            (walk.subtitle ? '<p class="walk-subtitle">' + esc(walk.subtitle) + "</p>" : "") +
            '<ul class="walk-details">' +
              (walk.duration ? "<li>" + svgIcon(UI.clock, 18, 2) + esc(walk.duration) + "</li>" : "") +
              (dist ? "<li>" + svgIcon(UI.feet, 18, 2) + esc(dist) + "</li>" : "") +
              (cafeStopsCount ? "<li>" + svgIcon(UI.coffee, 18, 2) + cafeStopsCount + " " + pluralRu(cafeStopsCount, "кофейня", "кофейни", "кофеен") + "</li>" : "") +
              (stops.length ? "<li>" + svgIcon(UI.pin, 18, 2) + stops.length + " " + pluralRu(stops.length, "остановка", "остановки", "остановок") + "</li>" : "") +
            "</ul>" +
            ((() => { const pts = stops.map(s => { const linkedCafe = s?.cafeId ? cafeById.get(s.cafeId) : null; if (Array.isArray(s?.coordinates) && s.coordinates.length === 2) { const lo = Number(s.coordinates[0]), la = Number(s.coordinates[1]); return Number.isFinite(la) && Number.isFinite(lo) ? la + "," + lo : null; } if (Array.isArray(s?.coords) && s.coords.length === 2) { const la = Number(s.coords[0]), lo = Number(s.coords[1]); return Number.isFinite(la) && Number.isFinite(lo) ? la + "," + lo : null; } if (Number.isFinite(Number(s?.lat)) && Number.isFinite(Number(s?.lng ?? s?.lon))) { return Number(s.lat) + "," + Number(s.lng ?? s.lon); } if (linkedCafe) { if (Array.isArray(linkedCafe.coordinates) && linkedCafe.coordinates.length === 2) { const lo = Number(linkedCafe.coordinates[0]), la = Number(linkedCafe.coordinates[1]); return Number.isFinite(la) && Number.isFinite(lo) ? la + "," + lo : null; } if (Array.isArray(linkedCafe.coords) && linkedCafe.coords.length === 2) { const la = Number(linkedCafe.coords[0]), lo = Number(linkedCafe.coords[1]); return Number.isFinite(la) && Number.isFinite(lo) ? la + "," + lo : null; } const la = Number(linkedCafe.lat), lo = Number(linkedCafe.lng ?? linkedCafe.lon); if (Number.isFinite(la) && Number.isFinite(lo)) return la + "," + lo; } return null; }).filter(Boolean); return pts.length >= 2 ? '<a class="primary walk-button" href="' + esc("https://yandex.ru/maps/?rtext=" + pts.join("~") + "&rtt=pd") + '" target="_blank" rel="noopener noreferrer">Начать прогулку</a>' : '<a class="primary walk-button" href="#walk-stops">Начать прогулку</a>'; })()) +
          "</div>" +
        "</div>" +
        (summaryText
          ? '<section class="walk-summary"><p>' + esc(summaryText) + "</p>" + (summaryNote ? "<span>" + esc(summaryNote) + "</span>" : "") + "</section>"
          : "") +
        '<section class="walk-section">' +
          "<h2>Маршрут на карте</h2>" +
          '<div class="walk-map">' +
            '<div class="walk-map-stage"><div id="walk-map" class="walk-map-canvas" role="region" aria-label="Карта маршрута"></div></div>' +
            '<div class="walk-map-tools">' +
              '<button type="button" class="walk-map-reset" id="walk-map-reset">Весь маршрут</button>' +
              '<p class="walk-map-source">Пешеходный путь рассчитан по данным OpenStreetMap</p>' +
            "</div>" +
            '<div class="walk-map-legend">' +
              '<span><i class="cafe has-icon"><img src="' + esc(cafeMarkerSrc) + '" alt=""/></i>Кофейни</span>' +
              '<span><i class="sight"></i>Достопримечательности</span>' +
              '<div class="walk-map-picker" id="walk-map-picker">' + pickerBtnsHtml + "</div>" +
            "</div>" +
          "</div>" +
        "</section>" +
        '<section class="walk-section" id="walk-stops">' +
          "<h2>Остановки по пути</h2>" +
          '<ol class="walk-stops">' + stopsHtml + "</ol>" +
        "</section>" +
      "</main>" +
      '<footer class="walks-footer">' +
        "<span>Придём · " + esc(cityName) + " · " + year + "</span>" +
        '<a href="' + esc(new URL(slug + "/", ROOT).href) + '">Карта кофеен</a>' +
      "</footer>" +
      "</div>";

    bindNavEvents();
    const mapEl = document.getElementById("walk-map");
    if (mapEl) {
      initWalkMap(mapEl, entry, accent, {
        resetBtn: document.getElementById("walk-map-reset"),
        pickerEl: document.getElementById("walk-map-picker"),
        cafeById,
        cafeMarkerSrc
      });
    }
    return;
  }

  appRoot.innerHTML =
    '<div data-visual-scope="' + esc(slug) + '" style="display:contents">' +
    cityHeaderHtml(slug, cityName, { page: "routes", journal: journalOn }) +
    '<main class="walks-main">' +
      '<div class="walks-intro">' +
        "<h1>Маршруты по " + esc(cityPrep) + "</h1>" +
        "<p>Открой город через кофе, атмосферные улицы и любимые места</p>" +
      "</div>" +
      (entries.length
        ? '<div class="walks-list">' +
            entries.map(entry => {
              const w = entry.walk || entry;
              const stops = (Array.isArray(entry.stops) && entry.stops.length ? entry.stops : w.stops) || [];
              const cafeCount = stops.filter(s => s.type === "cafe").length;
              const dist = walkDistanceLabel(entry);
              return (
                '<article class="walk-card">' +
                  '<figure class="walk-photo"><div class="walk-photo-frame">' +
                    (w.cover?.src ? '<img alt="Обложка маршрута «' + esc(w.title) + '»" loading="lazy" class="pridem-photo" src="' + esc(asset(w.cover.src)) + '"/>' : "") +
                  "</div></figure>" +
                  '<div class="walk-card-body">' +
                    "<h2>" + esc(w.title) + "</h2>" +
                    (w.description ? '<p class="walk-card-description">' + esc(w.description) + "</p>" : "") +
                    (w.subtitle ? '<p class="walk-card-summary">' + esc(w.subtitle) + "</p>" : "") +
                    '<ul class="walk-details">' +
                      (w.duration ? "<li>" + svgIcon(UI.clock, 18, 2) + esc(w.duration) + "</li>" : "") +
                      (dist ? "<li>" + svgIcon(UI.feet, 18, 2) + esc(dist) + "</li>" : "") +
                      (cafeCount ? "<li>" + svgIcon(UI.coffee, 18, 2) + cafeCount + " " + pluralRu(cafeCount, "кофейня", "кофейни", "кофеен") + "</li>" : "") +
                      (stops.length ? '<li class="walk-details-mobile">' + svgIcon(UI.pin, 18, 2) + stops.length + " " + pluralRu(stops.length, "остановка", "остановки", "остановок") + "</li>" : "") +
                    "</ul>" +
                    '<a class="primary walk-button" href="' + esc(new URL(slug + "/routes/" + encodeURIComponent(w.slug) + "/", ROOT).href) + '">Посмотреть маршрут ' + svgIcon(UI.arrowRight, 18, 2) + "</a>" +
                  "</div>" +
                "</article>"
              );
            }).join("") +
          "</div>"
        : '<p class="empty">Маршруты этого города ещё готовятся.</p>') +
    "</main>" +
    guideFooterHtml({ city: cityName }) +
    "</div>";

  bindNavEvents();
}

function estimateReadMinutes(art) {
  if (Number(art.readMinutes) > 0) return Number(art.readMinutes);
  const words = (art.blocks || [])
    .map(b => (b.runs || []).map(r => r.text || "").join(" "))
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

const JOURNAL_COVERS = {"kubanskie-vkusy": "<svg class=\"news-cover\" viewBox=\"0 0 720 320\" role=\"img\" aria-label=\"Редакционная иллюстрация: Кубанский кофе: от айвы до щавеля\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"720\" height=\"320\" fill=\"#e5bd79\"></rect><circle cx=\"360\" cy=\"160\" r=\"145\" fill=\"#fff0d6\" opacity=\".35\"></circle><path d=\"M40 32h640v256H40z\" fill=\"none\" stroke=\"#563526\" opacity=\".25\"></path><circle cx=\"238\" cy=\"158\" r=\"63\" fill=\"#d89a39\"></circle><path d=\"M238 95q-8-35 42-49q-8 39-42 49\" fill=\"#62734b\"></path><circle cx=\"418\" cy=\"186\" r=\"48\" fill=\"#9b413e\"></circle><circle cx=\"465\" cy=\"152\" r=\"35\" fill=\"#b5504b\"></circle><path d=\"M418 138q0-60 47-79M465 117q8-30 30-42\" fill=\"none\" stroke=\"#62734b\" stroke-width=\"7\"></path><text x=\"54\" y=\"276\" fill=\"#563526\" font-size=\"11\" font-weight=\"600\" letter-spacing=\"2\">ПРИДЁМ · КРАСНОДАР</text></svg>", "neobychnye-napitki": "<svg class=\"news-cover\" viewBox=\"0 0 720 320\" role=\"img\" aria-label=\"Редакционная иллюстрация: Самые необычные авторские напитки Краснодара\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"720\" height=\"320\" fill=\"#dfa16e\"></rect><circle cx=\"360\" cy=\"160\" r=\"145\" fill=\"#fff0d6\" opacity=\".35\"></circle><path d=\"M40 32h640v256H40z\" fill=\"none\" stroke=\"#563526\" opacity=\".25\"></path><ellipse cx=\"360\" cy=\"180\" rx=\"125\" ry=\"78\" fill=\"#c56c32\"></ellipse><ellipse cx=\"360\" cy=\"180\" rx=\"62\" ry=\"78\" fill=\"#e38d45\"></ellipse><ellipse cx=\"360\" cy=\"112\" rx=\"91\" ry=\"28\" fill=\"#fff0d6\"></ellipse><ellipse cx=\"360\" cy=\"114\" rx=\"67\" ry=\"18\" fill=\"#8e532e\"></ellipse><path d=\"M353 86q-24-25 8-46\" fill=\"none\" stroke=\"#563526\" stroke-width=\"5\" stroke-linecap=\"round\"></path><text x=\"54\" y=\"276\" fill=\"#563526\" font-size=\"11\" font-weight=\"600\" letter-spacing=\"2\">ПРИДЁМ · КРАСНОДАР</text></svg>", "hodzicha": "<svg class=\"news-cover\" viewBox=\"0 0 720 320\" role=\"img\" aria-label=\"Редакционная иллюстрация: Ходзича — новая альтернатива матче\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"720\" height=\"320\" fill=\"#a8b18c\"></rect><circle cx=\"360\" cy=\"160\" r=\"145\" fill=\"#fff0d6\" opacity=\".35\"></circle><path d=\"M40 32h640v256H40z\" fill=\"none\" stroke=\"#563526\" opacity=\".25\"></path><path d=\"M235 126h250l-27 90q-13 42-98 42t-98-42z\" fill=\"#f3e5cc\" stroke=\"#563526\" stroke-width=\"3\"></path><ellipse cx=\"360\" cy=\"126\" rx=\"125\" ry=\"30\" fill=\"#855d3f\"></ellipse><path d=\"M330 127q35-40 70 0q-35 35-70 0\" fill=\"#dfc6a1\"></path><path d=\"M480 65q40-43 92-26q-20 47-92 26M478 65q-13-41-55-40q10 40 55 40\" fill=\"#64734a\"></path><text x=\"54\" y=\"276\" fill=\"#563526\" font-size=\"11\" font-weight=\"600\" letter-spacing=\"2\">ПРИДЁМ · КРАСНОДАР</text></svg>", "vkus-detstva": "<svg class=\"news-cover\" viewBox=\"0 0 720 320\" role=\"img\" aria-label=\"Редакционная иллюстрация: Кофе со вкусом детства\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"720\" height=\"320\" fill=\"#e7c7a1\"></rect><circle cx=\"360\" cy=\"160\" r=\"145\" fill=\"#fff0d6\" opacity=\".35\"></circle><path d=\"M40 32h640v256H40z\" fill=\"none\" stroke=\"#563526\" opacity=\".25\"></path><circle cx=\"265\" cy=\"190\" r=\"76\" fill=\"#b97b48\" stroke=\"#563526\" stroke-width=\"3\"></circle><circle cx=\"230\" cy=\"160\" r=\"9\" fill=\"#71462b\"></circle><circle cx=\"282\" cy=\"155\" r=\"9\" fill=\"#71462b\"></circle><circle cx=\"250\" cy=\"215\" r=\"9\" fill=\"#71462b\"></circle><circle cx=\"299\" cy=\"207\" r=\"9\" fill=\"#71462b\"></circle><circle cx=\"220\" cy=\"195\" r=\"9\" fill=\"#71462b\"></circle><path d=\"M386 122h105v93q0 35-52 35t-53-35z\" fill=\"#fff0d6\" stroke=\"#563526\" stroke-width=\"3\"></path><path d=\"M491 140q65-12 45 40q-8 20-45 18\" fill=\"none\" stroke=\"#563526\" stroke-width=\"9\"></path><ellipse cx=\"439\" cy=\"122\" rx=\"53\" ry=\"15\" fill=\"#926247\"></ellipse><text x=\"54\" y=\"276\" fill=\"#563526\" font-size=\"11\" font-weight=\"600\" letter-spacing=\"2\">ПРИДЁМ · КРАСНОДАР</text></svg>", "kofeynaya-stolitsa-yuga": "<svg class=\"news-cover\" viewBox=\"0 0 720 320\" role=\"img\" aria-label=\"Редакционная иллюстрация: Краснодар — кофейная столица Юга?\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"720\" height=\"320\" fill=\"#d4ac64\"></rect><circle cx=\"360\" cy=\"160\" r=\"145\" fill=\"#fff0d6\" opacity=\".35\"></circle><path d=\"M40 32h640v256H40z\" fill=\"none\" stroke=\"#563526\" opacity=\".25\"></path><path d=\"M150 250V146h75v104m20 0V104h75v146m22 0V73h75v177m22 0V132h80v118m20 0V167h55v83\" fill=\"none\" stroke=\"#563526\" stroke-width=\"8\"></path><path d=\"M155 250h440\" stroke=\"#563526\" stroke-width=\"4\"></path><circle cx=\"380\" cy=\"45\" r=\"18\" fill=\"#fff0d6\"></circle><path d=\"M175 166h25m65-42h35m63-30h35m62 58h39\" stroke=\"#fff0d6\" stroke-width=\"8\"></path><text x=\"54\" y=\"276\" fill=\"#563526\" font-size=\"11\" font-weight=\"600\" letter-spacing=\"2\">ПРИДЁМ · КРАСНОДАР</text></svg>", "kofe-v-dzhezve": "<svg class=\"news-cover\" viewBox=\"0 0 720 320\" role=\"img\" aria-label=\"Редакционная иллюстрация: Кофе в джезве: где искать в Краснодаре\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"720\" height=\"320\" fill=\"#c8a188\"></rect><circle cx=\"360\" cy=\"160\" r=\"145\" fill=\"#fff0d6\" opacity=\".35\"></circle><path d=\"M40 32h640v256H40z\" fill=\"none\" stroke=\"#563526\" opacity=\".25\"></path><path d=\"M289 112h92l-15 47 43 75q-75 38-150 0l44-75z\" fill=\"#ad6848\" stroke=\"#563526\" stroke-width=\"4\"></path><path d=\"M378 154l139-70\" stroke=\"#563526\" stroke-width=\"19\" stroke-linecap=\"round\"></path><ellipse cx=\"335\" cy=\"112\" rx=\"46\" ry=\"12\" fill=\"#633825\"></ellipse><path d=\"M321 87q-25-24 0-48m34 48q25-24 0-48\" fill=\"none\" stroke=\"#fff0d6\" stroke-width=\"5\" stroke-linecap=\"round\"></path><text x=\"54\" y=\"276\" fill=\"#563526\" font-size=\"11\" font-weight=\"600\" letter-spacing=\"2\">ПРИДЁМ · КРАСНОДАР</text></svg>", "osennie-menu": "<svg class=\"news-cover\" viewBox=\"0 0 720 320\" role=\"img\" aria-label=\"Редакционная иллюстрация: Сезонные меню кофеен: осень 2026\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"720\" height=\"320\" fill=\"#d8c6a4\"></rect><circle cx=\"360\" cy=\"160\" r=\"145\" fill=\"#fff0d6\" opacity=\".35\"></circle><path d=\"M40 32h640v256H40z\" fill=\"none\" stroke=\"#563526\" opacity=\".25\"></path><rect x=\"248\" y=\"52\" width=\"224\" height=\"230\" rx=\"8\" fill=\"#fff0d6\" stroke=\"#563526\" stroke-width=\"3\"></rect><path d=\"M277 100h166m-166 35h110m-110 35h166m-166 35h110m-110 35h166\" stroke=\"#a57f59\" stroke-width=\"5\" stroke-linecap=\"round\"></path><circle cx=\"456\" cy=\"218\" r=\"48\" fill=\"#96694a\" stroke=\"#fff0d6\" stroke-width=\"9\"></circle><path d=\"M444 220q12-25 26 0q-13 22-26 0\" fill=\"#fff0d6\"></path><text x=\"54\" y=\"276\" fill=\"#563526\" font-size=\"11\" font-weight=\"600\" letter-spacing=\"2\">ПРИДЁМ · КРАСНОДАР</text></svg>", "coffee-hopping": "<svg class=\"news-cover\" viewBox=\"0 0 720 320\" role=\"img\" aria-label=\"Редакционная иллюстрация: Кофе-хоппинг: четыре кофейни, одна прогулка\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"720\" height=\"320\" fill=\"#c9c6a2\"></rect><circle cx=\"360\" cy=\"160\" r=\"145\" fill=\"#fff0d6\" opacity=\".35\"></circle><path d=\"M40 32h640v256H40z\" fill=\"none\" stroke=\"#563526\" opacity=\".25\"></path><path d=\"M145 220Q212 63 306 162T465 117T578 215\" fill=\"none\" stroke=\"#563526\" stroke-width=\"5\" stroke-dasharray=\"9 12\" stroke-linecap=\"round\"></path><g><circle cx=\"145\" cy=\"220\" r=\"22\" fill=\"#fff0d6\" stroke=\"#563526\" stroke-width=\"3\"></circle><circle cx=\"145\" cy=\"220\" r=\"6\" fill=\"#563526\"></circle></g><g><circle cx=\"265\" cy=\"140\" r=\"22\" fill=\"#fff0d6\" stroke=\"#563526\" stroke-width=\"3\"></circle><circle cx=\"265\" cy=\"140\" r=\"6\" fill=\"#563526\"></circle></g><g><circle cx=\"420\" cy=\"158\" r=\"22\" fill=\"#fff0d6\" stroke=\"#563526\" stroke-width=\"3\"></circle><circle cx=\"420\" cy=\"158\" r=\"6\" fill=\"#563526\"></circle></g><g><circle cx=\"525\" cy=\"113\" r=\"22\" fill=\"#fff0d6\" stroke=\"#563526\" stroke-width=\"3\"></circle><circle cx=\"525\" cy=\"113\" r=\"6\" fill=\"#563526\"></circle></g><g><circle cx=\"578\" cy=\"215\" r=\"22\" fill=\"#fff0d6\" stroke=\"#563526\" stroke-width=\"3\"></circle><circle cx=\"578\" cy=\"215\" r=\"6\" fill=\"#563526\"></circle></g><text x=\"54\" y=\"276\" fill=\"#563526\" font-size=\"11\" font-weight=\"600\" letter-spacing=\"2\">ПРИДЁМ · КРАСНОДАР</text></svg>"};

function journalImagePosition(img) {
  const px = Number.isFinite(Number(img?.positionX)) ? Number(img.positionX) : 50;
  const py = Number.isFinite(Number(img?.positionY)) ? Number(img.positionY) : 50;
  return "object-fit:cover;object-position:" + px + "% " + py + "%";
}

function journalFigureHtml(img) {
  if (!img || !img.src) return "";
  const creditParts = [img.credit, img.source].filter(Boolean).join(" · ");
  const hasCaption = Boolean(img.caption || creditParts);
  return (
    '<figure class="journal-photo">' +
      '<div class="journal-photo-frame">' +
        '<img src="' + esc(asset(img.src)) + '" alt="' + esc(img.alt || "") + '" loading="lazy" style="' + journalImagePosition(img) + '"/>' +
      "</div>" +
      (hasCaption
        ? "<figcaption>" +
            (img.caption ? '<span class="journal-photo-caption">' + esc(img.caption) + "</span>" : "") +
            (creditParts ? '<span class="journal-photo-credit">' + esc(creditParts) + "</span>" : "") +
          "</figcaption>"
        : "") +
    "</figure>"
  );
}

function articleCoverHtml(art, cityName, showCaption = false) {
  if (art.cover?.src || typeof art.cover === "string") {
    const src = typeof art.cover === "string" ? art.cover : art.cover.src;
    const alt = (typeof art.cover === "object" && art.cover?.alt) ? art.cover.alt : (art.title || "");
    const style = typeof art.cover === "object" ? ' style="' + journalImagePosition(art.cover) + '"' : ' style="object-fit:cover"';
    const imgHtml = '<img class="news-cover" src="' + esc(asset(src)) + '" alt="' + esc(alt) + '" loading="lazy"' + style + "/>";
    if (!showCaption) return imgHtml;
    const caption = typeof art.cover === "object" ? art.cover.caption : "";
    const creditParts = typeof art.cover === "object" ? [art.cover.credit, art.cover.source].filter(Boolean).join(" · ") : "";
    return (
      '<figure class="news-hero-figure">' +
        '<div class="news-hero-frame">' + imgHtml + "</div>" +
        (caption || creditParts
          ? '<figcaption class="news-credit">' +
              (caption ? '<span class="news-credit-caption">' + esc(caption) + "</span>" : "") +
              (creditParts ? '<span class="news-credit-source">' + esc(creditParts) + "</span>" : "") +
            "</figcaption>"
          : "") +
      "</figure>"
    );
  }
  const exactSvg = JOURNAL_COVERS[art.slug] || JOURNAL_COVERS[art.legacyArt];
  const bg = art.legacyColor || "#e5bd79";
  const svgHtml = exactSvg || (
    '<svg class="news-cover" viewBox="0 0 720 320" role="img" aria-label="Редакционная иллюстрация: ' + esc(art.title || "") + '" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="720" height="320" fill="' + esc(bg) + '"/>' +
      '<circle cx="360" cy="160" r="145" fill="#fff0d6" opacity=".35"/>' +
      '<path d="M40 32h640v256H40z" fill="none" stroke="#563526" opacity=".25"/>' +
      '<text x="54" y="276" fill="#563526" font-size="11" font-weight="600" letter-spacing="2">ПРИДЁМ · ' + esc(cityName.toUpperCase()) + "</text>" +
    "</svg>"
  );
  return svgHtml + (showCaption ? '<div class="news-credit">Редакционная иллюстрация, не фотография напитка или заведения.</div>' : "");
}

function renderRuns(runs) {
  if (!Array.isArray(runs)) return "";
  return runs
    .map(r => {
      let t = esc(r.text || "");
      if (r.bold) t = "<strong>" + t + "</strong>";
      if (r.italic) t = "<em>" + t + "</em>";
      if (r.href) t = '<a href="' + esc(r.href) + '" target="_blank" rel="noopener noreferrer">' + t + "</a>";
      return "<span>" + t + "</span>";
    })
    .join("");
}

function renderJournal(data, slug, extra) {
  const cityName = data.city?.name || cityNames[slug] || slug;
  const accent = data.city?.color || cityColors[slug] || "#562510";
  const articles = (data.journal?.articles || []).filter(a => a && a.slug);

  if (extra) {
    const art = articles.find(a => a.slug === extra);
    if (!art) { location.replace(new URL(slug + "/news/", ROOT).href); return; }
    const readMin = estimateReadMinutes(art);
    const category = Array.isArray(art.categories) && art.categories[0] ? art.categories[0] : "";
    const blocksHtml = (art.blocks || [])
      .map(b => {
        if (b.type === "heading") return "<h2>" + renderRuns(b.runs) + "</h2>";
        if (b.type === "quote") return "<blockquote>" + renderRuns(b.runs) + "</blockquote>";
        if (b.type === "divider") return "<hr/>";
        if (b.type === "list" && Array.isArray(b.items)) {
          return "<ul>" + b.items.map(it => "<li>" + renderRuns(it) + "</li>").join("") + "</ul>";
        }
        if (b.type === "ordered-list" && Array.isArray(b.items)) {
          return "<ol>" + b.items.map(it => "<li>" + renderRuns(it) + "</li>").join("") + "</ol>";
        }
        if (b.type === "image" && b.image) {
          return journalFigureHtml(b.image);
        }
        if (b.type === "gallery" && Array.isArray(b.images)) {
          return '<div class="journal-gallery">' + b.images.map(journalFigureHtml).join("") + "</div>";
        }
        if (b.type === "cafe" && b.id) {
          const cSlug = b.city || slug;
          return '<p class="journal-cafe"><a href="' + esc(new URL(cSlug + "/?coffee=" + encodeURIComponent(b.id) + "#explore", ROOT).href) + '">Кофейня «' + esc(b.name || b.id) + "» →</a></p>";
        }
        if (!Array.isArray(b.runs) || !b.runs.length) return "";
        return "<p>" + renderRuns(b.runs) + "</p>";
      })
      .join("");
    const noteText = art.note || (slug === "krasnodar" && String(art.date || "").startsWith("2026-11")
      ? "Материал о событиях и меню октября — ноября 2026 года. Наличие сезонных напитков и цены могут измениться."
      : "");
    const noteHtml = noteText ? '<p class="news-note">' + esc(noteText) + "</p>" : "";
    const sourcesHtml = Array.isArray(art.sources) && art.sources.length
      ? '<section class="news-sources"><h2>Источники</h2><ul role="list">' +
          art.sources.map(s => '<li>' + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.title || s.url) + " " + svgIcon(UI.externalLink, 12, 2) + "</a>" : esc(s.title || "")) + "</li>").join("") +
        "</ul></section>"
      : "";
    const related = articles.filter(a => a.slug !== art.slug).slice(0, 2);
    const relatedHtml = related.length
      ? '<section class="news-related"><h2>Читайте также</h2><div class="news-grid">' +
          related.map(r =>
            '<article class="news-card news-card-compact">' +
              '<a href="' + esc(new URL(slug + "/news/" + encodeURIComponent(r.slug) + "/", ROOT).href) + '">' +
                '<div class="news-card-media">' + articleCoverHtml(r, cityName, false) + "</div>" +
                '<div class="news-card-copy">' +
                  (r.date ? '<div class="news-meta"><time datetime="' + esc(r.date) + '">' + esc(formatRuDate(r.date)) + " г.</time></div>" : "") +
                  "<h3>" + esc(r.title) + "</h3>" +
                "</div>" +
              "</a>" +
            "</article>"
          ).join("") +
        "</div></section>"
      : "";

    appRoot.innerHTML =
      '<div data-visual-scope="' + esc(slug) + '" style="--journal-accent:' + esc(accent) + ';min-height:100vh;background:var(--paper)">' +
      cityHeaderHtml(slug, cityName, { page: "news", journal: true }) +
      '<main class="news-main">' +
        '<article class="news-detail">' +
          '<div class="news-meta">' +
            (category ? '<span class="news-kicker">' + esc(category) + "</span>" : "") +
            (art.date ? '<time datetime="' + esc(art.date) + '">' + esc(formatRuDate(art.date)) + " г.</time>" : "") +
            "<span>" + readMin + " мин чтения</span>" +
            (art.author ? "<span>" + esc(art.author) + "</span>" : "") +
          "</div>" +
          "<h1>" + esc(art.title) + "</h1>" +
          (art.description ? '<p class="news-lead">' + esc(art.description) + "</p>" : "") +
          articleCoverHtml(art, cityName, true) +
          '<div class="news-text">' + blocksHtml + noteHtml + "</div>" +
          sourcesHtml +
          '<div class="news-bottom">' +
            '<a class="news-return" href="' + esc(new URL(slug + "/news/", ROOT).href) + '">← К журналу</a>' +
            '<div class="journal-share"><button type="button" id="journal-share-btn">' + svgIcon(UI.share, 15, 1.7) + 'Поделиться</button><span class="journal-share-status" id="journal-share-status" role="status"></span></div>' +
          "</div>" +
          relatedHtml +
        "</article>" +
      "</main>" +
      guideFooterHtml({ city: cityName }) +
      "</div>";

    bindNavEvents();
    const shareBtn = document.getElementById("journal-share-btn");
    const shareStatus = document.getElementById("journal-share-status");
    shareBtn?.addEventListener("click", () => {
      const done = () => { if (shareStatus) shareStatus.textContent = "Ссылка скопирована"; };
      if (navigator.share) {
        navigator.share({ title: art.title || "Журнал «Придём»", url: location.href }).catch(() => {});
      } else if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(location.href).then(done).catch(done);
      } else {
        done();
      }
    });
    return;
  }

  appRoot.innerHTML =
    '<div data-visual-scope="' + esc(slug) + '" style="--journal-accent:' + esc(accent) + ';min-height:100vh;background:var(--paper)">' +
    cityHeaderHtml(slug, cityName, { page: "news", journal: true }) +
    '<main class="news-main">' +
      '<a class="news-back" href="' + esc(new URL(slug + "/", ROOT).href) + '">← К кофейням города</a>' +
      '<div class="news-intro"><h1>Журнал</h1><p>О кофе, людях, местах и городской культуре</p></div>' +
      (articles.length
        ? '<div class="news-grid news-grid-unified">' +
            articles.map(art => {
              const cat = Array.isArray(art.categories) && art.categories[0] ? art.categories[0] : "";
              const rMin = estimateReadMinutes(art);
              return (
                '<article class="news-card">' +
                  '<a href="' + esc(new URL(slug + "/news/" + encodeURIComponent(art.slug) + "/", ROOT).href) + '">' +
                    '<div class="news-card-media">' + articleCoverHtml(art, cityName, false) + "</div>" +
                    '<div class="news-card-copy">' +
                      '<div class="news-meta">' +
                        (cat ? '<span class="news-kicker">' + esc(cat) + "</span>" : "") +
                        (art.date ? '<time datetime="' + esc(art.date) + '">' + esc(formatRuDate(art.date)) + " г.</time>" : "") +
                        "<span>" + rMin + " мин</span>" +
                      "</div>" +
                      "<h2>" + esc(art.title) + "</h2>" +
                      (art.description ? "<p>" + esc(art.description) + "</p>" : "") +
                      '<span class="news-read-more">Читать →</span>' +
                    "</div>" +
                  "</a>" +
                "</article>"
              );
            }).join("") +
          "</div>"
        : '<p class="empty">Материалы журнала скоро появятся.</p>') +
    "</main>" +
    guideFooterHtml({ city: cityName }) +
    "</div>";

  bindNavEvents();
}

async function render() {
  try {
    const { slug, page, extra } = route();

    const dataUrl = p => {
      const u = new URL(p, ROOT);
      if (window.__PRIDEM_BUILD_ID__) u.searchParams.set("v", window.__PRIDEM_BUILD_ID__);
      return u;
    };
    const applyDesignTokens = design => {
      const rootEl = document.documentElement;
      if (!rootEl || !design || typeof design !== "object") return;
      const merged = Object.assign(
        {},
        design.global?.values?.colors || {},
        design.local?.values?.colors || {}
      );
      for (const [k, v] of Object.entries(merged)) {
        if (typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v.trim()) && /^[a-z0-9-]+$/i.test(k)) {
          rootEl.style.setProperty("--design-" + k, v.trim());
        }
      }
    };

    // HOME PAGE
    if (!slug) {
      const index = await fetch(dataUrl("data/index.json")).then(r => {
        if (!r.ok) throw Error("index");
        return r.json();
      });
      document.title = "Придём — независимые городские гиды"; const cities = sortCities(index.cities || []);
      appRoot.innerHTML =
        '<div class="city-directory city-directory-home" data-visual-scope="global">' +
          '<header class="city-header">' +
            '<a href="' + esc(ROOT.href) + '" class="city-wordmark" aria-label="Придём — главная">' +
              '<img src="' + esc(logoUrl) + '" alt="Придём кофейни" width="720" height="360" fetchpriority="high"/>' +
            "</a>" +
          "</header>" +
          '<main class="city-home-main">' +
            '<div class="city-main">' +
              '<div class="city-intro">' +
                '<p class="city-kicker">Независимые городские гиды</p>' +
                "<h1>Куда придём?</h1>" +
                "<p>Открывай кофейни и интересные места своего города.</p>" +
              "</div>" +
              '<ul class="city-list" aria-label="Города">' + cities.map(cityLinkHtml).join("") + "</ul>" +
            "</div>" +
            aboutSectionHtml("about-project", "У каждой кофейни свой характер. «Придём» помогает открывать новые места и находить те, в которые хочется возвращаться.") +
            suggestSectionHtml() +
            '<section class="home-contacts" aria-labelledby="home-contacts-heading">' +
              '<h2 id="home-contacts-heading">Будем на связи.</h2>' +
              '<div class="social-links">' +
                '<a class="social-button home-contact-button" href="https://t.me/pridemcc" aria-label="Telegram" title="Telegram" target="_blank" rel="noopener noreferrer">' + brandIcon("Telegram") + "</a>" +
                '<a class="social-button home-contact-button" href="https://vk.ru/pridemcc" aria-label="VK" title="VK" target="_blank" rel="noopener noreferrer">' + brandIcon("VK") + "</a>" +
                '<a class="social-button home-contact-button" href="mailto:pridemcc@mail.ru" aria-label="Электронная почта" title="Электронная почта">' + brandIcon("Email") + "</a>" +
              "</div>" +
            "</section>" +
          "</main>" +
          guideFooterHtml({ home: true }) +
        "</div>";
      bindSuggestForm("");
      return;
    }

    // CITY DATA
    const data = await fetch(dataUrl("data/" + encodeURIComponent(slug) + ".json")).then(r => {
      if (!r.ok) throw Error("city");
      return r.json();
    });
    applyDesignTokens(data.design);
    const journalOn = !!(data.journal?.enabled && (data.journal.articles || []).length);

    if (page === "routes") { renderRoutes(data, slug, extra, journalOn); return; }
    if (page === "news" || page === "journal") { renderJournal(data, slug, extra); return; }
    if (page) { location.replace(new URL(slug + "/", ROOT).href); return; }

    const list = cafes(data);
    const cityName = data.city?.name || cityNames[slug] || slug;
    document.title = cityName + " — Придём"; const cityAccent = data.design?.local?.values?.colors?.accent || data.city?.color || cityColors[slug] || "#562510";
    const allTags = sortTags([...new Set(list.flatMap(tagsOf))]);
    const places = data.catalog?.places || [];
    const visibleVenuesCount = places.reduce((acc, p) => (!p || p.hidden === true || !isPublishedUntilActive(p.publishedUntil)) ? acc : acc + (p.venues || []).filter(v => v && v.visible !== false && isPublishedUntilActive(effectivePublishedUntil(p, v))).length, 0);
    const params = new URLSearchParams(location.search);
    let currentView = params.get("view") === "list" ? "list" : "map";
    let placesVisible = true;

    const resultsLabel = (count, view = currentView) => {
      const cafePart = count + " " + pluralRu(count, "кофейня", "кофейни", "кофеен");
      const placePart = view === "map" && placesVisible && visibleVenuesCount
        ? '<span class="results-places"> · ' + visibleVenuesCount + " " + pluralRu(visibleVenuesCount, "место", "места", "мест") + "</span>"
        : "";
      return cafePart + placePart;
    };

    const tagButtonHtml = t =>
      '<button type="button" data-tag="' + esc(t) + '" aria-pressed="false">' + featureIcon(t) + "<span>" + esc(labelFeature(t)) + "</span></button>";
    const tagButtonsHtml = allTags.map(tagButtonHtml).join("");
    const splitAt = Math.ceil(allTags.length / 2);
    const desktopTagGroupsHtml = allTags.length > 4
      ? '<div class="feature-group">' + allTags.slice(0, splitAt).map(tagButtonHtml).join("") + "</div>" +
        '<div class="feature-group">' + allTags.slice(splitAt).map(tagButtonHtml).join("") + "</div>"
      : '<div class="feature-group">' + tagButtonsHtml + "</div>";

    appRoot.innerHTML =
      '<div data-visual-scope="' + esc(slug) + '" style="display:contents">' +
        cityHeaderHtml(slug, cityName, { journal: journalOn }) +
        "<main>" +
          '<section class="hero">' +
            '<a href="' + esc(new URL(slug + "/routes/", ROOT).href) + '" class="hero-monument-link" style="outline-color:' + esc(cityAccent) + '" aria-label="Открыть городские маршруты">' +
              '<img class="hero-monument" src="' + esc(monumentSrc(data)) + '" alt="" style="object-fit:contain" fetchpriority="high" onerror="this.style.display=\'none\'"/>' +
            "</a>" +
            '<div class="eyebrow guide-caption"><span></span>Независимый городской гид</div>' +
            (() => { const gm = { saratov: "Саратова", cheboksary: "Чебоксар", "5gorsk": "Пятигорска", novoross: "Новороссийска", voronezh: "Воронежа", krasnodar: "Краснодара" }; const cg = gm[slug] || cityName; return '<div class="hero-row"><h1 aria-label="Кофейни ' + esc(cg) + '"><span>Кофейни</span><span>' + esc(cg) + "</span></h1></div>"; })() +
          "</section>" +
          '<section id="explore" class="explore" tabindex="-1" aria-labelledby="catalog-heading">' +
            '<h2 id="catalog-heading" tabindex="-1" class="catalog-heading">Каталог кофеен</h2>' +
            '<div class="explore-top">' +
              '<div class="filters">' +
                '<label class="search">' +
                  svgIcon(UI.search, 18, 1.7) +
                  '<input id="search" type="search" aria-label="Поиск по названию или адресу" placeholder="Название или адрес" value=""/>' +
                "</label>" +
              "</div>" +
              '<div class="results-toolbar">' +
                '<div class="results-summary"><span class="results" id="result-count" role="status">' + resultsLabel(list.length, currentView) + "</span></div>" +
                '<div class="tabs" role="group" aria-label="Режим просмотра">' +
                  '<button type="button" id="view-map" class="' + (currentView === "map" ? "on" : "") + '" aria-pressed="' + (currentView === "map") + '">' + svgIcon(UI.pin, 17, 2) + " На карте</button>" +
                  '<button type="button" id="view-list" class="' + (currentView === "list" ? "on" : "") + '" aria-pressed="' + (currentView === "list") + '">' + svgIcon(UI.list, 17, 2) + " Списком</button>" +
                "</div>" +
              "</div>" +
              '<div class="quick-filters-strip" id="quick-filters-strip" role="group" aria-label="Быстрые фильтры">' +
                '<button type="button" class="qf-pill qf-features-pill" id="features-trigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="mobile-features">' +
                  svgIcon(UI.sliders, 15, 2) + 'Особенности<span id="mobile-filter-badge"></span>' +
                "</button>" +
                '<button type="button" class="qf-pill" id="qf-open-now" aria-pressed="false">Открыто сейчас</button>' +
                '<button type="button" class="qf-pill" id="qf-nearby" aria-pressed="false">Рядом</button>' +
                '<button type="button" class="qf-pill" id="qf-favorites" aria-pressed="false"><svg width="14" height="14" viewBox="0 0 24 24" fill="var(--accent)" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span>Избранное</span></button>' +
              "</div>" +
              '<dialog id="mobile-features" class="features-sheet" aria-labelledby="mobile-features-title">' +
                '<div class="sheet-heading">' +
                  '<h2 id="mobile-features-title">Особенности</h2>' +
                  '<button type="button" class="sheet-reset" id="mobile-filter-reset" hidden>Сбросить</button>' +
                  '<button type="button" class="sheet-close" aria-label="Закрыть особенности">' + svgIcon(UI.x, 22, 2) + "</button>" +
                "</div>" +
                '<div class="sheet-scroll"><div class="tags" id="mobile-tags" role="group" aria-label="Особенности кофеен">' + tagButtonsHtml + "</div></div>" +
                '<div class="sheet-footer"><button type="button" class="primary" id="sheet-apply">Показать <span id="sheet-count" aria-live="polite" aria-atomic="true">' + list.length + " " + pluralRu(list.length, "кофейню", "кофейни", "кофеен") + "</span></button></div>" +
              "</dialog>" +
              '<div class="discovery-features">' +
                '<div class="feature-row" id="desktop-tags" role="group" aria-label="Особенности кофеен">' +
                  desktopTagGroupsHtml +
                "</div>" +
                '<button type="button" id="filter-reset" class="filter-reset" hidden>Сбросить фильтры</button>' +
              "</div>" +
            "</div>" +
            '<div class="map-layout" id="map-section"' + (currentView === "list" ? " hidden" : "") + ">" +
              '<div style="--map-city-accent:' + esc(cityAccent) + ';--map-count-ink:#ffffff" class="map-shell">' +
                '<div id="city-map" class="map-canvas" role="region" aria-label="Карта кофеен"></div>' +
                '<button type="button" class="map-reset-view" id="map-reset-view" aria-label="Вернуть стандартный вид карты"><span class="map-place-toggle-label">' + svgIcon(UI.pin, 14, 2) + "Все кофейни</span></button>" +
                (visibleVenuesCount
                  ? '<button type="button" class="map-place-toggle" id="map-place-toggle" aria-pressed="true"><span class="map-place-toggle-label">' + svgIcon(UI.layers, 15, 2) + "Интересные места</span></button>"
                  : "") +
              "</div>" +
            "</div>" +
            '<div class="catalog-layout" id="cafes-section"' + (currentView === "map" ? " hidden" : "") + ">" +
              '<div class="catalog" id="cafes">' + list.map((c, i) => cafeCardHtml(c, i, i)).join("") + "</div>" +
            "</div>" +
          "</section>" +
          aboutSectionHtml("about", data.catalog?.about) +
          suggestSectionHtml() +
        "</main>" +
        guideFooterHtml({ city: cityName }) +
        '<dialog id="cafe-dialog" class="cafe-dialog" tabindex="-1" aria-label="Карточка кофейни"></dialog>' +
        '<dialog id="photo-lightbox" class="photo-lightbox" tabindex="-1" aria-label="Просмотр фото">' +
          '<button type="button" class="lightbox-close" aria-label="Закрыть фото">' + svgIcon(UI.x, 22, 2) + "</button>" +
          '<img id="lightbox-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt=""/>' +
        "</dialog>" +
        '<dialog id="menu-dialog" class="menu-dialog" aria-label="Меню">' +
          '<div class="menu-heading">' +
            '<h2 id="menu-dialog-title">Меню</h2>' +
            '<button type="button" class="menu-close" aria-label="Закрыть меню">' + svgIcon(UI.x, 17, 1.6) + "</button>" +
          "</div>" +
          '<p id="menu-dialog-subtitle" class="menu-desc"></p>' +
          '<div class="menu-toolbar">' +
            '<button type="button" id="menu-prev" aria-label="Предыдущая страница меню">' + svgIcon(UI.left, 24, 2) + "</button>" +
            '<span id="menu-counter">1 / 1</span>' +
            '<button type="button" id="menu-next" aria-label="Следующая страница меню">' + svgIcon(UI.right, 24, 2) + "</button>" +
            '<button type="button" id="menu-zoom" aria-label="Увеличить меню" aria-pressed="false">' + svgIcon(UI.zoomIn, 24, 2) + "</button>" +
            '<a id="menu-orig" href="#" target="_blank" rel="noopener noreferrer">Оригинал ↗</a>' +
          "</div>" +
          '<div class="menu-image" id="menu-image-wrap"><img id="menu-dialog-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Меню"/></div>' +
        "</dialog>" +
      "</div>";

    bindNavEvents();
    bindSuggestForm(cityName);

    const grid = document.getElementById("cafes");
    const dialog = document.getElementById("cafe-dialog");
    const lightbox = document.getElementById("photo-lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const menuDialog = document.getElementById("menu-dialog");
    const menuTitle = document.getElementById("menu-dialog-title");
    const menuSubtitle = document.getElementById("menu-dialog-subtitle");
    const menuPrev = document.getElementById("menu-prev");
    const menuNext = document.getElementById("menu-next");
    const menuCounter = document.getElementById("menu-counter");
    const menuZoom = document.getElementById("menu-zoom");
    const menuOrig = document.getElementById("menu-orig");
    const menuImageWrap = document.getElementById("menu-image-wrap");
    const menuDialogImg = document.getElementById("menu-dialog-img");
    const input = document.getElementById("search");
    const resultCount = document.getElementById("result-count");
    const mobileSheet = document.getElementById("mobile-features");
    const featuresTrigger = document.getElementById("features-trigger");
    const sheetCount = document.getElementById("sheet-count");
    const mobileBadge = document.getElementById("mobile-filter-badge");
    const mapBtn = document.getElementById("view-map");
    const listBtn = document.getElementById("view-list");
    const mapSection = document.getElementById("map-section");
    const listSection = document.getElementById("cafes-section");

    const activeTags = new Set();
    const favKey = "pridem:favorites:" + slug;
    const favorites = new Set((() => { try { const r = JSON.parse(localStorage.getItem(favKey) || "[]"); return Array.isArray(r) ? r : []; } catch { return []; } })());
    let openNowOnly = false;
    let favoritesOnly = false;
    let userCoords = null;
    const qfOpenBtn = document.getElementById("qf-open-now");
    const qfNearbyBtn = document.getElementById("qf-nearby");
    const qfFavBtn = document.getElementById("qf-favorites");
    const styleQuickBtn = (btn, active) => {
      if (!btn) return;
      btn.setAttribute("aria-pressed", String(active));
      btn.style.background = active ? "var(--accent)" : "var(--paper)";
      btn.style.color = active ? "#fff" : "var(--ink)";
      btn.style.borderColor = active ? "var(--accent)" : "#d8cbbd";
    };
    const saveFavorites = () => { try { localStorage.setItem(favKey, JSON.stringify([...favorites])); } catch {} };
    let slides = [];
    let slide = 0;
    let activeCafe = null;
    let menuImages = [];
    let menuSlide = 0;
    let lastFilteredCount = list.length;

    function showMenuSlide(n) {
      if (!menuImages.length || !menuDialogImg) return;
      menuSlide = (n + menuImages.length) % menuImages.length;
      const raw = menuImages[menuSlide];
      const src = /^https?:\/\//i.test(raw) ? raw : asset(raw);
      menuDialogImg.src = src;
      menuDialogImg.alt = "Меню — " + (activeCafe?.name || "Кофейня") + " (" + (menuSlide + 1) + " / " + menuImages.length + ")";
      if (menuCounter) menuCounter.textContent = (menuSlide + 1) + " / " + menuImages.length;
      if (menuOrig) menuOrig.href = src;
      const multi = menuImages.length > 1;
      if (menuPrev) menuPrev.hidden = !multi;
      if (menuNext) menuNext.hidden = !multi;
      if (menuCounter) menuCounter.hidden = !multi;
      if (menuImageWrap) {
        menuImageWrap.classList.remove("is-zoomed");
        menuImageWrap.scrollTop = 0;
        menuImageWrap.scrollLeft = 0;
      }
      if (menuZoom) {
        menuZoom.setAttribute("aria-pressed", "false");
        menuZoom.setAttribute("aria-label", "Увеличить меню");
        menuZoom.innerHTML = svgIcon(UI.zoomIn, 24, 2);
      }
    }

    function openMenuModal() {
      const m = normalizeMenu(activeCafe);
      if (!m || m.type !== "images" || !m.images.length || !menuDialog) return;
      menuImages = m.images;
      menuSlide = 0;
      const cafeLabel = activeCafe?.name || "Кофейня";
      menuDialog.setAttribute("aria-label", "Меню: " + cafeLabel);
      if (menuTitle) menuTitle.textContent = "Меню · " + cafeLabel;
      if (menuSubtitle) {
        menuSubtitle.textContent = m.description || "";
        menuSubtitle.hidden = !m.description;
      }
      showMenuSlide(0);
      if (!menuDialog.open) menuDialog.showModal();
    }

    function showSlide(n) {
      if (!slides.length) return;
      slide = (n + slides.length) % slides.length;
      const src = asset(slides[slide]);
      const img = dialog.querySelector(".car-main");
      if (img) img.src = src;
      if (lightbox.open && lightboxImg) lightboxImg.src = src;
      const count = dialog.querySelector(".car-count");
      if (count) count.textContent = (slide + 1) + " / " + slides.length;
      dialog.querySelectorAll(".thumb").forEach((b, i) => b.classList.toggle("on", i === slide));
    }

    function openCard(i, pushUrl = true) {
      const cafe = list[i];
      if (!cafe) return;
      activeCafe = cafe;
      slides = (Array.isArray(cafe.photos) ? cafe.photos : [])
        .map(p => (typeof p === "string" ? p : p?.url || p?.src))
        .filter(Boolean);
      slide = 0;
      dialog.innerHTML = cafeDetailsHtml(cafe, list, slug, favorites.has(cafe.id));
      if (!dialog.open) { dialog.showModal(); dialog.focus({ preventScroll: true }); }
      if (pushUrl && cafe.id) {
        const url = new URL(location.href);
        url.searchParams.delete("cafe");
        url.searchParams.set("coffee", cafe.id);
        if (url.href !== location.href) history.pushState({ view: currentView, coffee: cafe.id }, "", url.pathname + url.search + url.hash);
      }
    }

    dialog.addEventListener("close", () => {
      const url = new URL(location.href);
      if (url.searchParams.has("coffee") || url.searchParams.has("cafe")) {
        url.searchParams.delete("coffee");
        url.searchParams.delete("cafe");
        history.pushState({ view: currentView, coffee: null }, "", url.pathname + url.search + url.hash);
      }
    });

    const mapCtrl = createCityMapController(document.getElementById("city-map"), {
      list,
      onPick: idx => openCard(idx, true),
      places,
      accent: cityAccent,
      slug,
      customMarker: data.artwork?.marker || (slug === "saratov" ? SARATOV_MARKER_FALLBACK : ""),
      defaultCenter: data.city?.center,
      defaultZoom: data.city?.initialZoom
    });

    function setView(mode, pushUrl = true) {
      currentView = mode === "list" ? "list" : "map";
      const isMap = currentView === "map";
      mapBtn.classList.toggle("on", isMap);
      listBtn.classList.toggle("on", !isMap);
      mapBtn.setAttribute("aria-pressed", String(isMap));
      listBtn.setAttribute("aria-pressed", String(!isMap));
      mapSection.hidden = !isMap;
      listSection.hidden = isMap;
      if (resultCount) resultCount.innerHTML = resultsLabel(lastFilteredCount, currentView);
      if (isMap) mapCtrl.resize();
      if (pushUrl) {
        const url = new URL(location.href);
        if (isMap) url.searchParams.delete("view");
        else url.searchParams.set("view", "list");
        if (url.href !== location.href) history.pushState({ view: currentView }, "", url.pathname + url.search + url.hash);
      }
    }

    window.addEventListener("popstate", () => {
      const p = new URLSearchParams(location.search);
      const nextView = p.get("view") === "list" ? "list" : "map";
      if (nextView !== currentView) setView(nextView, false);
      const cid = p.get("coffee") || p.get("cafe");
      if (cid) {
        const idx = list.findIndex(c => c.id === cid);
        if (idx >= 0) openCard(idx, false);
      } else if (dialog.open) {
        dialog.close();
      }
    });

    const filterResetBtn = document.getElementById("filter-reset");
    const mobileResetBtn = document.getElementById("mobile-filter-reset");
    (() => {
      const sp = new URLSearchParams(location.search);
      const initQ = sp.get("q");
      if (initQ && input) input.value = initQ;
      const initTags = sp.get("tags");
      if (initTags) initTags.split(",").map(s => s.trim()).filter(Boolean).forEach(t => activeTags.add(t));
    })();

    function syncFilterUrl() {
      const u = new URL(location.href);
      const rawQ = (input.value || "").trim();
      if (rawQ) u.searchParams.set("q", rawQ); else u.searchParams.delete("q");
      if (activeTags.size) u.searchParams.set("tags", [...activeTags].join(",")); else u.searchParams.delete("tags");
      if (u.href !== location.href) history.replaceState(null, "", u.pathname + u.search + u.hash);
    }

    function syncTagButtons() {
      document.querySelectorAll("#desktop-tags button[data-tag], #mobile-tags button[data-tag]").forEach(b => {
        const on = activeTags.has(b.dataset.tag);
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      if (mobileBadge) mobileBadge.textContent = activeTags.size ? " (" + activeTags.size + ")" : "";
      const hasAny = activeTags.size > 0 || Boolean((input.value || "").trim());
      if (filterResetBtn) filterResetBtn.hidden = !hasAny;
      if (mobileResetBtn) mobileResetBtn.hidden = activeTags.size === 0;
    }

    function resetAllFilters() {
      activeTags.clear();
      openNowOnly = false;
      favoritesOnly = false;
      if (input) input.value = "";
      syncTagButtons();
      applyFilters();
    }

    filterResetBtn?.addEventListener("click", resetAllFilters);
    mobileResetBtn?.addEventListener("click", () => {
      activeTags.clear();
      syncTagButtons();
      applyFilters();
    });

    function applyFilters() {
      const q = (input.value || "").trim().toLocaleLowerCase("ru");
      const nowDate = new Date();
      const openMap = new Map();
      let openCount = 0;
      for (const c of list) {
        const st = cafeOpenStatus(c.hours, slug, nowDate);
        openMap.set(c.id, st);
        if (st && st.open) openCount++;
      }
      if (qfOpenBtn) {
        qfOpenBtn.textContent = "Открыто сейчас" + (openCount > 0 ? " · " + openCount : "");
        styleQuickBtn(qfOpenBtn, openNowOnly);
      }
      if (qfFavBtn) {
        qfFavBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="' + (favoritesOnly ? "currentColor" : "var(--accent)") + '" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span>Избранное' + (favorites.size > 0 ? " · " + favorites.size : "") + "</span>";
        styleQuickBtn(qfFavBtn, favoritesOnly);
      }
      styleQuickBtn(qfNearbyBtn, Boolean(userCoords));
      syncTagButtons();
      syncFilterUrl();
      let filtered = list
        .map((c, i) => ({ c, i, dist: userCoords && Number.isFinite(c.lat) && Number.isFinite(c.lon) ? haversineMeters(userCoords.lat, userCoords.lon, c.lat, c.lon) : Infinity }))
        .filter(({ c }) => {
          const matchQ =
            !q ||
            [c.name, c.title, c.address, c.description].some(v => String(v || "").toLocaleLowerCase("ru").includes(q));
          const cTags = tagsOf(c);
          const matchTags = !activeTags.size || [...activeTags].every(t => cTags.includes(t));
          const matchOpen = !openNowOnly || Boolean(openMap.get(c.id)?.open);
          const matchFav = !favoritesOnly || favorites.has(c.id);
          return matchQ && matchTags && matchOpen && matchFav;
        });
      if (userCoords) filtered = filtered.sort((a, b) => a.dist - b.dist);

      lastFilteredCount = filtered.length;
      grid.innerHTML = filtered.length
        ? filtered.map(({ c, i, dist }, idx) => cafeCardHtml(c, i, idx, { openState: openMap.get(c.id), distanceLabel: Number.isFinite(dist) ? formatWalkDistance(dist) : "", isFav: favorites.has(c.id) })).join("")
        : '<div class="empty"><p>' + (favoritesOnly && !favorites.size ? "В «Избранном» пока пусто — нажмите на сердечко в карточке понравившейся кофейни." : "По выбранным фильтрам ничего не найдено.") + '</p><button type="button" class="filter-reset" data-reset-filters>Сбросить фильтры</button></div>';

      if (resultCount) resultCount.innerHTML = resultsLabel(filtered.length, currentView);
      if (sheetCount) {
        sheetCount.textContent = filtered.length + " " + pluralRu(filtered.length, "кофейню", "кофейни", "кофеен");
      }
      mapCtrl.update(filtered, { hasQuery: Boolean(q) });
    }

    function handleTagClick(e) {
      const btn = e.target.closest("button[data-tag]");
      if (!btn) return;
      const tag = btn.dataset.tag;
      if (activeTags.has(tag)) activeTags.delete(tag);
      else activeTags.add(tag);
      syncTagButtons();
      applyFilters();
    }

    qfOpenBtn?.addEventListener("click", () => { openNowOnly = !openNowOnly; applyFilters(); });
    qfFavBtn?.addEventListener("click", () => { favoritesOnly = !favoritesOnly; applyFilters(); });
    document.getElementById("map-reset-view")?.addEventListener("click", () => {
      if (userCoords) {
        userCoords = null;
        if (qfNearbyBtn) qfNearbyBtn.textContent = "Рядом";
        applyFilters();
      }
      mapCtrl.resetCamera();
    });
    qfNearbyBtn?.addEventListener("click", () => {
      if (userCoords) {
        userCoords = null;
        if (qfNearbyBtn) qfNearbyBtn.textContent = "Рядом";
        mapCtrl.resetCamera();
        applyFilters();
        return;
      }
      if (!navigator.geolocation) {
        if (qfNearbyBtn) qfNearbyBtn.textContent = "Геолокация недоступна";
        return;
      }
      if (qfNearbyBtn) qfNearbyBtn.textContent = "Ищем…";
      navigator.geolocation.getCurrentPosition(
        pos => {
          userCoords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
          let minDist = Infinity;
          for (const c of list) {
            if (Number.isFinite(c.lat) && Number.isFinite(c.lon)) {
              const d = haversineMeters(userCoords.lat, userCoords.lon, c.lat, c.lon);
              if (d < minDist) minDist = d;
            }
          }
          if (minDist <= 50000) {
            if (qfNearbyBtn) qfNearbyBtn.textContent = "Рядом · вкл";
            mapCtrl.focusCoords(userCoords.lat, userCoords.lon, 14);
          } else {
            if (qfNearbyBtn) qfNearbyBtn.textContent = "Вы далеко · вернуть";
            mapCtrl.resetCamera();
          }
          applyFilters();
        },
        () => {
          if (qfNearbyBtn) qfNearbyBtn.textContent = "Геолокация недоступна";
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
      );
    });
    document.getElementById("desktop-tags")?.addEventListener("click", handleTagClick);
    document.getElementById("mobile-tags")?.addEventListener("click", handleTagClick);

    featuresTrigger?.addEventListener("click", () => {
      if (!mobileSheet.open) {
        mobileSheet.showModal();
        featuresTrigger.setAttribute("aria-expanded", "true");
      }
    });
    mobileSheet?.addEventListener("close", () => {
      featuresTrigger?.setAttribute("aria-expanded", "false");
    });
    mobileSheet?.addEventListener("click", e => {
      if (e.target === mobileSheet || e.target.closest(".sheet-close") || e.target.closest("#sheet-apply")) {
        mobileSheet.close();
      }
    });

    const placeToggle = document.getElementById("map-place-toggle");
    placeToggle?.addEventListener("click", () => {
      const next = placeToggle.getAttribute("aria-pressed") !== "true";
      placeToggle.setAttribute("aria-pressed", String(next));
      placesVisible = next;
      mapCtrl.togglePlaces(next);
      resultCount.innerHTML = resultsLabel(lastFilteredCount, currentView);
    });

    grid.addEventListener("click", e => {
      const focusBtn = e.target.closest("[data-focus-map]");
      if (focusBtn) {
        const idx = Number(focusBtn.dataset.focusMap);
        setView("map", true);
        if (list[idx]) mapCtrl.focusCafe(list[idx]);
        document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      if (e.target.closest("[data-reset-filters]")) { resetAllFilters(); return; }
      const favBtn = e.target.closest("[data-fav-cafe]");
      if (favBtn) {
        const fid = favBtn.dataset.favCafe;
        if (fid) {
          if (favorites.has(fid)) favorites.delete(fid);
          else favorites.add(fid);
          saveFavorites();
          applyFilters();
        }
        return;
      }
      const openBtn = e.target.closest("[data-open-cafe]");
      if (openBtn) { openCard(Number(openBtn.dataset.openCafe), true); return; }
      const card = e.target.closest(".coffee-card[data-cafe-index]");
      if (card && !e.target.closest("a, button")) openCard(Number(card.dataset.cafeIndex), true);
    });

    dialog.addEventListener("click", e => {
      if (e.target === dialog || e.target.closest(".detail-close")) { dialog.close(); return; } const favBtn = e.target.closest("[data-fav-cafe]"); if (favBtn) { const fid = favBtn.dataset.favCafe; if (fid) { if (favorites.has(fid)) favorites.delete(fid); else favorites.add(fid); saveFavorites(); const nowFav = favorites.has(fid); favBtn.setAttribute("aria-pressed", String(nowFav)); favBtn.style.borderColor = nowFav ? "var(--accent)" : "#d8cbbd"; favBtn.style.background = nowFav ? "var(--accent)" : "var(--paper)"; favBtn.style.color = nowFav ? "#fff" : "var(--ink)"; const svg = favBtn.querySelector("svg"); if (svg) svg.setAttribute("fill", nowFav ? "currentColor" : "var(--accent)"); const sp = favBtn.querySelector("span"); if (sp) sp.textContent = nowFav ? "В избранном" : "В избранное"; applyFilters(); } return; }
      if (e.target.closest(".car-prev")) { showSlide(slide - 1); return; }
      if (e.target.closest(".car-next")) { showSlide(slide + 1); return; }
      if (e.target.closest("[data-open-menu]")) {
        openMenuModal();
        return;
      }
      if (e.target.closest(".car-fullscreen") || e.target.closest(".car-main")) {
        if (slides.length && lightbox && lightboxImg) {
          lightboxImg.src = asset(slides[slide]);
          lightbox.showModal();
          lightbox.focus({ preventScroll: true });
        }
        return;
      }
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
      const copyLink = e.target.closest(".copy-link");
      if (copyLink) {
        const text = copyLink.dataset.shareUrl || location.href;
        const done = () => { copyLink.textContent = "Ссылка скопирована"; };
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done).catch(done);
        else done();
        return;
      }
      const toggle = e.target.closest(".branches-toggle");
      if (toggle) {
        const box = dialog.querySelector(".branches-list");
        const open = box.hidden;
        box.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));
        return;
      }
      const branch = e.target.closest(".branch-item");
      if (branch) {
        const idx = list.findIndex(c => c.id === branch.dataset.cafeId);
        if (idx >= 0) openCard(idx, true);
      }
    });

    lightbox?.addEventListener("click", e => {
      if (e.target === lightbox || e.target.closest(".lightbox-close")) lightbox.close();
    });
    lightbox?.addEventListener("close", () => { if (lightboxImg) lightboxImg.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"; });

    menuDialog?.addEventListener("click", e => {
      if (e.target === menuDialog || e.target.closest(".menu-close")) { menuDialog.close(); return; }
      if (e.target.closest("#menu-prev")) { showMenuSlide(menuSlide - 1); return; }
      if (e.target.closest("#menu-next")) { showMenuSlide(menuSlide + 1); return; }
      if (e.target.closest("#menu-zoom") || e.target === menuDialogImg) {
        const zoomed = menuImageWrap?.classList.toggle("is-zoomed");
        if (menuZoom) {
          menuZoom.setAttribute("aria-pressed", String(!!zoomed));
          menuZoom.setAttribute("aria-label", zoomed ? "Уменьшить меню" : "Увеличить меню");
          menuZoom.innerHTML = svgIcon(zoomed ? UI.zoomOut : UI.zoomIn, 24, 2);
        }
      }
    });
    menuDialog?.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft") showMenuSlide(menuSlide - 1);
      if (e.key === "ArrowRight") showMenuSlide(menuSlide + 1);
    });
    menuDialog?.addEventListener("close", () => {
      menuDialogImg?.removeAttribute("src");
      menuImageWrap?.classList.remove("is-zoomed");
    });

    dialog.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft") showSlide(slide - 1);
      if (e.key === "ArrowRight") showSlide(slide + 1);
    });

    input.addEventListener("input", applyFilters);
    mapBtn.addEventListener("click", () => setView("map", true));
    listBtn.addEventListener("click", () => setView("list", true));

    // Support both original ?coffee=<id> and legacy ?cafe=<id>
    const initialCafeId = params.get("coffee") || params.get("cafe");
    if (initialCafeId) {
      const idx = list.findIndex(c => c.id === initialCafeId);
      if (idx >= 0) openCard(idx, false);
    }
    applyFilters();
    const initialPlaceKey = params.get("place");
    if (initialPlaceKey && mapCtrl.openPlace) mapCtrl.openPlace(initialPlaceKey);
  } catch (e) {
    console.error(e);
    appRoot.innerHTML = '<p class="empty">Не удалось загрузить каталог. Обновите страницу.</p>';
  }
}

render();
