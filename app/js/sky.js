/* Paints the scene: a sky coloured by the sun's real height, tonight's moon, and the desert below.
   It is painted once a minute, never in a loop. */
(function () {
  'use strict';
  var W = 1920, H = 1080, HZ = 640, ctx = document.getElementById('scene').getContext('2d', { alpha: false });
  /* sun height: sky top, middle, horizon, far sand, near sand */
  var KEYS = [[-18, '050a1e', '0d1a3f', '1d2f5e', '141f45', '060a18'], [-8, '0d1538', '2c2f63', '7a4a6a', '241f42', '0b0d20'], [-1, '1d2a5c', '6a4474', 'c9683f', '4a2a3f', '150e1e'],
    [9, '1d4f86', '40759f', 'a86f4c', '6a4030', '22150f'], [26, '0f4a82', '2369a0', '3f7fa6', '87552f', '38210f']];
  function rgb(h) { return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  KEYS.forEach(function (k) { for (var i = 1; i < 6; i++) k[i] = rgb(k[i]); });
  function mix(a, b, q) { return [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * q); }); }
  function css(c, a) { return 'rgba(' + c + ',' + (a == null ? 1 : a) + ')'; }
  function palette(alt, dull) {
    var i = 0; while (i < KEYS.length - 2 && alt > KEYS[i + 1][0]) i++;
    var a = KEYS[i], b = KEYS[i + 1], q = Math.max(0, Math.min(1, (alt - a[0]) / (b[0] - a[0]))), out = [];
    for (var j = 1; j < 6; j++) { var c = mix(a[j], b[j], q); out.push(j < 4 && dull ? mix(c, alt < -4 ? [22, 28, 44] : [62, 76, 94], dull) : c); }
    return out;
  }
  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function dune(c1, c2, base, waves) {
    var g = ctx.createLinearGradient(0, base - 30, 0, H); g.addColorStop(0, css(c1)); g.addColorStop(1, css(c2)); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, H); for (var x = 0; x <= W; x += 24) { var y = base; waves.forEach(function (w) { y += w[0] * (1 + Math.sin(x / w[1] + w[2])); }); ctx.lineTo(x, y); } ctx.lineTo(W, H); ctx.fill();
  }
  function palm(x, y, s, col) {
    ctx.strokeStyle = ctx.fillStyle = css(col); ctx.lineCap = 'round'; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10 * s, y - 50 * s, x + 4 * s, y - 104 * s); ctx.stroke();
    var tx = x + 4 * s, ty = y - 104 * s;
    for (var i = 0; i < 9; i++) { var a = Math.PI * (1.12 - i * 0.155), dx = Math.cos(a), up = 26 * Math.sin(Math.max(0, a)) * s; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + dx * 34 * s, ty - up - 16 * s, tx + dx * 60 * s, ty - up * 0.6 + 24 * s); ctx.quadraticCurveTo(tx + dx * 30 * s, ty - up - 2 * s, tx, ty); ctx.fill(); }
  }
  /* A small Najdi-style family home: stepped rooflines, triangle vents, lamps that come on at dusk. */
  function house(x, w, h, col, lamp) {
    var y = HZ + 14 - h, i; ctx.fillStyle = css(col); ctx.fillRect(x, y, w, h + 10);
    for (i = 0; i < w - 6; i += 18) { ctx.beginPath(); ctx.moveTo(x + i, y); ctx.lineTo(x + i + 8, y - 13); ctx.lineTo(x + i + 16, y); ctx.fill(); }
    ctx.fillStyle = lamp > 0 ? 'rgba(255,196,104,' + lamp + ')' : 'rgba(0,0,0,.3)';
    for (i = 16; i < w - 18; i += 30) { ctx.beginPath(); ctx.moveTo(x + i, y + 30); ctx.lineTo(x + i + 6, y + 18); ctx.lineTo(x + i + 12, y + 30); ctx.fill(); if (h > 70) ctx.fillRect(x + i, y + 46, 12, 18); }
  }
  function moon(day, min, x, y, r, a) {
    var ph = ((day + 2440587.5 + (min / 60 - 3) / 24 - 2451550.1) / 29.530588853) % 1, wax = ph < 0.5, k = Math.cos(2 * Math.PI * ph);
    ctx.save(); ctx.globalAlpha = a; var g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 3.4); g.addColorStop(0, 'rgba(214,226,255,' + 0.3 * (1 - k) / 2 + ')'); g.addColorStop(1, 'rgba(214,226,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
    ctx.translate(x, y); ctx.rotate(-0.5); ctx.fillStyle = 'rgba(150,165,205,.16)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.scale(wax ? 1 : -1, 1); ctx.fillStyle = '#f3eedd'; ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); ctx.ellipse(0, 0, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0); ctx.fill();
    ctx.clip(); ctx.fillStyle = 'rgba(130,130,140,.22)'; [[-.3, -.3, .26], [.25, -.1, .2], [-.1, .35, .22], [.4, .4, .12], [.1, -.6, .12]].forEach(function (c) { var s = ctx.createRadialGradient(c[0] * r, c[1] * r, 0, c[0] * r, c[1] * r, c[2] * r * 1.7); s.addColorStop(0, 'rgba(110,112,128,.5)'); s.addColorStop(1, 'rgba(110,112,128,0)'); ctx.fillStyle = s; ctx.fillRect(-r, -r, 2 * r, 2 * r); });
    ctx.restore();
  }
  /* the same moon on a canvas of its own */
  function moonOn(c, day, min) { var was = ctx; ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height); moon(day, min, c.width / 2, c.height / 2, c.width * 0.14, 1); ctx = was; }
  function scene(o) {
    var alt = function (m) { return Prayer.altitude(o.day, m, o.lat, o.lng, 3); }, peak = alt(o.P[2]), now = alt(o.min), x0 = 262, x1 = 1658;
    function lx(m) { return m < o.P[0] ? 88 + (x0 - 88) * m / o.P[0] : m > o.P[5] ? x1 + (1832 - x1) * (m - o.P[5]) / (1440 - o.P[5]) : x0 + (x1 - x0) * (m - o.P[0]) / (o.P[5] - o.P[0]); }
    function ly(a) { return a >= 0 ? HZ - 95 * Math.pow(a / peak, 0.65) : HZ + 42 * (1 - Math.exp(a / 12)); }
    var dull = { cloud: 0.5, rain: 0.7, storm: 0.75, fog: 0.55, snow: 0.5 }[o.sky] || 0, C = palette(now, dull), lamp = Math.max(0, Math.min(1, (4 - now) / 6));
    var g = ctx.createLinearGradient(0, 0, 0, HZ + 10); g.addColorStop(0, css(C[0])); g.addColorStop(0.55, css(C[1])); g.addColorStop(1, css(C[2]));
    var bg = choose(o.bg, now), real = null; clean = !!o.clean;
    sunNow = now; var set = null;
    if (bg !== 'desert') { set = layersFor(bg, now); if (set.bad) set = null; else if (!set.ok) set = shownSet; real = set ? set.bg : bg !== 'desert' && layersFor(bg, now).bad ? null : 'wait'; }
    var shown = real || 'desert'; if (last && shown !== last && shown !== 'wait') fadeFrom(); if (shown !== 'wait') last = shown;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (real && real !== 'wait') drawPhoto(set, now, dull);
    if (!o.own && now < 0 && dull < 0.6 && (!real || real !== 'wait' && PHOTOS[real] && PHOTOS[real].moon)) moon(o.day, o.min, o.rtl ? 1318 : 602, 330, 46, Math.min(1, -now / 8) * (dull ? 0.5 : 1));
    if (o.rtl) ctx.setTransform(-1, 0, 0, 1, W, 0);
    if (!real) { if (now > -14 && now < 12 && !dull) { var sx = lx(o.min), w = 1 - Math.abs(now + 1) / 13; g = ctx.createRadialGradient(sx, HZ, 0, sx, HZ, 620); g.addColorStop(0, 'rgba(255,150,80,' + 0.55 * w + ')'); g.addColorStop(1, 'rgba(255,120,80,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, HZ + 20); }
    var ink = mix(C[3], C[4], 0.55);
    house(1640, 74, 62, mix(ink, C[2], 0.18), lamp * 0.7); house(1700, 118, 92, ink, lamp); house(1806, 70, 56, mix(ink, C[2], 0.12), lamp * 0.8);
    palm(1614, HZ + 14, 0.72, ink); palm(108, HZ + 16, 1, ink); palm(172, HZ + 14, 0.74, ink); palm(60, HZ + 14, 0.6, ink);
    dune(C[3], mix(C[3], C[4], 0.6), HZ, [[4, 260, 1], [2.5, 97, 3]]);
    dune(mix(C[3], C[4], 0.45), mix(C[3], C[4], 0.85), 740, [[22, 330, 4], [6, 140, 0]]);
    dune(mix(C[3], C[4], 0.72), C[4], 850, [[26, 410, 1.6], [9, 170, 2]]);
    }
    return { sun: { x: Math.round(o.rtl ? W - lx(o.min) : lx(o.min)), y: Math.round(ly(now)), show: Math.max(0, Math.min(1, (now + 5) / 3)) }, bg: real === 'wait' ? '' : shown };
  }
  /* ---- real photos ----
     light: when the photo was taken. tone: colours multiplied in (top, bottom) so white text stays readable.
     fixed: the image already has its own baked-in lighting, so don't re-darken it by time of day. */
  /* Every photo ships as three lit copies (-day, -dusk, -night); the sun's real height picks and blends them.
     moon: there is open sky where the moon is drawn. */
  var PHOTOS = { skyline: { lit: 1, moon: 1 }, sunset: { lit: 1, moon: 1 }, turaif: { lit: 1, moon: 1 }, dunes: { lit: 1, moon: 1 }, 'kingdom-night': { lit: 1, moon: 1 }, 'kafd-plaza': { lit: 1 }, najdi: { lit: 1 }, mine: { moon: 0 }, 'lay-arch': { raw: 1 }, 'lay-window': { raw: 1 }, 'lay-skyline': { raw: 1 } };   /* raw: a finished night scene, shown as it is */
  var TONE = { day: [[196, 206, 222], [214, 216, 220]], dusk: [[194, 188, 204], [206, 204, 210]], night: [[232, 234, 246], [236, 236, 244]] };
  function phases(alt) {
    function m(a, b) { return Math.max(0, Math.min(1, (alt - a) / (b - a))); }
    if (alt <= -10) return [['night', 1]]; if (alt < -4) return [['night', 1], ['dusk', m(-10, -4)]];
    if (alt <= 3) return [['dusk', 1]]; if (alt < 12) return [['dusk', 1], ['day', m(3, 12)]]; return [['day', 1]];
  }
  /* the pictures needed for this scene now; ok only when all have loaded */
  function layersFor(bg, alt) {
    var ls = (PHOTOS[bg] && PHOTOS[bg].lit ? phases(alt) : [['', 1]]).map(function (p) { return { key: bg + (p[0] ? '-' + p[0] : ''), ph: p[0], a: p[1] }; });
    ls.forEach(function (l) { l.p = photo(l.key); });
    return { bg: bg, ls: ls, ok: ls.every(function (l) { return l.p.ok; }), bad: ls.some(function (l) { return l.p.bad; }) };
  }
  var shownSet = null, sunNow = 0, clean = false;
  var cache = {}, last = null, onReady = null;
  function photo(name) {
    var p = cache[name];
    if (!p) { p = cache[name] = { ok: false, bad: false, img: new Image() }; p.img.onload = function () { p.ok = true; if (onReady) onReady(); }; p.img.onerror = function () { p.bad = true; if (onReady) onReady(); }; p.img.src = (window.PREVIEW_PHOTOS || {})[name] || (window.Boot ? Boot.url('photos/' + name + '.jpg') : 'photos/' + name + '.jpg'); }
    return p;
  }
  function choose(bg, alt) { return bg !== 'auto' ? bg : alt < -5 ? 'kingdom-night' : alt < 9 ? 'dunes' : 'turaif'; }
  function fadeFrom() { var f = document.getElementById('fade'); f.getContext('2d').drawImage(ctx.canvas, 0, 0); f.style.transition = 'none'; f.style.opacity = 1; f.offsetWidth; f.style.transition = 'opacity .7s'; f.style.opacity = 0; }
  function grad(y0, y1, a, b) { var g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function drawPhoto(set, now, dull) {
    var top = [255, 255, 255], bot = [255, 255, 255];
    set.ls.forEach(function (l, i) {
      var im = l.p.img, s = Math.max(W / im.width, H / im.height); ctx.globalAlpha = l.a; ctx.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s);
      var T = TONE[l.ph], n = Math.max(0, Math.min(1, -now / 8)); if (!T) T = [mix([138, 147, 164], [62, 74, 128], n), mix([160, 164, 172], [62, 74, 128], n)];
      top = i ? mix(top, T[0], l.a) : T[0]; bot = i ? mix(bot, T[1], l.a) : T[1];
    });
    ctx.globalAlpha = 1;
    if (shownSet !== set) { shownSet = set; var keep = {}; set.ls.forEach(function (l) { keep[l.key] = 1; }); Object.keys(cache).forEach(function (c) { if (!keep[c] && c !== 'mine' && cache[c].ok) delete cache[c]; }); }   /* decoded photos are big: hold only what is on screen */
    if (PHOTOS[set.bg] && PHOTOS[set.bg].raw) return;
    if (clean) { top = mix(top, [255, 255, 255], 0.65); bot = mix(bot, [255, 255, 255], 0.65); }
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = grad(0, HZ, css(mix(top, [110, 118, 130], dull * 0.6)), css(mix(bot, [120, 126, 136], dull * 0.6))); ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    if (clean) { var dl = Math.max(0, Math.min(1, (now - 1) / 9)); ctx.fillStyle = 'rgba(16,14,40,' + (0.06 + 0.2 * dl) + ')'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = grad(0, 460, 'rgba(12,10,36,.26)', 'rgba(12,10,36,0)'); ctx.fillRect(0, 0, W, 460); return; }   /* Widgets: leave the photo as clear as white text allows */
    var sh = 1 - 0.45 * Math.max(0, Math.min(1, (now - 3) / 9));   /* lighter text shading by day, so daylight looks like daylight */
    ctx.globalAlpha = sh;
    ctx.fillStyle = grad(0, 420, 'rgba(4,8,22,.32)', 'rgba(4,8,22,0)'); ctx.fillRect(0, 0, W, 420);
    ctx.fillStyle = grad(600, 860, 'rgba(4,7,18,0)', 'rgba(4,7,18,.6)'); ctx.fillRect(0, 600, W, 260); ctx.fillStyle = 'rgba(4,7,18,.6)'; ctx.fillRect(0, 860, W, 220);
    ctx.save(); ctx.translate(960, 400); ctx.scale(1, 0.36); var g = ctx.createRadialGradient(0, 0, 0, 0, 0, 520); g.addColorStop(0, 'rgba(4,7,18,.5)'); g.addColorStop(0.5, 'rgba(4,7,18,.26)'); g.addColorStop(1, 'rgba(4,7,18,0)'); ctx.fillStyle = g; ctx.fillRect(-520, -520, 1040, 1040); ctx.restore();
    ctx.globalAlpha = 1;
  }
  function layers() {
    var r = seeded(7), c, i, x, y, s;
    [['s1', 420], ['s2', 260]].forEach(function (l) {
      c = document.getElementById(l[0]).getContext('2d');
      for (i = 0; i < l[1]; i++) {
        x = r() * W; y = r() * 610; if (i % 2) y = Math.max(0, Math.min(610, 560 - x * 0.27 + (r() + r() - 1) * 150));      /* a denser band, like the Milky Way */
        if (Math.abs(Math.abs(x - 960) - 358) < 60 && Math.abs(y - 330) < 60 || y > 520 && (x > 1590 || x < 250)) continue;
        s = r() < 0.06 ? 2.2 : 0.6 + r() * 0.9; c.globalAlpha = 0.35 + r() * 0.65; c.fillStyle = ['#fff', '#dfe8ff', '#ffeccd'][i % 3]; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill();
      }
    });
    c = document.getElementById('clouds').getContext('2d');
    for (i = 0; i < 90; i++) { x = r() * 480; y = 20 + r() * 110; s = 14 + r() * 34; [0, 480, -480].forEach(function (d) { var g = c.createRadialGradient(x + d, y, 0, x + d, y, s); g.addColorStop(0, 'rgba(226,232,244,.16)'); g.addColorStop(1, 'rgba(226,232,244,0)'); c.fillStyle = g; c.fillRect(x + d - s, y - s, s * 2, s * 2); }); }
    var t = document.createElement('canvas'); t.width = t.height = 300; c = t.getContext('2d'); c.strokeStyle = 'rgba(205,222,255,.26)'; c.lineWidth = 2;
    for (i = 0; i < 26; i++) { x = r() * 300; y = r() * 300; [[0, 0], [0, 300], [0, -300], [300, 0], [-300, 0]].forEach(function (d) { c.beginPath(); c.moveTo(x + d[0], y + d[1]); c.lineTo(x + d[0] - 6, y + d[1] + 30); c.stroke(); }); }
    document.getElementById('rain').style.backgroundImage = 'url(' + t.toDataURL() + ')';
  }
  /* ---- ambient motion over photos (one throttled ~20fps loop on a half-res overlay) ----
     Drift is CSS (GPU). Here we draw the lighter-than-air layers: window twinkle sampled from
     the photo itself, car-light streaks, floating dust, a light-bloom breath, faint stars, a
     slow aircraft and the odd shooting star. Night effects only run on night/dusk scenes. */
  var FW = 960, FH = 540, fxEl, fxX, fxRAF = 0, fxLast = 0, fxT0 = 0, fxPause = false;
  var fxLvl = 0, fxBg = null, fxProf = null, fxPts = [], fxDust = [], fxStars = [], fxBirds = [];
  /* per-photo profile: which effects suit the scene. cars:[topFrac,botFrac] marks the road band. */
  var MO = {
    'kingdom-night': { twk: 1, cars: [0.60, 0.80], bloom: 1, dust: 1, sky: 0.8, air: 1, meteor: 1, sat: 1, birds: 0.7 },
    dunes: { twk: 0.9, bloom: 0.6, dust: 1, sky: 0.9, air: 1, meteor: 1, sat: 0.8, birds: 0.7 },
    skyline: { twk: 1, cars: [0.66, 0.82], bloom: 0.9, dust: 1, sky: 0.9, air: 1, meteor: 1, sat: 1, birds: 0.7 },
    'kafd-plaza': { twk: 1, bloom: 0.6, dust: 1, sky: 0, birds: 0.4 },
    najdi: { twk: 0.5, bloom: 0.4, dust: 1.6 },                      /* an interior: light and dust only */
    sunset: { twk: 1, bloom: 0.7, dust: 1, sky: 0.7, meteor: 0.8, air: 0.8, sat: 0.7, birds: 0.7 },
    turaif: { twk: 0.6, bloom: 0.4, dust: 0.9, sky: 0.9, air: 0.6, birds: 0.9, meteor: 0.7 },
    'lay-arch': { twk: 1, dust: 0.6 }, 'lay-window': { twk: 1, dust: 0.6 }, 'lay-skyline': { twk: 1, dust: 0.6 },
    mine: { twk: 0.4, bloom: 0.3, dust: 0.8 } };
  function fxProfile(bg) { return MO[bg] || { twk: 0.4, bloom: 0.4, dust: 0.8, birds: 0.5, air: 0.4 }; }
  function buildPoints(name) {
    if (!shownSet || shownSet.bg !== name) return [];
    var im = shownSet.ls[0].p.img, t = document.createElement('canvas'); t.width = 192; t.height = 108; var c = t.getContext('2d');
    var s = Math.max(192 / im.width, 108 / im.height); c.drawImage(im, (192 - im.width * s) / 2, (108 - im.height * s) / 2, im.width * s, im.height * s);
    var d; try { d = c.getImageData(0, 0, 192, 108).data; } catch (e) { return []; }
    var out = [], r = seeded(1337);
    for (var y = 0; y < 108; y++) for (var x = 0; x < 192; x++) {
      var i = (y * 192 + x) * 4, R = d[i], G = d[i + 1], B = d[i + 2];
      if (R + G + B > 420 && R > 140 && R >= B - 12 && r() < 0.5) {
        var px = x / 192 * FW, py = y / 108 * FH;
        if (py < 150 && Math.abs(px - 480) < 210) continue; if (py > 498) continue;
        out.push([px, py, 0.35 + r() * 0.6, r() * 6.28, 1 + r() * 2.4]);
      }
    }
    if (out.length > 170) { for (var k = out.length - 1; k > 0; k--) { var j = r() * (k + 1) | 0, tm = out[k]; out[k] = out[j]; out[j] = tm; } out = out.slice(0, 170); }
    return out;
  }
  function buildDust() { var r = seeded(55), a = []; for (var i = 0; i < 32; i++) a.push([r() * FW, r() * FH, r() * 6.28, 3 + r() * 5, 4 + r() * 12, 0.3 + r() * 0.6]); return a; }
  function buildStars() { var r = seeded(91), a = []; for (var i = 0; i < 84; i++) a.push([r() * FW, r() * (FH * 0.34), 1.2 + r() * 2.4, r() * 6.28, 0.4 + r() * 0.7]); return a; }
  /* birds: [startFrac, yFrac, period(s), phase, wingSpan, flapSpeed] — dark V silhouettes gliding across the sky */
  function buildBirds() { var r = seeded(77), a = []; for (var i = 0; i < 5; i++) a.push([r(), 0.08 + r() * 0.24, 30 + r() * 26, r() * 6.28, 4 + r() * 4, 6 + r() * 4]); return a; }
  /* streaks are pre-baked into tiny sprites and the bloom gradient is cached, so no frame
     ever builds a gradient — the TV's weak chip only has to blit and fill flat rects. */
  var carSpr = [null, null], meteorSpr = null, bloomGrad = null, sprOK = false;
  function buildSprites() {
    var w = 56, h = 3, dir, c, g, lg;
    for (dir = 0; dir < 2; dir++) {
      c = document.createElement('canvas'); c.width = w; c.height = h; g = c.getContext('2d'); lg = g.createLinearGradient(0, 0, w, 0);
      if (dir === 0) { lg.addColorStop(0, 'rgba(255,240,210,0)'); lg.addColorStop(1, 'rgba(255,240,210,0.6)'); }
      else { lg.addColorStop(0, 'rgba(255,214,184,0.55)'); lg.addColorStop(1, 'rgba(255,214,184,0)'); }
      g.fillStyle = lg; g.fillRect(0, 0, w, h); carSpr[dir] = c;
    }
    var mc = document.createElement('canvas'); mc.width = 96; mc.height = 50; var m = mc.getContext('2d');
    var ml = m.createLinearGradient(0, 0, 96, 50); ml.addColorStop(0, 'rgba(255,255,255,0)'); ml.addColorStop(1, 'rgba(255,255,255,0.95)');
    m.strokeStyle = ml; m.lineWidth = 1.4; m.beginPath(); m.moveTo(0, 0); m.lineTo(96, 50); m.stroke(); meteorSpr = mc; sprOK = true;
  }
  function fxFrame(ts) {
    fxRAF = requestAnimationFrame(fxFrame);
    if (fxPause || !fxX) return;
    if (ts - fxLast < 33) return; fxLast = ts; if (!fxT0) fxT0 = ts;
    var x = fxX, L = fxLvl, P = fxProf, t = (ts - fxT0) / 1000, i;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, FW, FH);
    if (!P || L < 1) return;
    var nite = Math.max(0, Math.min(1, (2 - sunNow) / 8)), light = Math.max(0, Math.min(1, (sunNow + 2) / 6));   /* birds by day; stars, lamps and headlights by night */
    x.globalCompositeOperation = 'lighter';
    if (P.dust) { x.fillStyle = '#ffe0b4'; for (i = 0; i < fxDust.length; i++) { var g = fxDust[i]; var yy = ((g[1] - t * g[3]) % (FH + 20) + FH + 20) % (FH + 20) - 10; var xx = g[0] + Math.sin(t * 0.4 + g[2]) * g[4]; var a = (0.08 + 0.08 * Math.sin(t * 1.2 + g[2])) * g[5] * P.dust; if (a > 0) { x.globalAlpha = a; x.fillRect(xx, yy, 1.4, 1.4); } } }
    if (P.twk && nite) { var tw = P.twk * nite * (L < 2 ? 0.6 : 1); x.fillStyle = '#ffd096'; for (i = 0; i < fxPts.length; i++) { var p = fxPts[i]; var a2 = (0.07 + 0.08 * Math.sin(t * p[4] + p[3])) * p[2] * tw; if (a2 > 0) { x.globalAlpha = a2; x.fillRect(p[0], p[1], 1.5, 1.5); } } }
    if (P.birds && light) {                                        /* dark silhouettes need source-over, not lighter */
      x.globalCompositeOperation = 'source-over'; x.strokeStyle = 'rgba(28,32,44,.55)'; x.lineWidth = 1.6; x.lineCap = 'round';
      for (i = 0; i < fxBirds.length; i++) { var bd = fxBirds[i], bph = ((t / bd[2]) + bd[0]) % 1, bx = -30 + bph * (FW + 60), by = bd[1] * FH + Math.sin(t * 0.3 + bd[3]) * 10, fl = Math.sin(t * bd[5] + bd[3]), wg = bd[4] * (0.7 + 0.3 * Math.abs(fl)), dp = fl > 0 ? 2 : 4; x.globalAlpha = 0.8 * P.birds * light; x.beginPath(); x.moveTo(bx - wg, by + dp); x.lineTo(bx, by); x.lineTo(bx + wg, by + dp); x.stroke(); }
      x.globalCompositeOperation = 'lighter';
    }
    if (L < 2) return;                                   /* Subtle = dust + twinkle + birds only */
    if (P.sky && nite) { x.fillStyle = '#eaf0ff'; for (i = 0; i < fxStars.length; i++) { var sd = fxStars[i]; var a3 = (0.16 + 0.22 * Math.sin(t * sd[2] + sd[3])) * sd[4] * P.sky * nite; if (a3 > 0) { x.globalAlpha = a3; x.fillRect(sd[0], sd[1], 1.2, 1.2); } } }
    if (P.bloom && bloomGrad && nite) { x.globalAlpha = (0.04 + 0.03 * Math.sin(t * 0.8)) * P.bloom * nite; x.fillStyle = bloomGrad; x.fillRect(0, FH * 0.52, FW, FH * 0.3); }
    if (P.cars && sprOK && nite) { var y0 = P.cars[0] * FH, y1 = P.cars[1] * FH, L5 = [[0, 1, 5.2], [0.35, 1, 6.0], [0.7, 1, 5.6], [0.2, 0, 6.4], [0.6, 0, 5.8]]; x.globalAlpha = 0.9 * nite; for (i = 0; i < L5.length; i++) { var ln = L5[i], per = ln[2], ph = ((t / per) + ln[0]) % 1, pos = ln[1] ? -56 + ph * (FW + 112) : FW + 56 - ph * (FW + 112), yc = y0 + (y1 - y0) * ((i + 0.5) / L5.length); x.drawImage(carSpr[ln[1] ? 0 : 1], pos, yc); } }
    if (P.air) { var pr = 18, ap = (t % pr) / pr; if (ap < 0.86) { var axp = -20 + ap * (FW + 40), ayp = 46 - Math.sin(ap * 3.14) * 4; x.globalAlpha = 0.9; x.fillStyle = '#fff'; x.fillRect(axp, ayp, 1.6, 1.6); if (Math.sin(t * 6.28) > 0.4) { x.fillStyle = '#ff6a6a'; x.fillRect(axp - 3, ayp, 1.6, 1.6); } } }
    if (P.meteor && sprOK && nite > 0.6) { var mp = 8, mh = t % mp; if (mh < 0.8) { var kk = mh / 0.8, sd2 = (t / mp) | 0, mx = 120 + sd2 * 163 % 480, my = 20, hx = mx + kk * 150, hy = my + kk * 75; x.globalAlpha = 0.9 * (1 - kk); x.drawImage(meteorSpr, hx - 96, hy - 50); } }
    if (P.sat && nite > 0.6) { var sp = 42, sap = (t % sp) / sp; if (sap < 0.92) { var sxp = FW + 20 - sap * (FW + 40), syp = 26 + sap * 22; x.globalAlpha = (0.5 + 0.3 * Math.sin(t * 3)) * P.sat; x.fillStyle = '#dfe8ff'; x.fillRect(sxp, syp, 1.6, 1.6); } }
  }
  function motion(o) {
    if (!fxEl) { fxEl = document.getElementById('fx'); if (fxEl) fxX = fxEl.getContext('2d'); fxDust = buildDust(); fxStars = buildStars(); fxBirds = buildBirds(); if (fxX) { buildSprites(); bloomGrad = fxX.createLinearGradient(0, FH * 0.52, 0, FH * 0.82); bloomGrad.addColorStop(0, 'rgba(255,200,140,0)'); bloomGrad.addColorStop(1, 'rgba(255,190,130,0.5)'); } }
    if (!fxX) return;
    fxLvl = o.level; fxProf = fxProfile(o.bg); fxPause = false;
    var pk = o.bg + (shownSet ? shownSet.ls[0].key : ''); if (pk !== fxBg || (fxProf.twk && !fxPts.length)) { fxBg = pk; fxPts = fxProf.twk ? buildPoints(o.bg) : []; }
    if (!fxRAF) fxRAF = requestAnimationFrame(fxFrame);
  }
  function motionOff() { fxLvl = 0; fxBg = null; if (fxX) { fxX.setTransform(1, 0, 0, 1, 0, 0); fxX.clearRect(0, 0, FW, FH); } if (fxRAF) { cancelAnimationFrame(fxRAF); fxRAF = 0; } }
  function motionPause(b) { fxPause = !!b; }

  window.Sky = { scene: scene, moonOn: moonOn, layers: layers, photo: photo, motion: motion, motionOff: motionOff, motionPause: motionPause, ready: function (f) { onReady = f; } };
})();
