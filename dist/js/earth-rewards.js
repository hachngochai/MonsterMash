/* A flag unlock is permanent; hero forms, clocks and projectiles are not.
 * The saved weapon stays equipped throughout transformation and reappears at end. */
(function(root){'use strict';
 const MM=root.MM=root.MM||{},EPS=1e-8,W=960;
 const active=g=>g?.level?.earth===true,finite=n=>Number.isFinite(n)?n:0;
 const country=id=>MM.CountryRegistry?.get?.(id),forLevel=id=>MM.CountryRegistry?.forLevel?.(id);
 const clamp=(n,a=24,b=936)=>Math.max(a,Math.min(b,n));
 const config=()=>MM.EarthConfig.balance;
 function save(g){
  if(!g.save)g.save={};
  const e=g.save.earth||(g.save.earth={version:1,flags:[],equippedFlag:null,defeatedBosses:[]});
  if(!Array.isArray(e.flags))e.flags=[];if(!Array.isArray(e.defeatedBosses))e.defeatedBosses=[];return e;
 }
 function reset(g){g.earthPendingFlag=null;g.earthHero={player:g.player,remaining:0,cooldown:0,countryId:null,heroId:null,age:0,guard:0,lunarShots:0,dash:null,projectiles:[],flashes:[]};return g.earthHero;}
 function state(g){return !g.earthHero||g.earthHero.player!==g.player?reset(g):g.earthHero;}
 function available(g){return save(g).flags.filter(id=>country(id)?.status==='playable');}
 function equip(g,id){
  const c=country(id),s=save(g);if(!c||c.status!=='playable'||!s.flags.includes(id))return false;
  if(state(g).remaining>EPS)return false;s.equippedFlag=id;g.persist?.();g.updateUI?.();return true;
 }
 function activeHero(g){const s=g.earthHero;return active(g)&&s?.player===g.player&&s.remaining>EPS?country(s.countryId)?.hero||null:null;}
 function ready(g){const p=g.player;return active(g)&&g.screen==='playing'&&!g.weaponPicker?.open&&p&&!(p.stunTime>0)&&!(p.petrifyTime>0)&&!(p.knockdownTime>0)&&!(p.rollTime>0);}
 function activate(g){
  if(!ready(g))return false;const s=state(g),p=g.player,flags=save(g),c=country(flags.equippedFlag);
  if(!c||c.status!=='playable'||!flags.flags.includes(c.countryId)||!c.hero||s.remaining>EPS||s.cooldown>EPS)return false;
  s.countryId=c.countryId;s.heroId=c.hero.id;s.age=0;s.lunarShots=0;s.remaining=config().heroDuration;s.cooldown=config().heroCooldown;s.guard=config().heroGuardDuration??2;
  s.flashes=[{type:'transform',x:p.x,y:p.y-p.h*.5,remaining:1}];g.toast?.('HÓA THÂN · '+c.hero.name);g.updateUI?.();return true;
 }
 function end(g){const s=state(g);if(s.remaining<=EPS&&!s.countryId)return false;s.remaining=0;s.guard=0;s.countryId=null;s.heroId=null;s.dash=null;s.projectiles=[];s.flashes.push({type:'end',x:g.player.x,y:g.player.y-g.player.h*.5,remaining:.5});return true;}
 function onKill(g,e){
  if(!active(g)||!e?.boss||!e.dead||e.health>0||e.playerShadow||e.abyssClone||e.emotionProjection)return false;
  const c=forLevel(g.level.id);
  if(!c||c.status!=='playable'||g.level.id!==c.lastMap||g.level.countryId!==c.countryId||e.archetype!==c.bossId)return false;
  if(!g.bossSpawned||g.levelKills<g.level.target||save(g).flags.includes(c.countryId)||g.earthPendingFlag)return false;
  // Keep the actual dead actor as a runtime-only receipt. Game.finish commits
  // it after adding the completed stage, so save normalization sees all proof.
  g.earthPendingFlag={countryId:c.countryId,bossId:c.bossId,levelId:g.level.id,actor:e,player:g.player};return true;
 }
 function grantVictory(g){
  const proof=g.earthPendingFlag;if(!proof)return false;g.earthPendingFlag=null;
  const c=country(proof.countryId),e=proof.actor;
  if(g.screen!=='won'||!active(g)||!c||c.status!=='playable'||proof.player!==g.player||proof.levelId!==g.level.id||g.level.id!==c.lastMap||g.level.countryId!==c.countryId||proof.bossId!==c.bossId||!e?.boss||!e.dead||e.health>0||e.archetype!==c.bossId||!(g.save.completed||[]).includes(c.lastMap)||(g.enemies||[]).some(other=>other!==e&&other.boss&&!other.dead&&other.health>0))return false;
  const s=save(g);if(s.flags.includes(c.countryId))return false;
  s.flags.push(c.countryId);if(!s.defeatedBosses.includes(c.bossId))s.defeatedBosses.push(c.bossId);
  if(!s.equippedFlag)s.equippedFlag=c.countryId;
  if(!s.completedAt)s.completedAt={};s.completedAt[c.countryId]=new Date().toISOString();
  g.toast?.('ĐÃ GIẢI PHÓNG LINH THÚ · QUỐC KỲ '+c.displayName.toLocaleUpperCase('vi'));return true;
 }
 function profile(g){const c=activeHero(g);if(!c)return null;return {kind:'earthHero',equipped:g.progression?.equipped||'gun',name:c.name,cost:0,damage:g.earthHero.countryId==='KOR'?(config().heroMoonDamage??45):g.earthHero.countryId==='JPN'?(config().heroBladeDamage??40):g.earthHero.countryId==='VNM'?(config().heroMountedDamage??40):(config().heroRangedDamage??20),cooldown:g.earthHero.countryId==='KOR'?(config().heroMoonCooldown??.65):g.earthHero.countryId==='JPN'?(config().heroBladeCooldown??.6):g.earthHero.countryId==='VNM'?(config().heroMountedCooldown??.8):(config().heroRangedCooldown??.6),speed:540};}
 function fire(g,dir){
  const hero=activeHero(g);if(!hero)return null;
  if(!ready(g)||g.player.shotTimer>EPS)return false;const p=g.player,s=state(g),profileNow=profile(g);if(s.dash)return false;
  if(s.projectiles.length>=12)return false;
  p.dir=dir;p.shotTimer=p.shotCooldown=profileNow.cooldown;
  if(s.countryId==='VNM'){const enhanced=MM.SkillManager?.consumeDamage?.(g,profileNow.damage)??profileNow.damage;s.dash={fromX:p.x,toX:clamp(p.x+dir*(config().heroDashRange??220),p.w/2+8,W-p.w/2-8),age:0,duration:config().heroDashDuration??.35,dir,damage:profileNow.damage,bonus:Math.max(0,enhanced-profileNow.damage),hit:new Set()};s.flashes.push({type:'strike',x:p.x+dir*28,y:p.y-p.h*.5,remaining:.35});return true;}
  const target=(g.enemies||[]).filter(e=>!e.dead&&e.health>0&&e.phase==='active'&&!e.intangible&&!e.bulletUntargetable&&(e.x-p.x)*dir>=0).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
  const y=p.y-p.h*.6,angle=target&&g.aimMode==='high'?Math.atan2(target.y-target.h*.5-y,target.x-p.x):dir<0?Math.PI:0;
  const damage=MM.SkillManager?.consumeDamage?.(g,profileNow.damage)??profileNow.damage;
  s.projectiles.push({type:s.countryId==='KOR'?'moon-disc':s.countryId==='JPN'?'wind-blade':s.countryId==='VNM'?'bamboo-lance':'jade-arrow',x:p.x+dir*25,y,w:s.countryId==='VNM'?54:22,h:16,vx:Math.cos(angle)*540,vy:Math.sin(angle)*540,damage,life:1.8,hit:new Set(),dir});
  if(s.countryId==='KOR'){s.lunarShots=(s.lunarShots||0)+1;if(s.lunarShots>=(config().heroMoonWardEvery??4)){s.lunarShots=0;s.guard=Math.max(s.guard,config().heroMoonWardDuration??.75);}}
  s.flashes.push({type:'strike',x:p.x+dir*28,y,remaining:.35});g.updateAmmoUI?.();return true;
 }
 function update(g,dt){
  if(g.screen!=='playing'||g.weaponPicker?.open)return;
  const s=state(g);dt=Math.max(0,Math.min(.1,finite(dt)));
  if(!active(g)){if(s.remaining>EPS)end(g);return;}
  const elapsed=Math.min(dt,s.remaining);s.age+=elapsed;s.guard=Math.max(0,s.guard-dt);s.cooldown=Math.max(0,s.cooldown-dt);
  if(s.remaining>EPS){s.remaining=Math.max(0,s.remaining-dt);if(s.remaining<=EPS)end(g);}
  if(s.dash){const d=s.dash,p=g.player,previous=p.x;d.age=Math.min(d.duration,d.age+dt);const u=d.age/d.duration,ease=u*u*(3-2*u);p.x=d.fromX+(d.toX-d.fromX)*ease;p.vx=(p.x-previous)/Math.max(dt,EPS);p.dir=d.dir;
   const sweep={x:(previous+p.x)/2,y:p.y,w:p.w+Math.abs(p.x-previous)+26,h:p.h};
   for(const e of [...(g.enemies||[])]){if(e.dead||e.health<=0||e.phase!=='active'||e.intangible||e.bulletUntargetable||d.hit.has(e)||!MM.EarthCombat.touch(sweep,e))continue;d.hit.add(e);const amount=d.damage+(d.bonus||0);d.bonus=0;g.dealEnemyDamage?.(e,amount,{kind:'earthHeroDash',magic:true,melee:true,dir:d.dir,noKnockback:true});}
   if(d.age>=d.duration-EPS){s.dash=null;p.vx=0;}
  }
  for(const f of s.flashes)f.remaining-=dt;s.flashes=s.flashes.filter(f=>f.remaining>EPS).slice(-12);
  for(const q of s.projectiles){
   q.life-=dt;if(q.life<=EPS)continue;const x=q.x,y=q.y;q.x+=q.vx*dt;q.y+=q.vy*dt;
   const swept={x:(x+q.x)/2,y:Math.max(y,q.y)+q.h/2,w:Math.abs(q.x-x)+q.w,h:Math.abs(q.y-y)+q.h};
   for(const e of [...(g.enemies||[])]){
    if(e.dead||e.health<=0||e.phase!=='active'||e.intangible||e.bulletUntargetable||q.hit.has(e)||!MM.EarthCombat.touch(swept,e))continue;
    q.hit.add(e);g.dealEnemyDamage?.(e,q.damage,{kind:'earthHero',magic:true,projectile:true,sourceProjectile:q,dir:q.dir});q.life=0;break;
   }
  }
  s.projectiles=s.projectiles.filter(q=>q.life>EPS&&q.x>-80&&q.x<W+80&&q.y>-100&&q.y<600);
 }
 function protectsHP(g,spec={}){return !spec.judgment&&active(g)&&g.screen==='playing'&&!!activeHero(g)&&state(g).guard>EPS;}
 function keyDown(g,event){if(event.code!=='KeyJ'||!active(g))return false;event.preventDefault?.();if(!event.repeat)activate(g);return true;}
 MM.EarthRewards={reset,state,save,available,equip,activeHero,activate,end,onKill,grantVictory,profile,fire,update,protectsHP,keyDown};
 MM.FlagCollection={...MM.FlagCollection,available,grant:grantVictory};MM.FlagEquipSystem={equip};MM.HeroTransformationController=MM.EarthRewards;
})(typeof window!=='undefined'?window:globalThis);
