import fs from 'node:fs';

const workbook = new URL('../data/earth/country-designs.json', import.meta.url);
const output = new URL('../js/earth-scenography-data.js', import.meta.url);
const {profiles} = JSON.parse(fs.readFileSync(workbook, 'utf8'));

// The composition starts with the scene brief: its focal silhouette, view and surface.
// Several small semantic groups are combined, rather than deriving a scene from its level ID.
const siteRules = [
  [/clockwork|stone.clock|clock|bell/, 'ruins', 'tower', 'centered', 'stone', 'Tháp đá'],
  [/library|cellar/, 'ruins', 'columns', 'framed', 'stone', 'Hành lang cổ'],
  [/nomad|caravan|star camp/, 'grass', 'village', 'horizontal', 'grass', 'Trại thảo nguyên'],
  [/wind tower|stone tower|towers?|windmill/, 'ruins', 'tower', 'left-weight', 'stone', 'Tháp canh'],
  [/waterfall|falls|rapids/, 'marsh', 'waterfall', 'diagonal', 'stone', 'Dòng thác'],
  [/sky.bridge|bridge|crossing/, 'ruins', 'bridge', 'horizontal', 'wood', 'Cầu qua khe'],
  [/cenote|blue.hole|underwater|grotto|cavern|caves?/, 'cave', 'columns', 'framed', 'stone', 'Hang sâu'],
  [/volcanic.coast|lava.coast|lava.shore|volcanic.shore/, 'coast', 'cliffs', 'diagonal', 'basalt', 'Bờ dung nham'],
  [/coastal.cliff|sea.cliff|ocean.cliff|chalk.cliff|island.cliff/, 'coast', 'cliffs', 'framed', 'stone', 'Vách biển'],
  [/salt.shore|desert.shore|desert.coast/, 'coast', 'dunes', 'diagonal', 'sand', 'Bờ cát'],
  [/sandstone.canyon|desert.canyon|sandstone.gorge|arid.canyon/, 'desert', 'canyon', 'framed', 'sand', 'Hẻm sa thạch'],
  [/stone.water.garden|brick.water.garden/, 'ruins', 'bridge', 'horizontal', 'stone', 'Vườn nước'],
  [/table.mountains?|tepui/, 'mountain', 'cliffs', 'horizontal', 'stone', 'Núi mặt bàn'],
  [/travertine/, 'mountain', 'terraces', 'diagonal', 'stone', 'Bậc đá vôi'],
  [/caldera|mud.volcano|boiling.lake|sulphur|volcano|volcanic|lava/, 'volcano', 'caldera', 'diagonal', 'basalt', 'Miệng núi lửa'],
  [/glaci.*(coast|shore|fjord)|alpine.fjord/, 'ice', 'cliffs', 'framed', 'ice', 'Vịnh băng'],
  [/glaci|snow|snowy|frost|frozen|aurora|ice|tundra|northern.light/, 'ice', 'icewall', 'framed', 'ice', 'Dải băng'],
  [/salt.flat|salt.plain|salt.pan|salt.desert|white.desert/, 'desert', 'dunes', 'horizontal', 'sand', 'Đồng muối'],
  [/desert.arch|sea.arch|sun.arch|arches?|stone.gate|moon.gate|travertine|stone.circle/, 'ruins', 'arch', 'framed', 'stone', 'Vòm đá'],
  [/harbou?r|spring.sanctuary/, 'coast', 'harbor', 'horizontal', 'wood', 'Bến nước'],
  [/garden|courtyard|\bcourt\b|\bmosaic\b/, 'ruins', 'columns', 'framed', 'stone', 'Vườn đá'],
  [/oasis|wadi/, 'desert', 'oasis', 'right-weight', 'sand', 'Ốc đảo'],
  [/dunes?|badlands?|crater|desert|arid|escarpment|sandstone/, 'desert', 'dunes', 'diagonal', 'sand', 'Đồi cát'],
  [/terraces?|rice|stepped/, 'mountain', 'terraces', 'diagonal', 'stone', 'Sườn bậc đá'],
  [/coral|reef|atoll|bluewater|pearl.bank/, 'coast', 'reef', 'horizontal', 'coral', 'Rạn san hô'],
  [/marine|deep.song|horizon.wave|horizon.sanctuary|ocean|sea\b|coast|shore|beach|fjord|islets?|islands?|cays?|archipelago|gulf|inlet|bay|tidal/, 'coast', 'cliffs', 'right-weight', 'stone', 'Bờ biển'],
  [/mangrove|wetlands?|reed|marsh|papyrus|swamp|bog|peat|floodplain|delta|estuary/, 'marsh', 'riverbend', 'diagonal', 'wood', 'Đất ngập nước'],
  [/lake|lagoon|pond|reservoir|springs?/, 'marsh', 'riverbend', 'centered', 'stone', 'Bờ hồ'],
  [/rivers?|nile|indus|mekong|danube|rhine|banks?|channels?|water/, 'marsh', 'riverbend', 'diagonal', 'stone', 'Khúc sông'],
  [/rainforest|jungle|woodland|forest|conifer|grove|canopy|pine|spruce|cedar|oak|beech|rattan|olive|wood|juni(per)?|fern|palm|grove|moss|coffee|pistachio|\bcypress\b/, 'forest', 'grove', 'framed', 'grass', 'Tán rừng'],
  [/canyon|gorge|rift|ravine|karst/, 'mountain', 'canyon', 'framed', 'stone', 'Hẻm núi'],
  [/cliffs?|\brim\b|ledges?/, 'mountain', 'cliffs', 'left-weight', 'stone', 'Vách đá'],
  [/spires?|pinnacles?|pillars?|tuff|\bkarst\b/, 'mountain', 'spires', 'right-weight', 'stone', 'Tháp đá tự nhiên'],
  [/stone.sanctuary|amber|crystal|lapis|turquoise|jade|gold|tin|copper|quartz|chalk|marble/, 'ruins', 'standing-stones', 'right-weight', 'stone', 'Bãi đá phát sáng'],
  [/mount|valley|\bpass\b|peaks?|ridge|hills?|uplands?|alpine|highlands?|plateau|foothills|basalt|andes|rock|limestone/, 'mountain', 'ridge', 'diagonal', 'stone', 'Đường núi'],
  [/plains?|grass|steppe|meadow|savanna|prairie|pampas|moor|heath|fynbos|scrub|shrub|dehesa/, 'grass', 'standing-stones', 'horizontal', 'grass', 'Đồng cỏ']
];

