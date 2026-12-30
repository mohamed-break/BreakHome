/* Break Home — is there an internet connection? Everything on the home screen works without one; the online features ask here
   so that they can say why they are not available, and start again by themselves when the connection is back. */
(function () {
  'use strict';
  var ASK = ['https://raw.githubusercontent.com/mohamed-break/BreakHome/main/release/version.json', 'https://api.open-meteo.com/v1/forecast?latitude=24.7&longitude=46.7&current=weather_code'];
  var wait = null, subs = [], lang = 'en', timer;
  var NAMES = { weather: ['Weather', 'الطقس'], audio: ['Audio', 'الصوت'], news: ['News', 'الأخبار'], story: ['The full story', 'النص الكامل للخبر'], athan: ['This Athan voice', 'صوت الأذان هذا'], updates: ['Updates', 'التحديثات'] };
  function set(v) { if (N.up === v) return; N.up = v; clearInterval(timer); if (!v) timer = setInterval(function () { if (!document.hidden) check(); }, 30000); subs.forEach(function (f) { try { f(v); } catch (e) {} }); }
  /* any answer at all from either server means there is a connection */
  function check(cb) {
    if (wait) { if (cb) wait.push(cb); return; } wait = cb ? [cb] : [];
    var left = ASK.length, end = false, xs = [];
    function done(v) { if (end) return; end = true; clearTimeout(late); xs.forEach(function (x) { try { x.abort(); } catch (e) {} }); var w = wait; wait = null; set(v); w.forEach(function (f) { f(v); }); }
    var late = setTimeout(function () { done(false); }, 7000);
    ASK.forEach(function (u) { var x = new XMLHttpRequest(), out = false; function no() { if (!out) { out = true; if (!--left) done(false); } } xs.push(x); try { x.open('GET', u + (u.indexOf('?') < 0 ? '?' : '&') + 'n=' + Date.now()); x.onload = function () { if (x.status) done(true); else no(); }; x.onerror = no; x.send(); } catch (e) { no(); } });
  }
  var N = window.Net = {
    up: true, check: check,
    lang: function (l) { lang = l; },
    on: function (f) { subs.push(f); },
    short: function () { return lang === 'ar' ? 'لا يوجد اتصال بالإنترنت' : 'No internet connection'; },
    msg: function (k) { return lang === 'ar' ? NAMES[k][1] + ': هذه الميزة غير متاحة لعدم وجود اتصال بالإنترنت.' : NAMES[k][0] + (k === 'updates' ? ' are' : ' is') + ' not available because there is no internet connection.'; }
  };
  window.addEventListener('online', function () { check(); }); window.addEventListener('offline', function () { check(); });
  setTimeout(check, 400);
})();
