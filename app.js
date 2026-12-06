const ROOT = new URL("./", document.querySelector('script[src$="app.js"]').src);
const appRoot = document.querySelector("#app");
const cityNames = {cheboksary:"Чебоксары","5gorsk":"Пятигорск",novoross:"Новороссийск",voronezh:"Воронеж",krasnodar:"Краснодар"};
const asset = p => {const path=typeof p==="string"?p:p?.url||p?.src||p?.path;return path?new URL("assets/"+String(path).replace(/^\//,""),ROOT).href:""};
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;',"'":"&#39;"}[c]));
const cafes = data => (data?.catalog?.shops || []).filter(c=>c&&!c.hidden&&!c.demo);
const aliases = {"Specialty":"Качественное зерно","Отборный кофе":"Качественное зерно","Pet-friendly":"Можно с питомцами","Dog-friendly":"Можно с питомцами","Можно с животными":"Можно с питомцами","Веранда":"Есть столики на улице","Летняя веранда":"Есть столики на улице","Еда":"Полноценная еда","Сытные блюда":"Полноценная еда","Интересный интерьер":"Необычный интерьер"};
const featureName = name => aliases[name] || name;
const iconPaths = {
 "Качественное зерно":'<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
 "Завтраки":'<circle cx="12" cy="12" r="5"/><path d="M2 3v6c0 2 3 2 3 0V3M3.5 3.5v17M22 3c-3 3-3 8 0 8V3Zm0 8v10"/>',
 "Десерты":'<path d="M16 13H3M16 17H3m-9-9 4-3a2 2 0 0 1 1-2V20h16V11c0-2-2-6-6-8l-3 2"/>',
 "Полноценная еда":'<path d="M4 12a1 1 0 0 0-1 1 9 9 0 0 0 18 0 1 1 0 0 0-1-1zM7 3v5m5-5v5m5-5v5M12 13v8"/>',
 "Можно с ноутбуком":'<rect x="4" y="5" width="16" height="12" rx="2"/><path d="M2 20h20M8 17l-1 3m9-3 1 3"/>',
 "Можно с питомцами":'<circle cx="7" cy="5" r="2"/><circle cx="17" cy="5" r="2"/><circle cx="4" cy="11" r="2"/><circle cx="20" cy="11" r="2"/><path d="M12 10c-4 0-7 5-5 8 1 2 3 1 5 1s4 1 5-1c2-3-1-8-5-8z"/>',
 "Есть столики на улице":'<path d="M3 8h18M12 8v12M5 8v4h5V8M14 8v4h5V8M5 12v5M19 12v5"/>',
 "Необычный интерьер":'<path d="M12 2 15 9l7 3-7 3-3 7-3-7-7-3 7-3z"/>'
};
function featureIcon(tag,customFeatures=[]){
 const name=featureName(typeof tag==="string"?tag:tag?.label||tag?.name||"");
 const custom=customFeatures.find(f=>f.name===name&&f.icon);
 if(custom)return '<img class="feature-icon" src="'+esc(asset(custom.icon))+'" alt="" aria-hidden="true">';
 if(name==="Есть столики на улице")return '<img class="feature-icon" src="'+esc(asset("original-icons/outdoor-chair-sun.png"))+'" alt="" aria-hidden="true">';
 const path=iconPaths[name]||'<circle cx="12" cy="12" r="8"/><path d="M12 8v8m-4-4h8"/>';
 return '<svg class="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
}
function citySlug(){return decodeURIComponent(location.pathname.slice(ROOT.pathname.length).replace(/^\/+|\/+$/g,""))||null}
function cityCard(city){return '<a class="city-card" href="'+esc(city.slug)+'/'+'"><div><div class="eyebrow">ГОРОДСКОЙ ГИД</div><h2>'+esc(city.name||cityNames[city.slug]||city.slug)+'</h2><div class="count">Кофейни, места и маршруты</div></div><span class="arrow">↗</span></a>'}
function tagsOf(c){return (Array.isArray(c.tags)?c.tags:[]).map(t=>featureName(typeof t==="string"?t:t?.label||t?.name||"")).filter(Boolean)}
function exclusiveOf(c){return (c.exclusiveFeatures||[]).filter(x=>x&&x.visible!==false&&x.text).map(x=>x.text)}
let exclusiveBadgeId=0;
function exclusiveBadge(text){
 const id="exclusive-star-gradient-"+(++exclusiveBadgeId);
 return '<span class="exclusive-feature-badge"><svg viewBox="0 0 136 128" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="24%" y1="22%" x2="76%" y2="78%"><stop stop-color="#5500b8"/><stop offset=".42" stop-color="#a300aa"/><stop offset=".76" stop-color="#31004a"/><stop offset="1" stop-color="#090014"/></linearGradient></defs><path d="M68 0C80 43 92 54 136 64C92 73 80 86 68 128C56 86 44 73 0 64C44 54 56 43 68 0Z" fill="url(#'+id+')"/></svg><span>'+esc(text)+'</span></span>';
}
function cafeCard(c,i,customFeatures=[]){
 const photos=Array.isArray(c.photos)?c.photos:Array.isArray(c.images)?c.images:[];
 const first=photos[0]||c.photo||c.image||c.cover;
 const name=c.name||c.title||"Кофейня",address=c.address||c.location||"";
 const tags=tagsOf(c),exclusive=exclusiveOf(c);
 return '<article class="cafe-card" role="button" tabindex="0" data-cafe-index="'+i+'" aria-label="Подробнее о кофейне '+esc(name)+'">'+
 (first?'<img loading="lazy" src="'+esc(asset(first))+'" alt="'+esc(name)+'">':'')+
 '<div class="cafe-info"><h2>'+esc(name)+'</h2>'+(address?'<p class="cafe-address">'+esc(address)+'</p>':'')+
 (c.description?'<p class="cafe-preview">'+esc(c.description)+'</p>':'')+
 '<div class="tags">'+tags.map(t=>'<span class="tag">'+featureIcon(t,customFeatures)+esc(t==="Качественное зерно"?"Спешелти-кофе":t)+'</span>').join("")+exclusive.map(exclusiveBadge).join("")+'</div>'+
 '<span class="card-more">Подробнее <span aria-hidden="true">↗</span></span></div></article>';
}
function photoList(c){return (Array.isArray(c.photos)?c.photos:[]).map(p=>typeof p==="string"?p:p?.url||p?.src||p?.path).filter(Boolean)}
function iconSvg(name){
 const paths={route:'<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0"/><path d="M16 17h4M4 13h4"/>',
 phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 1.7L7.1 10a16 16 0 0 0 6 6l1.8-1.9a2 2 0 0 1 1.7-.6l2.8.5a2 2 0 0 1 1.6 1.9Z"/>',
 external:'<path d="M15 3h6v6M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
 telegram:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/>',
 vk:'<path d="M4 8c1 6 4 9 8 9h1v-4c2 0 3 1 4 4h3c-1-3-2-5-4-6 2-1 3-3 4-6h-3c-1 3-2 4-4 4V5h-3v6c-2 0-3-2-4-6H3c0 1 0 2 1 3Z"/>',
 instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'};
 return '<svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.external)+'</svg>';
}
function link(href,label,icon){return href?'<a class="detail-link" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+(icon?iconSvg(icon):'')+esc(label)+' <span class="link-arrow">↗</span></a>':""}
function classifySocial(url){
 const host=(()=>{try{return new URL(url).hostname.toLowerCase()}catch{return ""}})();
 if(/(^|\.)t\.me$|telegram\.me/.test(host))return ["Telegram","telegram"];
 if(/(^|\.)vk\.(com|ru)$/.test(host)||host==="m.vk.ru")return ["ВКонтакте","vk"];
 if(/instagram\.com$/.test(host))return ["Instagram","instagram"];
 if(/wa\.me$|whatsapp\.com$/.test(host))return ["WhatsApp","phone"];
 if(/youtube\.com$|youtu\.be$/.test(host))return ["YouTube","external"];
 if(/facebook\.com$/.test(host))return ["Facebook","external"];
 return ["Социальная сеть","external"];
}
function routeHref(lon,lat){return "https://yandex.ru/maps/?rtext=~"+lat+","+lon+"&rtt= пешком".replace(" ","")}
function cafeDetails(c,customFeatures=[]){
 const photos=photoList(c),tags=tagsOf(c),exclusive=exclusiveOf(c);
 const phone=String(c.phone||"").trim(),phoneHref=phone.replace(/[^\d+]/g,"");
 const menu=typeof c.menu==="string"?c.menu:(c.menu?.url||"");
 const menuLink=menu?(menu.startsWith("http")?menu:asset(menu)):"";
 const mapLink=c.mapUrl||(Number.isFinite(c.lat)&&Number.isFinite(c.lon)?"https://yandex.ru/maps/?pt="+c.lon+","+c.lat+"&z=17&l=map":"");
 const socialLinks=(Array.isArray(c.socials)?c.socials:[]).filter(s=>typeof s==="string").map(s=>{const [label,icon]=classifySocial(s);return link(s,label,icon)}).join("");
 const photosHtml=photos.length?'<div class="detail-gallery">'+photos.map((p,i)=>'<img loading="lazy" src="'+esc(asset(p))+'" alt="'+esc(c.name||"Кофейня")+' — фото '+(i+1)+'">').join("")+'</div>':"";
 const extra=[c.roaster?'<div class="detail-field"><span>Обжарщик</span><p>'+esc(c.roaster)+'</p></div>':"",c.methods?'<div class="detail-field"><span>Приготовление</span><p>'+esc(c.methods)+'</p></div>':"",c.hours?'<div class="detail-field"><span>Часы работы</span><p class="detail-hours">'+esc(c.hours)+'</p></div>':"",c.entranceInfo?'<div class="detail-field"><span>Как найти вход</span><p>'+esc(c.entranceInfo)+'</p></div>':""].join("");
 const route=Number.isFinite(c.lat)&&Number.isFinite(c.lon)?"https://yandex.ru/maps/?rtext=~"+c.lat+","+c.lon+"&rtt= пешком".replace(" ","") : mapLink;
 return '<div class="cafe-detail-content"><div class="detail-heading"><div><div class="eyebrow">КОФЕЙНЯ · ПРИДЁМ</div><h2>'+esc(c.name||"Кофейня")+'</h2></div><button class="detail-close" type="button" aria-label="Закрыть">×</button></div>'+
 (c.address?'<p class="detail-address">'+esc(c.address)+'</p>':"")+
 (route?link(route,"Построить маршрут","route"):"")+
 (c.description?'<p class="detail-description">'+esc(c.description)+'</p>':"")+
 (tags.length||exclusive.length?'<div class="detail-features">'+tags.map(t=>'<span class="tag">'+featureIcon(t,customFeatures)+esc(t==="Качественное зерно"?"Спешелти-кофе":t)+'</span>').join("")+exclusive.map(exclusiveBadge).join("")+'</div>':"")+
 extra+photosHtml+'<div class="detail-contacts">'+(phone?'<a class="detail-link" href="tel:'+esc(phoneHref)+'">'+iconSvg("phone")+esc(phone)+'</a>':"")+
 link(c.website,"Сайт","external")+link(c.telegram,classifySocial(c.telegram||"")[0],classifySocial(c.telegram||"")[1])+socialLinks+link(menuLink,"Меню","menu")+link(mapLink,"Яндекс Карты","map")+'</div></div>';
}
function walkItems(data){return (data.walks||[]).filter(x=>x&&x.walk&&x.walk.status!=="draft").map(x=>x.walk)}
function renderWalks(walks){
 if(!walks.length)return "";
 return '<section class="guide-section" id="walks"><div class="section-head"><h2 class="section-title">Маршруты</h2><span class="muted">'+walks.length+' прогулки</span></div><div class="walk-grid">'+walks.map((w,i)=>'<article class="walk-card"><div class="eyebrow">ПРОГУЛКА · '+esc(w.duration||"")+'</div><h3>'+esc(w.title||"Маршрут")+'</h3>'+(w.subtitle?'<p class="walk-subtitle">'+esc(w.subtitle)+'</p>':'')+(w.description?'<p>'+esc(w.description)+'</p>':'')+'<ol class="walk-stops">'+(w.stops||[]).map(s=>'<li><strong>'+esc(s.name||s.cafeName||s.type==="cafe"?"Кофейня": "Остановка")+'</strong>'+(s.description?'<span>'+esc(s.description)+'</span>':'')+(s.visit?'<small>'+esc(s.visit)+'</small>':'')+'</li>').join("")+'</ol>'+(w.stops||[]).some(s=>Array.isArray(s.coordinates))?'<a class="detail-link" target="_blank" rel="noopener" href="'+esc("https://yandex.ru/maps/?rtext="+(w.stops||[]).filter(s=>Array.isArray(s.coordinates)).map(s=>s.coordinates[1]+","+s.coordinates[0]).join("~")+"&rtt= пешком".replace(" ",""))+'">'+iconSvg("route")+'Построить маршрут</a>':"")+'</article>').join("")+'</div></section>';
}
function renderPlaces(places){
 const list=(places||[]).filter(p=>p&&p.name);
 if(!list.length)return "";
 return '<section class="guide-section" id="places"><div class="section-head"><h2 class="section-title">Интересные места</h2><span class="muted">'+list.length+' мест</span></div><div class="place-grid">'+list.map(p=>'<article class="place-card">'+(p.logo?'<img src="'+esc(asset(p.logo))+'" alt="" loading="lazy">':'')+'<div><h3>'+esc(p.name)+'</h3>'+(p.category?'<span class="place-category">'+esc(p.category)+'</span>':'')+(p.description?'<p>'+esc(p.description)+'</p>':'')+(p.telegram?link(p.telegram,"Telegram","telegram"):"")+(p.vk?link(p.vk,"ВКонтакте","vk"):"")+'</div></article>').join("")+'</div></section>';
}
function mapHtml(list){
 if(!list.some(c=>Number.isFinite(c.lat)&&Number.isFinite(c.lon)))return "";
 return '<section class="guide-section" id="map-section"><div class="section-head"><h2 class="section-title">Карта кофеен</h2><span class="muted">Все отмеченные места</span></div><div id="city-map" class="city-map" role="region" aria-label="Карта кофеен"></div><p class="map-fallback" id="map-fallback">Карта загружается. Если она не отобразилась, откройте кофейни в списке ниже.</p></section>';
}
function initMap(list){
 const el=document.getElementById("city-map");if(!el)return;
 const valid=list.filter(c=>Number.isFinite(c.lat)&&Number.isFinite(c.lon));
 if(!valid.length)return;
 const fallback=document.getElementById("map-fallback");
 const load=()=>new Promise((resolve,reject)=>{if(window.L)return resolve();const css=document.createElement("link");css.rel="stylesheet";css.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";document.head.appendChild(css);const script=document.createElement("script");script.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";script.onload=resolve;script.onerror=reject;document.head.appendChild(script)});
 load().then(()=>{const map=L.map(el,{scrollWheelZoom:false}).setView([valid.reduce((a,c)=>a+c.lat,0)/valid.length,valid.reduce((a,c)=>a+c.lon,0)/valid.length],13);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'&copy; OpenStreetMap'}).addTo(map);const bounds=[];valid.forEach(c=>{const marker=L.marker([c.lat,c.lon]).addTo(map);marker.bindPopup('<strong>'+esc(c.name)+'</strong><br>'+esc(c.address||"")+'<br><a href="https://yandex.ru/maps/?rtext=~'+c.lat+','+c.lon+'&rtt=pedestrian" target="_blank" rel="noopener">Построить маршрут</a>');bounds.push([c.lat,c.lon])});if(bounds.length>1)map.fitBounds(bounds,{padding:[24,24]});if(fallback)fallback.hidden=true;}).catch(()=>{el.innerHTML='<div class="map-unavailable">Интерактивная карта временно недоступна. Выберите кофейню в списке и постройте маршрут из её карточки.</div>';});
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
  const list=cafes(data),customFeatures=data.catalog?.customFeatures||[],title=data.city?.name||cityNames[slug]||slug;
  const walks=walkItems(data),places=data.catalog?.places||[];
  const allTags=[...new Set(list.flatMap(tagsOf))].sort((a,b)=>a.localeCompare(b,"ru"));
  appRoot.innerHTML='<a class="back" href="'+ROOT.href+'">← Все города</a><section class="hero"><div class="eyebrow">ПРИДЁМ · ГОРОДСКОЙ ГИД</div><h1>'+esc(title)+'</h1><p>'+esc(data.catalog?.intro||data.catalog?.about||"Места, которые стоит открыть.")+'</p></section>'+
  '<nav class="city-nav" aria-label="Разделы города"><a href="#cafes-section">Кофейни</a><a href="#map-section">Карта</a>'+(walks.length?'<a href="#walks">Маршруты</a>':"")+(places.length?'<a href="#places">Интересные места</a>':"")+'</nav>'+
  '<section id="cafes-section"><div class="section-head"><h2 class="section-title">Кофейни</h2><span class="muted" id="result-count">'+list.length+' мест</span></div>'+
  '<div class="toolbar"><input id="search" type="search" placeholder="Найти кофейню или адрес" aria-label="Поиск по кофейням"><select id="feature-filter" aria-label="Фильтр по особенностям"><option value="">Все особенности</option>'+allTags.map(t=>'<option value="'+esc(t)+'">'+esc(t==="Качественное зерно"?"Спешелти-кофе":t)+'</option>').join("")+'</select><button id="clear-filters" class="clear-filters" type="button">Сбросить</button></div>'+
  '<div id="active-filter-list" class="active-filter-list"></div><div id="cafes" class="cafe-grid">'+list.map((c,i)=>cafeCard(c,i,customFeatures)).join("")+'</div></section>'+
  mapHtml(list)+renderWalks(walks)+renderPlaces(places)+'<dialog id="cafe-dialog" class="cafe-dialog" aria-label="Карточка кофейни"></dialog>';
  const grid=document.querySelector("#cafes"),dialog=document.querySelector("#cafe-dialog"),input=document.querySelector("#search"),select=document.querySelector("#feature-filter");
  function openCard(index){const cafe=list[index];if(!cafe)return;dialog.innerHTML=cafeDetails(cafe,customFeatures);if(!dialog.open)dialog.showModal();}
  function applyFilters(){const q=input.value.trim().toLocaleLowerCase("ru"),tag=select.value;const filtered=list.map((c,i)=>({c,i})).filter(({c})=>(!q||[c.name,c.title,c.address,c.description].some(v=>String(v||"").toLocaleLowerCase("ru").includes(q)))&&(!tag||tagsOf(c).includes(tag)));grid.innerHTML=filtered.map(({c,i})=>cafeCard(c,i,customFeatures)).join("")||'<p class="empty">Ничего не найдено. Попробуйте изменить фильтры.</p>';document.querySelector("#result-count").textContent=filtered.length+" из "+list.length+" мест";document.querySelector("#active-filter-list").textContent=tag?"Выбрано: "+(tag==="Качественное зерно"?"Спешелти-кофе":tag):"";}
  grid.addEventListener("click",event=>{const card=event.target.closest("[data-cafe-index]");if(card)openCard(Number(card.dataset.cafeIndex));});
  grid.addEventListener("keydown",event=>{const card=event.target.closest("[data-cafe-index]");if(card&&(event.key==="Enter"||event.key===" ")){event.preventDefault();openCard(Number(card.dataset.cafeIndex));}});
  dialog.addEventListener("click",event=>{if(event.target===dialog||event.target.closest(".detail-close"))dialog.close();});
  input.addEventListener("input",applyFilters);select.addEventListener("change",applyFilters);document.querySelector("#clear-filters").addEventListener("click",()=>{input.value="";select.value="";applyFilters();});
  initMap(list);
 }catch(e){console.error(e);appRoot.innerHTML='<p class="empty">Не удалось загрузить опубликованный каталог. Попробуйте обновить страницу.</p>'}
}
render();