const countrySettings = {
  Asia: {setting:'mountain', skyline:'ridge'},
  Africa: {setting:'grass', skyline:'standing-stones'},
  Europe: {setting:'forest', skyline:'grove'},
  NorthAmerica: {setting:'mountain', skyline:'ridge'},
  SouthAmerica: {setting:'forest', skyline:'grove'},
  Oceania: {setting:'coast', skyline:'reef'}
};

const terrainLead = {
  ice:{horizon:304, light:'overcast', weather:'snow', accents:['snowcap','wind-streak']},
  desert:{horizon:318, light:'dusk', weather:'haze', accents:['wind-streak']},
  volcano:{horizon:292, light:'ember', weather:'embers', accents:['lava','cloud']},
  coast:{horizon:320, light:'dawn', weather:'salt', accents:['foam','reflection']},
  marsh:{horizon:350, light:'overcast', weather:'mist', accents:['reeds','reflection']},
  forest:{horizon:335, light:'day', weather:'mist', accents:['roots','fireflies']},
  ruins:{horizon:353, light:'dawn', weather:'clear', accents:['stone-carving','lantern']},
  grass:{horizon:339, light:'day', weather:'wind', accents:['wind-streak']},
  mountain:{horizon:306, light:'day', weather:'clear', accents:['cloud']},
  cave:{horizon:330, light:'moon', weather:'mist', accents:['reflection','stone-carving']}
};

