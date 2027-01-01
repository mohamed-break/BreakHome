/* Break Home — music widget.
   This TV runs Chromium 69, which can't run modern YouTube embeds, so every source here is a
   plain progressive audio stream (MP3/AAC) played through a single <audio> element — that works.
   Quran comes from the mp3quran.net API: browse reciters, then surahs (server + 001.mp3 ...),
   plus the site's live Quran radios. A couple of always-on music streams round it out.
   Remote media keys (play/pause, ⏪ ⏩) control playback anywhere on the home screen. */
(function () {
  'use strict';
  var API = 'https://mp3quran.net/api/v3';
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad3(n) { n = '' + n; return n.length >= 3 ? n : ('000' + n).slice(-3); }
  function toast(m) { if (window.__toast) window.__toast(m); }
  function get(url, ok, bad) { var x = new XMLHttpRequest(); x.open('GET', url); x.timeout = 15000; x.onload = function () { if (x.status >= 200 && x.status < 300) { try { ok(JSON.parse(x.responseText)); } catch (e) { bad && bad(); } } else bad && bad(); }; x.onerror = x.ontimeout = function () { bad && bad(); }; x.send(); }

  var lng = 'en', au = null, playing = false, vol = 70;
  var view = 'root', sel = 0, back = [];                 /* back: stack of {view,sel,reciter} */
  var reciters = null, suwar = null, radios = null, busy = false, curReciter = null;
  var cur = null;                                        /* {kind:'surah'|'radio'|'url', ...} */
  var repeat = false;                                    /* repeat current chapter (surah mode only) */
  var chipCur = 1, chipOn = false;                       /* widget control cursor · [prev, play/pause, next, repeat]; chipOn = chip is focused */

  /* confirmed-working Quran radio streams (keep as-is) */
  /* MOHAMED'S STATIONS: chosen by him. Do not remove, replace, rename or reorder any of them unless he asks. */
  var RADIOS = [{ name: 'Saudi Quran Radio', ar: 'إذاعة القرآن الكريم — السعودية', url: 'https://stream.radiojar.com/0tpy1h0kxtzuv' },
    { name: 'Cairo Quran Radio', ar: 'إذاعة القرآن الكريم — القاهرة', url: 'https://stream.radiojar.com/8s5u5tpdtwzuv' },
    { name: 'Bahrain Quran Radio', ar: 'إذاعة القرآن الكريم — البحرين', url: 'https://5c7b683162943.streamlock.net/live/ngrp:radio-106-1_all/playlist.m3u8', hls: 1 },   /* official: bna.bh live player, FM 106.1 */
    { name: 'Quran — various reciters', ar: 'تلاوات متنوعة لعدة قرّاء', url: 'https://backup.qurango.net/radio/mix', alt: 'https://Qurango.net/radio/mix' }];

  var T = { en: { title: 'Audio', sub: 'Plays while you stay on the home screen', recN: 'Quran — Reciters', radN: 'Quran Radios', now: 'Now playing', none: 'Nothing playing', load: 'Loading…', conn: 'Connecting…', bad: 'Not responding — OK tries again', retry: 'Could not load. Press OK to try again', again: 'Paused', err: 'Could not load — check the internet', off: 'Could not play this source', hint: 'OK selects · ◀ ▶ volume · Back goes up', hintTop: 'OK selects · ◀ ▶ volume · Back closes', vol: 'Volume', play: 'Play', pause: 'Pause', repOn: 'Repeat chapter: on', repOff: 'Repeat chapter: off', repeat: 'Repeat' },
    ar: { title: 'الصوت', sub: 'تعمل أثناء بقائك على الشاشة الرئيسية', recN: 'القرآن — القرّاء', radN: 'إذاعات القرآن', now: 'قيد التشغيل', none: 'لا شيء قيد التشغيل', load: 'جارٍ التحميل…', conn: 'جارٍ الاتصال…', bad: 'لا يستجيب — اضغط OK للمحاولة مجددًا', retry: 'تعذّر التحميل. اضغط OK للمحاولة مرة أخرى', again: 'متوقف مؤقتًا', err: 'تعذّر التحميل — تحقق من الإنترنت', off: 'تعذّر تشغيل هذا المصدر', hint: 'OK للاختيار · ◀ ▶ الصوت · الرجوع للأعلى', hintTop: 'OK للاختيار · ◀ ▶ الصوت · الرجوع يغلق', vol: 'الصوت', play: 'تشغيل', pause: 'إيقاف', repOn: 'تكرار السورة: مفعّل', repOff: 'تكرار السورة: متوقف', repeat: 'تكرار' } };
  function t() { return T[lng]; }
  function nm(o) { return lng === 'ar' && o.ar ? o.ar : o.name; }

  /* state: conn (connecting) · play · pause · bad. The screen always shows what the player is really doing. */
  var state = 'pause', watch, want = false;
  function setState(s) { state = s; playing = s === 'play' || s === 'conn'; clearTimeout(watch); if (s === 'conn') watch = setTimeout(failed, cur && cur.hls && !av ? 9000 : 20000); paint(); }
  /* second way to play: Samsung's own player, for live streams the page's player refuses */
  var av = false;
  function avStop() { if (!av) return; av = false; try { webapis.avplay.stop(); } catch (e) {} try { webapis.avplay.close(); } catch (e) {} }
  function avLoad(u) {
    if (au) au.pause(); avStop(); av = true; setState('conn');
    function no(e) { if (av) { avStop(); HomeKey.diag('av', 'failed ' + (e && (e.name || e))); failed(); } }
    try { var p = webapis.avplay; p.open(u); p.setListener({ onerror: no, onbufferingstart: function () { if (av && want) setState('conn'); }, onbufferingcomplete: function () { if (av && want) setState('play'); } });
      try { p.setDisplayRect(0, 0, 1, 1); } catch (e) {}
      p.prepareAsync(function () { if (!av || !want) return; try { p.play(); HomeKey.diag('av', 'playing'); setState('play'); } catch (e) { no(e); } }, no); } catch (e) { no(e); }
  }
  /* no connection: say so at once instead of trying the other ways to play */
  function down() { avStop(); want = false; setState('bad'); if (au) au.pause(); toast(Net.msg('audio')); }
  function failed() { if (!cur || !want) return; if (!Net.up) return down(); if (cur.hls && !av && !cur.usedAv && window.webapis && webapis.avplay) { cur.usedAv = true; return avLoad(cur.url); } avStop(); if (cur.alt && !cur.usedAlt) { cur.usedAlt = true; load(cur.alt); return; } var c = cur; Net.check(function (up) { if (cur !== c || !want) return; if (!up) return down(); want = false; setState('bad'); toast(t().off); }); }
  function audio() {
    if (au) return au; au = new Audio();
    au.addEventListener('playing', function () { if (want) setState('play'); });
    au.addEventListener('waiting', function () { if (want) setState('conn'); });
    au.addEventListener('pause', function () { if (!want && state !== 'bad') setState('pause'); });
    au.addEventListener('ended', function () { if (!cur) return; if (cur.kind !== 'surah') return load(cur.url); if (repeat) playAt(cur.reciter, cur.idx); else next(); });
    au.addEventListener('error', failed); return au;
  }
  function load(u) { avStop(); var a = audio(); want = true; a.src = u; a.volume = vol / 100; setState('conn'); var c = cur; Net.check(function (up) { if (!up && cur === c && want && state === 'conn') down(); }); var p = a.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotSupportedError') failed(); }); }
  function pause() { want = false; avStop(); if (au) au.pause(); setState('pause'); }
  function resume() { if (!cur) return; want = true; if (state === 'bad' || cur.kind !== 'surah') { cur.usedAlt = cur.usedAv = false; return load(cur.url); } setState('conn'); var p = au.play(); if (p && p.catch) p.catch(function () {}); }   /* a live station rejoins the live point */
  function playUrl(url, label, c) { cur = c; cur.name = label; cur.url = url; load(url); }
  function playRadio(list, i) { var r = list[i]; playUrl(r.url, nm(r), { kind: 'radio', list: list, i: i, alt: r.alt, hls: r.hls }); }
  function isSurah() { return !!(cur && cur.kind === 'surah'); }
  function toggleRepeat() { if (!isSurah()) return; repeat = !repeat; toast(repeat ? t().repOn : t().repOff); paint(); }

  /* ---- data ---- : a failed load leaves the list empty so OK can try again */
  var bad = false, gen = 0;
  function fetchList(url, ok) { var g = ++gen; busy = true; bad = false; render(); get(url, function (j) { if (g !== gen) return; ok(j); }, function () { if (g !== gen) return; busy = false; bad = true; render(); Net.check(function (up) { render(); if (!up) toast(Net.msg('audio')); }); }); }
  function loadReciters() {
    if (reciters && suwar) { busy = bad = false; return render(); } var l = '?language=' + (lng === 'ar' ? 'ar' : 'eng');
    fetchList(API + '/suwar' + l, function (j) { suwar = {}; (j.suwar || []).forEach(function (s) { suwar[s.id] = s.name; });
      fetchList(API + '/reciters' + l, function (j) {
        var list = (j.reciters || []).map(function (r) { var ms = r.moshaf || [], m = ms.filter(function (x) { return +x.surah_total === 114; })[0] || ms[0] || {}; return { name: r.name, server: String(m.server || '').replace(/^http:/, 'https:'), surahs: String(m.surah_list || '').split(',').filter(Boolean) }; }).filter(function (r) { return r.server && r.surahs.length; });
        list.sort(function (a, b) { return a.name.localeCompare(b.name); }); busy = false; if (list.length) reciters = list; else bad = true; render(); }); });
  }
  function loadRadios() {
    if (radios) { busy = bad = false; return render(); }
    fetchList(API + '/radios?language=' + (lng === 'ar' ? 'ar' : 'eng'), function (j) { var list = (j.radios || []).map(function (r) { return { name: r.name, url: r.radio_url || r.url }; }).filter(function (r) { return r.url; }); busy = false; if (list.length) radios = list; else bad = true; render(); });
  }

  /* ---- rows per view ---- */
  function rows() {
    var L = t(), r = [];
    function station(list, i) { var on = !!(cur && cur.kind === 'radio' && cur.url === list[i].url); r.push({ label: nm(list[i]), on: on, act: function () { if (on) toggle(); else playRadio(list, i); } }); }
    if (view === 'root') {
      r.push({ label: L.recN, nav: 1, act: function () { push('reciters'); loadReciters(); } });
      r.push({ label: L.radN, nav: 1, act: function () { push('radios'); loadRadios(); } });
      RADIOS.forEach(function (m, i) { station(RADIOS, i); });
    } else if (busy) r.push({ label: L.load, act: function () {} });
    else if (bad) r.push({ label: Net.up ? L.retry : Net.short() + (lng === 'ar' ? ' — OK للمحاولة مجددًا' : ' — OK tries again'), act: view === 'radios' ? loadRadios : loadReciters });
    else if (view === 'reciters') (reciters || []).forEach(function (rc) { r.push({ label: rc.name, nav: 1, act: function () { curReciter = rc; push('surahs'); if (isSurah() && cur.reciter.server === rc.server) sel = cur.idx; render(); } }); });
    else if (view === 'surahs' && curReciter) curReciter.surahs.forEach(function (n, i) { var on = isSurah() && cur.reciter.server === curReciter.server && cur.idx === i; r.push({ label: n + '. ' + surahName(n), on: on, act: function () { if (on) toggle(); else playAt(curReciter, i); } }); });
    else if (view === 'radios') (radios || []).forEach(function (x, i) { station(radios, i); });
    return r;
  }
  function title() { return view === 'reciters' ? t().recN : view === 'radios' ? t().radN : view === 'surahs' && curReciter ? curReciter.name : t().title; }

  function surahName(n) { return suwar && suwar[n] ? suwar[n] : (lng === 'ar' ? 'سورة ' : 'Surah ') + n; }
  function playAt(rc, i) { playUrl(rc.server + pad3(rc.surahs[i]) + '.mp3', surahName(rc.surahs[i]) + ' · ' + rc.name, { kind: 'surah', reciter: rc, idx: i }); }
  function step(d) { if (!cur) return; if (isSurah()) { var n = cur.reciter.surahs.length; playAt(cur.reciter, (cur.idx + d + n) % n); } else { var m = cur.list.length; playRadio(cur.list, (cur.i + d + m) % m); } }
  function next() { step(1); } function prev() { step(-1); }
  var PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4.5" height="14"/><rect x="13.5" y="5" width="4.5" height="14"/></svg>';
  var PREV = '<svg viewBox="0 0 24 24"><path d="M7 6h2.2v12H7zM20 6v12l-9-6z"/></svg>', NEXT = '<svg viewBox="0 0 24 24"><path d="M14.8 6H17v12h-2.2zM4 6l9 6-9 6z"/></svg>', REP = '<svg viewBox="0 0 24 24"><path d="M7 7h9v2.6l3.6-3.6L16 2.4V5H5v6h2zm10 10H8v-2.6L4.4 18 8 21.6V19h11v-6h-2z"/></svg>';
  /* widget controls: [prev, play/pause, next, repeat] in chapter mode, just [play/pause] otherwise */
  function wide() { return document.documentElement.classList.contains('lay'); }   /* these layouts also step between stations */
  function chipBtns() { return isSurah() ? [prev, toggle, next, toggleRepeat] : wide() && cur ? [prev, toggle, next] : [toggle]; }
  function chipFocus(on) { on = !!on; if (on === chipOn) return; chipOn = on; if (on) chipCur = isSurah() || wide() ? 1 : 0; paint(); }   /* a repaint must not move the cursor */
  function chipMove(d) { var b = chipBtns(), n = b.length; if (chipCur >= n) chipCur = 0; chipCur = (chipCur + d + n) % n; paint(); }
  function chipEnd(d) { var n = chipBtns().length; return !cur || (d > 0 ? chipCur >= n - 1 : chipCur <= 0); }
  function chipOK() { var b = chipBtns(); (b[Math.min(chipCur, b.length - 1)] || toggle)(); }
  /* Play/Pause must never open the menu: toggle the current audio, or start a default if nothing has played yet. */
  function toggle() { if (!cur) return playRadio(RADIOS, 0); if (playing) pause(); else resume(); }
  function setVol(d) { vol = Math.max(0, Math.min(100, vol + d * 10)); if (au) au.volume = vol / 100; paint(); }

  function push(v) { back.push({ view: view, sel: sel, reciter: curReciter }); view = v; sel = 0; }
  function goBack() { if (!back.length) return false; gen++; busy = bad = false; var b = back.pop(); view = b.view; sel = b.sel; curReciter = b.reciter; render(); return true; }

  /* ---- paint ---- */
  function render() { if (el('mp').className.indexOf('open') >= 0) paint(); }
  function status() { var L = t(); return state === 'conn' ? L.conn : state === 'bad' ? (Net.up ? L.bad : Net.short()) : state === 'play' ? L.vol + ' ' + vol + '%' : L.again; }
  function paint() {
    var s = cur, surah = isSurah();
    el('mChipInfo').innerHTML = s ? '<p class="mct"><span class="mctx">' + esc(s.name) + '</span></p><p class="mcs">' + status() + '</p>' : '';
    var btn = el('mBtn'); if (btn) btn.innerHTML = s ? (playing ? PAUSE : PLAY) : '';
    var pv = el('mPrev'), nx = el('mNext'), rp = el('mRep');
    if (pv) { pv.innerHTML = PREV; nx.innerHTML = NEXT; rp.innerHTML = REP;
      pv.style.display = nx.style.display = rp.style.display = surah ? 'flex' : 'none'; if (!s && wide() && btn) btn.innerHTML = PLAY;
      rp.classList.toggle('on', repeat); }
    /* highlight the focused control (prev/play/next/repeat) only while the chip itself is focused */
    var order = [pv, btn, nx, rp], many = surah || wide(), fi = chipOn ? Math.min(chipCur, surah ? 3 : wide() ? 2 : 0) : -1;
    order.forEach(function (b, i) { if (b) b.classList.toggle('bf', many ? i === fi : (b === btn && fi === 0)); });
    el('mChip').style.display = s ? 'flex' : 'none';
    el('mChip').classList.toggle('playing', playing);     /* keep the 'mf' focus class intact */
    if (window.__audio) window.__audio();
    rollTitle();
    if (el('mp').className.indexOf('open') < 0) return;
    el('mTitle').textContent = title(); el('mSub').textContent = !Net.up ? Net.msg('audio') : view === 'root' ? t().sub : ''; el('mHint').textContent = back.length ? t().hint : t().hintTop;
    var R = rows(); if (sel >= R.length) sel = Math.max(0, R.length - 1);
    el('mList').innerHTML = R.map(function (x, i) { return '<div class="mrow' + (i === sel ? ' f' : '') + (x.on ? ' cur' : '') + '" data-i="' + i + '"><span>' + esc(x.label) + '</span><em>' + (x.on ? (state === 'conn' ? '…' : state === 'bad' ? '!' : playing ? PAUSE : PLAY) : x.nav ? (lng === 'ar' ? '‹' : '›') : '') + '</em></div>'; }).join('');
    el('mNow').innerHTML = '<p class="mnl">' + t().now + '</p><p class="mnt">' + (s ? esc(s.name) + '<small>' + (state === 'play' ? '' : status()) + '</small>' : t().none) + '</p><div class="mvol"><span>' + t().vol + '</span><div class="mbar"><i style="width:' + vol + '%"></i></div><b>' + vol + '%</b></div>';
    window.keepInView(el('mView'), el('mList'), el('mList').children[sel]);
  }

  /* every list scrolls through this: measured, so the last row is always reachable whatever the sizes */
  window.keepInView = function (view, inner, row, y) {
    var h = view.clientHeight, full = inner.scrollHeight, max = Math.max(0, full - h), bar = view.querySelector('.sbar');
    if (row) y = row.offsetTop + row.offsetHeight / 2 - h / 2; y = Math.max(0, Math.min(max, y || 0)); inner.style.transform = 'translateY(' + -y + 'px)';
    if (!bar) { bar = document.createElement('i'); bar.className = 'sbar'; view.appendChild(bar); }
    bar.style.display = max ? 'block' : 'none'; if (max) { var bh = Math.max(60, h * h / full); bar.style.height = bh + 'px'; bar.style.transform = 'translateY(' + (h - bh) * y / max + 'px)'; }
    return y;
  };
  /* scroll the station/selection name across the chip when it is too long to fit */
  function rollTitle() {
    var ct = el('mChipInfo') && el('mChipInfo').querySelector('.mct'), cx = ct && ct.querySelector('.mctx');
    if (!ct || !cx) return;
    ct.classList.remove('roll'); cx.style.transform = ''; cx.style.animationDuration = '';
    var over = cx.scrollWidth - ct.clientWidth;
    if (over > 4) { var sh = (over + 16); cx.style.setProperty('--sh', (lng === 'ar' ? sh : -sh) + 'px'); cx.style.animationDuration = Math.max(6, Math.round(sh / 36)) + 's'; ct.classList.add('roll'); }
  }
  function open(l, side) { setLang(l || lng); el('mp').className = 'open' + (side ? ' side' : ''); paint(); }
  function close() { el('mp').className = ''; }
  function move(d) { var n = rows().length; if (!n) return; sel = (sel + d + n) % n; paint(); }
  function selectRow() { var R = rows(); if (R[sel]) R[sel].act(); }
  function appBack() { return goBack(); }                /* true = handled (went up); false = close */
  function setLang(l) { if (l === lng) return; lng = l; gen++; busy = bad = false; if (cur && cur.kind === 'radio' && cur.list[cur.i].ar) cur.name = nm(cur.list[cur.i]); reciters = suwar = radios = null; back = []; view = 'root'; sel = 0; paint(); }

  el('mList') && el('mList').addEventListener('click', function (e) { var c = e.target.closest('.mrow'); if (c && c.dataset.i != null) { sel = +c.dataset.i; selectRow(); } });
  /* The remote's play/pause button. A TV gives it to the app only if the package has the tv.inputdevice privilege; otherwise it opens Samsung's own
     playback circle. Only the keys used here are asked for: asking for rewind and forward as well may bring that circle back. */
  if (window.tizen && tizen.tvinputdevice) (function () { var r = {}; ['MediaPlayPause', 'MediaPlay', 'MediaPause'].forEach(function (k) { try { tizen.tvinputdevice.registerKey(k); r[k] = 'ok'; } catch (e) { r[k] = e.name || 'no'; } }); setTimeout(function () { HomeKey.diag('keys', r); }, 4000); })();
  var mediaAt = 0;
  function mediaKey(k, held) { var n = Date.now(); if (held || n - mediaAt < 350) return; mediaAt = n; HomeKey.diag('press', k); if (k === 415 && playing || k === 19 && !playing) return; toggle(); }

  /* once, in silence: can this TV's page player handle the live-stream format? */
  setTimeout(function () { try {
    if (!window.tizen || cur || localStorage.getItem('hlsCheck1')) return; localStorage.setItem('hlsCheck1', '1'); var u = RADIOS[2].url, r = {};
    function go(tag, then) { var x = document.createElement(tag), t0 = Date.now(), end = false; function fin(v) { if (end) return; end = true; r[tag] = v + ' ' + (Date.now() - t0) + 'ms'; try { x.pause(); x.removeAttribute('src'); x.load(); } catch (e) {} HomeKey.diag('hls', r); if (then) then(); } x.muted = true; x.volume = 0; x.addEventListener('timeupdate', function () { if (x.currentTime > 0.5) fin('plays'); }); x.addEventListener('error', function () { fin('error ' + (x.error && x.error.code)); }); setTimeout(function () { fin('timeout'); }, 12000); x.src = u; var p = x.play(); if (p && p.catch) p.catch(function () {}); }
    go('audio', function () { go('video'); });
  } catch (e) {} }, 8000);

  Net.on(function (up) { if (up && bad && view !== 'root') (view === 'radios' ? loadRadios : loadReciters)(); paint(); });
  window.Music = { open: open, close: close, move: move, select: selectRow, back: appBack, toggle: toggle, next: next, prev: prev, key: mediaKey, vol: setVol, lang: setLang, playing: function () { return !!cur; },
    isSurah: isSurah, repaint: function () { paint(); }, info: function () { var d = au && cur && cur.kind === 'surah' && isFinite(au.duration) && au.duration > 0; return { on: !!cur, vol: vol, state: state, status: status(), surah: isSurah(), part: d ? au.currentTime / au.duration : state === 'play' && cur ? 1 : 0 }; }, repeat: toggleRepeat, chipFocus: chipFocus, chipMove: chipMove, chipEnd: chipEnd, chipOK: chipOK,
    isPlaying: function () { return playing; }, pause: function () { if (cur && playing) pause(); }, resume: function () { if (cur && !playing) resume(); } };
})();
