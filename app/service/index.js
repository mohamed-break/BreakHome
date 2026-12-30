/* Break Home — Home button service. Runs in the background from the moment the TV starts.
   A third-party app cannot receive the Home key, so this watches for the RESULT of the key: Samsung Home
   coming to the front. It then opens Break Home over it. The idea of a boot-time watcher service comes
   from AeroTizen (MIT, github.com/helalaou/AeroTizen); this is a separate, smaller implementation.
   1. exact: the TV tells which app is in front, and only Samsung Home triggers a return, so HDMI, live TV
      and AirPlay are left alone.
   2. guess: used only if (1) is unavailable. Break Home is covered and no known app is on screen.
   Home twice in a row stays on Samsung Home. The TV runs this on Node 4: ES5 only. */
'use strict';
var http = require('http'), fs = require('fs'), path = require('path');
var SELF = 'BrkHome001.BreakHome', PORT = 47791, POLL = 400, TWICE = 6000;
var TV = { host: '127.0.0.1', port: 8001 };
var SAMSUNG = /csfs|firstscreen|homescreen/i;
var FILES = [path.join(__dirname, '..', '..', '..', 'data', 'home.json'), '/tmp/BrkHome001-home.json'];
var s = { on: true, leaving: false, mode: 'starting', front: null, apps: [], watched: null, seen: false, launches: 0, last: '', log: [], since: Date.now() };
var seeded = false, exactOnce = false, pageFront = null, pageAt = 0, lastLaunch = 0, returned = false, hiddenAt = 0, watchedGone = 0, watchAt = 0, base = {}, busy = false, homeAt = 0, server, timer, started = false;

function note(m) { s.last = m; s.log.push(new Date().toISOString().slice(11, 19) + ' ' + m); if (s.log.length > 40) s.log.shift(); }
function load() { for (var i = 0; i < FILES.length; i++) try { var v = JSON.parse(fs.readFileSync(FILES[i], 'utf8')); s.on = v.on !== false; if (Array.isArray(v.apps)) s.apps = v.apps; return; } catch (e) { /* next */ } }
function save() { var t = JSON.stringify({ on: s.on, apps: s.apps }); for (var i = 0; i < FILES.length; i++) try { fs.writeFileSync(FILES[i], t); return; } catch (e) { /* next */ } }

function open(why) {
  var now = Date.now(); if (now - lastLaunch < 1500) return;
  lastLaunch = now; returned = false; s.launches++; note('open: ' + why);
  try { tizen.application.launch(SELF, function () {}, function (e) { note('open failed: ' + (e && e.message)); }); } catch (e) { note('open threw: ' + e.message); }
}
/* Samsung Home has just come up */
function homePressed(why) {
  if (returned && Date.now() - lastLaunch < TWICE) { s.leaving = true; note('Home twice: staying on Samsung Home'); return; }
  open(why);
}

function front() {
  try { var id = webapis.appcommon.getForegroundAppId(); if (id) { s.mode = 'exact'; return id; } if (s.mode === 'exact') return null; } catch (e) { if (s.mode === 'exact') return null; }
  if (pageFront && Date.now() - pageAt < 1600) { s.mode = 'exact-page'; return pageFront; }
  return undefined;
}
function status(id, cb) {
  var done = false, req; function end(v) { if (done) return; done = true; clearTimeout(t); cb(v); }
  var t = setTimeout(function () { end(null); if (req) req.abort(); }, 1500);
  try {
    req = http.get({ host: TV.host, port: TV.port, path: '/api/v2/applications/' + encodeURIComponent(id), agent: false, headers: { Connection: 'close' } }, function (r) {
      var b = ''; r.on('data', function (c) { b += c; }); r.on('end', function () { if (r.statusCode === 404) return end({ running: false, visible: false }); try { var v = JSON.parse(b); end({ running: !!v.running, visible: !!v.visible }); } catch (e) { end(null); } });
    }); req.on('error', function () { end(null); });
  } catch (e) { end(null); }
}
function scan(cb) {
  var ids = s.apps.slice(0, 48), left = ids.length, i = 0, out = { visible: null, fresh: null, running: {}, ok: true }; if (!left) return cb(out);
  function one() { if (i >= ids.length) return; var id = ids[i++]; status(id, function (v) { if (!v) out.ok = false; else { out.running[id] = v.running; if (v.visible) out.visible = id; if (v.running && !base[id]) out.fresh = id; } if (--left) one(); else cb(out); }); }
  for (var n = 0; n < 4; n++) one();
}

