/* Break Home — talks to the background service that brings the app back when Home is pressed. */
(function () {
  'use strict';
  var URL = 'http://127.0.0.1:47791', ID = 'BrkHome001.Watcher', on = true, apps = [], up = false, tries = 0, last = null;
  function ask(p, ok, bad) { var x = new XMLHttpRequest(), end = false; function no() { if (!end) { end = true; up = false; if (bad) bad(); } } try { x.open('GET', URL + p); x.timeout = 1500; x.onload = function () { if (end) return; var v = null; try { v = JSON.parse(x.responseText); } catch (e) {} if (x.status !== 200 || !v || !v.mode) return no(); end = true; up = true; last = v; if (ok) ok(v); }; x.onerror = x.ontimeout = no; x.send(); } catch (e) { no(); } }
  function wake() { try { tizen.application.launchAppControl(new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/service'), ID, function () {}, function () {}); } catch (e) { /* not on a TV */ } }
  function sync() { if (!window.tizen || !tizen.ApplicationControl) return; ask('/set?on=' + (on ? 1 : 0) + (apps.length ? '&apps=' + encodeURIComponent(apps.join(',')) : ''), function () { tries = 0; if (!document.hidden) ask('/home'); }, function () { if (tries++ > 8) return; wake(); setTimeout(sync, 1200); }); }
  function front() { try { return webapis.appcommon.getForegroundAppId(); } catch (e) { return null; } }
  /* while another app is in front, pass on what the TV says is on screen */
  function report() { if (!document.hidden || !on) return; var f = front(); if (f) ask('/front?id=' + encodeURIComponent(f)); }
  setInterval(report, 400);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tries = 0; sync(); } else { report(); setTimeout(report, 150); } });
  window.HomeKey = {
    set: function (v, list) { on = v; if (list) apps = list; tries = 0; sync(); },
    watch: function (id) { if (on) ask('/watch?id=' + encodeURIComponent(id)); },
    leave: function (then) { var gone = false; function go() { if (!gone) { gone = true; then(); } } if (!on) return go(); setTimeout(go, 700); ask('/leave', go, go); },
    diag: function (k, v) { ask('/diag?k=' + k + '&v=' + encodeURIComponent(typeof v === 'string' ? v : JSON.stringify(v))); },
    state: function (cb) { ask('/status', cb, function () { cb(null); }); } };
})();
