/* Per-stage Earth scenery. Layers and focal objects follow the scene brief,
 * while the fixed walk plane stays independent of the painting. */
(function (root) {
  'use strict';

  const MM = root.MM = root.MM || {};
  const WIDTH = 960, HEIGHT = 540, FLOOR = 438, TAU = 2 * Math.PI;
  const CACHE_LIMIT = 6;
  const plates = new Map();

  const palettes = {
    ice: ['#233852', '#c3d9de', '#94b4c7', '#64859e', '#476780', '#304552', '#9dc6d1', '#f4e9c7'],
    desert: ['#654552', '#f1c987', '#ce9779', '#a76c56', '#805347', '#553d3e', '#dda46d', '#ffdb90'],
    volcano: ['#32283a', '#e9a87d', '#a7665e', '#764853', '#4e3445', '#352c38', '#b47457', '#ffc67d'],
    coast: ['#234d69', '#dbedca', '#8cb8ac', '#517f8a', '#315d69', '#30494a', '#8cb18c', '#fff1c4'],
    marsh: ['#35485b', '#c9dfb9', '#9abcad', '#678e7e', '#486d61', '#304d49', '#a9be89', '#fff2bd'],
    forest: ['#234553', '#b3cdaa', '#759a89', '#456f65', '#304d4a', '#263d39', '#90a874', '#fff3bf'],
    ruins: ['#323f60', '#d5cfb0', '#a8a49b', '#6c7a82', '#474f60', '#363a48', '#baa784', '#ffedbf'],
    grass: ['#405c74', '#e9ddb0', '#abbca2', '#7b936f', '#4b704c', '#384f41', '#a2b272', '#fff0ad'],
    mountain: ['#384664', '#d3d5c3', '#9aabaf', '#687e90', '#485d71', '#344353', '#9aa79a', '#ffeecc'],
    cave: ['#181f34', '#757e88', '#6d9295', '#537680', '#374353', '#262e3b', '#658c83', '#c5ebbd']
  };

  const lights = {
    day: ['#7ba8ce', '#fff3ca', .12, .12],
    dawn: ['#7781ac', '#ffc395', .32, .24],
    dusk: ['#454474', '#ffac7d', .42, .29],
    moon: ['#152a4e', '#829bca', .66, .42],
    ember: ['#59354a', '#ef9a68', .36, .32],
    overcast: ['#8a9fa9', '#c1d1c2', .42, .37]
  };

  function color(hex) {
    return [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16));
  }

  function tune(base, other, fraction) {
    const a = color(base), b = color(other);
    return '#' + a.map((value, i) => Math.round(value + (b[i] - value) * fraction).toString(16).padStart(2, '0')).join('');
  }

  function pigment(hex, alpha) {
    return 'rgba(' + color(hex).join(',') + ',' + alpha + ')';
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function randomFor(plan) {
    const design = [plan.id, plan.concept, plan.landmark, plan.material, plan.arrangement, plan.note].join('|');
    let seed = 2166136261;
    for (const character of design) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function shape(c, points, fill, stroke, lineWidth = 1) {
    c.beginPath();
    for (const [index, point] of points.entries()) {
      if (index === 0) c.moveTo(point[0], point[1]);
      else c.lineTo(point[0], point[1]);
    }
    c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.lineWidth = lineWidth;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }

  function curve(c, colorValue, width, start, ...commands) {
    c.beginPath();
    c.moveTo(...start);
    for (const command of commands) {
      if (command.length === 6) c.bezierCurveTo(...command);
      else if (command.length === 4) c.quadraticCurveTo(...command);
      else c.lineTo(...command);
    }
    c.lineWidth = width;
    c.strokeStyle = colorValue;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke();
  }

  function ellipse(c, x, y, radiusX, radiusY, fill, angle = 0) {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, Math.max(.1, radiusX), Math.max(.1, radiusY), angle, 0, TAU);
    c.fill();
  }

  function gradient(c, x1, y1, x2, y2, stops) {
    const fill = c.createLinearGradient(x1, y1, x2, y2);
    for (const [position, value] of stops) fill.addColorStop(position, value);
    return fill;
  }

  function glow(c, x, y, width, height, colorValue, opacity) {
    c.save();
    c.translate(x, y);
    c.scale(width, height);
    const light = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, pigment(colorValue, opacity));
    light.addColorStop(.45, pigment(colorValue, opacity * .48));
    light.addColorStop(1, pigment(colorValue, 0));
    c.fillStyle = light;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }

  function materialTone(material, concept) {
    const description = (material + ' ' + concept).toLowerCase();
    if (/red sandstone|red sand|ochre|terracotta|copper/.test(description)) return '#ad674d';
    if (/slate|basalt|obsidian|lava|volcanic/.test(description)) return '#58556b';
    if (/chalk|limestone|marble|alabaster|porcelain/.test(description)) return '#c9c7ad';
    if (/coral|pearl|shell|nacre/.test(description)) return '#a4ac97';
    if (/bronze|brass|amber|gold/.test(description)) return '#b18a59';
    if (/jade|malachite|emerald|sedge|moss/.test(description)) return '#7ca584';
    if (/fir|pine|cedar|wood|oak|teak/.test(description)) return '#7b8866';
    if (/ice|snow|silver|glacier|frost/.test(description)) return '#a2bdc8';
    if (/granite|stone|iron/.test(description)) return '#8b9399';
    return null;
  }

  function sceneFor(plan) {
    const base = palettes[plan.terrain] || palettes.grass;
    const [topLight, lowLight, strength, shadow] = lights[plan.light] || lights.day;
    const night = plan.light === 'moon';
    const nightTint = '#25324e';
    const horizon = clamp(plan.horizon || 320, 245, 382);
    const anchor = clamp(plan.anchor ?? .56, .16, .84) * WIDTH;
    const backgroundLevel = night ? .36 : shadow * .24;
    const hue = materialTone(plan.material, plan.concept);
    const tint = (baseTone, intensity) => hue ? tune(baseTone, hue, intensity) : baseTone;
    return {
      plan, rng: randomFor(plan), horizon, anchor, night,
      scale: clamp(plan.scale || 1, .65, 1.5),
      fore: tune(base[5], nightTint, night ? .25 : .06),
      far: tune(base[2], lowLight, shadow * .43),
      mid: tune(base[3], nightTint, backgroundLevel),
      near: tint(tune(base[4], nightTint, backgroundLevel), .11),
      top: tune(base[0], topLight, strength),
      haze: tune(base[1], lowLight, strength),
      stone: tint(tune(base[6], nightTint, backgroundLevel), night ? .19 : .30),
      light: tune(base[7], lowLight, shadow * .62),
      accents: new Set(plan.accents || [])
    };
  }

  function cloud(c, x, y, width, height, s, density) {
    const fill = gradient(c, 0, y - height, 0, y + height, [
      [0, pigment(s.light, .04 * density)], [.38, pigment(s.haze, .35 * density)],
      [1, pigment(s.far, .05 * density)]
    ]);
    c.beginPath();
    c.moveTo(x - width, y + height * .5);
    c.bezierCurveTo(x - width * .76, y - height * .43, x - width * .49, y - height * .45, x - width * .19, y - height * .36);
    c.bezierCurveTo(x + width * .06, y - height, x + width * .33, y - height * .64, x + width * .54, y - height * .08);
    c.bezierCurveTo(x + width * .73, y - height * .16, x + width * .88, y + height * .23, x + width, y + height * .42);
    c.bezierCurveTo(x + width * .3, y + height * .92, x - width * .4, y + height * .75, x - width, y + height * .5);
    c.fillStyle = fill;
    c.fill();
  }

  function paintSky(c, s) {
    const {night, horizon, rng, plan} = s;
    c.fillStyle = gradient(c, 0, 0, 0, FLOOR, [
      [0, s.top], [.36, tune(s.top, s.haze, .47)],
      [horizon / FLOOR, s.haze], [1, s.far]
    ]);
    c.fillRect(0, 0, WIDTH, HEIGHT);

    const right = plan.arrangement === 'left-weight' || s.anchor < WIDTH * .42;
    const sunX = (right ? .72 + rng() * .17 : .18 + rng() * .19) * WIDTH;
    const sunY = plan.light === 'dusk' ? horizon * .66 : plan.light === 'dawn' ? horizon * .57 : 61 + rng() * 59;
    const sunRadius = 18 + rng() * (night ? 16 : 37);
    const winterOvercast = plan.light === 'overcast' || plan.weather === 'drizzle' || plan.weather === 'snow';
    if (plan.terrain !== 'cave') {
      glow(c, sunX, sunY, sunRadius * 5.2, sunRadius * 4, s.light, winterOvercast ? .22 : .46);
      if (!winterOvercast) {
        const disk = gradient(c, sunX, sunY - sunRadius, sunX, sunY + sunRadius, [
          [0, tune(s.light, '#ffffff', .38)], [1, s.light]
        ]);
        ellipse(c, sunX, sunY, sunRadius, sunRadius, disk);
        if (night) {
          for (let i = 0; i < 12; i++) {
            const alpha = .11 + rng() * .13, angle = rng() * TAU, distance = rng() * sunRadius * .75;
            ellipse(c, sunX + Math.cos(angle) * distance, sunY + Math.sin(angle) * distance,
              1 + rng() * 5, .75 + rng() * 2, pigment(s.far, alpha), angle);
          }
        }
      }
    } else {
      glow(c, s.anchor, horizon - 29, 245, 165, s.light, .22);
    }

    if (night) {
      for (let i = 0; i < 52; i++) {
        const x = rng() * WIDTH, y = 9 + rng() * (horizon - 57);
        if (Math.hypot(x - sunX, y - sunY) < sunRadius * 1.7) continue;
        ellipse(c, x, y, .4 + rng(), .4 + rng() * .7, pigment(s.light, .23 + rng() * .43));
      }
    }
    for (let i = 0; i < 10; i++) {
      const x = rng() * (WIDTH + 180) - 90, y = horizon * (.19 + rng() * .67);
      cloud(c, x, y, 67 + rng() * 170, 6 + rng() * 22, s, winterOvercast ? 1.48 : night ? .58 : 1);
    }
    if (plan.weather === 'haze' || plan.weather === 'mist') {
      glow(c, sunX, horizon - 24, 480, 51, s.haze, .39);
    }
  }

  function ridge(c, s, base, height, paint, snow, spacing = 97) {
    const points = [];
    const {rng, anchor} = s;
    for (let x = -spacing; x < WIDTH + spacing * 2; x += spacing) {
      const offset = x + rng() * (spacing * .45), distance = Math.abs(offset - anchor) / WIDTH;
      const factor = .29 + rng() * .56 + (.33 - distance * .38);
      const y = base - height * factor;
      points.push([offset, y], [offset + spacing * .22, y + height * (.34 + rng() * .35)]);
    }
    shape(c, [[-100, FLOOR], ...points, [WIDTH + 100, FLOOR]], paint);
    for (let i = 0; i + 1 < points.length; i += 2) {
      const [x, y] = points[i], [rx, ry] = points[i + 1];
      const lower = Math.min(FLOOR, y + height * (.78 + rng() * .32));
      const side = i % 4 === 0 ? -.48 : .48;
      shape(c, [[x, y], [x + spacing * side, lower], [rx, ry], [x + spacing * .39, lower]],
        pigment(s.fore, .12 + rng() * .2));
      if (snow) {
        const edge = y + height * (.21 + rng() * .1);
        shape(c, [[x, y], [rx, Math.min(ry - 2, edge)], [x + spacing * .09, edge - 3],
          [x - spacing * .1, edge + 4], [x - spacing * .16, edge - 1]], pigment(s.haze, .49 + rng() * .38));
      }
      for (let f = 0; f < 7; f++) {
        const fx = x + spacing * (rng() - .33), fy = y + rng() * Math.max(0, lower - y);
        if (fy < y + Math.abs(fx - x) * .42 || fy > FLOOR) continue;
        curve(c, pigment(s.light, .04 + rng() * .11), .6, [fx, fy],
          [fx + (rng() - .4) * 15, fy + 4], [fx + (rng() - .4) * 24, fy + 11]);
      }
    }
  }

  function hill(c, s, baseline, amplitude, paint, wrinkles) {
    const {rng} = s;
    const control = [];
    let x = -42;
    let bump = rng() * Math.PI;
    const spread = s.plan.arrangement === 'horizontal' ? 1.34 : 1;
    while (x < WIDTH + 100) {
      const y = baseline - amplitude * (.52 + Math.sin(bump) * .30 + (rng() - .5) * .25);
      control.push([x, y]);
      x += (61 + rng() * 84) * spread;
      bump += .56 + rng() * 1.08;
    }
    c.beginPath();
    c.moveTo(-44, FLOOR);
    c.lineTo(...control[0]);
    for (let i = 1; i < control.length - 1; i++) {
      const [px, py] = control[i], [nx, ny] = control[i + 1];
      c.quadraticCurveTo(px, py, (px + nx) * .5, (py + ny) * .5);
    }
    const final = control[control.length - 1];
    c.lineTo(...final);
    c.lineTo(final[0], FLOOR);
    c.closePath();
    c.fillStyle = paint;
    c.fill();
    for (let i = 0; i < wrinkles; i++) {
      const cx = rng() * WIDTH, cy = baseline + rng() * (FLOOR - baseline);
      curve(c, pigment(s.light, .045 + rng() * .11), .9, [cx, cy],
        [cx + 11, cy - 3, cx + 25, cy + 4, cx + 48 + rng() * 23, cy + 1]);
    }
  }

  function water(c, s, level, isSea) {
    const {rng} = s;
    c.fillStyle = gradient(c, 0, level, 0, FLOOR, [
      [0, tune(s.far, s.haze, .27)], [.6, tune(s.near, s.mid, .52)], [1, tune(s.fore, s.mid, .52)]
    ]);
    c.fillRect(0, level, WIDTH, FLOOR - level);
    glow(c, (s.anchor + WIDTH / 2) / 2, level + 33, 360, 14, s.haze, .33);
    for (let i = 0; i < (isSea ? 128 : 84); i++) {
      const x = rng() * WIDTH, y = level + rng() * (FLOOR - level), k = (y - level) / (FLOOR - level);
      const width = (1 + 63 * k) * (.35 + rng());
      curve(c, pigment(i % 4 === 0 ? s.light : s.haze, .07 + rng() * .26), .4 + k * rng(),
        [x - width * .45, y], [x, y - k * 1.5, x + width * .55, y]);
    }
    if (isSea) {
      for (let i = 0; i < 4; i++) {
        const y = FLOOR - 16 - i * 12;
        curve(c, pigment(s.light, .35 - i * .057), .8 + (i === 0 ? .6 : 0), [-12, y],
          [186, y - 11, 232, y + 6, 399, y - 3], [580, y - 12, 703, y + 9, 983, y - 4]);
      }
    }
  }

  function hazeBand(c, s, y, range, strength) {
    c.fillStyle = gradient(c, 0, y - range, 0, y + range, [
      [0, pigment(s.haze, 0)], [.52, pigment(s.haze, strength)], [1, pigment(s.haze, 0)]
    ]);
    c.fillRect(0, y - range, WIDTH, range * 2);
  }



  function rockFace(c, s, x, ground, width, height, variant) {
    const {rng} = s;
    const shift = (rng() - .5) * .45 * width;
    const top = ground - height;
    const points = [[x - width * .52, ground], [x - width * .41 + shift, top + height * .33],
      [x - width * .23 + shift, top + height * .17], [x - width * .11 + shift, top + height * .025],
      [x + width * .13 + shift, top], [x + width * .27, top + height * .13],
      [x + width * .37, top + height * .5], [x + width * .52, ground]];
    const paint = gradient(c, x - width * .4, top, x + width * .5, ground, [
      [0, tune(s.stone, s.haze, variant === 'far' ? .43 : .22)],
      [.46, variant === 'far' ? s.mid : s.near], [1, s.fore]
    ]);
    c.save();
    shape(c, points, paint, pigment(s.fore, .22), .8);
    c.clip();
    shape(c, [[x - width * .23 + shift, top + height * .17], [x - width * .11 + shift, top + height * .025],
      [x + width * .13 + shift, top], [x + width * .16, ground], [x - width * .23, ground]], pigment(s.light, .13));
    shape(c, [[x + width * .13 + shift, top], [x + width * .27, top + height * .13],
      [x + width * .38, top + height * .6], [x + width * .52, ground], [x + width * .16, ground]], pigment(s.fore, .31));
    for (let i = 0; i < 14; i++) {
      const px = x + (rng() - .5) * width, y = top + rng() * height;
      const palette = (i % 2 === 0 ? s.light : s.fore);
      const drift = width * (.13 + rng() * .12);
      const delta = height * (variant === 'strata' ? .026 : .068);
      curve(c, pigment(palette, .12 + rng() * .17), .4 + rng() * .7, [px, y],
        [px + drift * .54, y - delta * .38], [px + drift, y - delta], [px + drift * 1.65, y - delta * .91]);
    }
    if (variant === 'ice') {
      for (let i = 0; i < 9; i++) {
        const px = x + (.94 * rng() - .47) * width, y = top + rng() * height * .69;
        curve(c, pigment(s.light, .27), .5 + rng() * .7, [px, y], [px - 3, y + height * .13], [px + 3, y + height * .3]);
      }
      shape(c, [[x - width * .32 + shift, top + height * .23], [x - width * .08 + shift, top],
        [x + width * .13 + shift, top], [x + width * .24, top + height * .12],
        [x + width * .24, top + height * .25], [x + width * .08, top + height * .19],
        [x - width * .07, top + height * .34], [x - width * .14, top + height * .23]], pigment(s.haze, .58));
    }
    c.restore();
  }

  function paintTree(c, s, x, ground, height, kind, distance, direction = 1) {
    const {rng} = s;
    const bark = tune(s.fore, s.haze, distance * .34);
    const needles = tune(s.near, s.far, distance * .42);
    const tipColor = tune(s.stone, s.haze, distance * .26);
    const top = ground - height, width = height * (kind === 'oak' ? .43 : .29);
    const tilt = direction * height * (.06 + rng() * .13);
    const trunkWidth = Math.max(1.1, height * (kind === 'pine' ? .036 : .055));
    if (kind === 'palm') {
      const crown = [x + tilt * 1.5, top + height * .06];
      curve(c, bark, trunkWidth, [x, ground], [x + tilt * .3, ground - height * .4, x + tilt, top + height * .12, ...crown]);
      curve(c, pigment(tipColor, .38), 1.2, [x + trunkWidth * .22, ground], [x + tilt * .37, ground - height * .39, x + tilt, top + height * .15, crown[0], crown[1] + 1]);
      for (let i = 0; i < 8; i++) {
        const dir = i % 2 === 0 ? -1 : 1, spread = (.61 + rng() * .45) * width;
        const end = [crown[0] + dir * spread, crown[1] + (i - 3) * height * .042];
        shape(c, [crown, [crown[0] + dir * spread * .53, end[1] - height * .16], [end[0], end[1] - height * .07], end,
          [crown[0] + dir * spread * .71, end[1] - height * .006]], i % 3 === 0 ? tipColor : needles);
        for (let twig = 1; twig < 5; twig++) {
          const t = twig / 5, mx = crown[0] + dir * spread * t, my = crown[1] + (end[1] - crown[1]) * t - Math.sin(t * Math.PI) * height * .09;
          curve(c, pigment(tipColor, .31), .6, [mx, my], [mx + dir * width * .13, my + height * .07]);
        }
      }
      return;
    }

    curve(c, bark, trunkWidth, [x, ground], [x - tilt * .55, ground - height * .46, x + tilt * .88, top + height * .15, x + tilt, top]);
    if (kind === 'pine') {
      for (let i = 9; i >= 0; i--) {
        const y = top + height * (.045 + i * .079), k = .39 + i * .085;
        const origin = x + tilt * (1 - i / 11);
        const sign = i % 2 === 0 ? 1 : -1;
        const left = .67 + rng() * .35, right = .7 + rng() * .49;
        const path = [[origin, y - height * .105],
          [origin - width * k * left * .4, y + height * .031],
          [origin - width * k * left, y + height * .13],
          [origin - width * k * left * .32, y + height * .114],
          [origin + width * k * .11, y + height * .145],
          [origin + width * k * right, y + height * (.141 + sign * .018)],
          [origin + width * k * right * .53, y + height * .074]];
        shape(c, path, i % 2 === 0 ? needles : tune(needles, bark, .24));
        curve(c, pigment(i % 3 === 0 ? s.haze : tipColor, .17 + .25 * (1 - distance)), .6 + height * .004,
          [origin, y - height * .018], [path[1][0], path[1][1] + height * .022], [path[2][0] * .12 + path[1][0] * .88, path[2][1] - height * .055]);
        if (s.plan.terrain === 'ice' && i % 2 === 0) {
          shape(c, [[origin, y - height * .072], path[1], [path[2][0] * .46 + origin * .54, path[2][1] - height * .027],
            [origin + width * k * .04, y + height * .088], [origin + width * k * right * .5, y + height * .082]],
            pigment(s.haze, .58));
        }
      }
      return;
    }

    for (let i = 0; i < 9; i++) {
      const angle = i * 2.399 + rng() * .6, branchWidth = width * (.4 + rng() * .7);
      const endX = x + tilt + Math.cos(angle) * branchWidth;
      const endY = top + height * (.11 + rng() * .31);
      const forkY = top + height * (.42 + rng() * .24);
      curve(c, bark, trunkWidth * (.28 + rng() * .24), [x + tilt * .4, forkY],
        [endX, endY + 14, endX + Math.cos(angle) * 12, endY]);
      if (kind === 'bare') continue;
      const clusterWidth = width * (.26 + rng() * .34);
      for (let n = 0; n < 7; n++) {
        const leafX = endX + (rng() - .5) * clusterWidth, leafY = endY + (rng() - .6) * 17;
        const leafRadius = clusterWidth * (.19 + rng() * .31);
        ellipse(c, leafX, leafY, leafRadius, leafRadius * (.49 + rng() * .45),
          pigment(n % 3 === 1 ? tipColor : needles, .6 + rng() * .34), angle);
      }
    }
  }

  function forest(c, s, baseline, group, variation, distance) {
    const {rng} = s;
    const isPalm = s.accents.has('palms'), isPine = s.accents.has('conifer') || s.plan.terrain === 'ice';
    const kind = isPalm ? 'palm' : isPine || distance > .67 ? 'pine' : 'oak';
    const grouping = s.plan.arrangement === 'left-weight' ? .65 : s.plan.arrangement === 'right-weight' ? .28 : .5;
    for (let i = -1; i < group; i++) {
      const x = i * WIDTH / group + rng() * WIDTH / group * 1.03;
      const height = variation * (.44 + rng() * .72) * (.84 + Math.abs(x / WIDTH - grouping) * .45);
      paintTree(c, s, x, baseline + rng() * (FLOOR - baseline) * distance, height, kind, distance, x < WIDTH / 2 ? -1 : 1);
    }
  }

  function crackWall(c, s, material, isCeiling) {
    const {rng} = s;
    const sideStart = isCeiling ? -10 : s.anchor < WIDTH / 2 ? -45 : WIDTH + 45;
    let y = -5, x = sideStart;
    if (!isCeiling) {
      const direction = sideStart < 0 ? 1 : -1;
      rockFace(c, s, sideStart + direction * 28, FLOOR, 210, 201, material);
      rockFace(c, s, sideStart + direction * 113, FLOOR, 109, 138, material);
      return;
    }
    c.beginPath();
    c.moveTo(-25, -30);
    c.lineTo(-25, 174);
    for (let i = 0; i < 15; i++) {
      x = i * 75 + rng() * 13;
      const isMiddle = Math.abs(x - s.anchor) < WIDTH * .24;
      const bulge = (isMiddle ? 27 : 70) + rng() * (isMiddle ? 26 : 97);
      c.quadraticCurveTo(x - 27, bulge * .61, x, bulge);
      y = bulge * (.62 + rng() * .47);
      c.lineTo(x + 18 + rng() * 22, y);
    }
    c.lineTo(WIDTH + 10, -30);
    c.closePath();
    const ceiling = gradient(c, 0, 0, 0, 180, [[0, s.fore], [.69, s.near], [1, pigment(s.mid, .78)]]);
    c.fillStyle = ceiling;
    c.fill();
  }

  function drawDesert(c, s) {
    const {rng, horizon} = s;
    const drift = s.plan.arrangement === 'diagonal' ? 72 : 34;
    for (let i = 0; i < 4; i++) {
      const base = horizon - 26 + i * (FLOOR - horizon + 30) / 4;
      c.fillStyle = gradient(c, 0, base - 40, 0, FLOOR, [
        [0, tune(s.stone, s.haze, .59 - .08 * i)], [1, tune(s.near, s.mid, .25)]
      ]);
      c.beginPath();
      c.moveTo(-10, base);
      c.bezierCurveTo(153, base - drift * .85, 202, base + 14, 369, base - 18);
      c.bezierCurveTo(612, base - drift * (.81 + rng() * .25), 737, base + 15, 970, base - 25);
      c.lineTo(970, FLOOR);
      c.lineTo(-10, FLOOR);
      c.fill();
      for (let j = 0; j < 12; j++) {
        const x = rng() * WIDTH, y = base + rng() * 31;
        curve(c, pigment(s.light, .06 + rng() * .12), .6 + rng() * .8, [x, y],
          [x + 12, y - 3, x + 31, y - 4, x + 55, y - 2]);
      }
    }
  }

  function paintVista(c, s) {
    const {plan, horizon, anchor, rng} = s;
    switch (plan.terrain) {
      case 'ice':
        ridge(c, s, horizon + 10, 158, s.far, true, 132);
        ridge(c, s, horizon + 51, 96, s.mid, true, 91);
        if (plan.landmark !== 'icewall') water(c, s, horizon + 22, false);
        else hill(c, s, horizon + 51, 33, s.near, 30);
        break;
      case 'forest':
        hill(c, s, horizon - 12, 62, s.far, 19);
        forest(c, s, horizon + 7, 28, 48, .85);
        hill(c, s, horizon + 63, 53, s.mid, 24);
        forest(c, s, horizon + 45, 17, 94, .62);
        hazeBand(c, s, horizon + 39, 37, .3);
        break;
      case 'marsh':
        hill(c, s, horizon + 7, 42, s.far, 12);
        forest(c, s, horizon + 7, 18, 29, .92);
        water(c, s, horizon + 29, false);
        for (let i = 0; i < 12; i++) {
          const x = ((i % 2 === 0 ? .09 : .86) + (rng() - .5) * .27) * WIDTH, y = horizon + 22 + rng() * (FLOOR - horizon - 22);
          ellipse(c, x, y, 14 + rng() * 95, 2 + rng() * 7, pigment(s.near, .46 + rng() * .34));
        }
        break;
      case 'coast':
        if (!/reef|harbor|beacon|oasis/.test(plan.landmark)) {
          hill(c, s, horizon - 6, 55, s.far, 5);
          rockFace(c, s, anchor > WIDTH / 2 ? 85 : 901, horizon + 27, 135, 84, 'far');
        }
        water(c, s, horizon - 4, true);
        break;
      case 'desert':
        if (!/dunes|oasis/.test(plan.landmark)) {
          for (let i = 0; i < 7; i++) rockFace(c, s, i * 163 - 22, horizon + 51, 135 + rng() * 100, 38 + rng() * 81, 'strata');
        }
        drawDesert(c, s);
        break;
      case 'volcano':
        ridge(c, s, horizon + 41, 92, s.far, false, 136);
        for (let i = 0; i < 5; i++) {
          const x = (i % 2 === 0 ? -.02 : .91) * WIDTH + rng() * WIDTH * .17;
          rockFace(c, s, x, FLOOR, 135 + rng() * 103, 70 + rng() * 79, 'strata');
        }
        hazeBand(c, s, horizon - 26, 57, .28);
        break;
      case 'cave':
        ridge(c, s, horizon + 16, 74, s.mid, false, 137);
        water(c, s, horizon + 15, false);
        crackWall(c, s, 'strata', true);
        rockFace(c, s, 41, FLOOR, 192, 248, 'strata');
        rockFace(c, s, 944, FLOOR, 234, 210, 'strata');
        break;
      case 'ruins':
        hill(c, s, horizon + 10, 57, s.far, 19);
        for (let i = 0; i < 11; i++) {
          const x = rng() * WIDTH;
          if (Math.abs(x - anchor) > 193) rockFace(c, s, x, horizon + 58, 14 + rng() * 19, 38 + rng() * 72, 'far');
        }
        hill(c, s, horizon + 62, 38, s.mid, 13);
        hazeBand(c, s, horizon + 23, 26, .23);
        break;
      case 'grass':
        hill(c, s, horizon - 13, 102, s.far, 27);
        hill(c, s, horizon + 23, 55, s.mid, 38);
        hill(c, s, horizon + 67, 33, s.near, 43);
        for (let i = 0; i < 7; i++) {
          const x = rng() * WIDTH;
          if (Math.abs(x - anchor) > 136) paintTree(c, s, x, horizon + 56 + rng() * 45, 12 + rng() * 19, 'oak', .78);
        }
        break;
      default:
        ridge(c, s, horizon + 6, 177, s.far, false, 167);
        ridge(c, s, horizon + 49, 101, s.mid, s.accents.has('snowcap'), 92);
        hazeBand(c, s, horizon + 26, 32, .22);
        break;
    }
  }



  function outlineStones(c, s, x, y, width, height, rows, columns, material = s.near) {
    c.fillStyle = gradient(c, x, y, x + width, y + height, [
      [0, tune(material, s.light, .22)], [.54, material], [1, tune(material, s.fore, .55)]
    ]);
    c.fillRect(x, y, width, height);
    const rowHeight = height / rows, stoneWidth = width / columns;
    for (let row = 0; row < rows; row++) {
      const yy = y + row * rowHeight;
      curve(c, pigment(s.fore, .33), .64, [x, yy], [x + width, yy]);
      for (let col = 0; col <= columns; col++) {
        const xx = x + col * stoneWidth + ((row % 2) * .49 - .25) * stoneWidth;
        if (xx <= x || xx >= x + width) continue;
        curve(c, pigment(s.fore, .26), .62, [xx, yy], [xx, yy + rowHeight]);
        curve(c, pigment(s.light, .1), .6, [xx + 2, yy + 2], [Math.min(x + width - 1, xx + stoneWidth - 2), yy + 2]);
      }
    }
  }

  function drawArch(c, s, x, y, width, height, rough) {
    const span = width * .46, upper = y - height;
    const outline = gradient(c, x - span, upper, x + span, y, [
      [0, tune(s.stone, s.light, .3)], [.58, s.near], [1, s.fore]
    ]);
    const thickness = width * (rough ? .103 : .084);
    curve(c, pigment(s.fore, .44), thickness + 4, [x - span + 6, y],
      [x - span, upper + height * .47, x - span * .85, upper, x, upper],
      [x + span * .83, upper, x + span, upper + height * .44, x + span, y]);
    curve(c, outline, thickness, [x - span, y],
      [x - span, upper + height * .44, x - span * .81, upper, x, upper],
      [x + span * .81, upper, x + span, upper + height * .44, x + span, y]);
    curve(c, pigment(s.light, .26), 1.4, [x - span - thickness * .24, y],
      [x - span - thickness * .26, upper + height * .41, x - span * .81, upper - thickness * .25, x, upper - thickness * .27],
      [x + span * .81, upper - thickness * .25, x + span, upper + height * .41, x + span + thickness * .1, y]);
    for (let i = 1; i < 10; i++) {
      const t = Math.PI * i / 10, mx = x - Math.cos(t) * span, my = y - Math.sin(t) * height;
      const vx = Math.cos(t) * thickness * .40, vy = Math.sin(t) * thickness * .46;
      curve(c, pigment(s.fore, .47), rough ? 1.15 : .76, [mx - vx, my - vy], [mx + vx, my + vy]);
    }
  }

  function temple(c, s, x, y, width, height) {
    const {plan, rng} = s;
    const eastAsianRoof = /KOR|PRK|JPN|CHN|VNM|TWN|MNG/.test(plan.countryId) ||
      /jade|pine|basalt valley|lacquer|porcelain|pagoda|tile/i.test(plan.material + ' ' + plan.concept);
    const left = x - width * .42;
    if (eastAsianRoof) {
      for (let tier = 0; tier < 2; tier++) {
        const w = width * (.84 - tier * .32), yy = y - tier * height * .38, h = height * .28;
        outlineStones(c, s, x - w / 2, yy - h, w, h, 4, 6);
        for (let j = 0; j < 6; j++) {
          c.fillStyle = j % 2 === 0 ? pigment(s.light, .29) : pigment(s.fore, .7);
          c.fillRect(x - w * .40 + j * w * .144, yy - h * .79, w * .046, h * .77);
        }
        c.beginPath();
        c.moveTo(x - w * .64, yy - h * 1.21);
        c.quadraticCurveTo(x - w * .29, yy - h * 1.09, x, yy - h * 1.88);
        c.quadraticCurveTo(x + w * .31, yy - h * 1.09, x + w * .64, yy - h * 1.22);
        c.quadraticCurveTo(x + w * .17, yy - h * .94, x - w * .59, yy - h * .98);
        c.closePath();
        c.fillStyle = s.fore;
        c.fill();
        for (let j = 1; j < 14; j++) {
          const px = x - w * .43 + j * w * .061, depth = Math.abs(px - x) / w;
          const my = yy - h * (1.78 - depth * 1.11);
          curve(c, pigment(s.light, .26), .78, [px, my], [px + (px - x) * .21, yy - h * 1.06]);
        }
      }
      return;
    }
    for (let row = 0; row < 4; row++) {
      const w = width * (.84 + row * .062), yy = y - height * (.11 - row * .027);
      outlineStones(c, s, x - w / 2, yy, w, height * .041, 1, 14, s.stone);
    }
    const floor = y - height * .11, roof = y - height * .68, pier = width * .062;
    outlineStones(c, s, left, roof, width * .84, floor - roof, 6, 12, tune(s.near, s.fore, .47));
    for (let col = 0; col < 6; col++) {
      const xx = left + width * .025 + col * width * .146;
      outlineStones(c, s, xx, roof, pier, floor - roof, 8, 1, s.stone);
      c.fillStyle = pigment(s.light, .26);
      c.fillRect(xx - 2, roof, pier + 4, 4);
      c.fillRect(xx - 2, floor - 3, pier + 4, 3);
    }
    const roofContour = /sand|desert/i.test(plan.terrain) ? [[left - width * .045, roof], [left + width * .05, roof - height * .157],
      [x + width * .30, roof - height * .157], [left + width * .88, roof]] :
      [[left - width * .04, roof], [x - width * .32, roof - height * .14], [x, roof - height * .31],
        [x + width * .31, roof - height * .16], [left + width * .88, roof]];
    shape(c, roofContour, s.near, pigment(s.light, .25), 1.3);
    for (let i = 0; i < 28; i++) {
      const px = x + (rng() - .5) * width * .71, py = roof - rng() * height * .105;
      curve(c, pigment(s.light, .13 + rng() * .14), .65, [px, py], [px + 3 + rng() * 11, py]);
    }
  }

  function cliff(c, s, x, y, width, height, count, material = 'strata') {
    const {rng} = s;
    for (let n = 0; n < count; n++) {
      const i = n - Math.floor(count / 2), span = width * .61;
      const lost = Math.abs(i / count);
      rockFace(c, s, x + i * width / (count + 1), y - rng() * height * .13,
        span * (.34 + rng() * .37), height * (.82 + rng() * .13 - lost * .55), material);
    }
  }

  function terraces(c, s, x, y, width, height, type) {
    const {rng} = s;
    for (let i = 0; i < 6; i++) {
      const k = i / 6, yy = y - height + height * k, w = width * (.32 + k * .84);
      c.beginPath();
      c.moveTo(x - w * .56, yy);
      c.bezierCurveTo(x - w * .48, yy - height * .12, x - w * .12, yy - height * .075, x + w * .05, yy - height * .099);
      c.bezierCurveTo(x + w * .25, yy - height * .13, x + w * .49, yy - height * .045, x + w * .54, yy);
      c.bezierCurveTo(x + w * .14, yy + height * .125, x - w * .16, yy + height * .14, x - w * .56, yy);
      c.fillStyle = tune(s.mid, s.stone, .28 + .07 * i);
      c.fill();
      curve(c, pigment(type === 'dunes' ? s.haze : s.light, .22 + k * .25), 1.1, [x - w * .56, yy],
        [x - w * .23, yy + height * .09, x + w * .21, yy + height * .10, x + w * .54, yy]);
      for (let tr = 0; tr < 12; tr++) {
        const fx = x + (rng() - .5) * w * .83, fy = yy + height * (.036 + rng() * .024);
        curve(c, pigment(s.fore, .18 + rng() * .22), .64, [fx, fy], [fx + w * (.018 + rng() * .056), fy - 1]);
      }
    }
  }

  function tower(c, s, x, y, width, height, mode) {
    const beacon = mode === 'beacon';
    const taper = mode === 'tower' ? .048 : .14;
    const base = width * .42, top = y - height * .85;
    shape(c, [[x - base, y], [x - base + width * taper, top], [x + base - width * taper, top], [x + base, y]],
      gradient(c, x - base, top, x + base, y, [[0, s.stone], [.72, s.near], [1, s.fore]]));
    outlineStones(c, s, x - width * .24, top + 3, width * .48, height * .79, 12, 3);
    for (let i = 0; i < (beacon ? 1 : 4); i++) {
      const yy = top + height * (.18 + i * .144);
      c.fillStyle = s.fore;
      c.fillRect(x - width * .057, yy, width * .113, height * .079);
      c.fillStyle = pigment(s.light, .21);
      c.fillRect(x - width * .056, yy + height * .065, width * .111, 1);
    }
    if (beacon) {
      c.fillStyle = s.fore;
      c.fillRect(x - width * .40, top - 3, width * .80, height * .064);
      c.fillRect(x - width * .28, top - height * .16, width * .56, height * .16);
      c.fillStyle = s.light;
      c.fillRect(x - width * .16, top - height * .136, width * .32, height * .083);
      glow(c, x, top - height * .1, width * 1.22, height * .22, s.light, .74);
      shape(c, [[x - width * .37, top - height * .159], [x, top - height * .273], [x + width * .37, top - height * .159]], s.fore);
    } else {
      const wy = top - height * .06, roofWidth = width * .97, start = x - roofWidth / 2;
      for (let i = 0; i < 6; i++) {
        c.fillStyle = i % 2 ? s.stone : s.near;
        c.fillRect(start + i / 6 * roofWidth, wy, roofWidth * .103, height * .103);
      }
      outlineStones(c, s, start, top, roofWidth, height * .063, 2, 6);
    }
  }

  function ger(c, s, x, y, width, height, direction) {
    const rim = y - height * .54, left = x - width / 2, right = x + width / 2;
    const cloth = tune(s.haze, s.stone, .44);
    c.beginPath();
    c.moveTo(left, rim);
    c.bezierCurveTo(left + width * .22, rim - height * .27, x - width * .19, rim - height * .48, x, rim - height * .48);
    c.bezierCurveTo(x + width * .19, rim - height * .48, right - width * .22, rim - height * .27, right, rim);
    c.lineTo(right - width * .035, y - height * .07);
    c.quadraticCurveTo(x, y + height * .12, left + width * .035, y - height * .06);
    c.closePath();
    c.fillStyle = gradient(c, left, rim, right, y, [[0, s.light], [.42, cloth], [1, tune(cloth, s.mid, .49)]]);
    c.fill();
    c.strokeStyle = pigment(s.fore, .50);
    c.lineWidth = 1;
    c.stroke();
    curve(c, pigment(s.fore, .55), .9, [left, rim + 1], [x, rim + height * .13, right, rim + 1]);
    curve(c, pigment(s.light, .63), .85, [left + 2, rim + 4], [x, rim + height * .16, right - 2, rim + 4]);
    const doorX = x + width * .17 * direction;
    shape(c, [[doorX - width * .09, y - height * .04], [doorX - width * .084, rim + height * .15],
      [doorX + width * .084, rim + height * .13], [doorX + width * .09, y - height * .026]], s.fore);
    c.fillStyle = pigment(s.light, s.night ? .63 : .28);
    c.fillRect(doorX - 1, rim + height * .23, width * .05, height * .21);
    c.fillStyle = tune(s.fore, s.stone, .38);
    c.fillRect(x - width * .03, rim - height * .59, width * .06, height * .19);
    curve(c, pigment(s.haze, .36), .75, [x, rim - height * .58], [x - 5, rim - height * .69, x + 6, rim - height * .89, x - 5, rim - height * 1.12]);
  }

  function village(c, s, x, y, width, height, mode) {
    const {rng} = s;
    const harbor = mode === 'harbor';
    if (/nomad|steppe camp|ger camp/.test(s.plan.concept.toLowerCase())) {
      for (let i = 0; i < 6; i++) {
        const xx = x + (i / 5 - .50) * width * .89;
        const span = width * (.103 + rng() * .08);
        const yy = y - height * (i % 2 ? .12 : .023);
        ger(c, s, xx, yy, span, span * (.52 + rng() * .17), i % 2 ? 1 : -1);
      }
      const fireY = y + 10;
      glow(c, x + width * .07, fireY, width * .16, 21, '#efaa6f', .58);
      ellipse(c, x + width * .07, fireY, 2.8, 3.3, '#ffcf8e');
      return;
    }
    for (let i = 0; i < 8; i++) {
      const vx = x + (i / 7 - .5) * width;
      const houseW = width * (.07 + rng() * .072), houseH = height * (.28 + rng() * .39);
      const floor = y - (i % 2) * height * (.088 + rng() * .12), roof = floor - houseH;
      outlineStones(c, s, vx - houseW / 2, roof, houseW, houseH, 4, 3);
      shape(c, [[vx - houseW * .64, roof + 1], [vx - houseW * .10, roof - houseH * .56], [vx + houseW * .12, roof - houseH * .52],
        [vx + houseW * .65, roof + 2]], tune(s.fore, s.stone, .1 + rng() * .18), pigment(s.light, .20), .7);
      for (let wi = 0; wi < 3; wi++) {
        c.fillStyle = pigment(s.light, s.night ? .64 : .22);
        c.fillRect(vx + (wi - 1) * houseW * .28 - 2, roof + houseH * .29, 3, 5);
      }
      if (harbor) {
        const boatY = y + 13 + i % 3 * 12;
        shape(c, [[vx - houseW * .36, boatY], [vx + houseW * .45, boatY],
          [vx + houseW * .3, boatY + 4], [vx - houseW * .29, boatY + 4]], pigment(s.fore, .77));
        curve(c, pigment(s.light, .43), .7, [vx + 1, boatY - 16], [vx + 1, boatY + 1]);
        if (i % 3 === 0) shape(c, [[vx + 1, boatY - 16], [vx + 1, boatY - 2], [vx + 12, boatY - 2]], pigment(s.haze, .57));
      }
    }
    if (harbor) {
      curve(c, s.fore, 3, [x - width * .48, y + 7], [x + width * .52, y + 7]);
      for (let i = 0; i < 13; i++) {
        const px = x + (i / 12 - .5) * width;
        curve(c, pigment(s.fore, .72), 1.5, [px, y + 5], [px - 2, y + 20]);
      }
    }
  }

  function bridge(c, s, x, y, width, height) {
    const half = width * .53, deck = y - height * .42, rise = height * .29;
    for (const i of [-1, -.03, 1]) {
      const px = x + i * width * .34;
      outlineStones(c, s, px - width * .019, deck - 12, width * .038, y - deck + 17, 6, 2, s.near);
    }
    curve(c, s.fore, 6, [x - half, deck], [x - half * .42, deck - rise, x + half * .42, deck - rise, x + half, deck]);
    curve(c, pigment(s.light, .53), 1.4, [x - half, deck - 3], [x - half * .42, deck - rise - 3, x + half * .42, deck - rise - 3, x + half, deck - 3]);
    for (let i = 0; i < 21; i++) {
      const t = i / 20, px = x - half + t * half * 2, py = deck - Math.sin(t * Math.PI) * rise * .73;
      curve(c, pigment(s.fore, .76), 1.2, [px, py + 2], [px, py - 10]);
    }
    curve(c, pigment(s.fore, .63), 1.3, [x - half, deck - 9], [x - half * .42, deck - rise - 9, x + half * .42, deck - rise - 9, x + half, deck - 9]);
  }



  function drawWaterfall(c, s, x, y, width, height) {
    cliff(c, s, x, y, width, height * .98, 6);
    const {rng} = s;
    const waterfallWidth = width * (.14 + rng() * .084);
    const upper = y - height * .85;
    const landing = Math.min(FLOOR - 9, y + 13);
    const ice = s.plan.terrain === 'ice';
    const bright = ice ? '#d6edec' : tune(s.light, s.haze, .61);
    for (const dir of [-1, 1]) {
      const ox = x + dir * waterfallWidth * .25;
      const curtain = gradient(c, 0, upper, 0, landing, [
        [0, pigment(bright, .19)], [.24, pigment(bright, .71)], [.84, pigment(bright, .45)], [1, pigment(bright, .04)]
      ]);
      c.beginPath();
      c.moveTo(ox - waterfallWidth * .34, upper);
      c.bezierCurveTo(ox - waterfallWidth * .38, upper + height * .26, ox - waterfallWidth * .72, landing - 14, ox - waterfallWidth * .39, landing);
      c.lineTo(ox + waterfallWidth * .54, landing);
      c.bezierCurveTo(ox + waterfallWidth * .1, landing - height * .34, ox + waterfallWidth * .31, upper + height * .16, ox + waterfallWidth * .39, upper);
      c.closePath();
      c.fillStyle = curtain;
      c.fill();
    }
    for (let i = 0; i < 20; i++) {
      const px = x + (rng() - .5) * waterfallWidth, py = upper + rng() * (height * .94);
      curve(c, pigment(bright, .22 + rng() * .43), .5 + rng(), [px, py],
        [px - 1, Math.min(landing, py + 12), px + 1 + rng() * 2, Math.min(landing, py + 28 + rng() * 31)]);
    }
    glow(c, x, landing, width * .53, Math.min(31, height * .15), bright, .55);
    for (let i = 0; i < 26; i++) {
      const px = x + (rng() - .5) * width * .61, py = landing + rng() * 8;
      curve(c, pigment(bright, .22 + rng() * .38), .75, [px, py], [px + 2 + rng() * 21, py + 1]);
    }
  }

  function drawRiver(c, s, x, y, width, height, closed) {
    const start = y - height * .65, {rng} = s;
    const farX = x + width * .13 * (x < WIDTH / 2 ? 1 : -1);
    const fill = gradient(c, 0, start, 0, y + 34, [
      [0, pigment(s.haze, .74)], [1, tune(s.mid, '#2f7d80', .40)]
    ]);
    c.beginPath();
    c.moveTo(farX - width * .044, start);
    c.bezierCurveTo(x - width * .50, start + height * .32, x + width * .22, y - height * .21, x - width * .46, y + height * .18);
    c.bezierCurveTo(x - width * .17, y + height * .34, x + width * .3, y + height * .24, x + width * .49, y + height * .13);
    c.bezierCurveTo(x + width * .09, y - height * .12, x + width * .51, start + height * .15, farX + width * .052, start);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.save();
    c.clip();
    for (let i = 0; i < 67; i++) {
      const px = x + (rng() - .5) * width, py = start + rng() * height * .79;
      const edge = 2 + (py - start) * .14 + rng() * 10;
      curve(c, pigment(i % 4 === 2 ? s.light : s.haze, .1 + rng() * .25), .65,
        [px, py], [px + edge * .43, py - .85, px + edge, py]);
    }
    c.restore();
    if (closed) {
      const kind = s.plan.terrain === 'desert' || s.accents.has('palms') ? 'palm' : 'oak';
      for (let i = 0; i < 13; i++) {
        const side = i % 2 ? 1 : -1;
        const treeX = x + width * side * (.22 + rng() * .26);
        paintTree(c, s, treeX, y + rng() * 16, height * (.15 + rng() * .37), kind, .38, side);
      }
    }
  }

  function coral(c, s, x, y, height, tilt) {
    const {rng} = s;
    const branches = s.plan.terrain === 'coast' ? '#d5a293' : '#b4bd93';
    const light = tune(s.stone, branches, .58 + rng() * .28);
    for (let i = 0; i < 7; i++) {
      const sign = i % 2 ? 1 : -1, fork = (rng() + .8) * height * .32;
      const px = x + (fork * sign + tilt), py = y - height * (.32 + rng() * .69);
      const vx = (px - x) / 2, vy = (y - py) / 2;
      curve(c, tune(light, s.fore, .32), .85 + height * .06, [x, y], [x + vx * .69, py + vy, px, py]);
      curve(c, pigment(light, .63), 1 + height * .014, [x + vx, py + vy * .83], [px + sign * 3, py + 3]);
      curve(c, light, 1.25, [px - vx * .25, py + vy * .41], [px - sign * (.15 * height), py + 4]);
    }
  }

  function drawReef(c, s, x, y, width, height) {
    const {rng} = s;
    ellipse(c, x, y, width * .54, height * .175, pigment(s.haze, .45));
    ellipse(c, x + width * .035, y + 2, width * .51, height * .105, pigment(s.stone, .46));
    for (let i = 0; i < 19; i++) {
      const px = x + (rng() - .5) * width, py = y - 2 + (rng() - .5) * height * .22;
      if (Math.abs(px - x) < width * .07 && i % 3 > 0) continue;
      const cw = width * (.035 + rng() * .074), ch = height * (.14 + rng() * .31);
      rockFace(c, s, px, py, cw, Math.max(7, ch * .40), 'far');
      if (i % 3 === 0) paintTree(c, s, px, py, ch * 1.45, 'palm', .62);
      else coral(c, s, px, py, ch * .66, (rng() - .5) * 11);
    }
    for (let i = 0; i < 5; i++) {
      const py = y + 5 + i * 3.5;
      curve(c, pigment(s.light, .32 - i * .04), .9, [x - width * .43, py],
        [x - width * .06, py - 10, x + width * .22, py + 4, x + width * .46, py - 4]);
    }
  }

  function drawCaldera(c, s, x, y, width, height) {
    const {rng} = s;
    const top = y - height, left = x - width * .61, right = x + width * .60;
    const contour = [[left, y], [x - width * .41, y - height * .19], [x - width * .23, top + height * .22],
      [x - width * .10, top], [x - width * .04, top + height * .06], [x + width * .067, top + height * .055],
      [x + width * .14, top + height * .01], [x + width * .34, top + height * .44], [right, y]];
    const lava = s.plan.terrain === 'volcano' || s.accents.has('lava');
    shape(c, contour, gradient(c, x - width * .4, top, x + width * .42, y,
      [[0, s.stone], [.54, s.near], [1, s.fore]]), pigment(s.fore, .23), 1.3);
    c.save();
    c.clip();
    for (let i = 0; i < 19; i++) {
      const px = x + (i / 18 - .5) * width * 1.32, py = y - rng() * height * .38;
      curve(c, pigment(s.light, .12 + rng() * .13), .8 + rng() * .5, [x + (rng() - .5) * width * .26, top + 12],
        [x + (px - x) * .45, y - height * .34], [px, py], [px + (px - x) * .08, y]);
    }
    if (lava) {
      const melt = '#ed8b5b';
      curve(c, pigment(melt, .25), 11, [x + 12, top + 8], [x + 20, top + 32], [x - 17, y - height * .29], [x + width * .15, y - 9]);
      curve(c, pigment(melt, .69), 3.6, [x + 12, top + 8], [x + 20, top + 32], [x - 17, y - height * .29], [x + width * .15, y - 9]);
      curve(c, pigment('#ffe2a1', .55), 1, [x + 13, top + 12], [x + 21, top + 32], [x - 16, y - height * .29], [x + width * .154, y - 9]);
    }
    c.restore();
    if (lava) {
      glow(c, x + 2, top + 8, width * .30, height * .25, '#e58962', .42);
      for (let i = 0; i < 6; i++) {
        cloud(c, x + (i - 2) * width * .071, top - i * height * .069, width * (.105 + i * .05), 7 + i * 4, s, 1.15);
      }
    }
  }

  function drawMenhirs(c, s, x, y, width, height, kind) {
    const {rng} = s;
    const count = kind === 'totem' ? 3 : kind === 'spires' ? 7 : kind === 'columns' ? 8 : 5;
    for (let i = 0; i < count; i++) {
      const distance = Math.abs(i - (count - 1) / 2), sx = x + (i / (count - 1) - .5) * width * .92;
      const factor = 1 - distance / count, upright = height * factor * (.55 + rng() * .44);
      const span = width / count * (.47 + rng() * .39);
      const base = y + (rng() - .5) * 17;
      if (kind === 'columns') {
        outlineStones(c, s, sx - span / 2, base - upright, span, upright, 10, 2, s.near);
        c.fillStyle = pigment(s.light, .32);
        c.fillRect(sx - span * .62, base - upright - 5, span * 1.24, 6);
        for (let fluting = 1; fluting < 5; fluting++) {
          const px = sx - span * .5 + fluting * span / 5;
          curve(c, pigment(s.fore, .26), .8, [px, base - upright + 2], [px, base - 5]);
        }
      } else {
        rockFace(c, s, sx, base, span, upright, kind === 'spires' ? 'strata' : 'far');
      }
      if (kind === 'totem' || (kind === 'standing-stones' && i % 2 === 0)) {
        const size = span * .27, markY = base - upright * .6;
        shape(c, [[sx - size, markY], [sx, markY - size * .7], [sx + size, markY], [sx, markY + size * .79]],
          pigment(s.light, .28), pigment(s.fore, .46), 1.1);
        curve(c, pigment(s.light, .30), .85, [sx - size, markY + size * 1.2], [sx + size, markY + size * 1.2]);
      }
    }
  }

  function paintLandmark(c, s) {
    const {plan, anchor, rng} = s;
    const y = clamp(s.horizon + (plan.arrangement === 'horizontal' ? 23 : 40) + (rng() - .5) * 22, 286, FLOOR - 30);
    const x = anchor;
    const width = (plan.arrangement === 'horizontal' ? 300 : plan.arrangement === 'framed' ? 215 : 260) * s.scale;
    const height = (plan.arrangement === 'horizontal' ? 108 : 138) * s.scale;
    if (plan.landmark === 'reef' || plan.landmark === 'harbor' || plan.landmark === 'beacon') {
      ellipse(c, x, y + 4, width * .51, 9 + s.scale * 7, pigment(s.near, .44));
    }
    switch (plan.landmark) {
      case 'ridge':
        cliff(c, s, x, y + 28, width * 1.53, height * 1.32, 8, s.accents.has('snowcap') ? 'ice' : 'strata');
        break;
      case 'canyon':
        cliff(c, s, x - width * .46, y + 10, width * .74, height * 1.06, 4);
        cliff(c, s, x + width * .48, y + 15, width * .62, height * .78, 4);
        break;
      case 'terraces': terraces(c, s, x, y + 24, width * 1.17, height * .86, 'terraces'); break;
      case 'dunes': terraces(c, s, x, y + 17, width * 1.39, height * .62, 'dunes'); break;
      case 'temple': temple(c, s, x, y, width, height); break;
      case 'arch': drawArch(c, s, x, y, width * .82, height * .79, true); break;
      case 'tower': tower(c, s, x, y, width * .32, height, 'tower'); break;
      case 'beacon':
        cliff(c, s, x, y + 12, width * .91, height * .27, 5);
        tower(c, s, x, y - height * .26, width * .24, height * .94, 'beacon');
        break;
      case 'village':
      case 'harbor':
        village(c, s, x, y, width * 1.29, height * .66, plan.landmark);
        break;
      case 'bridge': bridge(c, s, x, y + 13, width * 1.25, height * .9); break;
      case 'reef': drawReef(c, s, x, y + 11, width * 1.26, height * .81); break;
      case 'waterfall': drawWaterfall(c, s, x, y + 12, width * 1.22, height); break;
      case 'riverbend': drawRiver(c, s, x, y + 17, width * 1.35, height * .91, false); break;
      case 'oasis': drawRiver(c, s, x, y + 8, width, height * .77, true); break;
      case 'grove':
      case 'trees': {
        const kind = s.accents.has('palms') ? 'palm' : s.accents.has('conifer') || plan.terrain === 'ice' ? 'pine' : 'oak';
        for (let i = 0; i < (plan.landmark === 'grove' ? 14 : 7); i++) {
          const position = (rng() - .5) * width;
          const factor = 1 - .6 * Math.abs(position) / width;
          paintTree(c, s, x + position, y + rng() * 39, height * factor * (.38 + rng() * .42), kind, .39, (i % 2 ? 1 : -1));
        }
        break;
      }
      case 'caldera': drawCaldera(c, s, x, y + 15, width * 1.5, height * 1.22); break;
      case 'icewall': cliff(c, s, x, y + 21, width * 1.37, height * 1.18, 9, 'ice'); break;
      case 'columns':
      case 'standing-stones':
      case 'spires':
      case 'totem':
        drawMenhirs(c, s, x, y, width * .99, height * .89, plan.landmark);
        break;
      case 'cliffs': cliff(c, s, x, y + 16, width * 1.27, height * .94, 7); break;
      default: rockFace(c, s, x, y, width, height * .61, 'far'); break;
    }
    if (plan.weather === 'mist' || plan.weather === 'drizzle') {
      hazeBand(c, s, y + 7, 28, .21);
    }
  }



  const groundTints = {
    basalt: '#53495b', sand: '#bc9864', stone: '#7b7f72', wood: '#7b6250',
    grass: '#70845a', ice: '#8aafbf', coral: '#9c8973', clay: '#b8815e'
  };

  function grassClump(c, s, x, y, height) {
    const {rng} = s;
    for (let i = 0; i < 6; i++) {
      const width = (rng() - .5) * 1.25 * height, top = y - height * (.31 + rng() * .67);
      const ox = x + (rng() - .5) * height * .20;
      curve(c, pigment(i % 2 === 0 ? s.stone : s.near, .57 + rng() * .36), .55 + rng() * .77,
        [ox, y], [ox + width * .1, y - height * .52, ox + width, top]);
    }
  }

  function paintFrame(c, s) {
    const {plan, rng} = s;
    const left = plan.arrangement !== 'left-weight' || s.anchor > WIDTH * .31;
    const right = plan.arrangement !== 'right-weight' || s.anchor < WIDTH * .69;
    const forested = /grove|trees|oasis/.test(plan.landmark) || /forest|marsh|grass/.test(plan.terrain);
    const palm = s.accents.has('palms'), pine = s.accents.has('conifer') || plan.terrain === 'ice';
    const framing = plan.arrangement === 'framed';
    for (const direction of [-1, 1]) {
      if (direction < 0 ? !left : !right) continue;
      const boundary = direction < 0 ? 0 : WIDTH;
      const inset = framing ? 28 + rng() * 32 : 9 + rng() * 18;
      const xx = boundary - direction * inset;
      if (forested || palm || pine) {
        const maxHeight = framing ? 272 : 199;
        const base = FLOOR - 20;
        paintTree(c, s, xx, base, maxHeight * (.66 + rng() * .34), palm ? 'palm' : pine ? 'pine' : 'oak', .08, direction);
        if (framing) paintTree(c, s, xx - direction * 75, base - 12, 89 + rng() * 45, pine ? 'pine' : palm ? 'palm' : 'oak', .23, -direction);
      } else if (plan.foreground !== 'sand' && plan.terrain !== 'coast') {
        const rockWidth = framing ? 190 + rng() * 58 : 125 + rng() * 36;
        rockFace(c, s, xx - direction * 24, FLOOR, rockWidth, 57 + rng() * (framing ? 78 : 44), plan.terrain === 'ice' ? 'ice' : 'strata');
        rockFace(c, s, xx - direction * 51, FLOOR, rockWidth * .48, 26 + rng() * 29, 'strata');
      } else if (plan.foreground === 'coral' || s.accents.has('foam')) {
        for (let i = 0; i < 6; i++) coral(c, s, xx - direction * rng() * 42, FLOOR - 1, 7 + rng() * 20, rng() * 7 - 4);
      }
    }
    if (s.accents.has('reeds')) {
      for (let i = 0; i < 32; i++) {
        const side = (i % 3 === 0 ? -1 : 1), x = side < 0 ? rng() * 135 : WIDTH - rng() * 146;
        grassClump(c, s, x, FLOOR - 4 + rng() * 4, 4 + rng() * 16);
      }
    }
    if (s.accents.has('lantern')) {
      for (const direction of [-1, 1]) {
        const px = direction < 0 ? 83 : WIDTH - 87;
        const py = FLOOR - 43 - rng() * 12;
        curve(c, pigment(s.fore, .83), 3, [px - direction * 11, FLOOR], [px - direction * 11, py + 4], [px, py]);
        glow(c, px, py + 3, 24, 22, '#f7cd8e', .53);
        c.fillStyle = '#e4ae64';
        c.fillRect(px - 4, py, 8, 9);
        shape(c, [[px - 7, py], [px, py - 5], [px + 7, py]], s.fore);
      }
    }
  }

  function paintFloor(c, s) {
    const {plan, rng} = s, type = plan.foreground || 'stone';
    const tint = groundTints[type] || groundTints.stone;
    const top = tune(tint, s.stone, .58);
    const face = tune(tint, s.fore, .67);
    const ground = gradient(c, 0, FLOOR - 3, 0, HEIGHT, [
      [0, face], [.37, tune(face, s.fore, .61)], [1, tune(face, '#151c29', .81)]
    ]);
    c.fillStyle = ground;
    c.fillRect(0, FLOOR - 2, WIDTH, HEIGHT - FLOOR + 2);
    if (type === 'wood') {
      for (let i = -1; i < 32; i++) {
        const x = i * 33, width = 29 + rng() * 8, depth = 110 + rng() * 18;
        shape(c, [[x, FLOOR], [x + width, FLOOR], [x + width - 12, FLOOR + depth], [x - 5, FLOOR + depth]],
          tune(face, top, .13 + rng() * .34), pigment(s.fore, .28));
        for (let line = 0; line < 4; line++) {
          const xx = x + 4 + line * 4, yy = FLOOR + rng() * 57;
          curve(c, pigment(s.light, .13), .65, [xx, yy], [xx - 2, Math.min(HEIGHT, yy + 16 + rng() * 32)]);
        }
      }
    } else if (type === 'sand' || type === 'grass') {
      for (let i = 0; i < 5; i++) {
        const y = FLOOR + 7 + i * 16;
        curve(c, pigment(i % 2 === 0 ? top : s.fore, .15 + rng() * .14), 2 + rng() * 3, [-24, y],
          [169, y - 5, 211, y + 6, 409, y - 2], [611, y - 6, 752, y + 7, 978, y + 2]);
      }
      for (let i = 0; i < 63; i++) {
        const x = rng() * WIDTH, y = FLOOR + 4 + rng() * 95, width = 1 + rng() * 6;
        ellipse(c, x, y, width, 1 + rng() * 1.54, pigment(i % 2 === 0 ? s.light : s.fore, .105 + rng() * .16));
      }
      if (type === 'grass') {
        for (let i = 0; i < 49; i++) {
          const x = rng() * WIDTH, y = FLOOR + rng() * 14;
          grassClump(c, s, x, y, 2 + rng() * 8);
        }
      }
    } else {
      let x = -21;
      while (x < WIDTH + 36) {
        const width = 25 + rng() * 64, depth = 18 + rng() * 78;
        const left = x - rng() * 5, right = x + width;
        const kink = left + width * (.29 + rng() * .45);
        const contours = [[left, FLOOR + (rng() - .5) * 5], [right - 5, FLOOR + rng() * 3],
          [right + 5, FLOOR + depth * .24], [right - 11, FLOOR + depth * .85],
          [kink, FLOOR + depth], [left + 7, FLOOR + depth * .76], [left - 4, FLOOR + depth * .42]];
        shape(c, contours, tune(face, top, .18 + rng() * .36), pigment(s.fore, .35), .8);
        shape(c, [contours[0], [kink, FLOOR + 5], [kink + 3, FLOOR + depth * .52], contours[6]],
          pigment(type === 'ice' ? '#d6eef3' : s.light, .10 + rng() * .13));
        shape(c, [[kink, FLOOR + 5], contours[1], contours[2], contours[3], contours[4], [kink + 3, FLOOR + depth * .52]],
          pigment(s.fore, .20 + rng() * .18));
        for (let i = 0; i < 5; i++) {
          const px = left + rng() * width * .73, py = FLOOR + rng() * depth * .79;
          curve(c, pigment(type === 'ice' ? '#b9dbe8' : s.haze, .10 + rng() * .16), .55, [px, py],
            [px + 4 + rng() * 12, py - 1 + rng() * 3], [px + 9 + rng() * 13, py - rng() * 7]);
        }
        x += width + rng() * 8;
      }
    }
    const line = gradient(c, 0, FLOOR - 4, 0, FLOOR + 7, [
      [0, pigment(top, 0)], [.36, pigment(top, .75)], [.55, pigment(s.light, .37)], [1, pigment(top, 0)]
    ]);
    c.fillStyle = line;
    c.fillRect(0, FLOOR - 4, WIDTH, 11);
    for (let i = 0; i < 54; i++) {
      const px = rng() * WIDTH, py = FLOOR + (rng() - .4) * 6, span = 1.6 + rng() * 7;
      curve(c, pigment(i % 3 ? top : s.light, .22 + rng() * .2), .55,
        [px, py], [px + span * .43, py - .8], [px + span, py - rng() * 1.2]);
    }
    if (type === 'coral' || type === 'clay' || plan.weather === 'embers') {
      for (let i = 0; i < 14; i++) {
        const side = i % 2 ? -1 : 1, x = side < 0 ? rng() * 129 : WIDTH - rng() * 129, y = FLOOR + 11 + rng() * 67;
        if (type === 'coral') coral(c, s, x, y, 3 + rng() * 8, side * 2);
        else ellipse(c, x, y, 1 + rng() * 2, .5 + rng() * 1.7, pigment(s.light, .16 + rng() * .24));
      }
    }
  }

  function weatherPoints(s) {
    const rng = s.rng;
    const key = s.plan.weather;
    if (key === 'clear' && !s.accents.has('fireflies')) return [];
    const particles = [];
    const count = key === 'drizzle' || key === 'snow' ? 29 : key === 'mist' ? 8 : 17;
    for (let i = 0; i < count; i++) {
      particles.push({x: rng() * WIDTH, y: rng() * (FLOOR - 12), phase: rng() * TAU, size: .45 + rng() * 1.35, drift: rng()});
    }
    return particles;
  }

  function paintWeather(c, plate, time) {
    const {scene, points} = plate;
    const {plan} = scene;
    if (!points.length) return;
    const snow = plan.weather === 'snow';
    const rain = plan.weather === 'drizzle';
    const embers = plan.weather === 'embers';
    const mist = plan.weather === 'mist';
    const wind = plan.weather === 'wind' || plan.weather === 'salt';
    for (const particle of points) {
      const x = ((particle.x + time * (wind ? 15 : 4) * (particle.drift + 1) + Math.sin(time * .43 + particle.phase) * 8) % WIDTH + WIDTH) % WIDTH;
      const rate = rain ? 112 : snow ? 14 + particle.drift * 10 : embers ? -13 : 4;
      const y = ((particle.y + time * rate) % (FLOOR - 10) + FLOOR - 10) % (FLOOR - 10);
      const pulse = .73 + Math.sin(time * 1.1 + particle.phase) * .27;
      const opacity = (snow ? .40 : rain ? .22 : embers ? .43 : mist ? .14 : .33) * pulse;
      if (rain) curve(c, pigment(scene.haze, opacity), .6, [x, y], [x - 3.5, y + particle.size * 9]);
      else if (mist) ellipse(c, x, y, particle.size * 9.5, .7 + particle.size, pigment(scene.haze, opacity));
      else if (wind) curve(c, pigment(scene.light, opacity), .7, [x, y], [x + particle.size * 8, y - 1.2]);
      else ellipse(c, x, y, particle.size, particle.size * .84, pigment(embers ? '#ffbe75' : scene.light, opacity));
    }
  }

  function paintPlate(c, scene) {
    paintSky(c, scene);
    paintVista(c, scene);
    paintLandmark(c, scene);
    paintFrame(c, scene);
    paintFloor(c, scene);

    const edge = c.createRadialGradient(WIDTH * .50, HEIGHT * .43, 97, WIDTH * .50, HEIGHT * .43, 562);
    edge.addColorStop(0, pigment(scene.fore, 0));
    edge.addColorStop(.7, pigment(scene.fore, 0));
    edge.addColorStop(1, pigment(scene.fore, scene.night ? .38 : .29));
    c.fillStyle = edge;
    c.fillRect(0, 0, WIDTH, HEIGHT);
  }

  function makeCanvas() {
    if (typeof root.OffscreenCanvas === 'function') return new root.OffscreenCanvas(WIDTH, HEIGHT);
    const canvas = root.document?.createElement?.('canvas');
    if (canvas) {
      canvas.width = WIDTH;
      canvas.height = HEIGHT;
    }
    return canvas;
  }

  function getPlate(plan) {
    const cached = plates.get(plan.id);
    if (cached) {
      plates.delete(plan.id);
      plates.set(plan.id, cached);
      return cached;
    }
    const scene = sceneFor(plan);
    const canvas = makeCanvas();
    const context = canvas?.getContext?.('2d');
    if (!context) return null;
    paintPlate(context, scene);
    const entry = {canvas, scene, points: weatherPoints(scene)};
    plates.set(plan.id, entry);
    if (plates.size > CACHE_LIMIT) plates.delete(plates.keys().next().value);
    return entry;
  }

  function draw(c, game, time = 0) {
    if (game?.level?.prototype !== true) return false;
    const plan = MM.EarthScenographyData?.get(game.level.id);
    if (!plan) return false;
    const plate = getPlate(plan);
    if (!plate) return false;
    const settings = game.settings;
    const movement = settings?.effects !== false && !settings?.reducedMotion;
    const passedTime = Number.isFinite(time) && movement ? time : 0;
    c.save();
    c.drawImage(plate.canvas, 0, 0, WIDTH, HEIGHT);
    if (settings?.effects !== false) paintWeather(c, plate, passedTime);
    c.restore();
    return true;
  }

  MM.EarthScenography = {draw};
})(typeof window !== 'undefined' ? window : globalThis);
