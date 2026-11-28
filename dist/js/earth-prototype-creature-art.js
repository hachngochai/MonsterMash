/* Original Earth playtest creatures. Drawing is isolated from combat state. */
(function (root) {
  'use strict';

  const MM = root.MM = root.MM || {};
  const TAU = Math.PI * 2;
  const paths = new Map();
  const styles = new WeakMap();

  const materials = [
    [/(pearl|marble|chalk|ivory|quartz|salt|plaster)/i, [41, 25, 69, 169]],
    [/(ice|glacier|silver|schist|slate)/i, [207, 38, 55, 171]],
    [/(jade|greenstone|teal|turquoise|lapis|tile|agate|glass)/i, [171, 47, 40, 184]],
    [/(moss|root|reed|bamboo|oak|pine|cedar|grain|rattan)/i, [71, 34, 39, 49]],
    [/(basalt|obsidian|ebony|lava|igneous|black-stone)/i, [234, 22, 33, 27]],
    [/(copper|bronze|gold|amber|metal|iron)/i, [28, 48, 46, 161]],
    [/(coral|resin|ochre|clay|rose|ember|brick)/i, [15, 51, 46, 184]],
    [/(wood|teak|timber|maple|bark|felt)/i, [30, 37, 41, 82]],
    [/(sand|limestone|dune|tuff|gypsum)/i, [38, 43, 51, 170]]
  ];

  const hsl = (h, s, l) => 'hsl(' + h + ' ' + s + '% ' + l + '%)';
  function hash(text) {
    let value = 2166136261;
    for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
    return value >>> 0;
  }

  function species(design) {
    const signature = design.signature || '';
    if (/(mountain-deer|stag|elk|moose|huemul|chamois|saiga|gazelle|oryx|antelope|okapi|springbok|ibex|markhor|mouflon|ram|gemsbok|sable)/.test(signature)) return 'horned';
    if (/(horse|pony|llama)/.test(signature)) return 'horse';
    if (/elephant/.test(signature)) return 'elephant';
    if (/hippo/.test(signature)) return 'hippo';
    if (/giraffe/.test(signature)) return 'giraffe';
    if (/kangaroo/.test(signature)) return 'kangaroo';
    if (/gorilla|chimp|mandrill|sloth|lemur/.test(signature)) return 'ape';
    if (/dragon/.test(signature)) return 'dragon';
    if (/turtle|tortoise/.test(signature)) return 'turtle';
    if (/crocodile|iguana/.test(signature)) return 'croc';
    if (/ray|manta/.test(signature)) return 'ray';
    if (/whale|dugong/.test(signature)) return 'whale';
    if (/bear/.test(signature)) return 'bear';
    if (/fox|fennec|wolf/.test(signature)) return 'canine';
    if (/lion|tiger|jaguar|leopard|snow-cat|lynx|puma/.test(signature)) return 'cat';
    if (/beaver|marten/.test(signature)) return 'marten';
    if (/bat/.test(signature)) return 'bat';
    if (/kiwi|rooster|rhea|dodo|peacock/.test(signature)) return 'runner';
    if (/eagle|hawk|falcon|condor|simorgh|griffin|ibis|crane|flamingo|swan|pelican|owl|bird|dove|macaw|quetzal|hummingbird|parrot|toucan|hornbill|pigeon/.test(signature)) return 'bird';
    if (/tree|canopy|cedar/.test(signature)) return 'tree';

    const byShape = {
      goat:'horned', buffalo:'bison', cloudLion:'cat', tiger:'cat', panda:'bear',
      riverOtter:'marten', bambooRat:'marten', turtle:'turtle', crab:'arthropod',
      scarab:'arthropod', beetle:'arthropod', firefly:'arthropod', moth:'arthropod',
      fish:'fish', koi:'fish', snake:'serpent', stoneSnake:'serpent', bat:'bat',
      bird:'bird', crane:'bird', eagle:'bird', phoenix:'bird', dragonKite:'dragon',
      treant:'tree', tree:'tree', sprout:'plant', teaSprout:'plant',
      guardian:'guardian', golem:'guardian', terrace:'guardian', mud:'guardian',
      lantern:'relic', scroll:'relic', drum:'relic', stoneBell:'relic',
      water:'spirit', wind:'spirit', shadow:'spirit', wisp:'spirit', crystal:'spirit'
    };
    return byShape[design.shape] || 'guardian';
  }

  function theme(design) {
    const cached = styles.get(design);
    if (cached) return cached;
    const material = design.material || '';
    const signature = design.signature || '';
    const code = hash(design.id || signature || design.shape || '');
    const surface = materials.findIndex(([pattern]) => pattern.test(material));
    const [color, saturation, light, accent] = materials[surface]?.[1] || [29, 29, 42, 173];
    const hue = color + (code % 15) - 7;
    const p = {
      code, surface, signature, species: species(design),
      edge: hsl(hue + 5, Math.max(14, saturation - 8), 12),
      dark: hsl(hue, saturation, Math.max(18, light - 22)),
      base: hsl(hue, saturation, light),
      middle: hsl(hue - 4, saturation + 5, light + 10),
      light: hsl(hue - 6, Math.max(17, saturation - 2), Math.min(92, light + 23)),
      pale: hsl(hue, Math.max(16, saturation - 10), 86),
      accent: hsl(accent + (code % 17), 62, 61),
      hot: hsl(accent + (code % 17), 72, 87)
    };
    styles.set(design, p);
    return p;
  }

  function path(c, definition, paint, edge, width = 2.2) {
    let geometry = paths.get(definition);
    if (!geometry) {
      geometry = new root.Path2D(definition);
      if (paths.size < 420) paths.set(definition, geometry);
    }
    if (paint) {
      c.fillStyle = paint;
      c.fill(geometry);
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.stroke(geometry);
    }
  }

  function oval(c, x, y, rx, ry, fill) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fillStyle = fill;
    c.fill();
  }

  function shade(c, p, top = -140, base = -30) {
    const gradient = c.createLinearGradient(-25, top, 43, base);
    gradient.addColorStop(0, p.light);
    gradient.addColorStop(.34, p.middle);
    gradient.addColorStop(.64, p.base);
    gradient.addColorStop(1, p.dark);
    return gradient;
  }

  function eye(c, p, x, y, large = false) {
    c.save();
    c.translate(x, y);
    c.scale(large ? 1.35 : 1, large ? 1.35 : 1);
    path(c, 'M-8 1Q-4-6 6-3L10 0Q5 6-3 5Z', p.edge);
    path(c, 'M-4 1Q0-3 6-2L8 0Q5 3-1 3Z', p.hot);
    oval(c, 4, .7, 1.6, 2.4, p.dark);
    c.restore();
  }

  function filigree(c, p, x, y, angle = 0, size = 1) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size, size);
    // Different material families have their own carving and inlay.
    const inlay = [
      'M-11 1Q-6-8 0-5Q7-7 11 1Q7 7 0 6Q-7 7-11 1ZM-8 0-2 1M3 1 8-1',
      'M-12 1-6-3-2-1 3-7 5-2 12 1 5 3 2 7-3 3-6 4Z',
      'M-11 0-6-6 0-8 6-6 11 0 6 6 0 8-6 6ZM-6 0 0-5 6 0 0 5Z',
      'M-11 4Q-12-3-6-5Q0-8 5-5Q10-2 8 3Q6 7 0 6Q-6 5-5 0Q-3-3 0-3Q4-2 3 1',
      'M-11 5-5-1-6-6 1-2 6-7 5-1 12 4M-6 4 0 1 8 5',
      'M-12 0-9-5-3-8 3-8 9-5 12 0 9 5 3 8-3 8-9 5ZM-7 0 0-5 7 0 0 5Z',
      'M-11 4-8-2-4 1 0-6 4 1 8-2 11 4M-7 6-1 3 7 6',
      'M-11 0Q0-11 11 0Q0 11-11 0ZM-8 0Q1-6 7 0Q0 6-8 0Z',
      'M-12 4-9-3-2-6 3-2 7-4 11 1 8 5 1 4-2 7Z'
    ];
    path(c, inlay[p.surface] || inlay[8], null, p.light, 1.3);
    path(c, 'M-3 0 0-3 3 0 0 3Z', p.hot);
    c.restore();
  }

  function furMark(c, p, x, y, angle = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    path(c, 'M-4-3Q2-2 7 0L1 4Q-3 3-4-3Z', p.dark);
    c.restore();
  }

  function paw(c, p, x, y, angle, kind, rear) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    if (kind === 'hoof') {
      path(c, 'M-12-9Q0-19 12-7L9 18 4 39 10 51 4 59-9 59-14 52-8 30-11 13Z', rear ? p.dark : shade(c,p,-15,60), p.edge);
      path(c, 'M-12 49 9 48 12 57 7 61-12 61-15 56Z', p.edge);
      path(c, 'M-5 52-6 57M2 52 1 58', null, p.light, 1);
    } else {
      path(c, 'M-15-12Q-1-21 14-10L13 9 8 28 6 46 18 48 21 57 15 62-12 61-16 56-13 26-17 7Z', rear ? p.dark : shade(c,p,-20,50), p.edge);
      path(c, 'M4 53 5 58M11 53 12 59M17 54 18 58', null, p.edge, 1.4);
      if (!rear) path(c, 'M-6-7Q5-6 8 0L5 15M-8 24-7 43', null, p.light, 2.1);
    }
    c.restore();
  }

  function landAnimal(c, p, pose, type) {
    const hoof = ['horned','horse','bison','giraffe'].includes(type);
    const heavy = ['bison','bear','elephant','hippo'].includes(type);
    const tall = type==='horse';
    const cat = type === 'cat';
    const long = ['marten','croc','canine'].includes(type) || cat;
    const rise = tall ? -8 : long ? 9 : 0;
    const stride = pose.gait;
    const motion = pose.movement * (hoof ? .35 : .26);
    const arch = heavy ? 'M-76-63Q-91-104-50-124Q-18-137 28-116Q55-129 72-96Q89-62 49-58Q17-43-16-61Q-53-45-76-63Z'
      : long ? 'M-63-64Q-75-97-35-104Q9-100 32-113Q63-118 76-82L65-64Q33-65 21-53L-21-59Q-52-43-63-64Z'
        : 'M-75-66Q-84-102-54-116Q-22-124 15-110Q57-127 70-95Q74-60 52-57Q10-50-34-62Q-54-50-75-66Z';
    if (!['hippo','elephant','bear'].includes(type)) {
      c.save();
      c.translate(-66,-75+rise);
      c.rotate(Math.sin(pose.time*2.1)*.12);
      const tail = type==='marten'?'M4-7Q-20-13-31-38Q-53-36-65-20Q-58 0-21 2L4 8Z'
        : type==='canine'?'M4-7Q-18-15-31-42Q-57-45-69-22Q-54 3-21 8L4 9Z'
          : 'M5-6Q-10-10-19-28Q-31-47-45-38Q-53-29-46-20Q-42-26-39-29Q-30-32-24-13Q-19 4 5 9Z';
      path(c,tail,shade(c,p,-50,4),p.edge);
      c.restore();
    }
    const legTop = -64;
    paw(c,p,-48,legTop,-stride*motion,hoof?'hoof':'paw',true);
    paw(c,p,47,legTop,stride*motion,hoof?'hoof':'paw',true);
    c.save();
    c.translate(0, rise);
    path(c,arch,shade(c,p,-131,-53),p.edge);
    path(c,'M-61-88Q-46-109-13-99Q10-96 27-99M-55-73Q-29-78-16-65M-57-58Q-27-47-3-61',null,p.light,2.3);
    if (pose.boss) {
      path(c,'M-57-90-68-108-48-117-11-113 16-107 34-93 12-79-10-86-35-80Z',p.base,p.edge);
      path(c,'M-61-104-43-111-14-107 10-101 24-93 11-86-10-93-34-87Z',shade(c,p,-116,-86),p.light,1.6);
      filigree(c,p,-22,-99,-.11,1.9);
    }
    if (cat || /okapi/.test(p.signature)) {
      if (/jaguar|leopard|lynx/.test(p.signature) ) {
        for (let i=0;i<9;i++) furMark(c,p,-51+i%5*18,-100+Math.floor(i/5)*17+(i%2)*6,.18*(i%4));
      } else if (!/lion|puma/.test(p.signature)) {
        path(c,'M-48-106-36-103-44-92-37-79-53-94ZM-20-103-10-100-18-83-12-71-28-86ZM8-106 18-111 17-91 22-77 8-91ZM34-110 40-110 39-89 32-80 31-91Z',p.dark);
      }
    }
    c.restore();
    paw(c,p,-62,legTop,stride*motion,hoof?'hoof':'paw',false);
    paw(c,p,54,legTop,-stride*motion,hoof?'hoof':'paw',false);

    if (tall) {
      const neck = 'M22-94Q40-119 41-140L57-143Q74-130 77-105L63-76Q46-68 22-78Z';
      path(c, neck, shade(c,p,-142,-64),p.edge);
    }
    c.save();
    c.translate(tall ? 16 : 0, tall ? -19 : rise);
    c.rotate(pose.head * .04);
    if (type==='elephant') {
      path(c,'M30-105Q42-130 65-118Q91-113 91-92L89-73Q97-48 93-31L80-26 68-36 73-44 81-38Q81-62 66-75L42-65 28-83Z',shade(c,p,-126,-34),p.edge);
      path(c,'M32-113Q47-124 62-112L66-95 51-76 35-82 27-99Z',p.base,p.edge);
      path(c,'M36-106 50-111 56-98 49-86',null,p.light,2.1);
      path(c,'M68-75Q89-69 98-90Q99-71 90-64Q78-62 68-69Z',p.pale,p.edge,1.7);
      path(c,'M83-68 87-61M86-53 89-47M87-43 89-39',null,p.dark,1.8);
      eye(c,p,73,-98);
    } else {
      const lion = cat && /lion/.test(p.signature);
      if (lion) path(c,'M31-131 51-129 61-138 67-124 78-125 80-104 92-100 88-84 78-79 74-64 59-66 45-51 35-66 19-64 22-77 13-88 19-100 15-115Z',shade(c,p,-136,-66),p.edge);
      const head = type==='hippo'?'M31-111Q57-131 79-110L88-95Q104-93 100-75L90-64 55-67 34-83Z'
        : type==='horse'?'M33-111 30-124 39-134 52-129 60-121 57-109 72-100 73-87 62-82 40-95 29-101Z'
          : type==='bear'?'M32-108Q28-130 44-128L52-119Q62-129 69-120L73-108 89-92 87-77 66-71 39-83Z'
            : type==='canine'?'M28-114 38-136 54-122 62-133 74-117 77-104 98-92 95-84 75-74 50-81 32-87Z'
              : hoof?'M34-106 39-123 58-129 74-117 76-107 95-92 91-81 70-74 47-85 31-93Z'
                :'M31-108Q24-127 40-126L50-116 62-120 67-126 75-121 82-106 96-97 97-88 83-77 60-78 38-90Z';
      path(c,head,shade(c,p,-135,-76),p.edge);
      path(c,type==='hippo'?'M71-88Q91-97 99-83L96-71 77-68 66-75Z'
        : 'M68-95Q81-97 94-93L94-86 83-78 68-82 62-87Z',p.pale,p.edge,1.3);
      path(c,'M79-91 88-96 97-92 95-87 89-85ZM75-82Q83-78 92-83',p.dark,p.edge,1.1);
      eye(c,p,type==='horse'?52:65,-108);
      if (type==='canine') path(c,'M39-128 47-116 39-114ZM60-124 69-115 63-112Z',p.dark);
      if (type==='bison') path(c,'M45-119Q30-130 22-124Q24-138 43-137L57-124ZM70-123Q85-130 98-137Q98-121 84-113Z',p.pale,p.edge);
      if (type==='horned') drawHorns(c,p);
      if (type==='horse') path(c,'M33-125Q18-124 20-107L13-103 24-95 30-100 35-113Z',p.dark,p.edge,1.5);
      if (pose.boss) filigree(c,p,type==='horse'?47:59,-117,.2,.65);
    }
    c.restore();
  }

  function giraffe(c,p,pose) {
    const step=pose.gait*pose.movement*.19;
    for(const [x,y,angle,rear] of [[-40,-57,-step,true],[37,-57,step,true],[-65,-57,step,false],[45,-56,-step,false]]) {
      c.save();
      c.translate(x,y);
      c.rotate(angle);
      path(c,'M-7-8Q1-15 9-8L5 18 2 32 6 49 11 54 8 58-5 58-10 53-5 29-9 11Z',rear?p.dark:shade(c,p,-12,58),p.edge,1.75);
      path(c,'M-7 51 6 51 10 57 5 59-6 58-10 55Z',p.dark,p.edge,1.4);
      c.restore();
    }
    path(c,'M-61-71Q-78-85-92-67Q-95-54-91-43L-86-48Q-87-63-75-66L-58-61Z',p.dark,p.edge,1.5);
    path(c,'M-75-72Q-68-98-39-96Q-10-98 22-87Q37-87 45-93L62-75 54-56Q29-54 8-51L-17-58Q-49-48-67-57Z',shade(c,p,-99,-49),p.edge,2.1);
    path(c,'M29-86Q45-91 48-116L53-144Q56-153 71-149L83-143 85-139 102-135 104-128 96-122 77-124 71-131 69-119 64-85 54-64 45-60Z',shade(c,p,-150,-62),p.edge,2.1);
    path(c,'M50-130Q43-143 35-144 30-139 42-132L51-126M63-149 59-161 64-164 69-152M76-149 77-160 82-162 84-147',p.light,p.edge,1.6);
    for(let i=0;i<9;i++)furMark(c,p,-59+i%5*18,-84+Math.floor(i/5)*15+(i%2)*4,.12*(i%4));
    for(const [x,y,angle] of [[52,-87,-.1],[57,-101,.2],[60,-115,-.6],[66,-128,.5],[69,-143,-.2]])furMark(c,p,x,y,angle);
    path(c,'M81-131 100-134 104-128 96-121 82-124Z',p.pale,p.edge,1.45);
    eye(c,p,77,-141);
    if(pose.boss)filigree(c,p,-14,-77,-.05,1.55);
  }

  function drawHorns(c,p) {
    if (/deer|stag|elk|moose|huemul/.test(p.signature)) {
      path(c,'M43-120 39-134 27-140 22-151 26-153 34-143 38-144 35-154 39-156 45-145 48-137 51-120Z',p.pale,p.edge,1.5);
      path(c,'M61-123 57-137 55-151 60-154 63-146 67-151 69-146 64-139 68-126Z',p.light,p.edge,1.5);
    } else {
      const spiral=/markhor|mouflon|ram|ibex/.test(p.signature);
      const definition = spiral
        ? 'M41-116Q22-123 25-142Q26-155 40-157Q33-147 35-136Q38-127 51-122ZM59-124Q52-136 59-151Q65-161 77-160Q67-151 67-141L72-124Z'
        : 'M43-116Q33-132 26-155Q49-147 54-121ZM61-124Q56-141 61-159Q72-142 73-121Z';
      path(c,definition,p.pale,p.edge,1.5);
      path(c,'M40-134 43-131M35-142 37-140M62-142 65-139M63-151 66-148',null,p.dark,1.6);
    }
  }

  function kangaroo(c,p,pose) {
    c.save();
    c.rotate(pose.gait*.035*pose.movement);
    path(c,'M-27-33Q-51-46-92-14Q-101-7-88-7Q-51-15-21-12Z',shade(c,p,-50,-15),p.edge);
    path(c,'M-45-35Q-52-68-18-88L-11-114 8-124 28-110 26-89 10-69 23-62 32-31 57-17 56-9 15-9-11-24-25-7-53-8Z',shade(c,p,-130,-13),p.edge);
    path(c,'M-19-78Q-34-47-13-25L-29-7-6-7 15-34 3-52Q-2-58 4-67Z',p.middle,p.edge);
    path(c,'M11-80 30-67 44-67 43-60 28-58 11-68Z',p.light,p.edge);
    path(c,'M4-114 2-136 10-153 17-149 16-128 21-149 30-154 34-148 27-118 44-111 49-100 43-93 23-96Z',shade(c,p,-151,-92),p.edge);
    eye(c,p,27,-113);
    if(pose.boss)filigree(c,p,-12,-58,-.6,1.4);
    c.restore();
  }

  function ape(c,p,pose) {
    const mandrill=/mandrill/.test(p.signature);
    c.save();
    c.translate(0,pose.gait*1.5*pose.movement);
    if(/lemur/.test(p.signature)) {
      path(c,'M-47-31Q-75-38-84-69Q-95-109-76-134Q-62-146-50-134L-60-126Q-71-127-72-112Q-81-69-42-51Z',p.pale,p.edge);
      path(c,'M-83-75-69-78M-84-95-72-96M-81-115-69-113M-70-132-62-127',null,p.dark,5);
    }
    path(c,'M-72-27Q-66-54-58-79Q-59-105-28-114L8-118Q37-115 49-90L66-59 70-26 83-14 78-5 42-5 30-15 26-48 5-26 0-4-32-4-37-18-29-37-43-38-51-8-78-7-86-15Z',shade(c,p,-120,-15),p.edge);
    path(c,'M-61-64-52-82-47-70-36-52-16-64-8-84 7-91 22-85 28-54 14-42-22-39-38-48-53-41Z',p.base,p.edge);
    path(c,'M5-110Q9-137 28-136Q47-133 56-115L56-92 38-77 20-85 7-96Z',shade(c,p,-138,-89),p.edge);
    path(c,'M25-115Q33-123 40-114L43-109 53-104 53-94 41-87 27-90 18-101Z',mandrill?p.accent:p.middle,p.edge);
    path(c,'M28-101 33-109 38-105 40-98 49-98 50-92 35-91 25-95Z',mandrill?'#d85554':p.dark);
    eye(c,p,35,-116);
    if(pose.boss)filigree(c,p,-15,-76,-.2,1.4);
    c.restore();
  }

  function featherWing(c,p,angle,shadow) {
    c.save();
    c.rotate(angle);
    path(c,'M12-2Q-16-16-23-38Q-43-49-83-43L-100-28-85-25-95-12-77-16-81-2-62-8-66 10-49 2-49 16-29 8-25 21 8 16Z',shadow?p.dark:shade(c,p,-47,21),p.edge);
    if (!shadow) {
      path(c,'M10-2Q-8-6-17-29Q-32-38-61-39L-80-33-64-31-82-22-63-23-68-13-54-17-57-4-42-10-43 3-22-2-22 12-4 9Z',p.middle,p.light,1.4);
      path(c,'M-45-32-77-20M-40-26-68-10M-34-18-57 3M-26-11-44 13M-15-3-26 16',null,p.dark,2);
      path(c,'M-17-23Q-4-19 7-6L13 8 0 14-15 7-26-10Z',shade(c,p,-28,20),p.edge,1.8);
      filigree(c,p,-7,-7,-.35,.7);
    }
    c.restore();
  }

  function bird(c,p,pose,runner) {
    const signature=p.signature;
    const owl=/owl/.test(signature);
    const reed=/crane|flamingo|ibis|pelican|swan/.test(signature);
    const parrot=/hornbill|toucan|macaw|parrot/.test(signature);
    const kiwi=/kiwi/.test(signature);
    const dodo=/dodo/.test(signature);
    const vulture=/condor/.test(signature);
    const whiteRuff=/bald-eagle|condor|dove/.test(signature);
    const headPaint=whiteRuff?p.pale:shade(c,p,-130,-84);
    const plume=/quetzal|paradise|peacock|rooster/.test(signature);
    const flap=Math.sin(pose.time*(runner?3.7:4.5))*(runner?.06:.22+pose.movement*.13);
    if (!runner) {
      c.save();
      c.translate(12,-91);
      featherWing(c,p,(vulture?.57:1.03)-flap,true);
      c.restore();
    }
    c.save();
    if (runner) {
      const step=pose.gait*pose.movement*13;
      c.translate(step*.3,-3*Math.abs(pose.gait)*pose.movement);
      path(c,'M14-50 12-23 4-9-16-3M47-48 41-23 38-14 60-8M4-9 9-4 26-4M38-14 28-7',null,p.edge,5);
      path(c,'M14-46 13-26 5-11M47-46 42-24 39-15',null,p.pale,2.3);
    }
    if (plume) path(c,'M-32-60Q-43-53-78-31Q-104-17-108-34Q-99-66-93-88Q-75-105-54-91L-29-74Z',shade(c,p,-105,-25),p.edge);
    else if(dodo) path(c,'M-46-65Q-74-91-90-83L-84-72-99-73Q-81-49-49-44Z',p.pale,p.edge);
    else if(!kiwi) path(c,'M-32-69-79-58-102-35-82-37-73-33-45-40-19-50Z',p.dark,p.edge);
    path(c,kiwi?'M-63-73Q-60-110-13-107Q29-109 43-77L49-61Q14-35-32-44Q-64-52-63-73Z'
      : 'M-59-74Q-48-105-5-103Q32-108 60-84Q75-67 48-52Q18-33-18-44L-54-56Z',shade(c,p,-108,-43),p.edge);
    path(c,'M-47-67Q-25-53 12-55Q37-56 55-74Q41-51 27-48Q-12-40-43-55Z',p.pale);
    if (reed) {
      path(c,'M31-73Q45-104 42-123Q36-141 55-146Q70-144 70-131Q56-127 57-113Q62-92 56-77Z',shade(c,p,-146,-75),p.edge);
      path(c,'M47-77Q53-103 49-124Q46-136 55-141',null,p.pale,3);
    }
    c.save();
    c.translate(0,reed?-18:0);
    c.rotate(pose.head*.035);
    if(whiteRuff) path(c,'M31-98 39-117 54-120 68-102 68-87 54-79 43-86 32-82Z',p.pale,p.edge,1.5);
    const face=owl?'M32-112 29-129 46-120Q62-132 75-120L88-126 82-108 88-98Q79-84 65-83 49-85 38-92Z'
      : dodo?'M36-94Q23-109 36-122Q49-138 68-130Q88-130 90-112L87-95Q68-80 47-83Z'
        : kiwi?'M28-90Q33-114 50-116Q68-119 75-105L73-89Q60-78 42-81Z'
          : vulture?'M43-108Q49-124 62-123Q75-123 81-110L78-95 65-90 50-95Z'
            : 'M36-96Q39-118 61-119Q78-120 82-108L77-92Q64-82 47-86Z';
    path(c,face,vulture?p.accent:headPaint,p.edge);
    path(c,'M50-105Q58-114 69-111L74-106',null,whiteRuff?p.dark:p.light,2);
    if(owl) {
      oval(c,55,-105,13,11,p.pale);oval(c,73,-105,11,10,p.pale);
      eye(c,p,50,-106,true);eye(c,p,72,-106,true);
    } else eye(c,p,kiwi?61:65,dodo?-115:-105,/condor|eagle/.test(signature));
    const beak=owl?'M64-101 73-99 68-89 63-94Z'
      : dodo?'M72-110Q103-123 108-108Q113-96 102-86L95-88 93-98 76-93Z'
        : parrot?'M75-107Q93-126 108-111Q120-99 107-85L100-93 103-102 79-94Z'
          : kiwi?'M70-102Q92-103 118-96L121-92 74-95Z'
            : reed?'M76-107 111-98 80-94 75-98Z'
              : 'M76-105 97-103 103-97 94-89 91-94 76-96Z';
    path(c,beak,/bald-eagle/.test(signature)?'#eec05c':parrot?p.accent:p.pale,p.edge,1.8);
    if(plume) path(c,'M49-116 54-132 64-125 67-139 76-129 76-118Z',p.accent,p.edge);
    c.restore();
    c.save();
    c.translate(6,-83);
    if(kiwi||dodo) {
      c.scale(kiwi?.42:.62,.62);
      c.translate(-19,5);
    }
    featherWing(c,p,runner?.03: vulture?-.33+flap:-.68+flap,false);
    c.restore();
    if (!runner) path(c,'M32-51 33-40 45-45M46-54 50-43 61-50',null,p.pale,3);
    c.restore();
  }

  function bat(c,p,pose) {
    const flap=Math.sin(pose.time*5)*.3;
    for (const side of [-1,1]) {
      c.save();
      c.translate(side*18,-92);
      c.scale(side,1);
      c.rotate(flap*side+side*.04);
      path(c,'M-5 5Q4-31 43-52L77-46 69-30 83-15Q66-19 60 5Q50-2 39 16Q27 5 16 24L-4 13Z',shade(c,p,-53,26),p.edge);
      path(c,'M-3 5Q23-28 75-45M1 9Q32-13 71-28M8 12Q36 1 58 3M10 16Q27 9 37 13',null,p.light,1.7);
      c.restore();
    }
    path(c,'M-30-96Q-19-111-16-123L-21-150-4-141 7-125 18-139 28-149 32-142 27-116Q50-94 31-69L17-51-11-55-19-70Q-35-76-30-96Z',shade(c,p,-151,-52),p.edge);
    path(c,'M-15-130-14-141-5-135 2-125M25-131 25-140 17-130 14-122',null,p.accent,2.9);
    eye(c,p,-2,-107);eye(c,p,22,-105);
    path(c,'M2-91-2-79 7-87M20-91 17-80 23-88',p.pale,p.edge,1.3);
    if(pose.boss)filigree(c,p,5,-65,.12,1.1);
  }

  function turtle(c,p,pose) {
    const step=pose.gait*pose.movement*.13;
    for (const [x,amount] of [[-61,-step],[-42,step],[37,step],[51,-step]]) {
      c.save();
      c.translate(x,-40);
      c.rotate(amount);
      path(c,'M-18-3Q-13-14 11-10L22 12Q27 26 19 33L-15 37-22 26-18 8Z',shade(c,p,-10,35),p.edge);
      path(c,'M-13 14-15 26M-4 17-6 29M7 16 5 27',null,p.light,2);
      c.restore();
    }
    path(c,'M-66-33-90-34-108-25-109-18-94-19-73-15-58-23Z',p.dark,p.edge);
    c.save();
    c.rotate(pose.head*.045);
    path(c,'M41-56Q60-80 83-78L99-63 101-49 94-34Q76-24 54-34L40-37Z',shade(c,p,-81,-29),p.edge);
    path(c,'M68-60Q84-60 99-52L97-43 91-36 71-34 56-41Z',p.pale,p.edge,1.5);
    path(c,'M74-43Q85-39 96-46M92-57 96-57',null,p.edge,2);
    eye(c,p,78,-64);
    c.restore();
    path(c,'M-90-42Q-88-86-54-111Q-23-133 9-125Q51-118 65-82Q81-60 69-34Q25-13-23-22Q-71-20-90-42Z',shade(c,p,-132,-29),p.edge,2.8);
    path(c,'M-85-55Q-63-41-37-45L-15-38 16-42 35-39Q54-45 73-55L70-34Q25-13-23-22Q-71-20-90-42Z',p.dark,p.edge);
    path(c,'M-85-51Q-57-35-36-40L-13-33 16-36 37-34Q58-40 69-46',null,p.light,2.1);
    path(c,'M-52-109-26-112-12-98-25-76-54-71-66-90ZM-13-101 7-119 27-114 43-98 36-76 6-69-15-84ZM29-72 45-93 59-76 64-57 44-52 24-59Z',p.middle,p.dark,2);
    path(c,'M-58-72-29-75-15-62-25-47-51-50-66-60ZM-4-69 15-67 29-54 16-44-9-44-19-54Z',p.base,p.light,1.1);
    if (pose.boss) {
      filigree(c,p,11,-91,-.15,2);
      filigree(c,p,-44,-92,.15,1.07);
      filigree(c,p,-40,-59,-.2,.9);
      filigree(c,p,40,-68,.25,.9);
      path(c,'M-29-116-26-128-20-132-13-125-15-117M13-117 16-131 24-135 31-125 28-117',p.pale,p.edge,1.3);
    }
  }

  function fish(c,p,pose,type) {
    const whale=type==='whale',ray=type==='ray',croc=type==='croc';
    const swim=Math.sin(pose.time*4.1)*(.16+pose.movement*.045);
    c.save();
    c.translate(0,ray?-7:0);
    if(croc) {
      paw(c,p,-54,-59,-pose.gait*.2*pose.movement,'paw',true);
      paw(c,p,48,-59,pose.gait*.2*pose.movement,'paw',true);
    }
    c.save();
    c.translate(-64,-64);
    c.rotate(swim);
    const tail=croc?'M12-4Q-16-21-45-8L-75 6-58 11-39 5-23 11 9 15Z'
      : ray?'M5-7Q-35-15-56-3Q-72 8-93 5L-84 14Q-59 14-36 4L6 10Z'
        : 'M6-8Q-15-12-35-34Q-49-49-57-46L-51-13-66 7-60 24-40 16-15 1 9 8Z';
    path(c,tail,shade(c,p,-47,15),p.edge);
    if (!croc&&!ray) path(c,'M-54-38-44-17-26-8M-59 10-42 8-25 0',null,p.light,2);
    c.restore();
    if (ray) {
      c.save();
      c.rotate(swim*.23);
      path(c,'M-75-68Q-65-76-35-83Q-28-107-51-132Q-53-142-48-145Q-14-132 14-107Q39-106 55-95Q75-98 90-85L99-74 90-61Q69-50 47-56 38-49 24-59Q-3-36-51-32L-62-39-24-69Z',shade(c,p,-145,-46),p.edge,2.8);
      path(c,'M-57-40Q-30-38 3-60L26-65 36-55 47-60Q66-53 89-63L81-58Q65-52 47-56 38-49 24-59Q-3-36-51-32Z',p.pale);
      path(c,'M-41-125Q-12-110 8-88Q15-75 31-71M-48-40Q-11-52 11-75Q21-85 44-91',null,p.light,2.7);
      eye(c,p,56,-86);eye(c,p,80,-80);
      for(let i=0;i<6;i++)furMark(c,p,-14+i*12,-87+Math.floor(i/2%2)*12,.8);
      if(pose.boss)filigree(c,p,20,-80,.24,1.45);
      c.restore();
    } else {
      const body=croc?'M-74-63Q-61-86-31-95L-22-102-7-96 7-102 21-94 34-99 44-94 55-102 69-98 73-86 102-84 104-72 94-66 103-61 102-55 79-54 53-58Q13-44-25-54L-64-53Z'
        : whale?'M-78-63Q-64-82-45-87Q-18-107 18-106Q48-121 79-101L96-86 97-73Q92-61 80-56Q40-41 15-42Q-26-43-58-55L-79-56Z'
          : 'M-79-63Q-52-98-15-103Q16-111 45-102Q74-97 97-76L94-65 98-60Q91-50 73-46Q41-37 5-45Q-30-50-52-59L-80-53Z';
      path(c,body,shade(c,p,-119,-43),p.edge,2.8);
      if(!croc) {
        const fin=whale?'M-24-98Q-21-120-11-127L-1-123-4-102ZM23-59Q6-52-3-26L-1-19 15-28 40-47Z'
          : 'M-29-95Q-28-117-8-142Q8-145 20-134L24-112 36-105ZM19-58Q0-48-7-22L1-17 19-27 35-48Z';
        path(c,fin,shade(c,p,-140,-24),p.edge);
        path(c,'M-68-59Q-32-57 6-58Q40-56 62-65L97-65 98-60Q91-50 73-46Q41-37 5-45Q-30-50-52-59Z',p.pale);
        path(c,whale?'M52-56Q75-56 90-64M43-53 55-46M55-54 66-48M65-54 77-51'
          : 'M48-90Q57-79 52-65M57-88Q67-79 60-64M67-57Q77-61 95-64',null,p.dark,2.1);
        eye(c,p,79,whale?-87:-79);
      } else {
        path(c,'M56-72 75-69 103-72 95-65 103-61 101-54 81-54 64-57 46-62Z',p.pale,p.edge,1.8);
        path(c,'M54-67 97-65M63-66 67-61M74-67 78-62M89-66 92-61',null,p.edge,1.8);
        paw(c,p,-50,-59,pose.gait*.2*pose.movement,'paw',false);
        paw(c,p,47,-59,-pose.gait*.2*pose.movement,'paw',false);
        eye(c,p,61,-87);
      }
      if(pose.boss)filigree(c,p,-7,-82,-.2,1.7);
    }
    c.restore();
  }

  function serpent(c,p,pose,dragon) {
    const curl=Math.sin(pose.time*2.4)*.14;
    c.save();
    c.rotate(curl);
    const body=dragon
      ? 'M-87-73Q-110-65-103-51Q-82-37-54-62Q-32-87-17-74Q-8-68-8-55Q-6-34 29-29Q51-28 61-47Q69-63 53-72L44-78Q46-94 69-108Q91-107 97-84Q95-65 78-58Q89-37 65-18Q44-3 9-10Q-19-14-37-38L-50-47Q-89-17-107-45Q-119-65-87-73Z'
      : 'M-92-42Q-107-63-83-70Q-67-76-55-54Q-42-36-16-40Q2-42 8-60L15-90Q19-119 47-124L73-119Q96-109 91-89Q87-78 63-75L54-77Q55-50 39-33Q12-7-34-15Q-62-22-69-44Q-79-56-92-42Z';
    path(c,body,shade(c,p,-126,-13),p.edge,2.8);
    path(c,'M-80-49Q-60-25-32-27Q4-27 19-51Q25-60 32-76M38-81Q38-94 50-101',null,p.pale,3);
    c.restore();
    c.save();
    c.translate(dragon?22:0,dragon?-3:-4);
    c.rotate(pose.head*.05);
    if (dragon) {
      path(c,'M24-92 5-116-6-124 3-128 19-120 35-101M35-104 41-132 54-139 48-119 50-106',p.pale,p.edge);
      path(c,'M26-92Q30-104 49-115L65-111 71-100 78-91 75-82 61-78 46-86 35-86Z',shade(c,p,-128,-71),p.edge,2);
      eye(c,p,57,-100,true);
      path(c,'M47-83 60-79 76-87M53-87 58-78',null,p.edge,2);
      c.save();
      c.translate(27,-66);
      c.rotate(Math.sin(pose.time*4)*.24);
      path(c,'M3-6Q-11-29-34-58L-74-78-59-54-72-52-54-36-62-23-40-28-45-9-21-14-17 3Z',shade(c,p,-79,-6),p.edge);
      path(c,'M1-6Q-24-46-69-73M-8-4Q-29-41-59-54M-14-3Q-31-28-55-29',null,p.light,2);
      c.restore();
      if(pose.boss)filigree(c,p,-15,-47,-.55,1.25);
    } else {
      path(c,'M65-91 80-85 95-93M75-103 79-103',null,p.edge,2);
      eye(c,p,70,-106,true);
      if(pose.boss)filigree(c,p,24,-75,.8,1.2);
    }
    c.restore();
  }

  function arthropod(c,p,pose,shape) {
    const winged=shape==='moth'||shape==='firefly',crab=shape==='crab';
    const phase=Math.sin(pose.time*5);
    if(winged) {
      for(const side of [-1,1]) {
        c.save();
        c.translate(side*12,-77);
        c.scale(side,1);
        c.rotate(phase*.18*side);
        path(c,'M-9 1Q6-32 33-52Q52-68 79-59Q91-51 80-31Q77-14 62-1Q57 17 38 20Q21 17 12 3Z',shade(c,p,-64,16),p.edge);
        path(c,'M2 0Q27-22 49-35Q68-51 79-51M23-11Q51-8 61 3M35-20 54-17 70-18M46-34 54-47',null,p.light,2);
        oval(c,52,-32,9,8,p.dark);
        oval(c,52,-32,4,3,p.hot);
        c.restore();
      }
    }
    for(let i=0;i<6;i++){
      const x=(i%3-1)*24,side=i<3?-1:1;
      const gait=pose.gait*pose.movement*(i%2?-7:7);
      c.beginPath();
      c.moveTo(x,-52);
      c.quadraticCurveTo(x+side*19,-50,x+side*25,-37);
      c.lineTo(x+side*43,-23+gait);
      c.lineTo(x+side*52,-10);
      c.strokeStyle=p.edge;
      c.lineWidth=5;
      c.stroke();
      c.beginPath();
      c.moveTo(x,-54);
      c.quadraticCurveTo(x+side*19,-53,x+side*24,-40);
      c.lineTo(x+side*39,-27+gait);
      c.strokeStyle=p.middle;
      c.lineWidth=2;
      c.stroke();
    }
    path(c,crab?'M-62-45Q-64-66-44-80Q-27-95 0-91Q28-94 50-77L63-62 59-44Q44-28 8-30Q-36-25-62-45Z'
      : 'M-42-47Q-56-73-26-95Q-14-110 12-107Q39-105 55-89Q66-71 49-49Q29-27 6-31Q-21-30-42-47Z',shade(c,p,-107,-32),p.edge);
    path(c,'M-46-67Q-23-88 4-83Q28-88 50-72L42-57 15-54-4-58-33-54Z',p.middle,p.light,1.3);
    path(c,'M-31-48Q-7-37 18-42M-9-82 2-63 4-48M34-78 23-61 20-48',null,p.dark,2.3);
    if(crab) {
      for(const side of [-1,1]) {
        c.save();
        c.translate(side*53,-48);
        c.scale(side,1);
        c.rotate(pose.head*.1);
        path(c,'M-10 5Q0-15 15-16L21-24Q27-43 43-44Q51-41 46-34L36-32 34-21 44-21 52-29 58-21Q56-9 45-6Q32-2 20-10L8 8Z',shade(c,p,-42,5),p.edge);
        c.restore();
      }
    } else path(c,'M31-87Q49-101 63-94L69-109 74-103 71-92 59-85 50-91M22-96 35-111 41-108 34-96',p.light,p.edge,1.6);
    eye(c,p,crab?30:37,-66);
    eye(c,p,crab?-15:49,-68);
    if(shape==='firefly') oval(c,-22,-65,16,8,p.hot);
    if(pose.boss)filigree(c,p,0,-73,.12,1.4);
  }

  function rootGuardian(c,p,pose,kind) {
    const tree=kind==='tree',plant=kind==='plant',small=plant;
    c.save();
    if(small){c.translate(0,-5);c.scale(.82,.85);}
    const lean=pose.gait*.08*pose.movement;
    for(const side of [-1,1]) {
      c.save();
      c.translate(side*31,-69);
      c.scale(side,1);
      c.rotate(lean*side);
      path(c,tree?'M-12-6 10-10 26 12 21 36 33 46 37 56 25 61 15 56 4 60-8 56-13 46-8 35-20 9Z'
        : 'M-15-10 14-13 28 2 28 29 21 41 32 51 22 59-14 59-23 48-17 35-24 11Z',shade(c,p,-12,60),p.edge);
      path(c,'M-9 0 15-3 19 9 12 19 16 38 8 48-12 48',null,p.light,2.6);
      c.restore();
    }
    path(c,tree?'M-51-49Q-63-64-67-92L-62-112-47-107-44-120-30-124-18-118-5-134 11-130 20-120 43-128 50-116 63-121 72-102 60-87 63-68 51-54 23-48-3-55-29-46Z'
      : 'M-53-56-69-86-55-111-35-117-24-125-4-120 5-128 25-127 32-113 54-119 70-102 68-82 49-54 24-47-7-51-30-43Z',shade(c,p,-135,-51),p.edge,2.6);
    path(c,'M-55-88-41-104-27-101-18-89-30-77-49-74ZM-41-69-24-82-5-74-11-59-29-53ZM17-76 39-91 55-84 50-64 31-52 16-65Z',p.base,p.light,1.5);
    for(const side of [-1,1]) {
      c.save();
      c.translate(side*51,-91);
      c.scale(side,1);
      c.rotate(side*.16+pose.head*.06+lean*side);
      path(c,'M-7-14 10-19 26-12 32 3 35 25 30 35 21 40 15 35 12 40 4 35-4 15-11 6Z',shade(c,p,-24,41),p.edge);
      path(c,'M7-13 22-9 26 6 13 10 4 0ZM16 12 29 10 29 26 24 32 15 24Z',p.middle,p.light,1.1);
      c.restore();
    }
    if(tree||plant) {
      path(c,'M-28-109-35-134-54-144-51-152-33-144-27-154-18-154-17-136-9-124M21-118 31-134 34-152 40-154 44-143 60-149 64-145 45-129 41-117',p.dark,p.light,2);
      path(c,'M-44-126Q-72-119-78-138Q-60-150-46-144L-40-153Q-26-146-28-134ZM34-137Q39-153 60-152L80-146Q73-133 64-132L53-135 43-129Z',p.middle,p.edge);
      path(c,'M-73-138-55-140-43-136M42-138 55-143 74-143',null,p.light,2.4);
    }
    const mask=plant?'M-19-115Q-1-128 20-117L26-99 20-86 1-80-16-91-25-105Z'
      :'M-24-116-12-130 8-130 20-137 31-119 32-101 22-84 7-80-8-87-20-92Z';
    path(c,mask,shade(c,p,-136,-83),p.edge);
    eye(c,p,-5,-109,true);eye(c,p,18,-108,true);
    path(c,'M-1-96 9-102 15-92 9-88-1-96Z',p.dark);
    filigree(c,p,8,-69,-.06,pose.boss?1.55:.94);
    c.restore();
  }

  function spirit(c,p,pose,shape) {
    const lift=Math.sin(pose.time*2.7)*5;
    c.save();
    c.translate(0,lift);
    const torn=shape==='shadow'||shape==='wind',relic=['lantern','scroll','drum','stoneBell'].includes(shape);
    if(relic) {
      const silhouette=shape==='scroll'?'M-52-96-39-124 49-130 61-118 42-102 47-68 33-47-60-40-65-54-50-68Z'
        : shape==='drum'?'M-54-97Q-48-124 0-125Q43-125 54-102L51-41Q28-18-23-25L-52-41Z'
          : 'M-44-77-52-89-42-94-26-111-15-125 4-134 26-119 39-98 54-87 64-67 54-61-54-61Z';
      path(c,silhouette,shade(c,p,-135,-48),p.edge);
      path(c,'M-42-59Q-7-66 37-61L51-66M-31-86 0-105 33-89',null,p.light,2.4);
      path(c,'M-23-66Q-10-54-9-38L6-28 18-40Q10-64 19-63M-39-56Q-43-24-27-11M33-60Q47-36 32-21',null,p.accent,3.5);
      if(pose.boss||shape==='lantern')filigree(c,p,2,-88,-.08,1.7);
      else eye(c,p,10,-82,true);
    } else {
      path(c,torn?'M-49-51Q-84-67-55-88Q-48-102-25-112Q-12-118 2-145L14-151 17-120 43-118 58-104 53-83 78-75 70-62 48-63Q53-34 77-27L59-22 33-33Q21-22-3-15L-32-28-57-25-64-38Z'
        : 'M-50-55Q-70-75-47-98L-26-98-25-117-15-129 3-150 26-152 41-130 41-118 61-113 60-91 78-86 67-63 49-56 38-34 16-20-1-22-32-38Z',shade(c,p,-153,-21),p.edge);
      path(c,'M-42-70-31-91-16-89-3-106 14-118 30-109 42-89 38-62 24-48-4-41-24-60Z',p.middle,p.light,1.8);
      path(c,'M-53-70Q-41-87-30-85L-29-73-18-61-23-51ZM34-85Q41-96 54-88L62-74 43-64 36-55Z',p.dark);
      eye(c,p,-5,-80,true);eye(c,p,22,-88,true);
      filigree(c,p,12,-58,-.4,1.15);
      if(pose.boss)path(c,'M-56-63Q-68-39-46-19M42-56Q67-51 64-22M-43-83-53-106M39-97 62-107',null,p.accent,2.8);
    }
    c.restore();
  }

  function poseOf(game, actor, fallbackTime) {
    const moving=game.settings?.effects!==false&&!game.settings?.reducedMotion;
    const time=moving?(Number.isFinite(actor.earthClock)?actor.earthClock:fallbackTime):0;
    const speed=Math.min(1,Math.abs(actor.vx||0)/55);
    const movement=moving?speed:0;
    const head=(actor.strikeProgress||0)-(actor.castProgress||0);
    return {time,movement,gait:Math.sin(time*(actor.boss?5.8:8.7)),head,boss:actor.boss===true};
  }

  function ward(c,p,pose,actor) {
    if(!(actor.earthWard>0))return;
    const energy=c.createLinearGradient(-60,-145,70,-20);
    energy.addColorStop(0,p.hot);
    energy.addColorStop(.5,p.accent);
    energy.addColorStop(1,'#0000');
    c.save();
    c.strokeStyle=energy;
    c.globalAlpha*=.38+Math.min(.27,actor.earthWard*.16);
    c.lineWidth=2.9;
    c.beginPath();
    c.ellipse(0,-76,93,75,-.13,.12,TAU-.29);
    c.stroke();
    for(let i=0;i<5;i++){
      const a=i*TAU/5+pose.time*.6;
      oval(c,Math.cos(a)*94,-76+Math.sin(a)*76,2.1,2.1,p.hot);
    }
    c.restore();
  }

  function draw(c, game, actor, design, time = 0) {
    if(!design?.prototype||typeof root.Path2D!=='function')return false;
    const p=theme(design);
    const pose=poseOf(game,actor,time);
    const kind=p.species;
    const swoop=['swoop','dash','leap'].includes(actor.earthState);
    const lift=actor.airborne?Math.sin(pose.time*3)*2:-Math.abs(pose.gait)*pose.movement*2;
    c.save();
    c.globalAlpha*=actor.phase==='warning'?.52:actor.earthState==='ambush'?.68:1;
    oval(c,actor.x,actor.airborne?438:actor.y+2,Math.max(3,actor.w*.42),Math.max(2,actor.h*.047),'#0a151b69');
    c.translate(actor.x,actor.y+lift);
    c.scale(actor.w/214*(actor.dir<0?-1:1),actor.h/160);
    c.rotate(swoop?.05*(actor.earthState==='swoop'?-1:1):-.08*(actor.castProgress||0));
    c.lineJoin='round';
    c.lineCap='round';
    if(actor.hit>0)c.filter='brightness(1.28) saturate(.72)';
    if(actor.boss&&actor.earthPhase>1){
      const aura=c.createRadialGradient(5,-72,16,5,-72,107);
      aura.addColorStop(0,p.accent);
      aura.addColorStop(1,'#0000');
      c.save();
      c.globalAlpha*=actor.earthPhase===3?.34:.21;
      oval(c,5,-72,109,79,aura);
      c.restore();
    }
    switch(kind){
      case 'bird': bird(c,p,pose,false);break;
      case 'runner': bird(c,p,pose,true);break;
      case 'bat': bat(c,p,pose);break;
      case 'turtle': turtle(c,p,pose);break;
      case 'croc': case 'ray': case 'whale': case 'fish': fish(c,p,pose,kind);break;
      case 'dragon': case 'serpent': serpent(c,p,pose,kind==='dragon');break;
      case 'kangaroo': kangaroo(c,p,pose);break;
      case 'giraffe': giraffe(c,p,pose);break;
      case 'ape': ape(c,p,pose);break;
      case 'arthropod': arthropod(c,p,pose,design.shape);break;
      case 'guardian': case 'tree': case 'plant': rootGuardian(c,p,pose,kind);break;
      case 'relic': case 'spirit': spirit(c,p,pose,design.shape);break;
      default: landAnimal(c,p,pose,kind);
    }
    c.filter='none';
    ward(c,p,pose,actor);
    c.restore();
    return true;
  }

  MM.EarthPrototypeCreatureArt={draw};
})(typeof window!=='undefined'?window:globalThis);
