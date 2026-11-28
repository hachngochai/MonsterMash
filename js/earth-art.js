/* Authored alpha sprites on connected deforming surfaces. Paint only: never
 * changes collision boxes, positions, attack clocks, HP or random state. */
(function(root){'use strict';
 const MM=root.MM=root.MM||{},manifest=MM.EarthSpriteManifest||{},images=new Map(),loads=new Map(),poses=new WeakMap();
 const source=root.document?.currentScript?.src,base=source&&typeof URL==='function'?new URL('../',source).href:'',version=source&&typeof URL==='function'?new URL(source).search:'';
 const finite=(x,f=0)=>Number.isFinite(x)?x:f,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
 const design=e=>MM.EarthConfig?.getEnemy?.(e);
 function keyFor(d){
  if(!d)return null;
  const id=d.id.toLowerCase();
  if(manifest[id])return id;
  return d.prototype?null:(d.role==='boss'?'boss-':'')+d.shape;
 }
 const flyers=new Set(['gull','windBell','bat','bird','eagle','crane','phoenix','firefly','moth','dragonKite','lantern','scroll','wisp','wind','shadow']);
 function setSprite(key,image){const w=image?.naturalWidth||image?.width,h=image?.naturalHeight||image?.height;if(!manifest[key]||!(w>0&&h>0))return false;images.set(key,{image,frame:[0,0,w,h]});return true;}
 function load(key){if(!manifest[key]||typeof root.Image!=='function')return Promise.resolve(false);if(loads.has(key))return loads.get(key);
  const pending=new Promise(resolve=>{const im=new root.Image();im.decoding='async';im.onload=()=>resolve(setSprite(key,im));im.onerror=()=>resolve(false);im.src=base+manifest[key].path+version;});loads.set(key,pending);return pending;}
 function preloadLevel(level){if(!level?.earth)return Promise.resolve([]);const keys=(level.types||[]).map(type=>keyFor(design(type)));if(['JPN','KOR'].includes(level.countryId))keys.push('hero-'+level.countryId.toLowerCase());if(level.bossArchetype)keys.push(keyFor(design(level.bossArchetype)));return Promise.all([...new Set(keys)].filter(Boolean).map(load));}
 const preloadAll=()=>Promise.all(Object.keys(manifest).map(load));
 function poseFor(e,time,animated=true){const t=finite(time);let p=poses.get(e);if(!p||t<p.time){p={time:t,x:finite(e.x),phase:0,speed:0};poses.set(e,p);}const dt=clamp(t-p.time,0,.1),distance=Math.abs(finite(e.x)-p.x);
  if(dt>0){const relocated=distance>Math.max(70,finite(e.w,70)*1.5),speed=relocated?0:distance/dt;p.speed+=(clamp(speed/70)-p.speed)*(1-Math.exp(-dt*12));if(!relocated)p.phase+=distance/Math.max(24,finite(e.w,60)*.45)*Math.PI*2;}
  p.time=t;p.x=finite(e.x);return {time:animated?t:0,phase:p.phase,move:animated?p.speed:0,breath:animated?Math.sin(t*2.1)*.004:0,wind:animated?clamp(finite(e.castProgress)):0,strike:animated?(e.earthState==='dash'?1:clamp(finite(e.strikeProgress))):0};}
 function deform(shape,u,v,p){let x=u,y=v;const upper=1-smooth(.66,.95,v),foot=smooth(.60,.90,v),stride=p.phase+Math.cos(u*Math.PI*4)*Math.PI*.5;
  if(!flyers.has(shape)){x+=Math.sin(stride)*p.move*.027*foot;y-=Math.max(0,Math.cos(stride))*p.move*.034*foot;y-=Math.sin(p.phase*2)*p.move*.005*upper;}
  if(['snake','stoneSnake','fish','koi','water','wisp','wind'].includes(shape)){const tail=1-smooth(.25,.85,u);y+=Math.sin(p.time*3.2-u*6)*.017*tail;x+=Math.sin(p.time*2.1+v*4)*.01*tail;}
  if(flyers.has(shape)){const outer=smooth(.12,.43,Math.abs(u-.5))*(1-smooth(.65,.9,v));y+=Math.sin(p.time*4.4+u*.4)*outer*.038;x+=Math.sin(p.time*2.2)*outer*.01;y+=Math.sin(p.time*2)*.006;}
  if(shape==='sea-turtle'){const flipper=smooth(.52,.9,v)*(1-smooth(.65,.94,u));y+=Math.sin(p.time*3.4+u*5)*.035*flipper;x+=Math.cos(p.time*3.4+u*5)*.018*flipper;}
  if(shape==='tiger'){const tail=(1-smooth(.1,.4,u))*(1-smooth(.4,.85,v));y+=Math.sin(p.time*3-u*6)*.012*tail;}
  if(['tree','treant','teaSprout','sprout'].includes(shape)){const canopy=1-smooth(.25,.75,v);x+=Math.sin(p.time*1.6+v*4)*canopy*.012;}
  const head=smooth(.54,.8,u)*(1-smooth(.38,.64,v));x+=(p.wind*-.018+p.strike*.028)*head;y+=(p.wind*.01-p.strike*.014)*head;
  x+=(u-.5)*p.breath*upper;y-=p.breath*upper;return [x,y];}
  function surface(c,art,box,warp,columns,rows){
    const [x,y,w,h]=box,grid=[];
    for(let row=0;row<=rows;row++){const line=[];for(let col=0;col<=columns;col++){const u=col/columns,v=row/rows,[du,dv]=warp(u,v);line.push({s:[x+u*w,y+v*h],d:[x+du*w,y+dv*h]});}grid.push(line);}
    function triangle(a,b,d){
      const [ax,ay]=a.s,[bx,by]=b.s,[dx,dy]=d.s,[px,py]=a.d,[qx,qy]=b.d,[rx,ry]=d.d;
      const det=(bx-ax)*(dy-ay)-(dx-ax)*(by-ay);if(Math.abs(det)<1e-9)return;
      const aa=((qx-px)*(dy-ay)-(rx-px)*(by-ay))/det,bb=((qy-py)*(dy-ay)-(ry-py)*(by-ay))/det;
      const cc=((rx-px)*(bx-ax)-(qx-px)*(dx-ax))/det,dd=((ry-py)*(bx-ax)-(qy-py)*(dx-ax))/det;
      const cx=(px+qx+rx)/3,cy=(py+qy+ry)/3;
      c.save();c.beginPath();for(const [i,[xx,yy]] of [[px,py],[qx,qy],[rx,ry]].entries()){
        const length=Math.max(.001,Math.hypot(xx-cx,yy-cy)),ex=xx+(xx-cx)/length*.32,ey=yy+(yy-cy)/length*.32;
        if(i)c.lineTo(ex,ey);else c.moveTo(ex,ey);
      }c.closePath();c.clip();c.transform(aa,bb,cc,dd,px-aa*ax-cc*ay,py-bb*ax-dd*ay);
      const l=Math.max(x,Math.min(ax,bx,dx)-1),top=Math.max(y,Math.min(ay,by,dy)-1),r=Math.min(x+w,Math.max(ax,bx,dx)+1),bottom=Math.min(y+h,Math.max(ay,by,dy)+1);
      c.drawImage(art.image,art.frame[0]+(l-x)/w*art.frame[2],art.frame[1]+(top-y)/h*art.frame[3],(r-l)/w*art.frame[2],(bottom-top)/h*art.frame[3],l,top,r-l,bottom-top);c.restore();
    }
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){triangle(grid[row][col],grid[row][col+1],grid[row+1][col]);triangle(grid[row][col+1],grid[row+1][col+1],grid[row+1][col]);}
  }
 function draw(c,g,e,time=0){if(!g.level?.earth)return false;const d=design(e),key=keyFor(d),a=images.get(key);if(!a){if(key)load(key);return false;}
  const animated=g.settings?.effects!==false&&!g.settings?.reducedMotion&&!(e.petrifiedTime>0),clock=finite(e.earthClock,finite(time)),pose=poseFor(e,clock,animated);
  const width=Math.max(4,finite(e.w,64)),height=Math.max(4,finite(e.h,68)),fit=Math.min(width/a.frame[2],height/a.frame[3]),w=a.frame[2]*fit,h=a.frame[3]*fit;
  c.save();c.globalAlpha*=e.phase==='warning'?.5:1;c.fillStyle='#0a211f36';c.beginPath();c.ellipse(finite(e.x),finite(e.y,438)+2,width*.42,Math.max(2,height*.036),0,0,Math.PI*2);c.fill();c.translate(finite(e.x),finite(e.y,438));c.scale(e.dir<0?-1:1,1);
  if(e.earthState==='ambush')c.globalAlpha*=.66;
  if(e.earthWard>0||e.boss&&(e.earthPhase||1)>1){c.save();const color=e.earthWard>0?(d.countryId==='KOR'?'#b7edff50':'#f6db8660'):'#ae78e530',glow=c.createRadialGradient(0,-h*.5,h*.05,0,-h*.5,Math.max(w,h)*.66);glow.addColorStop(0,color);glow.addColorStop(1,'#00000000');c.fillStyle=glow;c.fillRect(-w*.8,-h*1.25,w*1.6,h*1.5);if(e.earthWard>0){c.strokeStyle=d.countryId==='KOR'?'#c4eeff9c':'#e6d68b8c';c.lineWidth=1.6;c.beginPath();c.ellipse(0,-h*.5,w*.58,h*.56,0,0,Math.PI*2);c.stroke();}c.restore();}
  if(e.petrifiedTime>0)c.filter='grayscale(1)';else if(e.hit>0)c.filter='brightness(1.2)';
  const box=[-w/2,-h,w,h];if(animated)surface(c,a,box,(u,v)=>deform(key==='mhl_guardian'?'sea-turtle':d.shape,u,v,pose),e.boss?8:4,e.boss?8:5);else c.drawImage(a.image,...a.frame,...box);c.restore();return true;}
 function drawHero(c,g,time=0){const h=g.earthHero,p=g.player,a=images.get('hero-'+String(h?.countryId||'').toLowerCase());if(!g.level?.earth||!['JPN','KOR'].includes(h?.countryId)||!(h.remaining>0)||!p||!a)return false;const moving=g.settings?.effects!==false&&!g.settings?.reducedMotion,pose=poseFor(p,time,moving);pose.strike=moving&&p.shotTimer>0?Math.sin(Math.min(1,p.shotTimer/Math.max(.01,p.shotCooldown||.6))*Math.PI):0;const height=p.h*(h.countryId==='KOR'?1.12:1),width=height*a.frame[2]/a.frame[3],box=[-width/2,-height,width,height];c.save();c.translate(p.x,p.y);c.scale(p.dir<0?-1:1,1);if(moving)surface(c,a,box,(u,v)=>deform('guardian',u,v,pose),6,6);else c.drawImage(a.image,...a.frame,...box);if(h.guard>0){c.strokeStyle=h.countryId==='KOR'?'#c2f2ffbb':'#d4f5e389';c.lineWidth=1.5;c.beginPath();c.ellipse(0,-height*.5,width*.6,height*.6,0,0,Math.PI*2);c.stroke();}c.restore();return true;}
 MM.EarthArt={draw,drawHero,load,preloadLevel,preloadAll,setSprite,keyFor,poseFor,deform,manifest,loaded:key=>images.has(key),status:()=>({ready:images.size,total:Object.keys(manifest).length})};
})(typeof window!=='undefined'?window:globalThis);
