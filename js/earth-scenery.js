/* Layered, authored Earth scenery. Drawing never owns physics or combat RNG.
 * The source walk plane is calibrated per image and mapped to world y=438. */
(function(root){'use strict';const MM=root.MM=root.MM||{},W=960,H=540,F=438,TAU=Math.PI*2;
 const scenes=Object.freeze({
  351:{key:'chn-351',floor:.75,canopy:'chn-canopy',air:'mist',glow:'#d5e6ca'},352:{key:'chn-352',floor:.745,canopy:'chn-canopy',air:'river',glow:'#d9f0da'},353:{key:'chn-353',floor:.675,canopy:'chn-canopy',air:'dust',glow:'#ead197'},354:{key:'chn-354',floor:.75,canopy:'chn-canopy',air:'mist',glow:'#e6e8cc'},355:{key:'chn-355',floor:.71,canopy:'chn-canopy',air:'jade',glow:'#9ae3c4'},
  356:{key:'jpn-356',floor:.667,canopy:'chn-canopy',air:'mist',glow:'#e8d8ad'},357:{key:'jpn-357',floor:.665,canopy:'chn-canopy',air:'pollen',glow:'#e8d6ac'},358:{key:'jpn-358',floor:.625,canopy:null,air:'moon',glow:'#bfd7ef'},359:{key:'jpn-359',floor:.60,canopy:'chn-canopy',air:'river',glow:'#e7d8c0'},360:{key:'jpn-360',floor:.665,canopy:'chn-canopy',air:'jade',glow:'#c2e2e0'},
  361:{key:'kor-361',floor:.65,canopy:'kor-canopy',air:'mist',glow:'#dbe5d4'},362:{key:'kor-362',floor:.66,canopy:'kor-canopy',air:'pollen',glow:'#bee4cf'},363:{key:'kor-363',floor:.64,canopy:null,air:'jade',glow:'#c2e5ef'},364:{key:'kor-364',floor:.65,canopy:null,air:'river',glow:'#e9d8bf'},365:{key:'kor-365',floor:.66,canopy:null,air:'moon',glow:'#c7e7ff'},
  366:{"key":"prk-366","floor":0.727,"canopy":null,"air":"mist","glow":"#d5eaff","note":"Thác băng bên sườn núi đón ánh bình minh."},
  367:{"key":"prk-367","floor":0.725,"canopy":null,"air":"pollen","glow":"#d2e6c1","note":"Thân linh sam già bao quanh một lối đá phủ rêu."},
  368:{"key":"prk-368","floor":0.734,"canopy":null,"air":"river","glow":"#edc699","note":"Ruộng bậc đá và kênh hứng mưa dưới chiều đồng."},
  369:{"key":"prk-369","floor":0.726,"canopy":null,"air":"river","glow":"#8ee5c9","note":"Cột bazan kẹp dòng thác xanh giữa khe núi."},
  370:{"key":"prk-370","floor":0.721,"canopy":null,"air":"mist","glow":"#f2d1e9","note":"Cổng gạc hươu trên sân đá nhìn xuống biển mây."},
  595:{"key":"egy-595","floor":0.732,"canopy":null,"air":"river","glow":"#f5cc8d","note":"Đĩa Mặt Trời trên bờ Nile, sau dải lau giấy và cột đá."},
  865:{"key":"deu-865","floor":0.736,"canopy":null,"air":"pollen","glow":"#efc089","note":"Cây sồi mùa thu ôm vòng di tích trên sườn rừng."},
  1085:{"key":"usa-1085","floor":0.737,"canopy":null,"air":"mist","glow":"#d5e8ec","note":"Cổng đại bàng dưới vách granite và thác cao."},
  1200:{"key":"bra-1200","floor":0.727,"canopy":null,"air":"pollen","glow":"#aedd8e","note":"Rễ cây khổng lồ phủ lối ven vùng rừng ngập nước."},
  1260:{"key":"aus-1260","floor":0.721,"canopy":null,"air":"dust","glow":"#ffd3a2","note":"Bạch đàn và bậc đá sa thạch đỏ uốn quanh bồn cạn."},
  1325:{"key":"mhl-1325","floor":0.696,"canopy":null,"air":"river","glow":"#8ce5e3","note":"Vòm vỏ ốc xà cừ ở mép một đầm san hô dưới trời sao."},
  376:{key:'vnm-376',floor:.72,canopy:'vnm-canopy',air:'river',glow:'#f4d893'},377:{key:'vnm-377',floor:.76,canopy:'vnm-canopy',air:'pollen',glow:'#ecd794'},378:{key:'vnm-378',floor:.72,canopy:'vnm-canopy',air:'mist',glow:'#d5e6e8'},379:{key:'vnm-379',floor:.67,canopy:'vnm-canopy',air:'dust',glow:'#e8ca88'},380:{key:'vnm-380',floor:.72,canopy:'vnm-canopy',air:'jade',glow:'#e8c98a'}
 });
 const keys=[...new Set(Object.values(scenes).flatMap(s=>[s.key,s.canopy].filter(Boolean)))],images=new Map(),loads=new Map(),poses=new WeakMap();
 const src=root.document?.currentScript?.src,base=src&&typeof URL==='function'?new URL('../',src).href:'',version=src&&typeof URL==='function'?new URL(src).search:'';
 const finite=(n,f=0)=>Number.isFinite(n)?n:f,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 const path=key=>'assets/backgrounds/earth-v2/'+key+'.webp';
 function setImage(key,image){const w=image?.naturalWidth||image?.width,h=image?.naturalHeight||image?.height;if(!keys.includes(key)||!(w>0&&h>0))return false;images.set(key,{image,w,h});return true;}
 function load(key){if(!keys.includes(key)||typeof root.Image!=='function')return Promise.resolve(false);if(loads.has(key))return loads.get(key);const p=new Promise(resolve=>{const im=new root.Image();im.decoding='async';im.onload=()=>resolve(setImage(key,im));im.onerror=()=>resolve(false);im.src=base+path(key)+version;});loads.set(key,p);return p;}
 function preloadLevel(level){const s=level?.earth&&scenes[level.id];return s?Promise.all([load(s.key),load(s.canopy)]):Promise.resolve([]);}
 const preloadAll=()=>Promise.all(keys.map(load));
 function geometry(w,h,floor,offset=0){const scale=Math.max((W+20)/w,F/(h*floor),(H-F)/(h*(1-floor)));return {x:(W-w*scale)/2+offset,y:F-h*floor*scale,w:w*scale,h:h*scale,ground:F};}
 function poseFor(g,time){const animated=g.settings?.effects!==false&&!g.settings?.reducedMotion;let p=poses.get(g);const t=finite(time);if(!p||p.level!==g.level.id||t<p.time){p={level:g.level.id,time:t,camera:0};poses.set(g,p);}const dt=clamp(t-p.time,0,.1),target=clamp((finite(g.player?.x,480)-480)/480,-1,1);if(dt>0)p.camera+=(target-p.camera)*(1-Math.exp(-dt*5));p.time=t;return {time:animated?t:0,camera:animated?p.camera:0,animated};}
 function clip(c,x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore();}
 function atmosphere(c,s,p){const t=p.time;
  if(s.air==='mist'||s.air==='river'||s.air==='jade'){c.save();const y=s.air==='mist'?290:355,gr=c.createLinearGradient(0,y-50,0,y+35);gr.addColorStop(0,'#d8eeea00');gr.addColorStop(.5,s.air==='jade'?'#b2ecd115':'#daeeeb24');gr.addColorStop(1,'#d8eeea00');c.fillStyle=gr;c.fillRect(0,y-50,W,85);for(let i=0;i<3;i++){const x=((i*353+t*5)%1300)-170,yy=y+i*13;c.globalAlpha=.05;c.fillStyle=s.glow;c.beginPath();c.ellipse(x,yy,210,17,0,0,TAU);c.fill();}c.restore();}
  if(s.air==='river'){c.save();for(let i=0;i<7;i++){const x=420+i*22+Math.sin(t*.7+i)*3,y=365+i%3*11;c.strokeStyle='#f5e8ba';c.globalAlpha=.08+.04*Math.sin(t*1.3+i);c.lineWidth=.6;c.beginPath();c.ellipse(x,y,13+i%3*5,1.1,0,0,Math.PI);c.stroke();}c.restore();}
  c.save();c.fillStyle=s.glow;for(let i=0;i<15;i++){const x=((i*83+t*(2+i%3))%1000)-20,y=68+(i*47)%310+Math.sin(t*.6+i)*7,alpha=.06+(Math.sin(t+i*.8)+1)*.045;c.globalAlpha=alpha;c.beginPath();c.arc(x,y,i%4===0?1.5:.8,0,TAU);c.fill();}c.restore();
 }
 function draw(c,g,time=0){const s=g.level?.earth&&scenes[g.level.id];if(!s)return false;const a=images.get(s.key);if(!a){preloadLevel(g.level);return false;}const p=poseFor(g,time),pos=geometry(a.w,a.h,s.floor),far=geometry(a.w,a.h,s.floor,-p.camera*4);
  c.save();clip(c,0,0,W,F,()=>{c.drawImage(a.image,far.x,far.y,far.w,far.h);const depth=c.createLinearGradient(0,0,0,F);depth.addColorStop(0,'#0c223600');depth.addColorStop(.6,'#0c223608');depth.addColorStop(1,'#0b1f302b');c.fillStyle=depth;c.fillRect(0,0,W,F);atmosphere(c,s,p);
   const near=images.get(s.canopy);if(near){c.save();c.globalAlpha=.72;c.translate(W*.5-p.camera*11,0);c.rotate(Math.sin(p.time*.65)*.0012);const w=W+38,h=w*near.h/near.w;c.drawImage(near.image,-w/2,-h*.07,w,h);c.restore();}});
  // The foreground rock face stays fixed while the distant scene pans. The
  // upper and lower clips share the same exact image scale and walk anchor.
  clip(c,0,F,W,H-F,()=>c.drawImage(a.image,pos.x,pos.y,pos.w,pos.h));c.restore();return true;
 }
 MM.EarthScenery={scenes,keys,path,load,setImage,preloadLevel,preloadAll,geometry,poseFor,draw,status:()=>({ready:images.size,total:keys.length})};
})(typeof window!=='undefined'?window:globalThis);
