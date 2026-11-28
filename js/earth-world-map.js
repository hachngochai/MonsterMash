/* Sourced map geometry is fetched lazily. Campaign order never depends on it. */
(function(root){'use strict';const MM=root.MM=root.MM||{},ns='http://www.w3.org/2000/svg';let geoPromise=null,geometry=null;
 const script=root.document?.currentScript?.src,base=script?new URL('../',script).href:'',version=script?new URL(script).search:'';
 function load(){if(!geoPromise)geoPromise=fetch(base+'assets/earth/world-boundaries.geo.json'+version).then(r=>{if(!r.ok)throw new Error('map-unavailable');return r.json();}).then(data=>{geometry=data;return data;}).catch(e=>{geoPromise=null;throw e;});return geoPromise;}
 function rings(feature){const g=feature.geometry;return g?.type==='Polygon'?[g.coordinates]:g?.type==='MultiPolygon'?g.coordinates:[];}
 function path(feature){return rings(feature).map(poly=>poly.map(ring=>{let result='',prev=null;for(const point of ring){const [lon,lat]=point;if(!Number.isFinite(lon)||!Number.isFinite(lat))continue;result+=(prev!==null&&Math.abs(lon-prev)>180?'M':result?'L':'M')+(lon+180).toFixed(3)+' '+(90-lat).toFixed(3);prev=lon;}return result+'Z';}).join('')).join('');}
 function svgNode(name,attrs,parent){const n=document.createElementNS(ns,name);Object.entries(attrs||{}).forEach(([k,v])=>n.setAttribute(k,v));parent?.append(n);return n;}
 function element(name,cls,text){const e=document.createElement(name);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
 function folded(value){
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().trim();
 }
 function searchLevel(query){
  const match=folded(query).match(/^(?:man\s*)?(\d{3,4})$/);
  if(!match)return null;
  const id=Number(match[1]);
  return MM.CountryRegistry.forLevel(id)?id:null;
 }
 function levelFor(g,id){return MM.EarthConfig.getLevel(id,{testMode:g.testMode===true});}
 function metadata(g,c){
  const count=MM.CountryProgression.completed(g,c.countryId);
  const maps=c.firstMap+'–'+c.lastMap;
  if(count===5)return maps+' · Đã qua 5/5';
  if(c.status==='playable'){
   const state=g.testMode?'Chơi thử':MM.CountryProgression.canEnter(g,c.firstMap)?'Có thể khám phá':'Khóa theo hành trình';
   return maps+' · '+state+' · '+count+'/5';
  }
  return maps+(g.testMode?' · Bản thử từ thiết kế':' · Đang phát triển');
 }
 function summaryLine(g){
  const countries=MM.CountryRegistry.countries;
  const first=countries[0].firstMap,last=countries.at(-1).lastMap;
  if(g.testMode)return countries.length+' quốc gia · '+(last-first+1)+' màn chơi thử · '+first+'–'+last;
  const authored=countries.filter(c=>c.status==='playable').length;
  return countries.length+' quốc gia · '+authored+' chiến dịch đã hoàn thiện · '+(countries.length-authored)+' đang phát triển';
 }
 function renderList(g){
  const u=g.earthUI,query=folded(u.search.value),levelId=searchLevel(query);
  const list=MM.CountryRegistry.countries.filter(c=>{
   if(levelId!==null)return levelId>=c.firstMap&&levelId<=c.lastMap;
   if(u.continent!=='world'&&c.continent!==u.continent||u.subregion&&c.subregion!==u.subregion)return false;
   return !query||folded(c.displayName+' '+c.countryId+' '+c.iso2).includes(query);
  });
  const previousScroll=u.list.scrollTop;
  const fragment=document.createDocumentFragment();
  u.count.textContent=list.length?list.length+' quốc gia':'Không tìm thấy quốc gia';
  for(const c of list){
   const button=element('button',null,c.displayName);
   button.type='button';
   button.setAttribute('aria-pressed',String(c.countryId===u.countryId));
   button.append(element('small',null,metadata(g,c)));
   button.onclick=()=>select(g,c.countryId,levelId);
   fragment.append(button);
  }
  u.list.replaceChildren(fragment);
  u.list.scrollTop=previousScroll;
 }
 function viewport(g,continent='world'){const u=g.earthUI;if(continent==='world'){u.view=[0,0,360,180];}else if(continent==='Antarctica')u.view=[0,144,360,36];else if(continent==='Arctic')u.view=[0,0,360,35];else{
   const entries=MM.CountryRegistry.countries.filter(c=>c.continent===continent||c.subregion===continent),pts=entries.map(c=>c.mapLabel).filter(p=>Array.isArray(p)&&p.length===2);if(!pts.length)return;
   const xs=pts.map(p=>p[0]+180),ys=pts.map(p=>90-p[1]);let minX=Math.min(...xs)-13,maxX=Math.max(...xs)+13,minY=Math.min(...ys)-12,maxY=Math.max(...ys)+12;if(continent==='Oceania'){minX=285;maxX=360;}
   u.view=[Math.max(0,minX),Math.max(0,minY),Math.min(360,maxX)-Math.max(0,minX),Math.min(180,maxY)-Math.max(0,minY)];}
  u.svg.setAttribute('viewBox',u.view.join(' '));}
 function zoom(g,factor){const u=g.earthUI,[x,y,w,h]=u.view||[0,0,360,180],ww=Math.min(360,Math.max(12,w*factor)),hh=ww*h/w;u.view=[Math.max(0,Math.min(360-ww,x+(w-ww)/2)),Math.max(0,Math.min(180-hh,y+(h-hh)/2)),ww,hh];u.svg.setAttribute('viewBox',u.view.join(' '));}
 function select(g,id,pinnedLevel=null){
  const country=MM.CountryRegistry.get(id);
  if(!country)return;
  const u=g.earthUI;
  id=country.countryId;
  u.countryId=id;
  u.pinnedLevel=pinnedLevel>=country.firstMap&&pinnedLevel<=country.lastMap?pinnedLevel:null;
  g.save.earth.currentCountry=id;
  g.save.earth.currentContinent=country.continent;
  g.persist();
  u.code.textContent=id+' · '+country.firstMap+'–'+country.lastMap;
  u.title.textContent=country.displayName;
  u.flag.hidden=!country.flagAsset;
  if(country.flagAsset){
   u.flag.src=base+country.flagAsset;
   u.flag.alt='Quốc kỳ '+country.displayName;
  }else u.flag.removeAttribute('src');
  const bossLevel=levelFor(g,country.lastMap);
  const boss=bossLevel&&MM.EarthConfig.getEnemy(bossLevel.bossArchetype);
  u.summary.textContent=boss?boss.name+' · '+boss.health.toLocaleString('vi-VN')+' HP':'Thiết kế quái, linh vật và anh hùng đang được phát triển.';
  u.note.textContent=metadata(g,country);
  const levelIds=[];
  for(let n=country.firstMap;n<=country.lastMap;n++)levelIds.push(n);
  const next=u.pinnedLevel??levelIds.find(n=>!g.save.completed.includes(n))??country.firstMap;
  u.stages.replaceChildren();
  for(const n of levelIds){
   const level=levelFor(g,n),isBoss=level?.boss??(n===country.lastMap);
   const button=element('button','earth-stage'+(isBoss?' boss':'')+(g.save.completed.includes(n)?' complete':''),String(n));
   button.type='button';
   button.disabled=!level||!MM.CountryProgression.canEnter(g,n);
   button.title='Màn '+n+(level?' · '+level.name:' · Đang phát triển')+(isBoss?' · Boss':'');
   button.setAttribute('aria-label',button.title);
   if(u.pinnedLevel===n)button.setAttribute('aria-current','true');
   button.onclick=()=>g.start(n);
   u.stages.append(button);
  }
  const nextLevel=levelFor(g,next);
  u.launch.disabled=!nextLevel||!MM.CountryProgression.canEnter(g,next);
  u.launch.textContent=!nextLevel?'Đang thiết kế chiến dịch':u.launch.disabled?'Chưa mở trong hành trình':'Chơi màn '+next+' →';
  u.launch.onclick=()=>g.start(next);
  for(const node of u.svg.querySelectorAll('[data-country]')){
   const key=node.getAttribute('data-country');
   node.setAttribute('data-selected',String(key===id));
   node.setAttribute('data-complete',String(MM.CountryProgression.completed(g,key)===5));
  }
  renderList(g);
  renderFlags(g);
 }
 function renderFlags(g){const u=g.earthUI,s=g.save.earth;u.flags.replaceChildren();u.collectionTitle.textContent='Bộ sưu tập quốc kỳ · '+s.flags.length+'/195';if(!s.flags.length)u.flags.append(element('p','earth-note','Ở chiến dịch có quốc kỳ, hạ linh thú màn cuối để thêm cờ vào bộ sưu tập.'));
  for(const id of s.flags){const c=MM.CountryRegistry.get(id);if(!c?.flagAsset)continue;const b=element('button',null,c.displayName+(s.equippedFlag===id?' · Đang trang bị':''));const im=element('img');im.src=base+c.flagAsset;im.alt='Quốc kỳ '+c.displayName;b.prepend(im);b.onclick=()=>{MM.EarthRewards.equip(g,id);select(g,u.countryId,u.pinnedLevel);};u.flags.append(b);}}
 function drawGeometry(g,data){const u=g.earthUI;u.land.replaceChildren();for(const f of data.features||[]){const id=f.properties?.countryId,n=svgNode('path',{d:path(f),class:id?'earth-region':'earth-neutral'},u.land);if(id){const c=MM.CountryRegistry.get(id);if(!c)continue;n.dataset.country=id;n.dataset.ready=String(c.status==='playable');n.dataset.preview=String(g.testMode&&c.status!=='playable');const title=svgNode('title',{},n);title.textContent=c.displayName;n.onclick=()=>select(g,id);}}
  for(const f of data.disputedAreas||[])svgNode('path',{d:path(f),class:'earth-disputed'},u.land);
  for(const c of MM.CountryRegistry.countries){if(!Array.isArray(c.mapLabel))continue;const [lon,lat]=c.mapLabel,n=svgNode('circle',{cx:lon+180,cy:90-lat,r:.65,class:'earth-pin','data-country':c.countryId},u.land);n.onclick=()=>select(g,c.countryId);const title=svgNode('title',{},n);title.textContent=c.displayName;}
  if(!['Antarctica','Arctic'].includes(u.continent))u.message.textContent='';select(g,u.countryId,u.pinnedLevel);}
 function bind(g){if(g.headless||g.earthUI||!MM.EarthConfig)return;const dialog=element('dialog','earth-dialog');dialog.setAttribute('aria-labelledby','earth-world-title');const header=element('div','earth-header'),titles=element('div');titles.append(element('p','earth-kicker','CHƯƠNG VIII · THE EARTH CHRONICLES'));const heading=element('h2',null,'Trái Đất Phục Hưng');heading.id='earth-world-title';titles.append(heading,element('p',null,'Trở về hành tinh xanh. Giải phóng linh thú và khám phá những miền đất.'));const close=element('button','earth-close','×');close.setAttribute('aria-label','Đóng bản đồ Trái Đất');close.onclick=()=>dialog.close();header.append(titles,close);dialog.append(header,element('p','earth-subline',summaryLine(g)));
  const toolbar=element('nav','earth-toolbar');toolbar.setAttribute('aria-label','Chọn châu lục');dialog.append(toolbar);const layout=element('div','earth-layout'),view=element('div','earth-viewport'),svg=svgNode('svg',{viewBox:'0 0 360 180',class:'earth-map',role:'img','aria-label':'Bản đồ thế giới từ dữ liệu Natural Earth'});svgNode('rect',{x:0,y:0,width:360,height:180,fill:'#102f3b'},svg);const grid=svgNode('g',{stroke:'#628b8b',opacity:.16,'stroke-width':.2},svg);for(let x=0;x<=360;x+=30)svgNode('path',{d:'M'+x+' 0V180'},grid);for(let y=0;y<=180;y+=30)svgNode('path',{d:'M0 '+y+'H360'},grid);const land=svgNode('g',{},svg);view.append(svg);const controls=element('div','earth-controls');for(const [label,fn] of [['+ Phóng',()=>zoom(g,.65)],['− Thu',()=>zoom(g,1.55)],['Toàn cầu',()=>viewport(g)]]){const b=element('button',null,label);b.onclick=fn;controls.append(b);}const message=element('p','earth-map-message','Đang tải dữ liệu địa lý…');view.append(controls,message,element('span','earth-compass','N ↑ · NATURAL EARTH'));
  const side=element('aside','earth-country'),code=element('p','earth-code'),title=element('h3'),flag=element('img','earth-country-flag'),summary=element('p','earth-country-summary'),stages=element('div','earth-stages'),launch=element('button','earth-launch'),note=element('p','earth-note');side.append(code,title,flag,summary,stages,launch,note);layout.append(view,side);dialog.append(layout);
  const tools=element('div','earth-list-tools'),search=element('input','earth-search'),count=element('span','earth-note');search.type='search';search.placeholder='Tìm quốc gia, mã ISO hoặc số màn…';search.setAttribute('aria-label','Tìm quốc gia hoặc số màn');count.setAttribute('aria-live','polite');const subregion=element('select','earth-subregion');subregion.setAttribute('aria-label','Chọn khu vực địa lý');const allSubregions=[...new Set(MM.CountryRegistry.countries.map(c=>c.subregion))];for(const name of ['',...allSubregions]){const option=element('option',null,name||'Mọi khu vực');option.value=name;subregion.append(option);}tools.append(search,subregion,count);const list=element('div','earth-list');dialog.append(tools,list);
  const collection=element('details','earth-footer'),collectionTitle=element('summary'),flags=element('div','earth-flags');collection.append(collectionTitle,flags);dialog.append(collection);const source=element('p','earth-note','Địa lý: Natural Earth (public domain). Lớp xám và nét đứt là dữ liệu trung tính/vùng có quy chế riêng; chọn chiến dịch không xác định chủ quyền. Thứ tự khu vực theo thiết kế game.');dialog.append(source);document.body.append(dialog);
  g.earthUI={dialog,svg,land,toolbar,countryId:g.save.earth?.currentCountry||'CHN',pinnedLevel:null,continent:'world',subregion:'',view:[0,0,360,180],message,code,title,flag,summary,stages,launch,note,search,count,list,collectionTitle,flags};search.oninput=()=>{list.scrollTop=0;renderList(g);};
  search.onkeydown=event=>{
   if(event.key!=='Enter')return;
   const id=searchLevel(search.value);
   if(id===null)return;
   event.preventDefault();
   select(g,MM.CountryRegistry.forLevel(id).countryId,id);
   if(!launch.disabled)launch.focus();
  };
  subregion.onchange=()=>{g.earthUI.subregion=subregion.value;renderList(g);if(subregion.value)viewport(g,subregion.value);else viewport(g,g.earthUI.continent);};
  const continents=MM.CountryRegistry.regions;for(const region of [{id:'world',name:'Toàn cầu'},...continents]){const b=element('button',null,region.name||region.displayName||region.id);b.setAttribute('aria-pressed',String(region.id==='world'));b.onclick=()=>{g.earthUI.continent=region.id;g.earthUI.subregion='';subregion.value='';for(const o of subregion.options){o.hidden=!!o.value&&region.id!=='world'&&!MM.CountryRegistry.countries.some(c=>c.continent===region.id&&c.subregion===o.value);}toolbar.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));viewport(g,region.id);renderList(g);if(['Antarctica','Arctic'].includes(region.id)){message.textContent=(region.id==='Antarctica'?'Nam Cực 1326–1335':'Bắc Cực 1336–1345')+' · Vùng sinh thái đang phát triển · Thưởng huy hiệu riêng, không trao quốc kỳ.';}else message.textContent='';};toolbar.append(b);}
  const entry=element('button','earth-entry','VIII · Trái Đất Phục Hưng →');entry.type='button';entry.append(element('small',null,g.testMode?'Bản đồ thế giới · 195 quốc gia chơi thử':'Bản đồ thế giới · 195 quốc gia'));entry.onclick=()=>open(g);(document.querySelector('.atlas-actions')||document.querySelector('.atlas-legend')?.parentElement||document.querySelector('.app'))?.append(entry);
  const hud=element('aside','earth-hud'),hero=element('button',null,'J · Hóa thân'),book=element('button',null,'⚑ Quốc kỳ'),status=element('output');hud.hidden=true;hero.onclick=()=>MM.EarthRewards.activate(g);book.onclick=()=>{open(g);collection.open=true;};hud.append(hero,book,element('span','earth-damage-buff','Vũ khí +100'),status);for(const ev of ['pointerdown','pointermove','pointerup','click'])hud.addEventListener(ev,e=>e.stopPropagation());document.getElementById('stage')?.append(hud);Object.assign(g.earthUI,{hud,hero,status});select(g,g.earthUI.countryId);
  const params=new URLSearchParams(root.location?.search||'');if(params.has('earth')){
   const value=params.get('earth'),id=searchLevel(value);
   const country=id===null?MM.CountryRegistry.get(value):MM.CountryRegistry.forLevel(id);
   open(g,country?.countryId||'CHN',id);
  }}
 function open(g,id,levelId=null){if(!g.earthUI)return false;if(g.screen==='playing')g.togglePause();g.clearInputs?.();if(id)select(g,id,levelId);if(!g.earthUI.dialog.open)g.earthUI.dialog.showModal();if(!geometry)load().then(data=>drawGeometry(g,data)).catch(()=>{g.earthUI.message.textContent='Chưa tải được bản đồ. Danh sách quốc gia vẫn dùng được; đóng rồi mở lại để thử tải lại.';});else if(!g.earthUI.land.childNodes.length)drawGeometry(g,geometry);return true;}
 function sync(g){const u=g.earthUI;if(!u)return;if(g.screen==='home'&&g.level?.earth){const label=g.ui?.['start-label'];if(label&&label.textContent!=='Tiếp bước · Trái Đất')label.textContent='Tiếp bước · Trái Đất';}u.hud.hidden=!g.level?.earth||!['playing','paused'].includes(g.screen);if(u.hud.hidden)return;const h=g.earthHero,active=h?.remaining>0,c=MM.CountryRegistry.get(g.save.earth?.equippedFlag);u.hero.disabled=g.screen!=='playing'||!c||active||h?.cooldown>0;u.hero.textContent=active?'Hóa thân '+h.remaining.toFixed(1)+'s':h?.cooldown>0?'J · '+Math.ceil(h.cooldown)+'s':'J · Hóa thân';u.status.textContent=c?c.hero?.name||c.displayName:'Chưa trang bị quốc kỳ';}
 let globeTexture=null,globeSource=null;
 function drawGlobe(c,x,y,r){
  if(geometry&&globeSource!==geometry&&root.document){const tex=root.document.createElement('canvas');tex.width=720;tex.height=360;const tc=tex.getContext('2d');tc.fillStyle='#195774';tc.fillRect(0,0,720,360);tc.fillStyle='#739a68';for(const f of geometry.features||[]){for(const poly of rings(f)){for(const ring of poly){tc.beginPath();for(let i=0;i<ring.length;i++){const [lon,lat]=ring[i];if(i===0)tc.moveTo((lon+180)*2,(90-lat)*2);else tc.lineTo((lon+180)*2,(90-lat)*2);}tc.closePath();tc.fill();}}}globeTexture=tex;globeSource=geometry;}
  c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();c.fillStyle='#195774';c.fillRect(x-r,y-r,2*r,2*r);if(globeTexture)c.drawImage(globeTexture,x-r,y-r,r*2,r*2);
  const shade=c.createRadialGradient(x-r*.32,y-r*.35,r*.1,x,y,r*1.05);shade.addColorStop(0,'#d6efe014');shade.addColorStop(.65,'#0b263000');shade.addColorStop(1,'#020e21bd');c.fillStyle=shade;c.fillRect(x-r,y-r,r*2,r*2);c.restore();c.save();c.strokeStyle='#a6d3d6';c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.restore();
 }

 MM.EarthWorldMap={bind,open,sync,select,load,drawGlobe};MM.GeoBoundaryRenderer={path,rings};
})(typeof window!=='undefined'?window:globalThis);
