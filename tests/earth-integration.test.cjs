const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const legacy=['abyss-config','underwater-config','middle-sea-config','predator-sea-config','deep-sea-config','final-sea-config','island-config','cosmic-config','cosmic-balance','campaign','bosses','golem','wolves','kong','dragons','mythic','abyss-combat','underwater','merfolk','underwater-enemies','boss160','middle-sea-enemies','boss170','predator-sea-enemies','boss-180','deep-sea-enemies','boss190','final-sea-enemies','boss200','save-manager','boss-manager','map-manager','skill-manager','lightning-orb','weapon-manager','input-manager','key-bindings','island-combat','resurrection-rewards','cosmic-combat','cosmic-rewards','ufo-transition','story','game'];
function fixture(earth=true,raw=null){let value=raw?JSON.stringify(raw):null;const scope=vm.createContext({});const modules=legacy.slice();if(earth){modules.splice(modules.indexOf('campaign'),0,'earth-registry','earth-prototype-designs','earth-scenography-data','earth-config','earth-save');modules.splice(modules.indexOf('game'),0,'earth-combat','earth-rewards','earth-transition');}for(const name of modules)vm.runInContext(fs.readFileSync('js/'+name+'.js','utf8'),scope,{filename:name});const MM=scope.MM,g=new MM.Game({headless:true,testMode:true,random:()=>.5,storage:{getItem:()=>value,setItem(k,v){value=v;}}});return {MM,g,read:()=>value&&JSON.parse(value)};}
function target(g,type=g.level.types[0]){const e=g.spawn(type,1);Object.assign(e,{phase:'active',warning:0,x:650,y:438,earthNext:999});return e;}
test('195-country registry reserves exact stable ranges; only authored content is playable',()=>{const {MM}=fixture();assert.equal(MM.CountryRegistry.countries.length,195);assert.equal(new Set(MM.CountryRegistry.countries.map(c=>c.countryId)).size,195);for(const [i,c] of MM.CountryRegistry.countries.entries()){assert.equal(c.countryIndex,i);assert.equal(c.firstMap,351+5*i);assert.equal(c.lastMap,355+5*i);}assert.equal(MM.CountryRegistry.get('VNM').firstMap,376);assert.equal(MM.CountryRegistry.get('EGY').firstMap,591);assert.equal(MM.CountryRegistry.get('DEU').firstMap,861);assert.equal(MM.CountryRegistry.get('USA').firstMap,1081);assert.equal(MM.CountryRegistry.get('AUS').firstMap,1256);assert.equal(MM.CountryRegistry.countries.filter(c=>c.status==='playable').length,4);assert.equal(MM.EarthConfig.playableIds.length,20);assert.equal(MM.GameplayValidator.earth().ok,true);});
test('all 195 countries expose five combat stages and a unique guardian in test mode', () => {
  const {MM, g} = fixture();
  const seenBosses = new Set();
  const mapCompositions = new Set();
  assert.equal(g.campaignLevelCount, 1325);
  assert.equal(MM.EarthConfig.testIds.length, 975);
  assert.equal(MM.EarthConfig.prototypeIds.length, 955);
  for (const country of MM.CountryRegistry.countries) {
    for (let id = country.firstMap; id <= country.lastMap; id++) {
      assert.equal(MM.CountryProgression.canEnter(g, id), true, String(id));
      const level = MM.Campaign.getLevel(id, {testMode:true});
      assert.equal(level.id, id);
      assert.equal(level.countryId, country.countryId);
      assert.equal(level.boss, id === country.lastMap);
      assert.equal(Boolean(level.prototype), country.status !== 'playable');
      const scene = MM.EarthScenographyData.get(id);
      if (level.prototype) {
        assert.equal(scene.countryId, country.countryId);
        assert.equal(scene.concept, level.prototypeScene);
        assert.equal(scene.localName, level.name);
        const composition = [scene.material,scene.terrain,scene.landmark,scene.arrangement,scene.light,scene.anchor,scene.scale,scene.horizon,scene.foreground,scene.accents,scene.weather].join('|');
        assert.ok(!mapCompositions.has(composition), String(id));
        mapCompositions.add(composition);
      } else assert.equal(scene, null);
      assert.ok(level.types.length >= 5);
      for (const type of level.types) {
        const actor = MM.EarthConfig.getEnemy(type);
        assert.equal(actor.countryId, country.countryId);
        assert.ok(actor.shape && actor.ability);
        const enemy = MM.Campaign.createEnemy(type, level, 'normal', -1, () => .5);
        assert.equal(enemy.archetype, actor.id);
        assert.ok(enemy.health > 0 && enemy.w > 0 && enemy.h > 0);
      }
      if (!level.boss) continue;
      assert.ok(!seenBosses.has(level.bossArchetype));
      seenBosses.add(level.bossArchetype);
      const guardian = MM.Campaign.createEnemy('boss', level, 'normal', 1, () => .5);
      assert.equal(guardian.archetype, level.bossArchetype);
      assert.equal(guardian.health, level.bossHealth);
      assert.ok(guardian.bossSkills.length >= 3);
    }
  }
  assert.equal(seenBosses.size, 195);
  assert.equal(mapCompositions.size, 955);
  assert.equal(g.start(1326), false);
  assert.equal(g.start(1345), false);
});