const silhouetteNames = {
  ridge:'sườn núi', canyon:'hẻm núi', terraces:'đường bậc thang', temple:'cổng đền hư cấu',
  arch:'vòm đá', tower:'tháp canh', village:'cụm lều', bridge:'cầu ngang khe',
  beacon:'đài hiệu', reef:'vành san hô', waterfall:'thác nước', riverbend:'khúc sông',
  dunes:'dải cát', oasis:'ốc đảo', grove:'cụm cây', trees:'tán cây cao', caldera:'miệng núi lửa',
  icewall:'vách băng', columns:'hàng trụ', 'standing-stones':'cụm đá dựng', spires:'mỏm đá nhọn',
  cliffs:'vách dựng', harbor:'cầu bến', totem:'trụ phù điêu'
};

const arrangementNames = {
  'left-weight':'lệch trái', 'right-weight':'lệch phải', centered:'giữa màn', framed:'kẹp hai bên',
  horizontal:'dàn ngang', diagonal:'xếp chéo'
};

const subjectAccents = [
  [/snow|ice|glaci|alpine|himalay/, 'snowcap'],
  [/pine|fir\b|cedar|juniper|spruce|conifer|tundra|boreal/, 'conifer'],
  [/garden|court|temple|gate|sanctuary|tower|beacon|village|camp/, 'lantern'],
  [/ruin|basalt|sandstone|mosaic|terraces|carved|quartz|glazed|copper|clay|crystal/, 'stone-carving'],
  [/marsh|reeds?|lagoon|river|delta|lake|mangrove|estu/, 'reeds'],
  [/water|horizon|wave|ocean|river|lake|reefs?|rain|ice|frost|salt/, 'reflection'],
  [/coast|beach|reef|dune|bay|ocean|tide|shore|atoll/, 'foam'],
  [/forest|grove|canopy|root|rainforest|fern|mangrove/, 'roots'],
  [/oak|beech|olive|maple|woodland|cork|eucalyptus/, 'leaf-fall'],
  [/palm|date|coral|atoll|reef|beach/, 'palms'],
  [/cloud|storm|monsoon|sky|eagle|canopy/, 'cloud']
];

const featured = {
  366:['Đỉnh Tuyết Triều Tiên','ice','ridge','left-weight','dawn',.24,1.25,327,'ice',['snowcap','conifer','wind-streak'],'wind'],
  367:['Rừng Linh Sam Trong Sương','forest','trees','framed','overcast',.59,.96,341,'wood',['conifer','roots','fireflies'],'mist'],
  368:['Bậc Đá Bên Vách Núi','ruins','terraces','diagonal','day',.64,1.18,348,'stone',['stone-carving','cloud'],'haze'],
  369:['Thung Lũng Đá Bazan','volcano','columns','right-weight','dusk',.72,1.28,317,'basalt',['stone-carving','wind-streak'],'haze'],
  370:['Thánh Địa Trên Mây','mountain','temple','centered','moon',.52,1.18,336,'stone',['conifer','cloud','lantern'],'mist'],
  371:['Đồng Cỏ Mông Cổ','grass','standing-stones','horizontal','dawn',.29,1.07,356,'grass',['wind-streak','cloud'],'wind'],
  372:['Khe Đá Thảo Nguyên','mountain','canyon','framed','day',.57,1.18,327,'stone',['stone-carving','wind-streak'],'haze'],
  373:['Trại Du Mục Dưới Sao','grass','village','left-weight','moon',.26,1.06,355,'grass',['lantern','wind-streak'],'clear'],
  374:['Sa Mạc Lạnh','desert','dunes','diagonal','overcast',.62,1.22,343,'sand',['wind-streak','snowcap'],'wind'],
  375:['Cao Nguyên Trời Rộng','mountain','beacon','right-weight','dawn',.68,1.16,343,'stone',['cloud','wind-streak','lantern'],'wind'],
  591:['Bờ Sông Nile','marsh','riverbend','diagonal','dawn',.47,1.05,356,'clay',['reeds','reflection','palms'],'haze'],
  595:['Thánh Địa Mặt Trời Bên Sông','desert','temple','centered','dusk',.48,1.1,341,'sand',['reeds','stone-carving','reflection'],'haze'],
  861:['Hẻm Sa Thạch','mountain','canyon','framed','overcast',.52,1.16,326,'stone',['cloud','stone-carving'],'mist'],
  863:['Vườn Đồng Hồ Đá','ruins','tower','centered','day',.49,1.15,354,'stone',['stone-carving','leaf-fall'],'clear'],
  1081:['Hẻm Núi Hoang Mạc Hoa Kỳ','desert','canyon','diagonal','dusk',.62,1.19,331,'sand',['stone-carving','wind-streak'],'haze'],
  1197:['Tán Rừng Amazon','forest','trees','framed','day',.28,1.27,352,'wood',['roots','reeds','reflection'],'drizzle'],
  1256:['Sa Thạch Đỏ Nước Úc','desert','cliffs','left-weight','dawn',.28,1.25,337,'sand',['wind-streak','stone-carving'],'haze'],
  1321:['Vành San Hô Marshall','coast','reef','horizontal','dawn',.34,1.06,352,'coral',['foam','palms','reflection'],'salt'],
  1322:['Rừng Dừa Ven Biển','forest','grove','framed','day',.67,1.16,339,'wood',['palms','roots','foam'],'wind'],
  1323:['Vườn Nước Vỏ Sò','coast','arch','left-weight','day',.28,.89,354,'coral',['foam','reflection','stone-carving'],'clear'],
  1324:['Luồng Nước Ngoài Rạn','coast','beacon','right-weight','overcast',.73,1.04,344,'coral',['foam','reflection','cloud'],'salt'],
  1325:['Thánh Địa Sóng Chân Trời','coast','reef','centered','dusk',.51,1.28,342,'coral',['foam','reflection','stone-carving'],'wind']
};