function tick() {
  var f = front(), now = Date.now();
  if (f !== undefined) {
    if (f === null) return;                                  /* between two apps */
    if (f !== s.front) { note('front: ' + f); s.front = f; if (f === SELF) { returned = true; s.leaving = false; } if (SAMSUNG.test(f)) { homeAt = now; if (s.on && !s.leaving) homePressed('Home pressed'); } return; }
    if (SAMSUNG.test(f) && s.on && !s.leaving && now - homeAt < 12000 && now - lastLaunch > 2500) open('still on Samsung Home');
    return;
  }
  s.mode = 'guess'; if (!s.on || s.leaving || s.hold || busy) return; busy = true;
  status(SELF, function (me) {
    if (!me) { busy = false; return; }
    if (me.visible) { returned = true; hiddenAt = 0; s.front = SELF; if (now - watchAt > 10000) { s.watched = null; s.seen = false; } if (now - (tick.at || 0) > 5000) { tick.at = now; return scan(function (r) { if (r.ok) { base = r.running; seeded = true; } busy = false; }); } busy = false; return; }
    if (!hiddenAt) hiddenAt = now;
    if (exactOnce && now - hiddenAt < 4000) { busy = false; return; }          /* the exact answer is on its way */
    if (!exactOnce) s.front = 'other';
    if (now - hiddenAt < 300 || now - watchAt < 2500) { busy = false; return; }
    scan(function (r) {
      busy = false; if (!r.ok || !s.on || s.leaving) return;
      if (!seeded) { seeded = true; base = r.running; r.fresh = null; }        /* already running when the service started = background */
      if (r.visible) { if (s.watched !== r.visible) note('watching ' + r.visible); s.watched = r.visible; s.seen = true; watchedGone = 0; return; }
      if (!s.watched && r.fresh) { s.watched = r.fresh; s.seen = false; note('running: ' + r.fresh); return; }
      if (s.watched && !s.seen && r.running[s.watched]) return;   /* some apps never say they are visible */
      if (exactOnce && !s.seen) return;                          /* could be HDMI or live TV: never guess */
      if (s.watched) { if (!watchedGone) { watchedGone = Date.now(); return; } if (Date.now() - watchedGone < 1200) return; s.watched = null; s.seen = false; watchedGone = 0; }
      homePressed('covered, no app on screen');
    });
  });
}

function answer(req, res) {
  var u = require('url').parse(req.url || '', true), p = u.pathname, q = u.query, from = String(req.socket.remoteAddress || ''), local = /^(::ffff:)?127\.|^::1$/.test(from);
  function reply(code, v) { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify(v)); }
  if (req.method !== 'GET' || p !== '/status' && !local) return reply(403, { error: 'not allowed' });     /* the network may read the state, never change it */
  if (p === '/set') { s.on = q.on !== '0'; if (q.apps) s.apps = String(q.apps).split(',').filter(Boolean); save(); }
  else if (p === '/home') { s.hold = false; s.leaving = false; s.watched = null; s.seen = false; hiddenAt = 0; pageFront = SELF; pageAt = Date.now(); }
  else if (p === '/watch') { s.hold = q.id === 'source'; s.watched = s.hold ? null : q.id || null; s.seen = false; watchedGone = 0; watchAt = Date.now(); }
  else if (p === '/leave') { s.leaving = true; note('exit chosen'); }
  else if (p === '/diag') { s.diag = s.diag || {}; s.diag[String(q.k).slice(0, 20)] = String(q.v).slice(0, 6000); }
  else if (p === '/front') { pageFront = q.id || null; pageAt = Date.now(); if (pageFront && pageFront !== SELF) exactOnce = true; tick(); }
  reply(200, s);
}

module.exports.onStart = function () {
  if (started) return; started = true; load(); note('service started, node ' + process.version);
  server = http.createServer(answer);
  server.on('listening', function () { timer = setInterval(tick, POLL); });
  server.on('error', function (e) { note('port: ' + e.message); });      /* the TV can start a service twice; the second copy stays idle */
  server.listen(PORT, '0.0.0.0');
};
module.exports.onRequest = function () {};
module.exports.onExit = function () { clearInterval(timer); if (server) server.close(); };
