/* Earth Chronicles: authored content is separate from the 195-country roadmap.
 * Only reviewed playable slices allocate enemy records. No cloned world filler. */
(function(root){'use strict';
 const MM=root.MM=root.MM||{},countries=()=>MM.CountryRegistry.countries;
 const balance=Object.freeze({weaponDamageBonus:100,warning:1,cooldown:4,projectileSpeed:230,limits:{hazards:24,projectiles:40},heroDuration:12,heroCooldown:45,
  heroMoonDamage:45,heroMoonCooldown:.65,heroMoonWardEvery:4,heroMoonWardDuration:.75,heroBladeDamage:40,heroBladeCooldown:.6,heroRangedDamage:20,heroRangedCooldown:.6,heroMountedDamage:40,heroMountedCooldown:.8,heroGuardDuration:2,heroDashRange:220,heroDashDuration:.35,heroProjectileSpeed:540,normalDamage:2,heavyDamage:3,bossDamage:2,
  quota:[12,15,18,20,15],maxAlive:[4,4,5,5,4],spawnInterval:[2.1,2,1.9,1.8,2],ammoCapacity:160,initialAmmo:100,ammoPerCrate:40,ammoInterval:4.5});
 const authored={
 KOR:[["Đỉnh Hoa Cương Trong Mây","granite",[["Hổ Con Thạch Giáp","tiger","leap","normal",{"w":70,"h":48}],["Sơn Dương Nham Ấn","goat","charge","normal",{"w":68,"h":57}],["Bọ Giáp Hoa Cương","beetle","guard","defender",{"w":54,"h":35}],["Xà Thạch Lam","stoneSnake","ambush","normal",{"w":61,"h":42}],["Hạc Gió Sơn Lĩnh","crane","projectile","normal",{"w":95,"h":64}]]],["Rừng Thông Sương Biếc","pine",[["Hươu Thông Ngọc","deer","charge","normal",{"w":86,"h":75}],["Hồ Ly Tán Thông","fox","leap","normal",{"w":68,"h":48}],["Bướm Sương Nguyệt","moth","projectile","small",{"w":57,"h":37}],["Mộc Vệ Thông Cổ","tree","wall","elite",{"w":95,"h":76}],["Mầm Tùng Phát Quang","teaSprout","burst","small",{"w":39,"h":43}]]],["Sân Men Ngọc","ceramic",[["Giáp Vệ Thanh Từ","guardian","melee","normal",{"w":80,"h":75}],["Hồ Điệp Men Ngọc","moth","wind","small",{"w":53,"h":37}],["Rùa Men Nứt","turtle","guard","defender",{"w":59,"h":36}],["Ảnh Linh Bạch Từ","shadow","teleport","normal",{"w":82,"h":68}],["Chuông Sương Lam","windBell","shockwave","small",{"w":60,"h":54,"airborne":true}]]],["Cửa Sông Lau Bạc","estuary",[["Cua Lau Thiết Giáp","crab","melee","defender",{"w":76,"h":42}],["Rái Cá Thủy Ngọc","riverOtter","leap","normal",{"w":75,"h":36}],["Thủy Linh Triều Xanh","water","slow","normal",{"w":89,"h":60}],["Linh Điểu Lau Sậy","bird","burst","normal",{"w":74,"h":50}],["Cổ Mộc Cửa Sông","driftwoodGolem","wall","elite",{"w":95,"h":63}]]],["Nguyệt Môn Bạch Hổ","moon-gate",[["Hổ Vệ Nguyệt Quang","tiger","charge","normal",{"w":73,"h":48}],["Tinh Thể Bạch Ngọc","crystal","burst","elite",{"w":78,"h":56}],["Vệ Binh Nguyệt Ấn","guardian","guard","defender",{"w":80,"h":75}],["Hạc Đêm Hư Không","crane","wind","normal",{"w":95,"h":63}],["Hồ Ly Sương Ấn","fox","ambush","normal",{"w":79,"h":48}]]]],
 JPN:[["Chân Núi Phú Sĩ","fuji",[["Hạc Sương Sớm","crane","leap","normal"],["Hồ Ly Rừng Thông","fox","charge","normal"],["Tanuki Thiết Thạch","tanuki","guard","defender"],["Bọ Trúc Giáp Đen","beetle","melee","small"],["Mầm Đá Sương","sprout","ambush","small"],["Ong Gió Rừng","firefly","burst","small"]]],["Rừng Tuyết Tùng","cedar",[["Hươu Cành Tuyết Tùng","deer","charge","normal"],["Khỉ Tuyết Sơn Lâm","snowMonkey","leap","normal"],["Linh Xà Sương Lam","snake","mist","normal"],["Bướm Đêm Tán Cổ","moth","projectile","small"],["Mộc Vệ Tuyết Tùng","treant","wall","elite"],["Tinh Linh Lá Rừng","wisp","wind","small"]]],["Vườn Trăng Ngọc","moon-garden",[["Chuông Gió Lưu Ly","windBell","shockwave","small",{"airborne":true}],["Đèn Giấy Rừng Trăng","lantern","fire","small",{"airborne":true}],["Mộc Nhân Vườn Cổ","woodPuppet","melee","normal"],["Ảnh Mực Hư Không","shadow","teleport","normal"],["Mặt Nạ Mộc Vệ","maskGuardian","guard","defender"],["Cá Chép Nguyệt Ảnh","koi","projectile","normal"]]],["Bờ Biển Núi Lửa","volcanic-coast",[["Cua Thiết Nham","crab","melee","defender"],["Rùa Giáp Dung Nham","turtle","guard","defender"],["Hải Âu Tro Bạc","gull","leap","normal",{"airborne":true}],["Bọ Tinh Thể Nham","scarab","burst","small"],["Mộc Vệ Gỗ Triều","driftwoodGolem","wall","elite"],["Linh Sóng Ngọc","water","projectile","normal"],["Phong Linh Tro","wind","wind","normal"],["Tượng Đá Basalt","golem","shockwave","elite"]]],["Thánh Địa Thần Phong","crane-sanctuary",[["Hạc Bão Ngọc Trắng","crane","wind","normal"],["Hồ Ly Ánh Trăng","fox","ambush","normal"],["Vệ Binh Giáp Gió","guardian","guard","defender"],["Tinh Thể Tuyết Lam","crystal","burst","elite"],["Linh Vũ Xoáy","wind","projectile","small",{"airborne":true}]]]],
 VNM:[
  ['Đồng Bằng Sông Nước','delta',[
   ['Cua Đồng Thiết Giáp','crab','melee','defender'],['Cá Lóc Thủy Ảnh','fish','leap','normal'],['Bọ Đom Đóm Phát Nổ','firefly','burst','small'],['Rắn Nước Gai','snake','ambush','normal'],['Quái Bùn Lầy','mud','slow','normal']]],
  ['Rừng Tre Huyền Ảo','bamboo',[
   ['Mộc Nhân Tre','treant','melee','normal'],['Bọ Tre Lưỡi Cưa','beetle','charge','small'],['Dơi Rừng Huyền Ảo','bat','projectile','small'],['Linh Xà Sương','snake','mist','normal'],['Mầm Tre Phát Nổ','sprout','burst','small'],['Hộ Vệ Gió Rừng','wind','wind','normal']]],
  ['Núi Đá Và Mây','karst',[
   ['Sơn Dương Đá','goat','charge','normal'],['Đại Bàng Mây','eagle','leap','normal'],['Bọ Giáp Núi','scarab','guard','defender'],['Tinh Linh Sương','wisp','mist','small'],['Rắn Đá Cổ','stoneSnake','ambush','normal'],['Vệ Binh Núi','guardian','wall','elite']]],
  ['Thánh Địa Cổ','bronze',[
   ['Linh Điểu Đồng','bird','projectile','normal'],['Trống Đồng Hộ Vệ','drum','shockwave','defender'],['Tượng Đá Mây','golem','guard','defender'],['Hỏa Điểu Lúa','phoenix','fire','normal'],['Thủy Linh Sông','water','projectile','normal'],['Mộc Vệ Cổ Thụ','tree','wall','elite'],['Phong Linh Núi','wind','wind','small'],['Bóng Hư Không','shadow','teleport','normal']]],
  ['Trâu Vàng Hộ Quốc','sanctuary',[
   ['Vệ Binh Mây Đỏ','guardian','shockwave','normal'],['Linh Điểu Sấm','bird','burst','normal'],['Tượng Đá Ngũ Sắc','golem','guard','defender'],['Hỏa Linh Sơn Mạch','phoenix','fire','normal'],['Tinh Thể Hư Không','crystal','projectile','elite']]]],
 CHN:[
  ['Trụ Đá Trong Sương','karst',[
   ['Hộ Vệ Ngọc Sơn','panda','melee','normal'],['Hạc Mây Trụ Đá','crane','leap','normal'],['Bọ Trúc Giáp Ngọc','beetle','guard','defender'],['Mầm Đá Thức Giấc','sprout','ambush','small'],['Phong Linh Khe Núi','wind','wind','small']]],
  ['Tán Trúc Và Dòng Sông','bamboo',[
   ['Chuột Trúc Thiết Giáp','bambooRat','charge','normal'],['Rái Cá Thủy Tinh','riverOtter','leap','normal'],['Bướm Đêm Ngọc Diệp','moth','projectile','small'],['Mộc Vệ Rừng Trúc','treant','wall','elite'],['Linh Xà Ngọc','snake','slow','normal'],['Rùa Đá Dòng Suối','turtle','guard','defender']]],
  ['Sân Ngọc Cổ Tích','courtyard',[
   ['Đèn Ngọc Phiêu Du','lantern','fire','small'],['Cuộn Thư Hư Ảnh','scroll','teleport','normal'],['Sư Tử Mây Giả Tưởng','cloudLion','charge','normal'],['Diều Rồng Bùa Gió','dragonKite','wind','normal'],['Chuông Đá Vọng Âm','stoneBell','shockwave','defender'],['Cá Chép Thủy Ảnh','koi','projectile','normal']]],
  ['Bậc Núi Năng Lượng','terraces',[
   ['Thạch Vệ Bậc Núi','terrace','wall','defender'],['Mầm Trà Phát Sáng','teaSprout','burst','small'],['Hạc Sương Giáng Kích','crane','leap','normal'],['Bọ Tinh Thể Cổ','scarab','guard','defender'],['Tinh Linh Thác Ngọc','water','projectile','normal'],['Mộc Nhân Cành Gai','tree','melee','elite'],['Bóng Mực Hư Không','shadow','ambush','normal'],['Cầu Ngọc Sấm','crystal','shockwave','normal']]],
  ['Gấu Trúc Ngọc Hộ Vệ','jade',[
   ['Vệ Binh Ngọc Tuyền','guardian','melee','normal'],['Hạc Bão Ngọc','eagle','wind','normal'],['Cổ Mộc Hư Không','golem','guard','defender'],['Hỏa Linh Trúc Đỏ','phoenix','fire','normal'],['Tinh Thể Ngọc Đen','crystal','burst','elite']]]]
 };
 const sizes={buffalo:[78,60],tiger:[67,48],fox:[60,48],tanuki:[56,45],deer:[66,75],snowMonkey:[44,57],windBell:[36,54],woodPuppet:[44,70],maskGuardian:[45,62],gull:[68,46],driftwoodGolem:[66,80],crab:[64,42],fish:[58,35],firefly:[32,30],snake:[64,34],mud:[53,47],treant:[47,78],beetle:[52,35],bat:[54,37],wisp:[36,52],sprout:[32,42],wind:[44,72],goat:[66,57],eagle:[76,44],scarab:[55,43],stoneSnake:[72,42],guardian:[46,75],bird:[62,50],drum:[48,52],golem:[66,92],phoenix:[68,60],water:[40,60],tree:[65,85],shadow:[38,68],crystal:[40,56],panda:[64,68],turtle:[65,36],crane:[62,76],moth:[50,37],lantern:[38,52],scroll:[48,43],terrace:[62,55],riverOtter:[62,36],bambooRat:[51,35],cloudLion:[72,64],dragonKite:[76,62],stoneBell:[49,58],koi:[57,40],teaSprout:[37,43]};
 const enemies={},bosses={},stageData=new Map();
 for(const [countryId,stages] of Object.entries(authored)){
  const c=MM.CountryRegistry.get(countryId);if(!c)throw new Error('Missing Earth country '+countryId);
  stages.forEach(([name,biome,designs],i)=>{
   const types=designs.map(([name,shape,ability,role,extra],j)=>{
    const id=countryId+'_S'+(i+1)+'_'+String(j+1).padStart(2,'0'),[w,h]=sizes[shape],factor={small:.75,normal:1,defender:1.5,elite:2.5}[role];
    enemies[id]={id,countryId,name,shape,ability,role,w,h,health:Math.round((150+10*c.countryIndex)*factor),damage:role==='small'?1:role==='elite'?3:2,speed:role==='defender'?34:shape==='wind'?54:48,score:150+30*i,variant:i*10+j,cooldown:4.8-i*.35+j*.06,warning:Math.max(.85,1.1-i*.03),windCount:i>=3?2:1,fireCount:i===4?2:1,counterShot:role==='defender'&&i===4,leapHeight:100+i*15,...(extra||{})};return id;
   });
   stageData.set(c.firstMap+i,{id:c.firstMap+i,name,biome,types,countryId,stage:i+1});
  });
  const isVN=countryId==='VNM';
  bosses[c.bossId]={id:c.bossId,countryId,name:isVN?'Trâu Vàng Hộ Quốc':'Gấu Trúc Ngọc Hộ Vệ',shape:isVN?'buffalo':'panda',role:'boss',w:isVN?218:170,h:isVN?160:184,speed:60,health:Math.round(40000*(1+.01*c.countryIndex)),damage:2,score:8000,
   skills:isVN?['horn-charge','rice-rise','homeland-guard','void-rage']:['jade-stomp','bamboo-volley','jade-guard','void-tempest'],sourceIds:c.sourceIds.slice(),...(countryId==='KOR'?{name:'Bạch Hổ Nguyệt Ấn',shape:'tiger',w:248,h:118,speed:64,rushDamage:3,leapHeight:140,skills:['moon-pounce','porcelain-rake','celadon-ward','moon-seal-storm']}: {}),...(countryId==='JPN'?{name:'Hạc Trắng Thần Phong',shape:'crane',w:242,h:176,airborne:true,flightHeight:330,rushDamage:3,leapHeight:110,skills:['gale-swoop','feather-volley','mist-ward','white-tempest']}: {})};
 }

 // A prototype keeps its design workbook identity while using the shared Earth
 // combat engine. Its roster is materialized only when a stage/actor is requested.
 const prototypeProfiles=new Map((MM.EarthPrototypeDesigns||[]).map(record=>[record[0],record]));
 const prototypeStages=new Map(),prototypeEnemies=new Map(),prototypeBosses=new Map();
 const prototypeArchetypes={
  melee:{shapes:['guardian','golem','terrace'],role:'normal'},
  projectile:{shapes:['wisp','crystal','bird','firefly'],role:'normal'},
  charge:{shapes:['goat','buffalo','cloudLion','tiger'],role:'normal'},
  ambush:{shapes:['snake','stoneSnake','mud'],role:'normal'},
  guard:{shapes:['turtle','beetle','crab','scarab'],role:'defender'},
  leap:{shapes:['goat','riverOtter','tiger','bambooRat'],role:'normal'},
  swarm:{shapes:['moth','firefly','beetle'],role:'small'},
  slow:{shapes:['water','mud','koi'],role:'normal'},
  burst:{shapes:['sprout','teaSprout','crystal'],role:'small'},
  wall:{shapes:['treant','tree','terrace'],role:'elite'},
  teleport:{shapes:['shadow','lantern','scroll'],role:'normal'},
  shockwave:{shapes:['drum','stoneBell','golem'],role:'defender'},
  summon:{shapes:['sprout','teaSprout','stoneBell'],role:'normal'},
  wind:{shapes:['wind','bird','dragonKite'],role:'normal'},
  fire:{shapes:['phoenix','eagle','lantern'],role:'normal'},
  elite:{shapes:['guardian','golem','cloudLion','crystal'],role:'elite'}
 };
 const guardianFamilies={
  winged:{skills:['prototype-swoop','prototype-feather-fan','prototype-ward','prototype-windfall'],w:218,h:152,airborne:true,flightHeight:325},
  draconic:{skills:['prototype-swoop','prototype-flame-fan','prototype-ward','prototype-eruption'],w:244,h:157,airborne:true,flightHeight:345},
  aquatic:{skills:['prototype-charge','prototype-waterjet','prototype-ward','prototype-tides'],w:245,h:138},
  feline:{skills:['prototype-pounce','prototype-rake','prototype-ward','prototype-tides'],w:235,h:131},
  herd:{skills:['prototype-charge','prototype-trample','prototype-ward','prototype-eruption'],w:236,h:152},
  rooted:{skills:['prototype-ground-rift','prototype-crystal-fan','prototype-ward','prototype-eruption'],w:166,h:174}
 };
 function guardianBody(signature){
  if(/dragon/i.test(signature))return ['draconic','dragonKite'];
  if(/eagle|hawk|falcon|condor|simorgh|griffin|ibis/i.test(signature))return ['winged','eagle'];
  if(/crane|flamingo|swan|pelican/i.test(signature))return ['winged','crane'];
  if(/bat/i.test(signature))return ['winged','bat'];
  if(/hornbill|peacock|rooster|dodo|bird|dove|owl|macaw|quetzal|hummingbird|parrot|pigeon|rhea|toucan|kiwi/i.test(signature))return ['winged','bird'];
  if(/turtle|tortoise/i.test(signature))return ['aquatic','turtle'];
  if(/crocodile|iguana/i.test(signature))return ['aquatic','stoneSnake'];
  if(/whale|fish|ray|manta|dugong/i.test(signature))return ['aquatic','fish'];
  if(/tiger|jaguar|leopard/i.test(signature))return ['feline','tiger'];
  if(/lion|lynx|snow.cat|puma|wolf|fennec|fox/i.test(signature))return ['feline','cloudLion'];
  if(/marten|beaver/i.test(signature))return ['feline','riverOtter'];
  if(/bear/i.test(signature))return ['feline','panda'];
  if(/elephant|buffalo|bison|hippo/i.test(signature))return ['herd','buffalo'];
  if(/deer|horse|markhor|ibex|oryx|mouflon|saiga|gazelle|ram|antelope|giraffe|okapi|sable|springbok|gemsbok|pony|stag|elk|moose|chamois|huemul|llama|kangaroo/i.test(signature))return ['herd','goat'];
  if(/tree|canopy|cedar/i.test(signature))return ['rooted','treant'];
  return ['rooted','golem'];
 }
 function makePrototypeBoss(c,profile){
  const existing=prototypeBosses.get(c.countryId);if(existing)return existing;
  const [,signature,material,bossId]=profile;
  const [family,shape]=guardianBody(signature),style=guardianFamilies[family],variant=c.countryIndex%5;
  const boss={
   id:c.bossId||bossId,countryId:c.countryId,name:c.bossName||'Linh thú '+c.displayName,shape,material,signature,prototype:true,
   role:'boss',health:Math.round(40000*(1+.01*c.countryIndex)),damage:2,score:8000,
   speed:54+variant*3,cooldown:3.7+variant*.19,warning:1.1+variant*.06,rushDamage:3,leapHeight:112+variant*8,
   variant,bossFamily:family,sourceIds:c.sourceIds.slice(),...style
  };
  prototypeBosses.set(c.countryId,boss);
  return boss;
 }
 function makePrototypeStage(c,profile,index){
  const id=c.firstMap+index,existing=prototypeStages.get(id);
  if(existing)return existing;
  const [,signature,material,,stages]=profile,[environment,roster]=stages[index];
  const types=roster.map(([name,ability],slot)=>{
   const id=c.countryId+'_S'+(index+1)+'_'+String(slot+1).padStart(2,'0');
   const {shapes,role}=prototypeArchetypes[ability];
   const juvenile=index===0&&slot===0;
   const shape=juvenile?guardianBody(signature)[1]:shapes[(c.countryIndex+index*3+slot)%shapes.length];
   const [w,h]=sizes[shape],factor={small:.75,normal:1,defender:1.5,elite:2.5}[role];
   prototypeEnemies.set(id,{
    id,countryId:c.countryId,name,shape,ability,role,w,h,material,prototype:true,signature:juvenile?signature:undefined,
    health:Math.round((150+10*c.countryIndex)*factor),damage:role==='small'?1:role==='elite'?3:2,
    speed:(role==='defender'?35:47)+(c.countryIndex+slot)%8,
    score:150+30*index,variant:index*10+slot,cooldown:4.8-index*.26+slot*.11,
    warning:1.03,windCount:index>=3?2:1,fireCount:index===4?2:1,
    leapHeight:112+index*9,airborne:juvenile&&guardianFamilies[guardianBody(signature)[0]].airborne===true
   });
   return id;
  });
  const boss=index===stages.length-1?makePrototypeBoss(c,profile):null;
  const name=MM.EarthScenographyData?.get(id)?.localName||environment;
  const stage={id,name,biome:environment,prototypeScene:environment,material,types,countryId:c.countryId,stage:index+1,
   prototype:true,...(boss?{prototypeBoss:boss.id}:{})};
  prototypeStages.set(id,stage);
  return stage;
 }
 function findPrototypeEnemy(id){
  const known=prototypeEnemies.get(id);if(known)return known;
  if(typeof id!=='string')return null;
  const found=/^([A-Z]{3})_(?:S([1-5])_([0-9]{2})|GUARDIAN)$/.exec(id);
  if(!found)return null;
  const c=MM.CountryRegistry.get(found[1]),profile=prototypeProfiles.get(found[1]);
  if(!c||!profile)return null;
  if(found[2]){
   makePrototypeStage(c,profile,Number(found[2])-1);
   return prototypeEnemies.get(id)||null;
  }
  const boss=makePrototypeBoss(c,profile);
  return boss.id===id?boss:null;
 }

 function getCountry(value){if(typeof value==='object'&&value)value=value.countryId||value.id;return typeof value==='number'?MM.CountryRegistry.forLevel(value):MM.CountryRegistry.get(value);}
 function getEnemy(value){const id=value&&typeof value==='object'?(value.archetype||value.type||value.id):value;return enemies[id]||bosses[id]||findPrototypeEnemy(id);}
 function getLevel(id,options){
  const number=Number(id);
  let s=stageData.get(number);
  if(!s&&options?.testMode===true){
   const c=getCountry(number),profile=c&&prototypeProfiles.get(c.countryId);
   if(profile)s=makePrototypeStage(c,profile,number-c.firstMap);
  }
  if(!s)return null;
  const c=getCountry(s.countryId),boss=s.stage===5,b=boss?(s.prototype?prototypeBosses.get(s.countryId):bosses[c.bossId]):null;
  return {...s,earth:true,world:35,playable:true,balanceStatus:s.prototype?'prototype':'authored-playtest',ordinaryWarmup:true,
  boss,bossName:boss?b.name:undefined,bossArchetype:boss?b.id:null,bossHealth:boss?b.health:0,bossAbilities:boss?b.skills.slice():[],bossSkills:boss?b.skills.slice():[],
  target:balance.quota[s.stage-1],maxAlive:balance.maxAlive[s.stage-1],spawnInterval:balance.spawnInterval[s.stage-1],healthMultiplier:1,speedMultiplier:1,abilityInterval:4,abilityWarning:balance.warning,
  ammoCapacity:balance.ammoCapacity,initialAmmo:balance.initialAmmo,ammoPerCrate:balance.ammoPerCrate,ammoInterval:balance.ammoInterval,ammoFallSpeed:100,abilitySpawnEvery:0,recovery:false,layout:'earth',
  story:c.displayName+' · '+s.name+'. Linh thú bị năng lượng Hư Không làm mất kiểm soát. Đọc cảnh báo rồi giải phóng những hộ vệ.',tutorial:'J: hóa thân từ quốc kỳ đã trang bị (12s, hồi 45s). Tinh túy 1–0 và các vũ khí cũ giữ nguyên. Màn cuối có mở đường trước boss.'};}
 const playableIds=[...stageData.keys()].sort((a,b)=>a-b);
 const prototypeIds=countries().filter(c=>c.status!=='playable'&&prototypeProfiles.has(c.countryId))
  .flatMap(c=>Array.from({length:5},(_,i)=>c.firstMap+i));
 const testIds=[...playableIds,...prototypeIds].sort((a,b)=>a-b);
 function validate(){const errors=[],all=countries();if(all.length!==195)errors.push('country-count');const ids=new Set(all.map(c=>c.countryId));if(ids.size!==195)errors.push('duplicate-country');
  all.forEach((c,i)=>{if(c.countryIndex!==i||c.firstMap!==351+i*5||c.lastMap!==355+i*5)errors.push(c.countryId+':range');});
  for(const c of all.filter(c=>c.status==='playable')){const group=playableIds.map(getLevel).filter(l=>l.countryId===c.countryId);if(group.length!==5)errors.push(c.countryId+':levels');const designs=new Set();let prev='';for(const l of group){if(l.types.length<5||l.types.length>10)errors.push(l.id+':pool');const key=l.types.join();if(prev===key)errors.push(l.id+':repeat');prev=key;l.types.forEach(t=>designs.add(t));}if(designs.size<25)errors.push(c.countryId+':designs');if(!bosses[c.bossId])errors.push(c.countryId+':boss');}
  return {ok:!errors.length,errors,countries:all.length,plannedCountryLevels:975,playableCountryLevels:playableIds.length,plannedPolarLevels:20,lastPlanned:1345};}
 MM.EarthConfig={enemies,bosses,balance,authored,getCountry,getEnemy,getLevel,playableIds,prototypeIds,testIds};
 MM.CountryLevelConfig={get:getLevel};MM.CountryCampaignGenerator={getLevel,playableIds};MM.CountryEnemyCatalog={enemies,get:getEnemy};MM.CountryBossRegistry={bosses,get:id=>bosses[id]||null};MM.GameplayValidator={earth:validate};
})(typeof window!=='undefined'?window:globalThis);