function matchSite(text) {
  const rule = siteRules.find(([pattern]) => pattern.test(text));
  return rule?.slice(1);
}

function builtFeature(text, material) {
  const evidence = text + ' ' + material;
  if (/bridge/.test(text)) return ['bridge','horizontal','wood'];
  if (/clock|bell|tower/.test(text)) return ['tower','centered','stone'];
  if (/camp|nomad|caravan/.test(text)) return ['village','horizontal','grass'];
  if (/stone.circle|paving|mosaic/.test(text)) return ['standing-stones','centered','stone'];
  if (/village/.test(text)) return ['village','framed','stone'];
  if (/reef|shell|coral|pearl/.test(evidence)) return ['arch','diagonal','coral'];
  if (/water|river|reservoir|spring|reed/.test(evidence)) return ['bridge','horizontal','stone'];
  if (/terrace|tuff|basalt|lava/.test(evidence)) return ['terraces','diagonal','basalt'];
  if (/wood|carv|bamboo|cedar|teak|rattan|felt|timber/.test(evidence)) return ['totem','framed','wood'];
  if (/tile|glaze|marble|stone|sandstone|brick/.test(evidence)) return ['columns','framed','stone'];
  return ['arch','left-weight','stone'];
}

function finalFeature(text, setting, baseLandmark, creature) {
  if (/arch|gate/.test(text)) return ['arch','framed'];
  if (/waterfall|falls/.test(text)) return ['waterfall','centered'];
  if (/reef|lagoon|tide|horizon|ocean|island|sea/.test(text)) {
    if (/cave|grotto/.test(text)) return ['columns','framed'];
    if (/dune/.test(text)) return ['dunes','diagonal'];
    if (/cliff|eyrie|bird/.test(text)) return ['cliffs','right-weight'];
    return [/root/.test(text)?'grove':'reef','centered'];
  }
  if (/crown|canopy|grove|forest|root|amazon/.test(text)) return ['grove','framed'];
  if (/pass|canyon|gorge|valley/.test(text)) return ['canyon','framed'];
  if (/cave|ice|glaci/.test(text)) return [setting==='ice'?'icewall':'columns','framed'];
  if (/caldera|ember|fire/.test(text)) return ['caldera','centered'];
  if (/ridge|sky|mount|eyrie|dawn|spire|peak/.test(text)) return [/bird|eagle|hawk|falcon|griffin/.test(creature)?'beacon':'spires','right-weight'];
  if (/lake|river|mirror|spring/.test(text)) return ['riverbend','centered'];
  if (/sand|dune|salt|desert/.test(text)) return ['arch','centered'];
  if (/wind|storm|thunder|echo|song|heart/.test(text)) return ['beacon','centered'];
  if (/stone|amber|crystal|lapis|wood|copper|turquoise|jade|marble|gold|boulder/.test(text)) return ['totem','centered'];
  return [baseLandmark==='village'?'standing-stones':'temple','centered'];
}

