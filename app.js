const ROOT = new URL("./", document.querySelector('script[src$="app.js"]').src);
const appRoot = document.querySelector("#app");
const cityNames = {cheboksary:"Чебоксары","5gorsk":"Пятигорск",novoross:"Новороссийск",voronezh:"Воронеж",krasnodar:"Краснодар"};
const asset = p => {const path=typeof p==="string"?p:p?.url||p?.src||p?.path;return path?new URL("assets/"+String(path).replace(/^\//,""),ROOT).href:""};
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cafes = data => data?.catalog?.shops || [];
const aliases = {"Specialty":"Качественное зерно","Отборный кофе":"Качественное зерно","Pet-friendly":"Можно с питомцами","Dog-friendly":"Можно с питомцами","Можно с животными":"Можно с питомцами","Веранда":"Есть столики на улице","Летняя веранда":"Есть столики на улице","Еда":"Полноценная еда","Сытные блюда":"Полноценная еда","Интересный интерьер":"Необычный интерьер"};
const featureName = name => aliases[name] || name;
const iconPaths = {
 "Качественное зерно":'<path d="M10 2v2M14 2v2M4 7h16l-1 13H5L4 7Z"/><path d="M4 11h16M8 15h8"/>',
 "Завтраки":'<path d="M3 11h18a8 8 0 0 1-16 0Z"/><path d="M12 3v3M5 5l2 2M19 5l-2 2"/>',
 "Десерты":'<path d="M4 20h16l-2-9H6l-2 9Z"/><path d="M6 11c0-2 2-3 3-1 1-4 6-4 7 0 2-1 3 1 3 1"/>',
 "Полноценная еда":'<path d="M3 3v7a3 3 0 0 0 6 0V3M6 3v18M17 3v18M17 3c3 2 4 5 4 8h-4"/>',
 "Можно с ноутбуком":'<rect x="5" y="4" width="14" height="12" rx="1"/><path d="M2 20h20l-2-4H4l-2 4Z"/>',
 "Можно с питомцами":'<path d="M12 20c-4-2-7-5-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4-3 7-7 9Z"/><path d="M8 11h.01M16 11h.01"/>',
 "Есть столики на улице":'<path d="M3 8h18M12 8v12M7 8l-2 12M17 8l2 12"/><path d="M5 5c1-2 3-2 4 0M11 5c1-2 3-2 4 0"/>',
 "Необычный интерьер":'<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-7h6v7M9 9h.01M15 9h.01"/>',
 "Цветочный магазин":'<path d="M12 21v-8"/><path d="M12 13C5 13 5 5 9 5c2 0 3 2 3 8ZM12 13c0-7 7-7 7-2 0 3-3 4-7 2ZM12 13c-5-5-9 0-6 4 2 2 4 0 6-4Z"/>'
};
function featureIcon(tag,customFeatures=[]){
 const name=featureName(typeof tag==="string"?tag:tag?.label||tag?.name||"");
 const custom=customFeatures.find(f=>f.name===name&&f.icon);
 if(custom)return '<img class="feature-icon" src="'+esc(asset(custom.icon))+'" alt="" aria-hidden="true">';
 const path=iconPaths[name]||'<path d="M12 3c-4 5-7 8-7 12a7 7 0 0 0 14 0c0-4-3-7-7-12Z"/><path d="M9 16c.4 1.5 1.4 2 3 2"/>';
 return '<svg class="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
}
function citySlug(){return decodeURIComponent(location.pathname.slice(ROOT.pathname.length).replace(/^\/+|\/+$/g,""))||null}
function cityCard(city){return '<a class="city-card" href="'+esc(city.slug)+'/"><div><div class="eyebrow">ГОРОДСКОЙ ГИД</div><h2>'+esc(city.name||cityNames[city.slug]||city.slug)+'</h2><div class="count">Кофейни, места и маршруты</div></div><span class="arrow">↗</span></a>'}
function cafeCard(c,i,customFeatures=[]){
 const photos=Array.isArray(c.photos)?c.photos:Array.isArray(c.images)?c.images:[];
 const first=photos[0]||c.photo||c.image||c.cover;
 const name=c.name||c.title||"Кофейня";
 const address=c.address||c.location||"";
 const features=[...(Array.isArray(c.tags)?c.tags:[])].map(x=>typeof x==="string"?x:x?.label||x?.name).filter(Boolean);
 const exclusive=(c.exclusiveFeatures||[]).filter(x=>x&&x.visible!==false&&x.text).map(x=>x.text);
 return '<article class="cafe-card" role="button" tabindex="0" data-cafe-index="'+i+'" aria-label="Подробнее о кофейне '+esc(name)+'">'+
 (first?'<img loading="lazy" src="'+esc(asset(first))+'" alt="'+esc(name)+'">':'')+
 '<div class="cafe-info"><h2>'+esc(name)+'</h2>'+
 (address?'<p class="cafe-address">'+esc(address)+'</p>':'')+
 (c.description?'<p class="cafe-preview">'+esc(c.description)+'</p>':'')+
 '<div class="tags">'+features.map(t=>'<span class="tag">'+featureIcon(t,customFeatures)+esc(featureName(t)==="Качественное зерно"?"Спешелти-кофе":featureName(t))+'</span>').join("")+
 exclusive.map(t=>'<span class="tag tag-exclusive">'+esc(t)+'</span>').join("")+'</div>'+
 '<span class="card-more">Подробнее <span aria-hidden="true">↗</span></span></div></article>';
}
function photoList(c){const values=Array.isArray(c.photos)?c.photos:[];return values.map(p=>typeof p==="string"?p:p?.url||p?.src||p?.path).filter(Boolean)}
function iconSvg(name){
 const paths={
  route:'<path d="M4 19V5m0 0 4 4m-4-4L0 9"/><path d="M4 5h7a4 4 0 0 1 4 4v6a4 4 0 0 0 4 4h1"/><circle cx="4" cy="19" r="2"/><circle cx="20" cy="19" r="2"/>',
  phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 1.7L7.1 10a16 16 0 0 0 6 6l1.8-1.9a2 2 0 0 1 1.7-.6l2.8.5a2 2 0 0 1 1.6 1.9Z"/>',
  external:'<path d="M15 3h6v6M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  telegram:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/>',
  vk:'<path d="M4 8c1 6 4 9 8 9h1v-4c2 0 3 1 4 4h3c-1-3-2-5-4-6 2-1 3-3 4-6h-3c-1 3-2 4-4 4V5h-3v6c-2 0-3-2-4-6H3c0 1 0 2 1 3Z"/>',
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'
 };
 return '<svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.external)+'</svg>';
}
function link(href,label,icon){return href?'<a class="detail-link" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+(icon?iconSvg(icon):'')+esc(label)+' <span class="link-arrow" aria-hidden="true">↗</span></a>':""}
function cafeDetails(c,customFeatures=[]){
 const photos=photoList(c);
 const tags=(c.tags||[]).map(t=>typeof t==="string"?t:t?.label||t?.name).filter(Boolean);
 const exclusive=(c.exclusiveFeatures||[]).filter(x=>x&&x.visible!==false&&x.text).map(x=>x.text);
 const phone=String(c.phone||"").trim();
 const phoneHref=phone?phone.replace(/[^\d+]/g,""):"";
 const menu=typeof c.menu==="string"?c.menu:(c.menu?.url||"");
 const menuLink=menu?(menu.startsWith("http")?menu:asset(menu)):"";
 const mapLink=c.mapUrl||(Number.isFinite(c.lat)&&Number.isFinite(c.lon)?"https://yandex.ru/maps/?pt="+c.lon+","+c.lat+"&z=17&l=map":"");
 const socials=Array.isArray(c.socials)?c.socials:[];
 const socialLinks=socials.map(s=>{if(typeof s!=="string")return "";const icon=/t\.me/i.test(s)?"telegram":/vk\.com/i.test(s)?"vk":/instagram/i.test(s)?"instagram":"external";const label=icon==="telegram"?"Telegram":icon==="vk"?"ВКонтакте":icon==="instagram"?"Instagram":"Социальная сеть";return link(s,label,icon)}).join("");
 const photosHtml=photos.length?'<div class="detail-gallery">'+photos.map((p,i)=>'<img loading="lazy" src="'+esc(asset(p))+'" alt="'+esc(c.name||"Кофейня")+' — фото '+(i+1)+'">').join("")+'</div>':"";
 const hours=String(c.hours||"").trim();
 const extra=[c.roaster?'<div class="detail-field"><span>Обжарщик</span><p>'+esc(c.roaster)+'</p></div>':"",c.methods?'<div class="detail-field"><span>Приготовление</span><p>'+esc(c.methods)+'</p></div>':"",hours?'<div class="detail-field"><span>Часы работы</span><p class="detail-hours">'+esc(hours)+'</p></div>':"",c.entranceInfo?'<div class="detail-field"><span>Как найти вход</span><p>'+esc(c.entranceInfo)+'</p></div>':""].join("");
 return '<div class="cafe-detail-content"><div class="detail-heading"><div><div class="eyebrow">КОФЕЙНЯ · ПРИДЁМ</div><h2>'+esc(c.name||"Кофейня")+'</h2></div><button class="detail-close" type="button" aria-label="Закрыть">×</button></div>'+
 (c.address?'<p class="detail-address">'+esc(c.address)+'</p>':'')+
 (mapLink?link(mapLink,"Построить маршрут","route"):"")+
 (c.description?'<p class="detail-description">'+esc(c.description)+'</p>':'')+
 (tags.length||exclusive.length?'<div class="detail-features">'+tags.map(t=>'<span class="tag">'+featureIcon(t,customFeatures)+esc(featureName(t)==="Качественное зерно"?"Спешелти-кофе":featureName(t))+'</span>').join("")+exclusive.map(t=>'<span class="tag tag-exclusive">'+esc(t)+'</span>').join("")+'</div>':"")+
 extra+photosHtml+
 '<div class="detail-contacts">'+(phone?'<a class="detail-link" href="tel:'+esc(phoneHref)+'">'+iconSvg("phone")+esc(phone)+'</a>':"")+
 link(c.website,"Сайт","external")+link(c.telegram,"Telegram","telegram")+socialLinks+link(menuLink,"Меню","menu")+link(mapLink,"Яндекс Карты","map")+'</div></div>';
}
async function render(){
 try{
  const slug=citySlug();
  if(!slug){
   const index=await fetch(new URL("data/index.json",ROOT)).then(r=>{if(!r.ok)throw Error();return r.json()});
   appRoot.innerHTML='<section class="hero"><div class="eyebrow">НЕЗАВИСИМЫЙ ГОРОДСКОЙ ГИД</div><h1>Город начинается<br>с мест, куда хочется вернуться.</h1><p>Кофейни, прогулки и небольшие открытия — собрали в одном месте.</p></section><div class="city-grid">'+index.cities.map(cityCard).join("")+'</div>';
   return;
  }
  const data=await fetch(new URL("data/"+encodeURIComponent(slug)+".json",ROOT)).then(r=>{if(!r.ok)throw Error();return r.json()});
  const list=cafes(data),customFeatures=data.catalog?.customFeatures||[];
  const title=data.city?.name||cityNames[slug]||slug;
  appRoot.innerHTML='<a class="back" href="'+ROOT.href+'">← Все города</a><section class="hero"><div class="eyebrow">ПРИДЁМ · ГОРОДСКОЙ ГИД</div><h1>'+esc(title)+'</h1><p>'+esc(data.catalog?.intro||data.catalog?.about||"Места, которые стоит открыть.")+'</p></section><div class="section-head"><h2 class="section-title">Кофейни</h2><span class="muted">'+list.length+' мест</span></div><div class="toolbar"><input id="search" type="search" placeholder="Найти кофейню или адрес" aria-label="Поиск по кофейням"></div><div id="cafes" class="cafe-grid">'+list.map((c,i)=>cafeCard(c,i,customFeatures)).join("")+'</div><dialog id="cafe-dialog" class="cafe-dialog" aria-label="Карточка кофейни"></dialog>';
  const grid=document.querySelector("#cafes"),dialog=document.querySelector("#cafe-dialog");
  function openCard(index){const cafe=list[index];if(!cafe)return;dialog.innerHTML=cafeDetails(cafe,customFeatures);if(!dialog.open)dialog.showModal();}
  grid.addEventListener("click",event=>{const card=event.target.closest("[data-cafe-index]");if(card)openCard(Number(card.dataset.cafeIndex));});
  grid.addEventListener("keydown",event=>{const card=event.target.closest("[data-cafe-index]");if(card&&(event.key==="Enter"||event.key===" ")){event.preventDefault();openCard(Number(card.dataset.cafeIndex));}});
  dialog.addEventListener("click",event=>{if(event.target===dialog||event.target.closest(".detail-close"))dialog.close();});
  const input=document.querySelector("#search");
  input.addEventListener("input",()=>{const q=input.value.toLocaleLowerCase("ru");const filtered=list.map((c,i)=>({c,i})).filter(({c})=>[c.name,c.title,c.address,c.description].some(v=>String(v||"").toLocaleLowerCase("ru").includes(q)));grid.innerHTML=filtered.map(({c,i})=>cafeCard(c,i,customFeatures)).join("")||'<p class="empty">Ничего не найдено</p>';});
 }catch(e){console.error(e);appRoot.innerHTML='<p class="empty">Не удалось загрузить опубликованный каталог. Попробуйте обновить страницу.</p>'}
}
render();