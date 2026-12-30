/* Break Home — news.
   Stories come from publisher feeds that carry a real summary and a direct article link
   (Arabic: Asharq Al-Awsat + Al Jazeera, English: Al Jazeera + Arab News), sorted into sections.
   Google News only tops up a section the publishers left nearly empty (headlines only).
   Cross-origin requests are allowed by <access origin="*"> in config.xml. */
(function () {
  'use strict';
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var TOPICS = {
    top: { en: 'Top stories', ar: 'أهم الأخبار', c: '#c2590c' },
    saudi: { en: 'Saudi & Gulf', ar: 'السعودية والخليج', c: '#1f7a45', q: { en: 'Saudi Arabia', ar: 'السعودية' }, re: /سعودي|الخليج|saudi|gulf/i, text: /السعودي|الرياض|المملكة العربية|Saudi|Riyadh/ },
    world: { en: 'World', ar: 'العالم', sec: 'WORLD', c: '#1f63ad', re: /شؤون|المشرق|[أا]فريقيا|[أا]وروبا|آسيا|[أا]مير?كا|العالم|سياسة|أخبار|^news|world|middle.?east|politic/i },
    business: { en: 'Business', ar: 'الأعمال', sec: 'BUSINESS', c: '#7d3c98', re: /اقتصاد|أعمال|business|econom/i },
    tech: { en: 'Technology', ar: 'التقنية', sec: 'TECHNOLOGY', c: '#0f7674', re: /تكنولوجيا|تقنية|tech/i },
    sports: { en: 'Sports', ar: 'الرياضة', sec: 'SPORTS', c: '#9c5a0a', re: /رياض[ةه]|sport|football|cricket/i },
    science: { en: 'Science', ar: 'العلوم', sec: 'SCIENCE', c: '#3b4b63', re: /علوم|بيئة|science|climate|environment/i },
    health: { en: 'Health', ar: 'الصحة', sec: 'HEALTH', c: '#ad2f56', re: /صحة|صحتك|health/i } };
  var ORDER = ['top', 'saudi', 'world', 'business', 'tech', 'sports', 'science', 'health'];
  var FEEDS = { ar: [['https://aawsat.com/feed', 'الشرق الأوسط'], ['https://www.aljazeera.net/rss', 'الجزيرة نت']],
    en: [['https://www.aljazeera.com/xml/rss/all.xml', 'Al Jazeera'], ['https://www.arabnews.com/rss.xml', 'Arab News']] };
  var PER = 8, DAY = 86400000;
  var card = false, told = null, lang = 'en', on = false, topics = [], items = [], cur = 0, focused = false, pool = [], extra = {}, poolLang = '', poolAt = 0, job = 0;

  function get(u, ok, bad) { var x = new XMLHttpRequest(); x.open('GET', u); x.timeout = 20000; x.onload = function () { if (x.status >= 200 && x.status < 300) ok(x.responseText); else bad(); }; x.onerror = x.ontimeout = function () { bad(); if (Net.up) Net.check(); }; x.send(); }
  function tx(n, tag) { var e = n.getElementsByTagName(tag)[0]; return e ? e.textContent.trim() : ''; }
  function plain(h) { if (!h) return ''; var d = new DOMParser().parseFromString(h, 'text/html'); return (d.body.textContent || '').replace(/\s+/g, ' ').trim(); }
  function tagsOf(cat, link, title) {
    var path = (link.match(/^https?:\/\/[^\/]+\/([^\/?]+)/) || [])[1] || '', s = cat + ' | ' + path, out = [];
    ['sports', 'business', 'health', 'tech', 'science'].forEach(function (k) { if (TOPICS[k].re.test(s)) out.push(k); });
    if (TOPICS.saudi.re.test(cat) && out.indexOf('sports') < 0 || TOPICS.saudi.text.test(title)) out.unshift('saudi');
    if (!out.length && (TOPICS.world.re.test(cat) || TOPICS.world.re.test(path))) out.push('world');
    return out;
  }
  function parseFeed(xml, name, google) {
    var out = [], it, i;
    try { it = new DOMParser().parseFromString(xml, 'text/xml').getElementsByTagName('item'); } catch (e) { return out; }
    for (i = 0; i < it.length && out.length < 160; i++) {
      var title = plain(tx(it[i], 'title')), link = tx(it[i], 'link'), ts = Date.parse(tx(it[i], 'pubDate')) || 0, src = name;
      if (!title || ts && Date.now() - ts > 4 * DAY) continue;
      if (google) { src = tx(it[i], 'source') || ''; if (src && title.slice(-src.length) === src) title = title.slice(0, -src.length).replace(/\s*-\s*$/, ''); out.push({ title: title, source: src, ts: ts, link: '', summary: '', tags: [google] }); continue; }
      var cs = it[i].getElementsByTagName('category'), cat = []; for (var c = 0; c < cs.length; c++) cat.push(cs[c].textContent.trim());
      out.push({ title: title, source: src, ts: ts, link: link.replace(/^http:/, 'https:'), summary: plain(tx(it[i], 'description')), tags: tagsOf(cat.join(' | '), link, title), rank: i });
    }
    return out;
  }
  function relTime(ts) {
    if (!ts) return ''; var ar = lang === 'ar', m = Math.max(0, Math.round((Date.now() - ts) / 60000));
    if (m < 1) return ar ? 'الآن' : 'just now'; if (m < 60) return ar ? 'قبل ' + m + ' د' : m + 'm ago';
    var h = Math.round(m / 60); if (h < 24) return ar ? 'قبل ' + h + ' س' : h + 'h ago';
    var d = Math.round(h / 24); return ar ? 'قبل ' + d + ' يوم' : d + 'd ago';
  }
  function label(k) { return TOPICS[k] ? TOPICS[k][lang] : k; }
  function color(k) { return TOPICS[k] ? TOPICS[k].c : '#c0392b'; }

  /* ---- choose stories: section after section, no story twice ---- */
  function arrange() {
    var used = {}, out = [];
    ORDER.filter(function (k) { return topics.indexOf(k) >= 0; }).forEach(function (k) {
      var list = k === 'top' ? pool.filter(function (x) { return x.rank < 12; }) : pool.filter(function (x) { return x.tags.indexOf(k) >= 0; });
      list = list.slice().sort(function (a, b) { return b.ts - a.ts; }).concat(extra[lang + k] || []);
      var n = 0; list.forEach(function (x) { if (n >= PER || used[x.title]) return; used[x.title] = 1; n++; out.push({ it: x, topic: k }); });
    });
    items = out; if (cur >= items.length) cur = 0; show(); if (told) told();
  }
  function topUp(my) {
    topics.forEach(function (k) {
      var tp = TOPICS[k]; if (!tp || k === 'top' && pool.length || extra[lang + k]) return;
      if (pool.filter(function (x) { return x.tags.indexOf(k) >= 0; }).length >= 3) return;
      var g = lang === 'ar' ? 'hl=ar&gl=SA&ceid=SA:ar' : 'hl=en&gl=SA&ceid=SA:en';
      var u = 'https://news.google.com/rss' + (tp.sec ? '/headlines/section/topic/' + tp.sec + '?' : tp.q ? '/search?q=' + encodeURIComponent(tp.q[lang]) + '&' : '?') + g, l = lang;
      get(u, function (xml) { extra[l + k] = parseFeed(xml, '', k).slice(0, PER); if (my === job && !focused) arrange(); }, function () {});
    });
  }
  function update(force) {
    if (!on && !card || !topics.length) { items = []; show(); return; }
    var my = ++job;
    if (!force && poolLang === lang && pool.length && Date.now() - poolAt < 14 * 60000) { arrange(); topUp(my); return; }
    var feeds = FEEDS[lang], left = feeds.length, got = []; if (poolLang !== lang) { pool = []; items = []; show(); } if (force) extra = {};
    function done() { if (--left || my !== job) return; var all = [].concat.apply([], got.filter(Boolean)); if (all.length || poolLang !== lang) { pool = all; poolLang = lang; poolAt = Date.now(); } if (!focused) arrange(); topUp(my); }
    feeds.forEach(function (f, i) { get(f[0], function (xml) { got[i] = parseFeed(xml, f[1]); done(); }, done); });
  }

  /* ---- strip ---- */
  function pill(k) { return '<b class="sec" style="background:' + color(k) + '">' + esc(label(k)) + '</b>'; }
  function buildTicker() {
    var tr = el('newsTrack'), last = '', len = 0, order = items.slice();
    var parts = order.map(function (x) { var p = x.topic !== last ? pill(x.topic) : '<span class="dot">•</span>'; last = x.topic; len += x.it.title.length; return '<span class="hl" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '">' + p + '<span class="ht">' + esc(x.it.title) + '</span></span>'; });
    if (lang === 'ar') parts.reverse();                    /* the track is laid out left-to-right and moves right */
    var html = parts.join(''); tr.innerHTML = '<span class="seg">' + html + '</span><span class="seg">' + html + '</span>';
    tr.style.animationDuration = Math.max(40, Math.round(len / 6)) + 's';
  }
  function renderOne() {
    var x = items[cur]; if (!x) return; var ar = lang === 'ar';
    el('newsTrack').innerHTML = '<span class="one" dir="' + (ar ? 'rtl' : 'ltr') + '"><span class="nav">' + (ar ? '▶' : '◀') + '</span>' + pill(x.topic) + '<span class="ht">' + esc(x.it.title) + '</span><span class="cnt">' + (cur + 1) + '/' + items.length + '</span><span class="nav">' + (ar ? '◀' : '▶') + '</span></span>';
  }
  function show() {
    var n = el('news'), vis = on && items.length, no = on && topics.length && !items.length && !Net.up; n.style.display = vis ? 'block' : 'none'; n.classList.toggle('focus', !!vis && focused);
    if (no) { n.style.display = 'block'; el('newsTrack').innerHTML = ''; } el('newsOff').textContent = no ? Net.msg('news') : '';
    if (vis) { if (focused) renderOne(); else buildTicker(); }
  }

  /* ---- the full story: read the article page and keep only its paragraphs ---- */
  function extract(html) {
    var d = new DOMParser().parseFromString(html, 'text/html'), best = null, i, img = d.querySelector('meta[property="og:image"]'), out = [], seen = {};
    [].forEach.call(d.querySelectorAll('script,style,nav,header,footer,aside,form,figure,noscript,button'), function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    var ps = d.querySelectorAll('p'), nodes = [], score = [];
    for (i = 0; i < ps.length; i++) { var l = ps[i].textContent.trim().length; if (l < 40) continue; var p = ps[i].parentNode, w = 1; for (var up = 0; up < 2 && p && p !== d.documentElement; up++, p = p.parentNode, w = 0.55) { var j = nodes.indexOf(p); if (j < 0) { j = nodes.length; nodes.push(p); score.push(0); } score[j] += l * w; } }
    for (i = 0; i < nodes.length; i++) if (best === null || score[i] > score[best]) best = i;
    if (best !== null) [].forEach.call(nodes[best].querySelectorAll('p,h2,h3'), function (n) { var s = n.textContent.replace(/\s+/g, ' ').trim(); if (s.length < (n.tagName === 'P' ? 25 : 4) || seen[s]) return; seen[s] = 1; out.push({ h: n.tagName !== 'P', t: s }); });
    while (out.length && out[out.length - 1].h) out.pop();
    var u = img && img.getAttribute('content') || '';
    return { paras: out.slice(0, 80), image: /^https?:/.test(u) ? u : '' };
  }
  function article(cb) {
    var x = items[cur]; if (!x) return; var it = x.it;
    if (it.body || !it.link) return cb(it.body || null);
    get(it.link, function (h) { var b = null; try { b = extract(h); } catch (e) {} if (b && b.paras.length) it.body = b; cb(it.body || null); }, function () { cb(null); });
  }

  Net.on(function (up) { if (up && (on || card)) update(true); else show(); });

  window.News = {
    config: function (o) { var same = lang === o.lang && on === !!o.on && card === !!o.card && topics.join() === (o.topics || []).join(); lang = o.lang || lang; on = !!o.on; card = !!o.card; topics = (o.topics || []).slice(); if (same && items.length && Date.now() - poolAt < 14 * 60000) return; update(); },
    update: update, order: ORDER, label: label, article: article,
    focus: function (f) { f = !!f; if (f === focused) return; focused = f; if (f) cur = 0; if (f) show(); else if (pool.length) arrange(); else show(); },
    move: function (d) { if (!items.length) return; cur = (cur + d + items.length) % items.length; renderOne(); },
    changed: function (f) { told = f; }, pick: function (i) { cur = i; },
    peek: function (i) { var x = items[i]; return x ? { title: x.it.title, source: x.it.source, when: relTime(x.it.ts) } : null; },
    count: function () { return items.length; },
    current: function () { var x = items[cur]; return x ? { title: x.it.title, source: x.it.source, when: relTime(x.it.ts), section: label(x.topic), color: color(x.topic), summary: x.it.summary, link: x.it.link } : null; } };
  setInterval(function () { if (!focused && !document.hidden) update(true); }, 15 * 60000);
})();
