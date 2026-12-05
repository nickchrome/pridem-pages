const ROOT = new URL("./", document.querySelector('script[src$="app.js"]').src);
const appRoot = document.querySelector("#app");
const cityNames = {cheboksary:"Чебоксары","5gorsk":"Пятигорск",novoross:"Новороссийск",voronezh:"Воронеж",krasnodar:"Краснодар"};
const asset = p => {const path=typeof p==="string"?p:p?.url||p?.src||p?.path;return path?new URL("assets/"+String(path).replace(/^\//,""),ROOT).href:""};
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cafes = data => data?.catalog?.shops || [];
const aliases = {"Specialty":"Качественное зерно","Отборный кофе":"Качественное зерно","Pet-friendly":"Можно с питомцами","Dog-friendly":"Можно с питомцами","Можно с животными":"Можно с питомцами","Веранда":"Есть столики на улице","Летняя веранда":"Есть столики на улице","Еда":"Полноценная еда","Сытные блюда":"Полноценная еда","Интересный интерьер":"Необычный интерьер"};
const featureName = name => aliases[name] || name;
const iconPaths = {
 "Качественное зерно":'<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
 "Завтраки":'<circle cx="12" cy="12" r="5"/><path d="M2 3v6c0 2 3 2 3 0V3M3.5 3.5v17M22 3c-3 3-3 8 0 8V3Zm0 8v10"/>',
 "Десерты":'<path d="M16 13H3"/><path d="M16 17H3"/><path d="m7.2 7.9-3.388 2.5A2 2 0 0 0 3 12.01V20a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-8.654c0-2-2.44-6.026-6.44-8.026a1 1 0 0 0-1.082.057L10.4 5.6"/><circle cx="9" cy="7" r="2"/>',
 "Полноценная еда":'<path d="M11.248 3c.273.1.808.53.747 1.36-.05.83-.938 1.2-.989 2.02-.06.78.333 1.24.727 1.62"/><path d="M16.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.725 1.62"/><path d="M19.5 12 22 6"/><path d="M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z"/><path d="M6.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.735 1.62"/><path d="M7 21h10"/>',
 "Можно с ноутбуком":'<path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z"/><path d="M20.054 15.987H3.946"/>',
 "Можно с питомцами":'<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z"/>',
 "Есть столики на улице":'<path d="M3 8h18M12 8v12"/><path d="M5 8v4h5V8M14 8v4h5V8M5 12v5M19 12v5"/>',
 "Необычный интерьер":'<path d="M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"/><path d="m14.207 4.793-3.414 3.414"/><path d="M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"/>',
 "Цветочный магазин":'<path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"/><circle cx="12" cy="8" r="2"/><path d="M12 10v12"/><path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5"/><path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5"/>'
};
function featureIcon(tag,customFeatures=[]){
 const name=featureName(typeof tag==="string"?tag:tag?.label||tag?.name||"");
 const custom=customFeatures.find(f=>f.name===name&&f.icon);
 if(custom)return '<img class="feature-icon" src="'+esc(asset(custom.icon))+'" alt="" aria-hidden="true">';
 if(name==="Есть столики на улице")return '<img class="feature-icon" src="'+esc(asset("original-icons/outdoor-chair-sun.png"))+'" alt="" aria-hidden="true">';
 const path=iconPaths[name]||'<path d="M10 2v2M14 2v2M6 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>';
 return '<svg class="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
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
 exclusive.map(t=>exclusiveBadge(t)).join("")+'</div>'+
 '<span class="card-more">Подробнее <span aria-hidden="true">↗</span></span></div></article>';
}
let exclusiveBadgeId=0;
function exclusiveBadge(text){
 const id="exclusive-star-gradient-"+(++exclusiveBadgeId);
 return '<span class="exclusive-feature-badge"><svg viewBox="0 0 136 128" aria-hidden="true" focusable="false"><defs><linearGradient id="'+id+'" x1="24%" y1="22%" x2="76%" y2="78%"><stop stop-color="#5500b8"/><stop offset=".42" stop-color="#a300aa"/><stop offset=".76" stop-color="#31004a"/><stop offset="1" stop-color="#090014"/></linearGradient></defs><path d="M68 0C80 43 92 54 136 64C92 73 80 86 68 128C56 86 44 73 0 64C44 54 56 43 68 0Z" fill="url(#'+id+')"/></svg><span>'+esc(text)+'</span></span>';
}
function photoList(c){const values=Array.isArray(c.photos)?c.photos:[];return values.map(p=>typeof p==="string"?p:p?.url||p?.src||p?.path).filter(Boolean)}
function iconSvg(name){
 const paths={
  route:'<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0"/><path d="M16 17h4"/><path d="M4 13h4"/>',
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
 (tags.length||exclusive.length?'<div class="detail-features">'+tags.map(t=>'<span class="tag">'+featureIcon(t,customFeatures)+esc(featureName(t)==="Качественное зерно"?"Спешелти-кофе":featureName(t))+'</span>').join("")+exclusive.map(t=>exclusiveBadge(t)).join("")+'</div>':"")+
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