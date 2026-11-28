/* Earth Chronicles: bounded, telegraphed combat primitives driven by authored
 * country designs. These actors never own a legacy biome or change old damage. */
(function(root){'use strict';
 const MM=root.MM=root.MM||{},W=960,F=438,EPS=1e-8;
 const clamp=(n,a=24,b=936)=>Math.max(a,Math.min(b,n));
 const kind=e=>e?.archetype||e?.type,active=g=>g?.level?.earth===true;
 const design=e=>MM.EarthConfig?.getEnemy?.(kind(e))||MM.EarthConfig?.enemies?.[kind(e)]||MM.EarthConfig?.bosses?.[kind(e)];
 const owns=e=>!!design(e),alive=e=>e&&!e.dead&&!e.retired&&e.health>0;
 const balance=()=>MM.EarthConfig.balance;
 const touch=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2&&a.y>b.y-b.h&&a.y-a.h<b.y;
 const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u);};
 const finite=n=>Number.isFinite(n)?n:0;
 function reset(g){g.earth={clock:0,hazards:[],projectiles:[],slow:0,vision:0,force:0};return g.earth;}
 function state(g){return g.earth||reset(g);}
 function setup(g,e){
  if(!active(g)||!owns(e))return false;
  const d=design(e),flying=d.airborne===true||/bird|bat|eagle|firefly|wisp|spirit|crane|moth|kite|phoenix|dragonfly|cloud/i.test(d.shape||'');
  Object.assign(e,{earthState:'walk',earthClock:0,earthCycle:0,earthNext:e.boss?2:balance().cooldown,earthVX:0,earthWard:0,earthContact:0,earthPhase:1,castProgress:0,strikeProgress:0,airborne:flying&&(!e.boss||d.airborne===true)});
  e.baseFlightY=e.airborne?(d.flightHeight??F-85):F;e.y=e.baseFlightY;
  if(e.boss)e.x=clamp(750,e.w/2+30,W-e.w/2-30);
  return true;
 }
 function hazard(g,e,type,x,y,w,h,extra={}){
  const s=state(g),limit=balance().limits.hazards;
  if(s.hazards.length>=limit)return null;
  const z={owner:e,type,x,y,w,h,damage:e?.boss?2:1,warning:balance().warning,life:.65,elapsed:0,hit:false,...extra};
  z.warning=Math.max(0,finite(z.warning));z.initialWarning=z.warning;s.hazards.push(z);return z;
 }
 function projectile(g,e,type,extra={}){
  const s=state(g);if(s.projectiles.length>=balance().limits.projectiles)return null;
  const y=e.y-e.h*.58,p=g.player,a=Math.atan2(p.y-p.h*.5-y,p.x-e.x),speed=balance().projectileSpeed;
  const q={owner:e,type,x:e.x,y,w:18,h:18,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,damage:e.boss?2:1,life:5,...extra};
  s.projectiles.push(q);return q;
 }
 function apply(g,e,spec){
  // Strong Earth attacks have explicit configured damage rather than the old
  // three-HP contact cap; shields, immortality and armor still own protection.
  return g.applyCombatEffect?.({owner:e,sourceBoss:!!e?.boss,ordinaryEnemy:!e?.boss,exactDamage:true,...spec})===true;
 }
 function tell(g,e,skill){
  e.earthState='tell';e.earthSkill=skill;e.earthDuration=e.earthTimer=Math.max(.8,design(e).warning||balance().warning);
  e.targetX=clamp(g.player.x,55,905);e.targetY=g.player.y;e.dir=Math.sign(g.player.x-e.x)||e.dir||1;e.castProgress=0;
 }
 function move(g,e,dt){
  const gap=g.player.x-e.x,d=design(e),ranged=['projectile','burst','mist','fire','wind'].includes(d.ability),stop=e.boss?230:ranged?200:65;
  const target=Math.abs(gap)>stop?Math.sign(gap)*e.speed:0;
  e.earthVX+=(target-e.earthVX)*(1-Math.exp(-dt*7));
  e.x=clamp(e.x+e.earthVX*dt,e.w/2+16,W-e.w/2-16);
  if(Math.abs(e.earthVX)>1)e.dir=Math.sign(e.earthVX);
  e.vx=e.earthVX;
 }
 function startRush(e,mode,span=.75){
  e.earthState=mode;e.earthDuration=e.earthTimer=span;e.startX=e.x;e.startY=e.y;
  e.rushTarget=clamp(e.targetX,e.w/2+16,W-e.w/2-16);e.rushHit=false;
 }

 function fan(g,e,type,shots,spread,speed,damage){
  const middle=(shots-1)/2;
  for(let i=0;i<shots;i++){
   const q=projectile(g,e,type,{damage});
   if(!q)break;
   const angle=Math.atan2(q.vy,q.vx)+(i-middle)*spread;
   q.vx=Math.cos(angle)*speed;
   q.vy=Math.sin(angle)*speed;
  }
 }
 function summonPrototypeMinion(g,e){
  if(typeof g.spawn!=='function'||(g.enemies||[]).filter(other=>alive(other)&&other.earthSummoner).length>=3)return;
  if((g.enemies||[]).some(other=>alive(other)&&other.earthSummoner===e))return;
  const type=g.level.types.find(id=>{
   const candidate=MM.EarthConfig.getEnemy(id);
   return id!==kind(e)&&candidate&&['swarm','melee','projectile'].includes(candidate.ability);
  });
  if(!type)return;
  const child=g.spawn(type,e.dir<0?1:-1);
  if(!child)return;
  child.x=clamp(e.x+e.dir*65,child.w/2+16,W-child.w/2-16);
  child.earthSummoner=e;
  child.earthMinionLife=8;
  child.minion=true;
  child.warning=.8;
  child.maxHealth=child.health=Math.max(1,Math.round(child.maxHealth*.55));
 }
 function prototypeBossCast(g,e){
  const d=design(e),{earthSkill:skill,earthPhase:phase,targetX:x}=e,damage=d.damage;
  switch(skill){
   case 'prototype-swoop':startRush(e,'swoop',1.15);break;
   case 'prototype-pounce':startRush(e,'leap',.95);break;
   case 'prototype-charge':startRush(e,'dash',.92);break;
   case 'prototype-feather-fan':fan(g,e,'feather',phase+2,.16,220+phase*22,damage);break;
   case 'prototype-flame-fan':fan(g,e,'burst',phase+2,.21,190+phase*18,damage);break;
   case 'prototype-waterjet':fan(g,e,'moon-disc',phase+2,.12,240+phase*20,damage);break;
   case 'prototype-crystal-fan':fan(g,e,'shard',phase+2,.18,225+phase*21,damage);break;
   case 'prototype-rake':hazard(g,e,'porcelain-rake',x,F,170,110,{damage,dir:e.dir,warning:.56,life:.44});break;
   case 'prototype-trample':
    hazard(g,e,'shockwave',e.x,F,115,36,{damage,vx:e.dir*185,warning:.6,life:2.4});
    break;
   case 'prototype-ground-rift':
    for(const step of [-1,0,1]){
     const position=clamp(x+step*155,45,W-45);
     hazard(g,e,'rice-rise',position,F,64,128,{damage,warning:.64+Math.abs(step)*.27,life:.68});
    }
    break;
   case 'prototype-ward':e.earthWard=2+((d.variant||0)%3)*.2;break;
   case 'prototype-windfall':
   case 'prototype-eruption':
   case 'prototype-tides':{
    const safe=(e.earthCycle+d.variant)%5;
    const type=skill==='prototype-windfall'?'wind':skill==='prototype-tides'?'moon-seal':'void-tempest';
    for(let lane=0;lane<5;lane++){
     if(lane===safe)continue;
     hazard(g,e,type,96+lane*192,F,105+d.variant*4,184+10*d.variant,{
      damage:3,warning:1.18+lane*.12,life:.76,force:type==='wind'?((lane<safe?1:-1)*100):0
     });
    }
    break;
   }
  }
 }

 function ordinaryCast(g,e){
  const d=design(e),x=e.targetX,damage=d.damage||1;
  switch(d.ability){
   case 'charge':startRush(e,'dash');return;
   case 'leap':startRush(e,e.airborne&&(d.prototype||d.countryId==='JPN')?'swoop':'leap',1);return;
   case 'swarm':fan(g,e,'shard',3,.22,210,damage);break;
   case 'summon':summonPrototypeMinion(g,e);break;
   case 'elite':hazard(g,e,'porcelain-rake',clamp(x,88,W-88),F,152,105,{damage,dir:e.dir,warning:.65,life:.48});break;
   case 'melee':
    if(d.prototype&&e.airborne){startRush(e,'swoop',1.1);return;}
    hazard(g,e,'blade',e.x+e.dir*55,e.y,110,80,{damage,warning:.35});break;
   case 'projectile':projectile(g,e,d.projectile||'shard',{damage});break;
   case 'burst':for(let i=-1;i<=1;i++)projectile(g,e,'burst',{damage,vy:i*75});break;
   case 'ambush':startRush(e,'ambush',.8);hazard(g,e,'ambush',x,F,90,65,{damage,warning:.8,life:.3});return;
   case 'guard':e.earthWard=3;hazard(g,e,'blade',e.x+e.dir*60,F,100,70,{damage,warning:.45});if(d.counterShot)projectile(g,e,'shard',{damage});break;
   case 'slow':hazard(g,e,'slow',x,F,115,26,{damage:0,slow:3,life:3});break;
   case 'mist':hazard(g,e,'mist',x,F,140,150,{damage:0,vision:3,life:2});break;
   case 'wind':for(let i=0;i<(d.windCount||1);i++)hazard(g,e,'wind',clamp(x+(i?180:0)*e.dir),F,125,145,{damage:0,force:e.dir*130,life:1,warning:1+i*.4});break;
   case 'wall':hazard(g,e,'wall',x,F,70,85,{damage,life:2});break;
   case 'shockwave':hazard(g,e,'shockwave',e.x,F,100,32,{damage,vx:e.dir*165,life:3});break;
   case 'fire':for(let i=0;i<(d.fireCount||1);i++)hazard(g,e,'fire',clamp(x+i*120*e.dir),F,95,70,{damage,burn:2,life:1.5,warning:1+i*.35});break;
   case 'teleport':e.x=clamp(x+(x>480?-80:80),e.w/2+16,W-e.w/2-16);hazard(g,e,'teleport',e.x,F,110,90,{damage,warning:.6});break;
   default:hazard(g,e,'blade',e.x+e.dir*55,e.y,110,80,{damage,warning:.35});break;
  }
 }
 function bossCast(g,e){
  if(design(e).prototype){prototypeBossCast(g,e);return;}
  const skill=e.earthSkill,x=e.targetX,phase=e.earthPhase,damage=2;
  switch(skill){
   case 'moon-pounce':startRush(e,'leap',.95);return;
   case 'porcelain-rake':for(let i=0;i<2;i++)hazard(g,e,'porcelain-rake',clamp(x+i*35*e.dir,80,880),F,160,100,{damage:2,dir:e.dir,warning:.18+i*.34,life:.42});break;
   case 'celadon-ward':e.earthWard=2.5;break;
   case 'moon-seal-storm':{const safe=e.earthCycle%5;for(let i=0;i<5;i++)if(i!==safe)hazard(g,e,'moon-seal',96+i*192,F,112,215,{damage:3,warning:1.25+i*.1,life:.8});break;}
   case 'gale-swoop':startRush(e,'swoop',1.25);return;
   case 'feather-volley':for(let i=-2;i<=2;i++){const q=projectile(g,e,'feather',{damage});if(q){const a=Math.atan2(q.vy,q.vx)+i*.14,sp=220+phase*20;q.vx=Math.cos(a)*sp;q.vy=Math.sin(a)*sp;}}break;
   case 'mist-ward':e.earthWard=2.2;hazard(g,e,'mist',e.x,F,165,160,{damage:0,vision:2,warning:.6,life:2});break;
   case 'white-tempest':{const safe=e.earthCycle%4;for(let i=0;i<4;i++)if(i!==safe)hazard(g,e,'wind',120+i*240,F,140,250,{damage:2,force:(i<2?1:-1)*170,warning:1.3+i*.1,life:1.2});break;}
   case 'jade-stomp':hazard(g,e,'jade-stomp',e.x,F,300,40,{damage,warning:.35,life:.5});g.shake=Math.max(g.shake||0,5);break;
   case 'bamboo-volley':for(let i=-1;i<=1;i++)projectile(g,e,'bamboo',{vx:e.dir*(230+phase*25),vy:i*62,damage});break;
   case 'jade-guard':case 'homeland-guard':e.earthWard=3;break;
   case 'horn-charge':startRush(e,'dash',.9);return;
   case 'rice-rise':for(const dx of [-150,0,150])hazard(g,e,'rice-rise',clamp(x+dx,50,910),F,65,135,{damage,warning:.4+Math.abs(dx)/400,life:.65});break;
   case 'void-tempest':for(let i=0;i<4;i++)hazard(g,e,'void-tempest',90+i*240,F,90,220,{damage:4,warning:1.25+i*.15,life:.6});break;
   case 'void-rage':for(const dx of [-150,0,150])hazard(g,e,'void-rage',clamp(x+dx,70,890),F,85,150,{damage:4,warning:1.3+Math.abs(dx)/350,life:.7});break;
  }
 }
 function updateEnemy(g,e,dt){
  if(!active(g)||!owns(e))return false;
  if(g.screen!=='playing')return true;
  dt=Math.max(0,Math.min(.1,finite(dt)));if(!e.earthState)setup(g,e);if(!alive(e))return true;
  if(e.earthSummoner){
   e.earthMinionLife-=dt;
   if(e.earthSummoner.dead||e.earthMinionLife<=EPS){e.dead=true;return true;}
  }
  e.age=finite(e.age)+dt;e.hit=Math.max(0,finite(e.hit)-dt);e.earthWard=Math.max(0,e.earthWard-dt);e.earthContact=Math.max(0,e.earthContact-dt);
  if(e.phase==='warning'){e.warning-=dt;if(e.warning<=0)e.phase='active';return true;}
  if(MM.SkillManager?.frozen?.(e)||e.cosmicFrozen>0){e.cosmicFrozen=Math.max(0,finite(e.cosmicFrozen)-dt);return true;}
  e.earthClock+=dt;e.strikeProgress=Math.max(0,e.strikeProgress-dt*2.5);
  if(e.boss){const fraction=e.health/e.maxHealth;e.earthPhase=fraction<=.35?3:fraction<=.7?2:1;}
  if(e.earthState==='tell'){
   e.earthTimer-=dt;e.castProgress=1-clamp(e.earthTimer/e.earthDuration,0,1);e.vx=0;
   if(e.earthTimer<=EPS){e.castProgress=0;e.strikeProgress=1;e.earthState='rest';e.earthTimer=.7;e.boss?bossCast(g,e):ordinaryCast(g,e);e.earthCycle++;}return true;
  }
  if(['dash','leap','ambush','swoop'].includes(e.earthState)){
   e.earthTimer=Math.max(0,e.earthTimer-dt);const u=1-e.earthTimer/e.earthDuration,previous=e.x;
   e.x=e.earthState==='swoop'?(u<=.5?e.startX+(e.rushTarget-e.startX)*smooth(u*2):e.rushTarget+(clamp(e.rushTarget+e.dir*90,e.w/2+16,W-e.w/2-16)-e.rushTarget)*smooth((u-.5)*2)):e.startX+(e.rushTarget-e.startX)*smooth(u);e.vx=(e.x-previous)/Math.max(dt,EPS);
   e.y=e.earthState==='swoop'?e.startY+(F-e.startY)*Math.sin(u*Math.PI):e.earthState==='leap'?F-Math.sin(u*Math.PI)*(design(e).leapHeight||130):e.baseFlightY;
   if(e.earthState==='ambush')e.earthSubmerged=Math.sin(u*Math.PI);else e.earthSubmerged=0;
   const swept={x:(previous+e.x)/2,y:e.y,w:e.w+Math.abs(e.x-previous),h:e.h};
   if(e.earthState!=='ambush'&&!e.rushHit&&touch(g.player,swept)){e.rushHit=true;apply(g,e,{damage:e.boss?(design(e).rushDamage??4):design(e).damage||1,stun:e.boss ? .6 : 0});}
   if(e.earthTimer<=EPS){e.y=e.baseFlightY;e.earthState='rest';e.earthTimer=.7;e.earthSubmerged=0;e.vx=0;}return true;
  }
  if(e.earthState==='rest'){e.earthTimer-=dt;e.vx=0;if(e.earthTimer<=EPS){e.earthState='walk';e.earthNext=(design(e).cooldown||balance().cooldown)*(e.boss?[1,.85,.7][e.earthPhase-1]:1);}return true;}
  move(g,e,dt);if(e.airborne)e.y=e.baseFlightY+Math.sin(e.earthClock*2)*8;
  e.earthNext-=dt;
  if(e.earthNext<=EPS){
   const skills=design(e).skills||[];
   // Pha 1 teaches two attacks; the defensive response and climax arrive in
   // pha 2/3 without resetting HP or granting unending invulnerability.
   const options=e.boss?skills.slice(0,e.earthPhase===1?2:e.earthPhase===2?3:4):[design(e).ability];
   tell(g,e,options[e.earthCycle%Math.max(1,options.length)]||'melee');
  }
  if(e.earthContact<=EPS&&touch(g.player,e)){e.earthContact=1.5;apply(g,e,{damage:design(e).damage||1});}
  return true;
 }
 function update(g,dt){
  if(!active(g)||g.screen!=='playing'||g.weaponPicker?.open)return;
  dt=Math.max(0,Math.min(.1,finite(dt)));const s=state(g),p=g.player;s.clock+=dt;s.slow=Math.max(0,s.slow-dt);s.vision=Math.max(0,s.vision-dt);s.force=0;
  for(const z of s.hazards){
   if(z.owner?.dead){z.life=0;continue;}
   if(z.warning>EPS){z.warning=Math.max(0,z.warning-dt);continue;}
   z.elapsed+=dt;z.life-=dt;z.x+=finite(z.vx)*dt;if(z.life<=0)continue;
   if(!touch(p,z))continue;
   const protectedMovement=p.rollTime>0||p.invulnerable>0||p.shieldTime>0&&p.shieldHits>0||p.immortalTime>0||MM.ResurrectionRewards?.protectsHP?.(g,z)||MM.EarthRewards?.protectsHP?.(g,z);
   if(z.force&&!protectedMovement)s.force=z.force;
   if(z.hit)continue;z.hit=true;
   const blocked=p.rollTime>0||p.invulnerable>0||p.shieldTime>0&&p.shieldHits>0||p.immortalTime>0||MM.ResurrectionRewards?.protectsHP?.(g,z)||MM.EarthRewards?.protectsHP?.(g,z);
   const applied=apply(g,z.owner,{damage:z.damage,stun:z.stun,burn:z.burn});
   if(!blocked&&(applied||z.damage===0)){
    if(z.slow)s.slow=Math.max(s.slow,z.slow);
    if(z.vision)s.vision=Math.max(s.vision,z.vision);
   }
  }
  for(const q of s.projectiles){
   if(q.owner?.dead){q.life=0;continue;}q.life-=dt;if(q.life<=0)continue;
   const oldX=q.x,oldY=q.y;q.vy+=finite(q.gravity)*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
   const swept={x:(oldX+q.x)/2,y:Math.max(oldY,q.y)+q.h/2,w:Math.abs(q.x-oldX)+q.w,h:Math.abs(q.y-oldY)+q.h};
   if(MM.CosmicRewards?.damageKnight?.(g,{...swept,damage:q.damage})){q.life=0;continue;}
   if(touch(p,swept)){apply(g,q.owner,{damage:q.damage,stun:q.stun});q.life=0;}
  }
  s.hazards=s.hazards.filter(z=>z.life>EPS&&z.x>-200&&z.x<W+200);s.projectiles=s.projectiles.filter(q=>q.life>EPS&&q.x>-80&&q.x<W+80&&q.y>-120&&q.y<600);
 }
 function hit(g,e,amount,attack={}){
  if(!active(g)||!owns(e))return;
  if(e.earthWard>EPS&&!attack.trueDamage&&!attack.magic)return false;
  if(attack.damageReceipt&&MM.DamageReceipt)MM.DamageReceipt.subtract(e,amount,attack);else e.health-=amount;return true;
 }
 function onKill(g,e){
  if(!active(g)||!owns(e))return false;
  const s=state(g);s.hazards=s.hazards.filter(z=>z.owner!==e);s.projectiles=s.projectiles.filter(z=>z.owner!==e);
  if(e.boss){g.earthLiberation={countryId:g.level.countryId,x:e.x,y:e.y,w:e.w,h:e.h,age:0,remaining:2.5};return MM.EarthRewards?.onKill?.(g,e)===true;}return false;
 }
 function modifiers(g){if(!active(g))return {speed:1,gravity:1,force:0};const s=state(g);return {speed:s.slow>EPS?.6:1,gravity:1,force:s.force};}
 MM.EarthCombat={active,owns,design,reset,state,setup,updateEnemy,update,hit,onKill,hazard,projectile,modifiers,touch,tell};
})(typeof window!=='undefined'?window:globalThis);