const modifierNames = [
  [/fern/, 'dương xỉ'], [/eucalyptus/, 'bạch đàn'], [/birch/, 'bạch dương'], [/oak/, 'sồi'],
  [/beech/, 'dẻ gai'], [/maple/, 'phong'], [/cedar/, 'tuyết tùng'], [/pine/, 'thông'],
  [/spruce|fir\b/, 'linh sam'], [/olive/, 'ô liu'], [/cypress/, 'bách'], [/acacia/, 'keo'],
  [/baobab/, 'bao báp'], [/date/, 'chà là'], [/palm/, 'dừa'], [/mangrove/, 'đước'],
  [/rhododendron/, 'đỗ quyên'], [/monsoon|rain/, 'mưa'], [/fog|mist/, 'sương'], [/cloud/, 'mây'],
  [/hail|glaci|ice/, 'băng'], [/snow/, 'tuyết'], [/wind|storm/, 'gió'], [/moon/, 'ánh trăng'],
  [/dawn/, 'bình minh'], [/star/, 'ánh sao'], [/basalt|obsidian/, 'đá bazan'], [/limestone|chalk/, 'đá vôi'],
  [/sandstone/, 'sa thạch'], [/granite/, 'hoa cương'], [/marble/, 'cẩm thạch'], [/lava|volcan/, 'dung nham'],
  [/reed|papyrus/, 'lau sậy'], [/red/, 'đất đỏ'], [/salt/, 'muối'], [/clay|brick|earthen/, 'đất nung'],
  [/coral|reef/, 'san hô'], [/shell|pearl/, 'vỏ sò'], [/tin/, 'thiếc'], [/amber/, 'hổ phách'],
  [/copper/, 'đồng'], [/gold/, 'vàng'], [/jade/, 'ngọc'], [/tide|wave/, 'thủy triều'],
  [/amazon/, 'Amazon'], [/andes|andean/, 'Andes'], [/atlantic/, 'Đại Tây Dương'],
  [/pacific/, 'Thái Bình Dương'], [/mediterranean/, 'Địa Trung Hải'], [/baltic/, 'Baltic'],
  [/nile/, 'Nile'], [/mekong/, 'Mekong'], [/danube/, 'Danube'], [/rhine/, 'Rhine'],
  [/indus/, 'Indus'], [/himalay/, 'Himalaya']
];

const guardianSiteNames = {
  ridge:'Điện Núi', canyon:'Điện Giữa Khe', terraces:'Điện Bậc Đá', temple:'Cổng Thánh Địa',
  arch:'Vòm Thiêng', tower:'Tháp Thiêng', village:'Làng Phong Ấn', bridge:'Cầu Phong Ấn',
  beacon:'Đài Hiệu Cổ', reef:'Điện San Hô', waterfall:'Điện Bên Thác', riverbend:'Điện Bên Nước',
  dunes:'Điện Cát', oasis:'Điện Ốc Đảo', grove:'Rừng Thiêng', trees:'Thánh Địa Tán Cổ',
  caldera:'Điện Núi Lửa', icewall:'Điện Băng', columns:'Điện Hàng Trụ',
  'standing-stones':'Đá Thiêng', spires:'Tháp Núi Thiêng', cliffs:'Điện Vách Dựng',
  harbor:'Bến Thiêng', totem:'Điện Phù Điêu'
};

