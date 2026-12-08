const ROOT=new URL("./",document.querySelector('script[src$="app.js"]').src);
const appRoot=document.querySelector("#app");
const cityNames={cheboksary:"Чебоксары","5gorsk":"Пятигорск",novoross:"Новороссийск",voronezh:"Воронеж",krasnodar:"Краснодар"};
const ESC={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>ESC[c]);
const asset=p=>{const path=typeof p==="string"?p:p?.url||p?.src||p?.path;return path?new URL("assets/"+String(path).replace(/^\//,""),ROOT).href:""};
const cafes=d=>(d?.catalog?.shops||[]).filter(c=>c&&!c.hidden&&!c.demo);
const aliases={"Specialty":"Качественное зерно","Отборный кофе":"Качественное зерно","Pet-friendly":"Можно с питомцами","Dog-friendly":"Можно с питомцами","Можно с животными":"Можно с питомцами","Веранда":"Есть столики на улице","Летняя веранда":"Есть столики на улице","Еда":"Полноценная еда","Сытные блюда":"Полноценная еда","Интересный интерьер":"Необычный интерьер"};
const featureName=n=>aliases[n]||n;
const tagsOf=c=>(Array.isArray(c.tags)?c.tags:[]).map(t=>featureName(typeof t==="string"?t:t?.label||t?.name||"")).filter(Boolean);
function citySlug(){return decodeURIComponent(location.pathname.slice(ROOT.pathname.length).replace(/^\/+|\/+$/g,""))||null}
function cityCard(city){return '<a class="city-card" href="'+esc(city.slug)+'/"><div><div class="eyebrow">ГОРОДСКОЙ ГИД</div><h2>'+esc(city.name||cityNames[city.slug]||city.slug)+'</h2><div class="count">Кофейни, места и маршруты</div></div><span class="arrow">↗</span></a>'}
function cafeCard(c,i){
 const photos=Array.isArray(c.photos)?c.photos:[];
 const first=photos[0]||c.photo||c.image;
 const name=c.name||c.title||"Кофейня",address=c.address||"";
 const tags=tagsOf(c);
 return '<article class="cafe-card" role="button" tabindex="0" data-cafe-index="'+i+'" aria-label="Подробнее о кофейне '+esc(name)+'">'+(first?'<img loading="lazy" src="'+esc(asset(first))+'" alt="'+esc(name)+'">':'')+'<div class="cafe-info"><h2>'+esc(name)+'</h2>'+(address?'<p class="cafe-address">'+esc(address)+'</p>':'')+(c.description?'<p class="cafe-preview">'+esc(c.description)+'</p>':'')+'<div class="tags">'+tags.map(t=>'<span class="tag">'+esc(t==="Качественное зерно"?"Спешелти-кофе":t)+'</span>').join("")+'</div><span class="card-more">Подробнее <span aria-hidden="true">↗</span></span></div></article>';
}
function cafeDetails(c){
 const photos=(Array.isArray(c.photos)?c.photos:[]).map(p=>typeof p==="string"?p:p?.url||p?.src).filter(Boolean);
 const tags=tagsOf(c);
 const mapLink=c.mapUrl||(Number.isFinite(c.lat)&&Number.isFinite(c.lon)?"https://yandex.ru/maps/?pt="+c.lon+","+c.lat+"&z=17&l=map":"");
 const route=Number.isFinite(c.lat)&&Number.isFinite(c.lon)?"https://yandex.ru/maps/?rtext=~"+c.lat+","+c.lon+"&rtt=pedestrian":mapLink;
 return '<div class="cafe-detail-content"><div class="detail-heading"><div><div class="eyebrow">КОФЕЙНЯ · ПРИДЁМ</div><h2>'+esc(c.name||"Кофейня")+'</h2></div><button class="detail-close" type="button" aria-label="Закрыть">×</button></div>'+(c.address?'<p class="detail-address">'+esc(c.address)+'</p>':'')+(route?'<a class="detail-link" href="'+esc(route)+'" target="_blank" rel="noopener">Построить маршрут ↗</a>':'')+(c.description?'<p class="detail-description">'+esc(c.description)+'</p>':'')+(tags.length?'<div class="detail-features">'+tags.map(t=>'<span class="tag">'+esc(t==="Качественное зерно"?"Спешелти-кофе":t)+'</span>').join("")+'</div>':'')+(c.hours?'<div class="detail-field"><span>Часы работы</span><p class="detail-hours">'+esc(c.hours)+'</p></div>':'')+(photos.length?'<div class="detail-gallery">'+photos.map((p,i)=>'<img loading="lazy" src="'+esc(asset(p))+'" alt="'+esc(c.name||"")+' — фото '+(i+1)+'">').join("")+'</div>':'')+'<div class="detail-contacts">'+(c.telegram?'<a class="detail-link" href="'+esc(c.telegram)+'" target="_blank" rel="noopener">Telegram ↗</a>':'')+(c.website?'<a class="detail-link" href="'+esc(c.website)+'" target="_blank" rel="noopener">Сайт ↗</a>':'')+(mapLink?'<a class="detail-link" href="'+esc(mapLink)+'" target="_blank" rel="noopener">Яндекс Карты ↗</a>':'')+'</div></div>';
}
function mapHtml(list){
 if(!list.some(c=>Number.isFinite(c.lat)&&Number.isFinite(c.lon)))return "";
 return '<section class="guide-section" id="map-section"><div class="section-head"><h2 class="section-title">Карта кофеен</h2><span class="muted">Все отмеченные места</span></div><div id="city-map" class="city-map" role="region" aria-label="Карта кофеен"></div></section>';
}
function initMap(list){
 const el=document.getElementById("city-map");if(!el)return;
 const valid=list.filter(c=>Number.isFinite(c.lat)&&Number.isFinite(c.lon));if(!valid.length)return;
 const load=()=>new Promise((resolve,reject)=>{if(window.L)return resolve();const css=document.createElement("link");css.rel="stylesheet";css.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";document.head.appendChild(css);const s=document.createElement("script");s.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";s.onload=resolve;s.onerror=reject;document.head.appendChild(s)});
 load().then(()=>{const map=L.map(el,{scrollWheelZoom:false}).setView([valid.reduce((a,c)=>a+c.lat,0)/valid.length,valid.reduce((a,c)=>a+c.lon,0)/valid.length],13);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"&copy; OpenStreetMap"}).addTo(map);const bounds=[];valid.forEach(c=>{L.marker([c.lat,c.lon]).addTo(map).bindPopup("<strong>"+esc(c.name)+"</strong><br>"+esc(c.address||""));bounds.push([c.lat,c.lon])});if(bounds.length>1)map.fitBounds(bounds,{padding:[24,24]})}).catch(()=>{el.innerHTML='<div class="map-unavailable">Карта временно недоступна</div>'});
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
  const list=cafes(data),title=data.city?.name||cityNames[slug]||slug;
  const allTags=[...new Set(list.flatMap(tagsOf))].sort((a,b)=>a.localeCompare(b,"ru"));
  appRoot.innerHTML='<a class="back" href="'+ROOT.href+'">← Все города</a><section class="hero"><div class="eyebrow">ПРИДЁМ · ГОРОДСКОЙ ГИД</div><h1>'+esc(title)+'</h1><p>'+esc(data.catalog?.intro||data.catalog?.about||"Места, которые стоит открыть.")+'</p></section><nav class="city-nav" aria-label="Разделы города"><a href="#cafes-section">Кофейни</a><a href="#map-section">Карта</a></nav><section id="cafes-section"><div class="section-head"><h2 class="section-title">Кофейни</h2><span class="muted" id="result-count">'+list.length+' мест</span></div><div class="toolbar"><input id="search" type="search" placeholder="Найти кофейню или адрес" aria-label="Поиск"><select id="feature-filter" aria-label="Фильтр"><option value="">Все особенности</option>'+allTags.map(t=>'<option value="'+esc(t)+'">'+esc(t==="Качественное зерно"?"Спешелти-кофе":t)+'</option>').join("")+'</select><button id="clear-filters" class="clear-filters" type="button">Сбросить</button></div><div id="cafes" class="cafe-grid">'+list.map((c,i)=>cafeCard(c,i)).join("")+'</div></section>'+mapHtml(list)+'<dialog id="cafe-dialog" class="cafe-dialog" aria-label="Карточка кофейни"></dialog>';
  const grid=document.querySelector("#cafes"),dialog=document.querySelector("#cafe-dialog"),input=document.querySelector("#search"),select=document.querySelector("#feature-filter");
  function openCard(i){const cafe=list[i];if(!cafe)return;dialog.innerHTML=cafeDetails(cafe);if(!dialog.open)dialog.showModal()}
  function applyFilters(){const q=input.value.trim().toLocaleLowerCase("ru"),tag=select.value;const filtered=list.map((c,i)=>({c,i})).filter(({c})=>(!q||[c.name,c.title,c.address,c.description].some(v=>String(v||"").toLocaleLowerCase("ru").includes(q)))&&(!tag||tagsOf(c).includes(tag)));grid.innerHTML=filtered.map(({c,i})=>cafeCard(c,i)).join("")||'<p class="empty">Ничего не найдено.</p>';document.querySelector("#result-count").textContent=filtered.length+" из "+list.length+" мест"}
  grid.addEventListener("click",e=>{const card=e.target.closest("[data-cafe-index]");if(card)openCard(Number(card.dataset.cafeIndex))});
  dialog.addEventListener("click",e=>{if(e.target===dialog||e.target.closest(".detail-close"))dialog.close()});
  input.addEventListener("input",applyFilters);select.addEventListener("change",applyFilters);
  document.querySelector("#clear-filters").addEventListener("click",()=>{input.value="";select.value="";applyFilters()});
  initMap(list);
 }catch(e){console.error(e);appRoot.innerHTML='<p class="empty">Не удалось загрузить каталог. Обновите страницу.</p>'}
}
render();
