/* Break Home — starter and updater. This file is part of the installed package and is never replaced by an update, so it can always
   fetch a repair. A TV does not let an app install packages; instead the app's contents (one code file, plus any new pictures or
   sounds) are downloaded from GitHub, checked against their SHA-256, kept on the TV and started in place of the packaged ones.
   window.BASE (js/base.js, written by the build): { v, ed: 't5' | 't3', assets: { path: sha }, code: { v, html, css, js: [[name, text]] } } */
(function () {
  'use strict';
  var ROOT = 'https://raw.githubusercontent.com/mohamed-break/BreakHome/main/', SHELL = 1, HOUR = 3600000;
  var B = window.BASE, live = null, trial = false, isReady = false, busy = null, lastKey = 0, urls = {}, checking = false, state = 'idle', waiting = null, tell = null;
  function get(k) { try { return JSON.parse(localStorage.getItem('bh.' + k)); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem('bh.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function del(k) { try { localStorage.removeItem('bh.' + k); } catch (e) {} }
  function newer(a, b) { a = String(a).split('.'); b = String(b).split('.'); for (var i = 0; i < 3; i++) if (+a[i] !== +b[i]) return +a[i] > +b[i]; return false; }
  var opt = get('opt') || {}; if (['hourly', 'nightly', 'off'].indexOf(opt.mode) < 0) opt.mode = 'nightly';
  function save() { put('opt', opt); if (window.HomeKey) try { HomeKey.diag('upd', { shell: B.v, live: v(), ed: B.ed, mode: opt.mode, state: state, last: opt.last, result: opt.result, bad: opt.bad, err: opt.err }); } catch (e) {} }
  function v() { return live ? live.v : B.v; }

  /* ---- SHA-256 of a byte array (crypto.subtle is missing on older TVs) ---- */
  var K = [], H0 = [];
  (function () { var n = 2, c = 0, i, p; function f(x) { return (x - Math.floor(x)) * 4294967296 | 0; } while (c < 64) { p = true; for (i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (c < 8) H0[c] = f(Math.pow(n, 1 / 2)); K[c++] = f(Math.pow(n, 1 / 3)); } n++; } })();
  function sha(u) {
    var n = u.length, h = H0.slice(), w = new Int32Array(64), len = ((n + 8 >> 6) + 1) << 6, m = new Uint8Array(len), i, j, a, b, c, d, e, f, g, k, t1, t2, x, y;
    m.set(u); m[n] = 128; new DataView(m.buffer).setUint32(len - 4, n * 8 >>> 0); new DataView(m.buffer).setUint32(len - 8, Math.floor(n / 536870912));
    for (i = 0; i < len; i += 64) {
      for (j = 0; j < 16; j++) w[j] = m[i + j * 4] << 24 | m[i + j * 4 + 1] << 16 | m[i + j * 4 + 2] << 8 | m[i + j * 4 + 3];
      for (; j < 64; j++) { x = w[j - 15]; y = w[j - 2]; w[j] = w[j - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + w[j - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10) | 0; }
      a = h[0]; b = h[1]; c = h[2]; d = h[3]; e = h[4]; f = h[5]; g = h[6]; k = h[7];
      for (j = 0; j < 64; j++) {
        t1 = k + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + K[j] + w[j] | 0;
        t2 = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c) | 0;
        k = g; g = f; f = e; e = d + t1 | 0; d = c; c = b; b = a; a = t1 + t2 | 0;
      }
      h[0] = h[0] + a | 0; h[1] = h[1] + b | 0; h[2] = h[2] + c | 0; h[3] = h[3] + d | 0; h[4] = h[4] + e | 0; h[5] = h[5] + f | 0; h[6] = h[6] + g | 0; h[7] = h[7] + k | 0;
    }
    return h.map(function (q) { return ('0000000' + (q >>> 0).toString(16)).slice(-8); }).join('');
  }
  function text(u) { return new TextDecoder('utf-8').decode(u); }

  /* ---- new pictures and sounds live in a small database, by their SHA-256 ---- */
  function db(cb) { var done = false; function end(d) { if (!done) { done = true; cb(d); } } setTimeout(function () { end(null); }, 3000); try { var r = indexedDB.open('breakhome', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f'); }; r.onsuccess = function () { end(r.result); }; r.onerror = function () { end(null); }; } catch (e) { end(null); } }
  function extra(assets) { return Object.keys(assets || {}).filter(function (p) { return B.assets[p] !== assets[p]; }); }
  function type(p) { return { jpg: 'image/jpeg', png: 'image/png', wav: 'audio/wav', mp3: 'audio/mpeg', woff2: 'font/woff2' }[p.split('.').pop()] || ''; }
  function openAssets(assets, cb) {                                           /* cb(true) when every changed file is there */
    var l = extra(assets); if (!l.length) return cb(true);
    db(function (d) { if (!d) return cb(false); var left = l.length, all = true, s = d.transaction('f').objectStore('f'); l.forEach(function (p) { var r = s.get(assets[p]); r.onsuccess = r.onerror = function () { if (r.result) urls[p] = URL.createObjectURL(new Blob([r.result], { type: type(p) })); else all = false; if (!--left) cb(all); }; }); });
  }

  /* ---- start ---- */
  function choose() {
    var u = get('live'); if (!u) return;
    if (!newer(u.v, B.v)) { del('live'); del('code'); return; }               /* a newer package was installed by hand */
    if (!u.ok) { u.tries = (u.tries || 0) + 1; if (u.tries > 2) return reject('did not start'); put('live', u); trial = true; }
    var c = get('code'); if (!c || c.v !== u.v) { del('live'); del('code'); trial = false; return; }
    live = { v: u.v, code: c, assets: u.assets };
  }
  function reject(why) {
    var u = get('live') || {}; opt.bad = (opt.bad || []).concat(u.v).slice(-5); opt.err = u.v + ': ' + why; opt.told = null; put('opt', opt);
    var o = get('old'), c = get('oldcode'); del('old'); del('oldcode');
    if (o && c && o.v === c.v && newer(o.v, B.v)) { put('live', o); put('code', c); live = null; trial = false; choose(); } else { del('live'); del('code'); live = null; trial = false; }
  }
  function fail(why) { if (isReady) return; if (live) { reject(why); location.reload(); } }
  function style(css) { var s = document.createElement('style'); s.textContent = css.replace(/url\((?:\.\.\/)?([^)]+)\)/g, function (m, p) { return p.charAt(0) === '#' || /^data:/.test(p) ? m : 'url(' + (urls[p] || p) + ')'; }); document.head.appendChild(s); }
  function exec(c) {
    style(c.css); if (c.html !== B.code.html) document.getElementById('root').innerHTML = c.html;
    var err = null; function on(e) { if (!err) err = (e.message || 'error') + ' ' + (e.lineno || ''); } window.addEventListener('error', on);
    c.js.forEach(function (f) { if (err && live) return; var s = document.createElement('script'); s.textContent = f[1] + '\n//# sourceURL=' + f[0]; document.body.appendChild(s); });
    window.removeEventListener('error', on);
    if (live && !isReady) fail(err || 'no start signal');
  }
  function run() {
    var c = live ? live.code : B.code; if (!live) return exec(c);
    openAssets(live.assets, function (all) { if (!all) { reject('files missing'); return location.reload(); } exec(c); });
  }

  /* ---- check, download, switch ---- */
  function load(url, bin, ok, bad) { var x = new XMLHttpRequest(), end = false; function no(m) { if (!end) { end = true; bad(m); } } x.open('GET', url); x.responseType = 'arraybuffer'; x.timeout = bin ? 120000 : 20000; x.onload = function () { if (end) return; if (x.status !== 200 || !x.response) return no('HTTP ' + x.status); end = true; ok(new Uint8Array(x.response)); }; x.onerror = function () { no('offline'); }; x.ontimeout = function () { no('timeout'); }; x.send(); }
  function finish(st, res, cb) { checking = false; state = st; opt.result = res; if (res !== 'offline') opt.last = Date.now(); opt.tried = Date.now(); save(); if (tell) tell(st); if (cb) cb(st); }
  function check(manual, cb) {
    if (checking) return; checking = true; state = 'checking'; if (tell) tell(state);
    load(ROOT + 'release/version.json?t=' + Math.floor(Date.now() / 60000), false, function (u) {
      var m = null, e; try { m = JSON.parse(text(u)); e = m.ed[B.ed]; } catch (x) {} if (!e || !/^\d+\.\d+\.\d+$/.test(m.v)) return finish('error', 'bad list', cb);
      opt.found = null;
      if (!newer(m.v, v())) return finish('latest', 'latest', cb);
      if (m.shell > SHELL) { opt.found = { v: m.v, hand: true }; return finish('hand', 'needs install ' + m.v, cb); }
      if (!manual && (opt.bad || []).indexOf(m.v) >= 0) return finish('latest', 'skipped ' + m.v, cb);
      state = 'loading'; if (tell) tell(state, m.v);
      files(m, e, function (code) {
        var c = null; try { c = JSON.parse(text(code)); } catch (x) {} if (!c || c.v !== m.v || !c.js || !c.css || !c.html) return finish('error', 'bad file', cb);
        var was = get('live'), wasCode = get('code'); if (was && was.ok && wasCode) { put('old', was); if (!put('oldcode', wasCode)) del('old'); }
        del('live'); if (!put('code', c) || !put('live', { v: m.v, assets: e.assets, notes: m.notes })) { del('live'); del('code'); return finish('error', 'no room', cb); }
        opt.bad = (opt.bad || []).filter(function (b) { return b !== m.v; }); opt.found = { v: m.v }; opt.from = v(); waiting = m.v; tidy([e.assets, was && was.assets]); finish('ready', 'downloaded ' + m.v, cb); if (manual) swap(true);
      }, function (why) { finish(why === 'offline' || why === 'timeout' ? 'offline' : 'error', why, cb); });
    }, function (why) { finish('offline', 'offline', cb); });
  }
  function files(m, e, ok, bad) {
    load(ROOT + e.code.u, true, function (code) {
      if (sha(code) !== e.code.sha) return bad('checksum'); var l = extra(e.assets); if (!l.length) return ok(code);
      db(function (d) { if (!d) return bad('no storage');
        (function next(i) { if (i >= l.length) return ok(code); var p = l[i], h = e.assets[p], r = d.transaction('f').objectStore('f').get(h);
          r.onerror = function () { bad('storage'); }; r.onsuccess = function () { if (r.result) return next(i + 1);
            load(ROOT + 'app/' + p + '?s=' + h.slice(0, 8), true, function (b) { if (sha(b) !== h) return bad('checksum'); var t = d.transaction('f', 'readwrite'); t.objectStore('f').put(b.buffer, h); t.oncomplete = function () { next(i + 1); }; t.onerror = t.onabort = function () { bad('storage'); }; }, bad); }; })(0); });
    }, bad);
  }
  function tidy(keep) { var k = {}; keep.forEach(function (a) { extra(a).forEach(function (p) { k[a[p]] = 1; }); }); if (!window.indexedDB) return; db(function (d) { if (!d) return; try { var r = d.transaction('f', 'readwrite').objectStore('f').openCursor(); r.onsuccess = function () { var c = r.result; if (!c) return; if (!k[c.key]) c.delete(); c.continue(); }; } catch (e) {} }); }
  /* switch only when nobody is using the app: no sound, no open window, no key for two minutes */
  function swap(now) { if (!waiting) return; try { if (busy && busy(!!now)) return; } catch (e) {} if (!now && Date.now() - lastKey < 120000) return; location.reload(); }
  function due() {
    var n = Date.now(), last = opt.last || 0; if (opt.mode === 'off' || waiting || checking || n - (opt.tried || 0) < 10 * 60000 && n >= (opt.tried || 0)) return false; if (last > n) return true;
    if (opt.mode === 'hourly') return n - last >= HOUR; var d = new Date(n); if (d.getHours() < 3) d.setDate(d.getDate() - 1); d.setHours(3, 0, 0, 0); return last < d.getTime();
  }
  function tick() { if (waiting) swap(false); else if (due()) check(false); }

  window.Boot = {
    url: function (p) { return urls[p] || p; },
    /* the app calls this once its first screen is drawn. busy(manual) says whether a switch would interrupt something */
    ready: function (busyFn, tellFn) {
      isReady = true; busy = busyFn; tell = tellFn; var up = null, u = get('live');
      if (live && trial && u) { u.ok = 1; delete u.tries; put('live', u); up = { v: u.v, notes: u.notes }; trial = false; }
      var err = opt.err && opt.told !== opt.err ? opt.err : null; if (err) opt.told = err; opt.found = opt.found && opt.found.hand && newer(opt.found.v, v()) ? opt.found : null; save(); setTimeout(save, 6000);
      return { updated: up, failed: err ? err.split(':')[0] : null };
    },
    run: run, check: check, sha: sha,
    info: function () { return { v: v(), shell: B.v, mode: opt.mode, last: opt.last, state: state, found: opt.found, page: 'github.com/mohamed-break/BreakHome' }; },
    mode: function (m) { opt.mode = m; save(); }
  };
  window.addEventListener('keydown', function () { lastKey = Date.now(); }, true);
  choose();
  if (!B.test) { setTimeout(tick, 20000); setInterval(tick, 60000); } else Boot.tick = tick;
})();