function localTitle(root, text, stage, landmark) {
  const modifier = modifierNames.find(([pattern]) => pattern.test(text))?.[1];
  const title = stage === 5 ? guardianSiteNames[landmark] : root;
  if (!modifier || title.toLocaleLowerCase('vi').includes(modifier)) return title;
  return title + ' · ' + modifier;
}

function sceneFor(profile, stage, usedLayouts) {
  const {countryId, continent, mapLabel, signature} = profile;
  const stageNumber = stage.stage;
  const isBoss = stageNumber === 5;
  const material = signature.material;
  const text = stage.environment.toLowerCase();
  const materialText = material.toLowerCase();
  const direct = featured[stage.id];
  if (direct) {
    const [localName, terrain, landmark, arrangement, light, anchor, scale, horizon, foreground, accents, weather]=direct;
    usedLayouts.add(landmark+'|'+arrangement);
    return {id:stage.id,countryId,concept:stage.environment,material,localName,terrain,landmark,arrangement,light,anchor,scale,horizon,foreground,accents,weather,
      note:silhouetteNames[landmark]+' '+arrangementNames[arrangement]};
  }

  const defaults = countrySettings[continent];
  const brief=matchSite(text);
  let [terrain, landmark, arrangement, foreground, name] = brief || [defaults.setting,defaults.skyline,'right-weight','stone','Miền đất'];
  if (stageNumber === 3) {
    [landmark,arrangement,foreground]=builtFeature(text,materialText);
    terrain = /lava|volcan/.test(text) ? 'volcano' : /reef|shell|coral/.test(text) ? 'coast' : 'ruins';
    name = /court/.test(text) ? 'Sân cổ' : /tower|clock/.test(text) ? 'Vườn tháp' : /camp/.test(text) ? 'Trại du mục' : 'Vườn di sản';
  } else if (stageNumber === 2 && terrain==='forest' && /rainforest|jungle|cloud|canopy|conifer|fir|pine|cedar/.test(text)) {
    landmark='trees';
  } else if (stageNumber === 4 && terrain==='desert' && /canyon|badlands?|escarpment/.test(text)) {
    landmark='canyon';
    arrangement='framed';
  } else if (isBoss) {
    [landmark,arrangement]=finalFeature(text,terrain,landmark,signature.creature);
  }

  if (foreground==='stone') {
    if (/lava|obsidian|basalt|volcanic.tuff/.test(text+' '+materialText)) foreground='basalt';
    else if (/brick|clay|mudbrick|earthen|terracotta/.test(text+' '+materialText)) foreground='clay';
    else if (/coral/.test(materialText) && terrain==='coast') foreground='coral';
  }

  // The view assignment distinguishes repeated features within a campaign. Geographic
  // offsets tune placement and skyline, while the brief decides the actual silhouettes.
  const order = ['left-weight','right-weight','diagonal','horizontal','framed','centered'];
  const key = value => landmark+'|'+value;
  if (usedLayouts.has(key(arrangement))) {
    const alternate = order.find(value => !usedLayouts.has(key(value)));
    if(alternate) arrangement=alternate;
  }
  usedLayouts.add(key(arrangement));

  const [longitude=0,latitude=0]=mapLabel||[];
  const eastBias=longitude/180;
  const skyBias=latitude/90;
  const placement={'left-weight':.27,'right-weight':.72,centered:.5,framed:.5,horizontal:.5,diagonal:.57};
  const offset=(eastBias*.067 + skyBias*.039) * (stageNumber%2===0?-1:1);
  const anchor=Number((placement[arrangement]+offset).toFixed(3));
  const lead=terrainLead[terrain];
  let light=lead.light;
  let weather=lead.weather;
  if (/dawn|morning|sunrise/.test(text)) light='dawn';
  else if (/moon|star|aurora|night|echo/.test(text)) light='moon';
  else if (/rain|monsoon|storm/.test(text)) [light,weather]=['overcast','drizzle'];
  else if (/snow|ice|frost|glaci/.test(text)) [light,weather]=['overcast','snow'];
  else if (/ember|lava|fire/.test(text)) [light,weather]=['ember','embers'];
  else if (/mist|cloud|canopy|fog/.test(text)) [light,weather]=['dawn','mist'];
  else if (/wind|steppe|sea.breeze/.test(text)) weather='wind';
  else if (isBoss) light=terrain==='volcano'?'ember':terrain==='cave'?'moon':'dusk';

  const major= /tower|cliffs|waterfall|spires|ridge|temple|icewall/.test(landmark);
  const relativeScale=(isBoss?1.12:major?1.05:.93)+Math.abs(skyBias)*.09+((stageNumber-1)*.016);
  const scale=Number(relativeScale.toFixed(3));
  const horizon=lead.horizon+Math.round(9*skyBias + (stageNumber-3)*4);
  const specific=subjectAccents.filter(([pattern])=>pattern.test(text+' '+materialText)).map(([,accent])=>accent);
  const accents=[...new Set([...specific,...lead.accents])].slice(0,5);
  if (isBoss&&!accents.includes('lantern')) accents.push('lantern');
  const localName=localTitle(name,text,stageNumber,landmark);
  return {id:stage.id,countryId,concept:stage.environment,material,localName,terrain,landmark,arrangement,light,anchor,scale,horizon,foreground,accents,weather,
    note:silhouetteNames[landmark]+' '+arrangementNames[arrangement]};
}

