/* The Violet Return Portal: cinematic time is isolated from combat, save and
 * resource clocks. Native cubic actor copies preserve the original hero. */
(function(root){'use strict';
 const MM=root.MM=root.MM||{},W=960,H=540,TAU=Math.PI*2,callbacks=new WeakMap();
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},lerp=(a,b,x)=>a+(b-a)*x;
 const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 function poly(c,pts,color){c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fillStyle=color;c.fill();}
 function text(c,value,x,y,size=20,color='#e6e6c9',serif=false){c.font=`${serif?700:500} ${size}px ${serif?(MM.Typography?.serif||'Georgia, serif'):(MM.Typography?.sans||'Arial, sans-serif')}`;c.textAlign='center';c.textBaseline='middle';if('letterSpacing'in c)c.letterSpacing='0px';if('fontKerning'in c)c.fontKerning='normal';c.fillStyle=color;c.fillText(value.normalize('NFC'),x,y);}
 function glow(c,x,y,r,color){const gr=c.createRadialGradient(x,y,1,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,'#00000000');rect(c,x-r,y-r,r*2,r*2,gr);}
 function block(c,x,y,w,h,color,edge='#071a25'){if(MM.EarthRenderer?.block)MM.EarthRenderer.block(c,x,y,w,h,color,'#ffffff35','#00000038',edge);else{rect(c,x,y,w,h,edge);rect(c,x+2,y+2,w-4,h-4,color);rect(c,x+2,y+2,w-4,3,'#c7d8d149');}}
 function stars(c,time=0,alpha=1){c.save();c.globalAlpha=alpha;for(let i=0;i<85;i++){const x=(i*137+59)%960,y=(i*83+27)%420,size=i%7?1:2;rect(c,x,y,size,size,i%4?'#9ab7c1':'#e7dfcc');}c.restore();}
 function earth(c,x,y,r,time=0){
  if(MM.EarthWorldMap?.drawGlobe){MM.EarthWorldMap.drawGlobe(c,x,y,r);return;}
  glow(c,x,y,r*1.3,'#8fbfc32b');
  // Stepped ocean sphere; it deliberately draws no approximate borders. The
  // interactive map owns sourced geographic outlines once loaded.
  const rows=24,dy=r*2/rows;for(let row=0;row<rows;row++){const yy=-r+(row+.5)*dy,half=Math.sqrt(Math.max(0,r*r-yy*yy)),left=Math.round(-half/4)*4,right=Math.round(half/4)*4;
   const gr=c.createLinearGradient(x+left,y+yy,x+right,y+yy);gr.addColorStop(0,'#163a58');gr.addColorStop(.35,'#398d98');gr.addColorStop(.7,'#59b5b4');gr.addColorStop(1,'#193c56');rect(c,x+left,y-r+row*dy,right-left,dy+.5,gr);
   if(row%4===0&&row>2&&row<21){const shift=Math.sin(time*.08+row)*r*.12,width=(right-left)*.38;rect(c,x+left*.55+shift,y-r+row*dy,width,dy*.7,'#d2e8d255');}
  }
  c.save();c.globalAlpha=.3;c.strokeStyle='#acd7c8';c.lineWidth=1;for(let i=1;i<6;i++){c.beginPath();c.ellipse(x,y,r*i/6,r,0,0,TAU);c.stroke();}c.restore();
 }
 function ring(c,x,y,rx,ry,time,alpha=1){c.save();c.translate(x,y);c.globalAlpha*=alpha;const gr=c.createRadialGradient(0,0,rx*.65,0,0,rx);gr.addColorStop(0,'#6b43a600');gr.addColorStop(.76,'#9c6bdd22');gr.addColorStop(.91,'#e1b1ffb8');gr.addColorStop(1,'#7f58c900');c.save();c.scale(1,ry/rx);rect(c,-rx,-rx,rx*2,rx*2,gr);c.restore();
  for(let i=0;i<34;i++){const a=i*TAU/34+time*.55,x1=Math.cos(a)*rx*.86,y1=Math.sin(a)*ry*.86;c.save();c.translate(x1,y1);c.rotate(a);block(c,-3,-6,6,12,i%3?'#a87bcb':'#edc8ef','#2e2257');c.restore();}c.restore();}
 function arena(c,t,collapse){const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#060e21');bg.addColorStop(1,'#221b36');rect(c,0,0,W,H,bg);stars(c,t,1-collapse*.3);
  const sh=1-collapse;ring(c,690,218,150*(.7+.3*sh),40,t,.6*sh);glow(c,690,218,150,'#634881'+Math.round(70*sh).toString(16).padStart(2,'0'));
  rect(c,0,438,W,102,'#17222d');rect(c,0,438,W,4,'#758b83');for(let i=0;i<18;i++)block(c,i*58,447,54,27,i%2?'#273a43':'#26313f');
  for(let i=0;i<24;i++){const a=i*2.399,size=11+i%5*6,r=35+(i%7)*12,fade=1-collapse*.85,xx=690+Math.cos(a)*r+Math.sin(i*1.2)*collapse*100,yy=270+Math.sin(a)*r-collapse*(30+i*4);c.save();c.globalAlpha=fade;c.translate(xx,yy);c.rotate(Math.sin(t*1.1+i)*.17+collapse*(i%2?1:-1));block(c,-size/2,-size/2,size,size,i%3?'#3c3b52':'#73577d');if(i%4===0)rect(c,-3,-3,6,6,'#b698df');c.restore();}
 }
 function hero(c,g,x,y,scale,time,dir=1,alpha=1){const p=g.player||{},actor={...p,x,y,dir,vx:140,vy:0,grounded:true,shieldTime:0,stunTime:0,petrifyTime:0,hit:0};c.save();c.globalAlpha*=alpha;c.translate(x,y);c.scale(scale,scale);c.translate(-x,-y);
  if(MM.Renderer?.drawHunter)MM.Renderer.drawHunter(c,actor,time,true,{...g,level:{...g.level,cosmic:false,earth:false},earthHero:null});
  else{block(c,x-15,y-35,30,27,'#69814e');block(c,x-18,y-58,36,29,'#cfb17b');block(c,x-24,y-62,48,8,'#6d8354');rect(c,x+5,y-50,5,5,'#193638');block(c,x-13,y-10,11,11,'#344d3d');block(c,x+4,y-10,11,11,'#344d3d');}
  c.restore();
 }
 function tunnel(c,g,u,time){const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#101629');bg.addColorStop(.5,'#392750');bg.addColorStop(1,'#163c43');rect(c,0,0,W,H,bg);glow(c,650,240,240,'#c2a0dd2e');
  for(let i=0;i<7;i++){const phase=(i/7+u*.75)%1,scale=.15+phase*1.4,alpha=1-phase;ring(c,650,240,130*scale,165*scale,time+i,alpha*.55);}
  for(let i=0;i<45;i++){const a=i*TAU/45,r=90+((i*53+u*900)%550),x=650+Math.cos(a)*r,y=240+Math.sin(a)*r*.65;c.strokeStyle=i%3?'#c1a6e348':'#8fc7c55b';c.lineWidth=i%4?1:2;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*55,y+Math.sin(a)*40);c.stroke();}
  // Planet memories use the existing planet painter rather than asset crops.
  const planets=MM.CosmicConfig?.authored?.regions||[];if(MM.CosmicPlanets?.draw)for(let i=0;i<4;i++){const r=planets[(i*3+Math.floor(u*3))%Math.max(1,planets.length)];if(!r)continue;c.save();c.globalAlpha=.24*Math.sin(clamp(u)*Math.PI);MM.CosmicPlanets.draw(c,r.id,100+i*250,100+(i%2)*200,29);c.restore();}
  earth(c,650,240,lerp(32,110,ease(u)),time);hero(c,g,lerp(300,620,ease(u)),lerp(390,290,ease(u)),lerp(1.3,.5,u),time,1,1-u*.7);
 }
 function arrival(c,g,u,time){const level={id:351,countryId:'CHN',earth:true,earthScene:'river'};if(!MM.EarthRenderer?.drawBackground(c,{...g,level},time)){rect(c,0,0,W,H,'#658b7b');rect(c,0,438,W,102,'#425b3a');}
  const portal=1-ease((u-.1)/.7);if(portal>.001)ring(c,220,335,60,95,time,portal);hero(c,g,lerp(220,425,ease(u)),438,1,time,1,1);for(let i=0;i<18;i++){const a=i*2.4;const fade=clamp(1-u*1.2);c.save();c.globalAlpha=fade;block(c,220+Math.cos(a)*u*130,330+Math.sin(a)*u*95,5+i%3*2,5+i%3*2,'#b797d2');c.restore();}
  const title=ease((u-.45)/.35);c.save();c.globalAlpha=title;rect(c,70,65,820,126,'#132b32d9');rect(c,70,65,820,2,'#ccb984');text(c,'CHƯƠNG VIII · THE EARTH CHRONICLES',480,91,12,'#d7c88e');text(c,'TRÁI ĐẤT PHỤC HƯNG',480,128,30,'#eff0d4',true);text(c,'Những bí ẩn trên quê hương Trái Đất mới chỉ bắt đầu.',480,165,14,'#c7d7bd');c.restore();
 }
 function begin(g,done){if(!g||g.earthTransition||g.cinematic||g.ufoCinematic||g.level?.id!==350||g.screen!=='won')return false;
  const duration=g.settings?.reducedMotion?2.4:12;g.earthTransition={time:0,duration,previousScreen:g.screen,finished:false};callbacks.set(g,typeof done==='function'?done:null);g.screen='earth-transition';g.clearInputs?.();
  for(const key of ['result-overlay','home-overlay','stage-banner','toast'])if(g.ui?.[key])g.ui[key].hidden=true;
  if(g.ui?.['cinematic-skip']){g.ui['cinematic-skip'].hidden=false;g.ui['cinematic-skip'].textContent='Bỏ qua ›';}return true;
 }
 function complete(g){const s=g?.earthTransition;if(!s||s.finished)return false;s.finished=true;g.earthTransition=null;g.screen=s.previousScreen;g.lastTime=0;if(g.ui?.['cinematic-skip'])g.ui['cinematic-skip'].hidden=true;const done=callbacks.get(g);callbacks.delete(g);done?.();return true;}
 function update(g,dt){const s=g?.earthTransition;if(!s)return false;if(!Number.isFinite(dt)||dt<=0)return true;s.time=Math.min(s.duration,s.time+dt);if(s.time>=s.duration-1e-8)complete(g);return true;}
 const skip=g=>complete(g);
 function clear(g){if(!g)return false;const s=g.earthTransition;if(!s)return false;g.earthTransition=null;callbacks.delete(g);if(g.screen==='earth-transition')g.screen=s.previousScreen;if(g.ui?.['cinematic-skip'])g.ui['cinematic-skip'].hidden=true;return true;}
 function draw(c,g){const s=g?.earthTransition;if(!s)return false;const u=clamp(s.time/s.duration),time=g.settings?.reducedMotion?0:s.time;c.save();
  if(u<.27){const v=ease(u/.27);arena(c,time,v);hero(c,g,280,438,1,time,1);if(u>.16){const q=ease((u-.16)/.11);ring(c,465,330,72*q,106*q,time,q);c.save();c.globalAlpha=q;earth(c,465,330,37,time);c.restore();}text(c,'Lõi kỳ dị đã tan. Một con đường trở về đang mở ra.',480,495,14,'#c8b9d6');}
  else if(u<.48){const v=(u-.27)/.21;arena(c,time,1);ring(c,465,330,72,106,time);c.save();c.globalAlpha=.8;earth(c,465,330,37,time);c.restore();hero(c,g,lerp(280,465,ease(v)),438,1,time,1,1-ease((v-.65)/.35));if(v>.6)glow(c,465,330,120,'#c99af555');text(c,'CỔNG HỒI QUY · THE VIOLET RETURN PORTAL',480,494,13,'#dec8ef');}
  else if(u<.74)tunnel(c,g,(u-.48)/.26,time);
  else arrival(c,g,(u-.74)/.26,time);
  // Each boundary crosses a brief shared light veil, avoiding hard cuts.
  for(const mark of [.27,.48,.74]){const distance=Math.abs(u-mark),alpha=1-ease(distance/.025);if(alpha>0){c.save();c.globalAlpha=alpha*.55;rect(c,0,0,W,H,mark===.74?'#d3dfbb':'#bba2d3');c.restore();}}
  c.restore();return true;
 }
 MM.EarthTransition={begin,update,draw,skip,clear,duration:12};
})(typeof window!=='undefined'?window:globalThis);
