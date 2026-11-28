/* Separate, stable ISO3 Earth save: legacy progression is retained verbatim. */
(function(root){'use strict';const MM=root.MM=root.MM||{},isRecord=o=>o&&typeof o==='object'&&!Array.isArray(o);
 function normalize(raw,completed=[]){const source=isRecord(raw?.earth)?raw.earth:isRecord(raw)?raw:{},done=new Set(completed.filter(Number.isInteger));
  const known=id=>!!MM.CountryRegistry.get(id),proof=id=>{const c=MM.CountryRegistry.get(id);return c&&done.has(c.lastMap);};
  const flags=[...new Set((Array.isArray(source.flags)?source.flags:[]).filter(id=>known(id)&&proof(id)&&(Array.isArray(source.defeatedBosses)?source.defeatedBosses:[]).includes(MM.CountryRegistry.get(id).bossId)))];
  const defeatedBosses=flags.map(id=>MM.CountryRegistry.get(id).bossId).filter(Boolean),equippedFlag=flags.includes(source.equippedFlag)?source.equippedFlag:null;
  const currentCountry=known(source.currentCountry)?source.currentCountry:'CHN',current=MM.CountryRegistry.get(currentCountry);
  return {version:1,flags,equippedFlag,defeatedBosses,currentCountry,currentContinent:current.continent,portalSeen:source.portalSeen===true&&done.has(350),
   polarSeals:[...new Set((Array.isArray(source.polarSeals)?source.polarSeals:[]).filter(id=>id==='ATA'?done.has(1335):id==='ARC'&&done.has(1345)))],
   completedAt:isRecord(source.completedAt)?Object.fromEntries(flags.filter(id=>typeof source.completedAt[id]==='string').map(id=>[id,source.completedAt[id]])):{}};
 }
 const available=g=>g.testMode===true||(g.save?.completed||[]).includes(350);
 function canEnter(g,id){
  if(!available(g))return false;
  const stage=MM.EarthConfig.getLevel(id,{testMode:g.testMode===true});
  return !!stage&&(g.testMode===true||(g.save.completed||[]).includes(stage.id-1));
 }
 function sync(g){g.save.earth=normalize(g.save.earth,g.save.completed);return g.save.earth;}
 function migrate(raw){return {...raw,earth:normalize(raw,raw?.completed||[])};}
 MM.WorldSaveMigration={normalize,migrate,sync};MM.CountryProgression={available,canEnter,completed:(g,id)=>{const c=MM.CountryRegistry.get(id);return c?(g.save.completed||[]).filter(n=>n>=c.firstMap&&n<=c.lastMap).length:0;}};
 MM.FlagCollection={all:g=>sync(g).flags.slice(),has:(g,id)=>sync(g).flags.includes(id)};
})(typeof window!=='undefined'?window:globalThis);