test('prototype victories advance between countries and stay out of the normal save', () => {
  const {g, MM, read} = fixture();
  g.start(370);
  g.checkCompletion();
  assert.equal(g.bossSpawned, false);
  g.levelKills = g.level.target;
  g.checkCompletion();
  const boss = g.enemies.find(e => e.boss);
  assert.ok(boss);
  g.checkCompletion();
  assert.equal(g.enemies.filter(e => e.boss).length, 1);
  Object.assign(boss, {phase:'active', health:1, earthWard:0});
  g.dealEnemyDamage(boss, 1, {kind:'normal', magic:true});
  assert.equal(g.screen, 'won');
  assert.equal(g.save.resume, 371);
  assert.ok(g.save.completed.includes(370));
  assert.equal(g.save.earth.flags.length, 0);
  assert.equal(read(), null);
  g.goHome();
  assert.equal(g.level.id, 371);
  g.start();
  assert.equal(g.level.id, 371);
  g.testMode = false;
  assert.equal(g.campaignLevelCount, 370);
  g.save.completed.push(350, 365);
  assert.equal(g.start(366), false);
  assert.equal(MM.Campaign.getLevel(366), null);
});
test('legacy stages1 through350 retain names, pools, rewards and tuning',()=>{const old=fixture(false).MM,current=fixture().MM;for(let i=1;i<=350;i++){assert.equal(JSON.stringify(current.Campaign.getLevel(i)),JSON.stringify(old.Campaign.getLevel(i)),String(i));}assert.equal(JSON.stringify(current.SaveManager.milestones),JSON.stringify(old.SaveManager.milestones));assert.equal(JSON.stringify(current.CosmicConfig.authored.essences),JSON.stringify(old.CosmicConfig.authored.essences));});
test('both authored countries have30 distinct designs and5-8 real classes per stage',()=>{const {MM}=fixture();for(const id of ['CHN','VNM']){const country=MM.CountryRegistry.get(id),all=new Set();let previous=null;for(let n=country.firstMap;n<=country.lastMap;n++){const level=MM.Campaign.getLevel(n);assert.ok(level.types.length>=5&&level.types.length<=10);assert.notEqual(level.types.join(','),previous);previous=level.types.join(',');for(const type of level.types){all.add(type);const d=MM.EarthConfig.enemies[type];assert.ok(d.shape&&d.ability&&d.role);const e=MM.Campaign.createEnemy(type,level,'normal',1,()=>.5);assert.equal(e.type,type);assert.equal(e.health,d.health);assert.ok(Number.isFinite(e.speed));}}assert.equal(all.size,30);}});
test('boss HP formula and warmups are exact and cannot spawn duplicate bosses',()=>{const {g,MM}=fixture();for(const [id,hp] of [[355,40000],[380,42000]]){g.start(id);g.spawnTimer=999;g.checkCompletion();assert.equal(g.bossSpawned,false);g.levelKills=g.level.target;g.checkCompletion();const boss=g.enemies.find(e=>e.boss);assert.ok(boss);assert.equal(boss.health,hp);g.checkCompletion();assert.equal(g.enemies.filter(e=>e.boss).length,1);}});
test('all authored actors complete finite bounded casts and paused state does not advance',()=>{const {MM,g}=fixture();for(const c of MM.CountryRegistry.countries.filter(c=>c.status==='playable')){for(const id of Array.from({length:5},(_,i)=>c.firstMap+i)){g.start(id);g.player.health=g.player.maxHealth=100000;g.player.invulnerable=0;for(const type of g.level.types){g.enemies=[];const e=target(g,type);e.earthNext=0;for(let n=0;n<170;n++){MM.EarthCombat.updateEnemy(g,e,.05);MM.EarthCombat.update(g,.05);}assert.ok([e.x,e.y,e.health].every(Number.isFinite));assert.ok(g.earth.hazards.length<=24&&g.earth.projectiles.length<=40);assert.ok(e.earthCycle>0,type);const clock=e.earthClock;g.screen='paused';MM.EarthCombat.updateEnemy(g,e,1);assert.equal(e.earthClock,clock);g.screen='playing';}}}});
test('boss phases change at70and35percent without refilling HP',()=>{const {MM,g}=fixture();g.start(380);const e=target(g,'boss');for(const [health,phase] of [[42000,1],[29400,2],[14700,3]]){e.health=health;MM.EarthCombat.updateEnemy(g,e,.01);assert.equal(e.earthPhase,phase);assert.equal(e.health,health);}});
test('a real final boss unlocks correct flag once and reload preserves prior progression',()=>{const {MM,g,read}=fixture();g.start(380);g.testMode=false;g.progression.rewards=Array.from(MM.SaveManager.milestones);g.bossSpawned=true;g.levelKills=g.level.target;const b=target(g,'boss');b.health=1;g.dealEnemyDamage(b,1,{kind:'normal'});assert.equal(g.screen,'won');assert.ok(g.save.earth.flags.includes('VNM'));assert.ok(!g.save.earth.flags.includes('CHN'));assert.equal(g.save.earth.equippedFlag,'VNM');const stored=read();assert.ok(stored.completed.includes(380));assert.ok(stored.progression.rewards.includes(350));const loaded=fixture(true,stored).g;assert.ok(loaded.save.earth.flags.includes('VNM'));assert.equal(loaded.save.earth.equippedFlag,'VNM');assert.equal(loaded.save.earth.flags.length,1);});
test('selecting a stage or finishing without a defeated real boss does not grant a flag',()=>{const {g,MM}=fixture();g.start(355);assert.equal(g.save.earth.flags.length,0);const e=target(g,'boss');assert.equal(MM.EarthRewards.onKill(g,e),false);g.finish(true);assert.equal(g.save.earth.flags.length,0);});
test('J hero activation and space jetpack have mutually exclusive map ownership',()=>{const {MM,g}=fixture();g.start(380);g.save.earth.flags=['VNM'];g.save.earth.equippedFlag='VNM';let prevented=0;assert.equal(MM.EarthRewards.keyDown(g,{code:'KeyJ',preventDefault(){prevented++;}}),true);assert.ok(g.earthHero.remaining===12);assert.equal(g.cosmicRewards.jetpack,0);assert.equal(MM.EarthRewards.activate(g),false);const equipped=g.progression.equipped;g.screen='paused';MM.EarthRewards.update(g,2);assert.equal(g.earthHero.remaining,12);g.screen='playing';for(let i=0;i<240;i++)MM.EarthRewards.update(g,.05);assert.ok(g.earthHero.remaining<1e-6);assert.equal(g.progression.equipped,equipped);g.start(251);assert.equal(MM.EarthRewards.keyDown(g,{code:'KeyJ'}),false);assert.equal(MM.CosmicRewards.jetpack(g),true);assert.equal(g.earthHero.remaining,0);});
test('normal progression requires previous stage and retains country-level ordering',()=>{const {MM,g}=fixture();g.testMode=false;assert.equal(MM.CountryProgression.canEnter(g,351),false);g.save.completed=[350];assert.equal(MM.CountryProgression.canEnter(g,351),true);assert.equal(MM.CountryProgression.canEnter(g,352),false);g.save.completed.push(351);assert.equal(MM.CountryProgression.canEnter(g,352),true);assert.equal(MM.CountryProgression.canEnter(g,376),false);});
test('old99/999/2000 essence damage stays configured exactly on Earth',()=>{const {MM,g}=fixture();g.start(380);const b=target(g,'boss');const old=b.health;g.player.x=200;g.player.dir=1;g.player.ammo=100;b.x=450;MM.CosmicRewards.activate(g,'blackHole');for(let i=0;i<160;i++)MM.CosmicRewards.update(g,.05);assert.ok(Math.abs(old-b.health-2400)<1e-5);assert.equal(g.player.ammo,100);});
test('all polar IDs stay region rewards without invented countryflags',()=>{const {MM}=fixture();assert.equal(MM.CountryRegistry.polarRegions.length,2);assert.equal(MM.CountryRegistry.forLevel(1326),null);assert.equal(MM.CountryRegistry.forLevel(1345),null);for(const region of MM.CountryRegistry.polarRegions){assert.equal(region.lastMap-region.firstMap+1,10);assert.equal(region.status,'planned');}});
test('source map retains real polygons, disputed overlays and195 source label coordinates',()=>{const geo=JSON.parse(fs.readFileSync('assets/earth/world-boundaries.geo.json'));assert.equal(geo.type,'FeatureCollection');assert.ok(geo.features.length>=195);assert.ok(geo.disputedAreas.length>0);const {MM}=fixture();assert.ok(MM.CountryRegistry.countries.every(c=>Array.isArray(c.mapLabel)&&c.mapLabel.length===2));for(const id of ['CHN','VNM']){assert.ok(geo.features.some(f=>f.properties.countryId===id));assert.match(fs.readFileSync('assets/earth/flags/'+id+'.svg','utf8'),/<svg/);}});

test('Blackening empowers only one mounted-charge target and never the whole dash area',()=>{const {MM,g}=fixture();g.start(376);g.player.x=250;g.save.earth.flags=['VNM'];g.save.earth.equippedFlag='VNM';assert.equal(MM.EarthRewards.activate(g),true);const a=target(g),b=target(g);Object.assign(a,{x:330,health:200,maxHealth:200});Object.assign(b,{x:440,health:200,maxHealth:200});g.skillState.darkReady=true;g.player.shotTimer=0;assert.equal(MM.EarthRewards.fire(g,1),true);for(let i=0;i<9;i++)MM.EarthRewards.update(g,.05);const losses=[200-a.health,200-b.health].sort((a,b)=>a-b);assert.deepEqual(losses,[40,80]);});

test('the Earth prelude introduces every authored class even with a constant random source',()=>{const {g}=fixture();for(const id of [351,354,355,376,379,380]){g.start(id);const seen=[];for(let i=0;i<g.level.types.length;i++){g.enemies=[];g.spawnTimer=0;g.restTimer=0;g.update(.01);seen.push(g.enemies.find(e=>!e.boss)?.type);}assert.deepEqual(seen,Array.from(g.level.types));}});
