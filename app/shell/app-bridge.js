/* Small Hours · ponte tra il sito e l'app nativa (Capacitor).
 * Inserito da app/tools/prepare_www.py in ogni pagina e in ogni gioco, SOLO nella
 * versione per l'app. Nel browser non fa nulla. Nessuna libreria.
 *
 * 1. Salvataggi: copia di sicurezza di localStorage nelle Preferences native e
 *    ripristino se il sistema ha svuotato la memoria della WebView.
 * 2. Vibrazione: navigator.vibrate() usa l'aptica nativa (iOS non ha vibrate).
 * 3. Audio: sospende gli AudioContext quando l'app va in background.
 * 4. Tasto indietro di Android: chiude i fogli, chiede conferma in partita, esce dalla home.
 */
(function () {
  'use strict';
  var w = window;
  var host = null; // la finestra che ha window.Capacitor (la pagina principale)
  try {
    if (w.Capacitor && w.Capacitor.isNativePlatform && w.Capacitor.isNativePlatform()) host = w;
    else if (w.parent !== w && w.parent.Capacitor && w.parent.Capacitor.isNativePlatform()) host = w.parent;
  } catch (e) { host = null; }

  if (!host) { // nel browser: niente da fare
    if (w === w.top) w.SHApp = { native: false, ready: Promise.resolve() };
    return;
  }

  var Cap = host.Capacitor;
  var P = Cap.Plugins || {};
  var isTop = (w === w.top);
  var platform = Cap.getPlatform();

  /* ---------- 2. vibrazione → aptica (in ogni documento, anche nei giochi) ---------- */
  if (P.Haptics) {
    var timers = [];
    var vibrate = function (pattern) {
      timers.forEach(clearTimeout); timers = [];
      var seq = Array.isArray(pattern) ? pattern.slice() : [pattern];
      seq = seq.map(function (x) { return Math.max(0, Number(x) || 0); });
      if (!seq.some(function (x) { return x > 0; })) return true;
      var t = 0;
      for (var i = 0; i < seq.length; i++) {
        if (i % 2 === 0 && seq[i] > 0) {
          (function (d, at) {
            timers.push(setTimeout(function () {
              // durate brevi: un colpo leggero; lunghe: vibrazione vera e propria
              if (d <= 30) P.Haptics.impact({ style: 'LIGHT' }).catch(function () {});
              else P.Haptics.vibrate({ duration: Math.min(d, 5000) }).catch(function () {});
            }, at));
          })(seq[i], t);
        }
        t += seq[i];
      }
      return true;
    };
    try { Object.defineProperty(w.navigator, 'vibrate', { value: vibrate, configurable: true, writable: true }); }
    catch (e) { try { w.navigator.vibrate = vibrate; } catch (e2) {} }
  }

  /* ---------- 3. audio: registro degli AudioContext ---------- */
  var registry = isTop ? (w.__shAudio = []) : (host.__shAudio || (host.__shAudio = []));
  ['AudioContext', 'webkitAudioContext'].forEach(function (name) {
    var Orig = w[name];
    if (!Orig || Orig.__shWrapped) return;
    var Wrapped = function () {
      var ctx = new (Function.prototype.bind.apply(Orig, [null].concat([].slice.call(arguments))))();
      registry.push(ctx);
      return ctx;
    };
    Wrapped.prototype = Orig.prototype;
    Wrapped.__shWrapped = true;
    w[name] = Wrapped;
  });

  if (!isTop) return; // il resto riguarda solo la pagina principale

  /* ---------- 1. salvataggi ---------- */
  var BACKUP = 'sh-app:backup';   // chiave nelle Preferences native
  var ALIVE = 'sh-app:alive';     // segnaposto in localStorage: se manca, la memoria è stata svuotata
  var Prefs = P.Preferences;
  var last = null;

  function snapshot() {
    var o = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k !== ALIVE) o[k] = localStorage.getItem(k);
      }
    } catch (e) {}
    return JSON.stringify(o);
  }
  function save() {
    if (!Prefs) return;
    var s = snapshot();
    if (s === last) return;
    last = s;
    Prefs.set({ key: BACKUP, value: s }).catch(function () { last = null; });
  }
  function restore() {
    if (!Prefs) return Promise.resolve();
    var alive = null;
    try { alive = localStorage.getItem(ALIVE); } catch (e) {}
    if (alive) return Promise.resolve();
    return Prefs.get({ key: BACKUP }).then(function (r) {
      if (r && r.value) {
        var o = JSON.parse(r.value);
        Object.keys(o).forEach(function (k) {
          try { if (localStorage.getItem(k) === null) localStorage.setItem(k, o[k]); } catch (e) {}
        });
      }
    }).catch(function () {}).then(function () {
      try { localStorage.setItem(ALIVE, '1'); } catch (e) {}
    });
  }

  var timer = null;
  function saveSoon() { clearTimeout(timer); timer = setTimeout(save, 400); }
  w.addEventListener('storage', saveSoon);          // scritture fatte dai giochi (iframe)
  w.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
  setInterval(save, 15000);                         // scritture della pagina stessa

  var ready = restore().then(function () { last = null; save(); });
  w.SHApp = { native: true, platform: platform, ready: ready, save: save };

  /* ---------- 3. audio in background ---------- */
  var paused = [];
  function pauseAudio() {
    paused = [];
    (w.__shAudio || []).forEach(function (c) {
      try { if (c.state === 'running') { paused.push(c); c.suspend(); } } catch (e) {}
    });
  }
  function resumeAudio() {
    paused.forEach(function (c) { try { c.resume(); } catch (e) {} });
    paused = [];
  }

  if (P.App) {
    P.App.addListener('pause', function () { save(); pauseAudio(); });
    P.App.addListener('resume', resumeAudio);

    /* ---------- 4. tasto indietro (Android) ---------- */
    if (platform === 'android') {
      P.App.addListener('backButton', function (ev) {
        var openSheet = document.querySelector('.sheet[data-sheet]:not([hidden])');
        if (openSheet) {
          var b = document.querySelector('.sheet-backdrop[data-sheet="' + openSheet.getAttribute('data-sheet') + '"]');
          if (b) { b.click(); return; }
        }
        var pageKind = document.body && document.body.getAttribute('data-page');
        var exit = document.querySelector('[data-exit]');
        if (pageKind === 'play' && exit) { exit.click(); return; }
        if (pageKind === 'home' || !ev.canGoBack) { save(); P.App.exitApp(); return; }
        history.back();
      });
    }
  }
})();