const prototypeProfiles=profiles.filter(profile=>profile.status!=='playtest');
const records=prototypeProfiles.flatMap(profile=>{
  const usedLayouts=new Set();
  const usedNames=new Set();
  const section=['Lối Vào','Đường Rừng','Di Sản','Đường Sâu','Điện Linh Thú'];
  return profile.stages.map(stage=>{
    const scene=sceneFor(profile,stage,usedLayouts);
    if(usedNames.has(scene.localName)) scene.localName+=' · '+section[stage.stage-1];
    usedNames.add(scene.localName);
    return scene;
  });
});

if(records.length!==prototypeProfiles.length*5||new Set(records.map(s=>s.id)).size!==records.length) {
  throw new Error('Scene composition must cover five distinct stages per prototype country.');
}
for(const {id,terrain,landmark,anchor,scale,horizon,concept,localName} of records) {
  if (!terrainLead[terrain] || !silhouetteNames[landmark] || !(anchor>.1&&anchor<.9) || !(scale>.6&&scale<1.8)
    || !(horizon>250&&horizon<400) || !concept || !localName) throw new Error('Invalid scene composition at '+id);
}

const visualFields=['terrain','landmark','arrangement','light','anchor','scale','horizon','foreground','accents','material','weather'];
const visualKey=scene=>JSON.stringify(visualFields.map(field=>scene[field]));
if (new Set(records.map(visualKey)).size!==records.length) throw new Error('Repeated scene composition.');

const keys=Object.keys(records[0]);
const outputText=[
  '/* Generated by scripts/build-earth-scenography.mjs from the Earth design workbook. */',
  '(function(root){',
  " 'use strict';",
  ' const MM=root.MM=root.MM||{};',
  ' const fields='+JSON.stringify(keys)+';',
  ' const rows=[',
  ...records.map(scene=>'  '+JSON.stringify(keys.map(key=>scene[key]))+','),
  ' ];',
  ' const scenes=new Map(rows.map(row=>{',
  '  const scene=Object.fromEntries(fields.map((field,index)=>[field,row[index]]));',
  '  Object.freeze(scene.accents);',
  '  return [scene.id,Object.freeze(scene)];',
  ' }));',
  ' MM.EarthScenographyData=Object.freeze({get:id=>scenes.get(Number(id))||null,ids:Object.freeze(Array.from(scenes.keys()))});',
  "})(typeof window!=='undefined'?window:globalThis);",
  ''
].join('\n');
if (!fs.existsSync(output) || fs.readFileSync(output,'utf8')!==outputText) fs.writeFileSync(output,outputText);
console.log('Prepared '+records.length+' individual scene compositions.');
