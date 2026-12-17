/* Small Hours · comportamento del sito. Nessuna libreria. */
(function () {
  const SH = window.SH || {};
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ''));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  /* lingua ricordata */
  $$('[data-setlang]').forEach((a) => a.addEventListener('click', () => {
    const p = store.get('sh:v1:profile') || {}; p.lang = a.dataset.setlang; store.set('sh:v1:profile', p);
  }));

  /* fogli dal basso */
  let lastFocus = null;
  const openSheet = (n) => { lastFocus = document.activeElement; $$(`[data-sheet="${n}"]`).forEach((x) => (x.hidden = false)); const f = $(`.sheet[data-sheet="${n}"] button, .sheet[data-sheet="${n}"] textarea`); if (f) f.focus(); };
  const closeSheet = (n) => { $$(`[data-sheet="${n}"]`).forEach((x) => (x.hidden = true)); if (lastFocus) lastFocus.focus(); };
  $$('.sheet-backdrop[data-sheet]').forEach((b) => b.addEventListener('click', () => closeSheet(b.dataset.sheet)));
  $$('.sheet[data-sheet]').forEach((s) => s.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => closeSheet(s.dataset.sheet))));
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') $$('.sheet[data-sheet]:not([hidden])').forEach((s) => closeSheet(s.dataset.sheet)); });

  /* parere */
  $$('[data-feedback]').forEach((b) => b.addEventListener('click', () => openSheet('fb')));
  const send = $('#fbSend');
  if (send) send.addEventListener('click', () => {
    const txt = ($('#fbText').value || '').trim();
    if (!txt) { $('#fbText').focus(); return; }
    const meta = `\n\n— ${location.pathname} · ${navigator.userAgent}`;
    if (SH.email) {
      location.href = `mailto:${SH.email}?subject=${encodeURIComponent('Small Hours · parere')}&body=${encodeURIComponent(txt + meta)}`;
    } else {
      const done = () => { $('#fbMsg').textContent = SH.t['fb.copied']; };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done); else done();
    }
  });

  /* giorno e sfida */
  const locale = SH.lang === 'it' ? 'it-IT' : 'en-GB';
  const now = new Date();
  const launch = new Date(SH.launch + 'T00:00:00');
  const dayN = Math.max(1, Math.floor((now - launch) / 864e5) + 1);
  const games = SH.games || [];
  const featured = games.length ? games[(dayN - 1) % games.length] : null;
  const today = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  $$('[data-today]').forEach((el) => (el.textContent = today));
  if (featured) {
    const a = $('[data-featured]'); if (a) a.href = SH.root + featured.play;
    const im = $('[data-featured-img]'); if (im) im.src = SH.root + featured.cover;
    const ft = $('[data-featured-title]'); if (ft) ft.textContent = featured.title;
    const fh = $('[data-featured-hook]'); if (fh) fh.textContent = featured.hook;
    const fm = $('[data-featured-meta]'); if (fm) fm.textContent = featured.minutesTxt + ' ' + SH.t['game.min'] + ' · ' + SH.t['home.onehand'];
    const tk = $('[data-ticket-n]'); if (tk) tk.textContent = fmt(SH.t['home.ticket'], { n: dayN });
    const en = $('[data-ends]');
    if (en) { const tk2 = () => { const d = new Date(); const m = new Date(d); m.setHours(24, 0, 0, 0); const s = Math.max(0, (m - d) / 1000); en.textContent = fmt(SH.t['home.ends'], { t: `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min` }); }; tk2(); setInterval(tk2, 30000); }

    const tx = $('[data-featured-text]'); if (tx) tx.textContent = fmt(SH.t['home.today'], { game: featured.title, min: featured.minutes[1] });
  }
  const dn = $('[data-daily-n]'); if (dn) dn.textContent = fmt(SH.t['daily.eyebrow'], { n: dayN }) + ' · ' + today;
  const cd = $('[data-countdown]');
  if (cd) {
    const tick = () => {
      const d = new Date(); const m = new Date(d); m.setHours(24, 0, 0, 0);
      const s = Math.max(0, (m - d) / 1000); const h = Math.floor(s / 3600); const mi = Math.floor((s % 3600) / 60);
      cd.textContent = fmt(SH.t['daily.body'], { t: `${h} h ${mi} min` });
    };
    tick(); setInterval(tick, 30000);
  }

  /* progressi letti dai giochi */
  function progressOf(slug) {
    if (slug === 'ultima-corsa') {
      let s = null; try { s = JSON.parse(localStorage.getItem('uc-season') || 'null'); } catch (e) {}
      if (!s || !Array.isArray(s.stars)) return null;
      const stars = s.stars.reduce((a, b) => a + (b || 0), 0);
      const done = s.stars.filter((x) => x > 0).length;
      return { stars, done, open: Math.min(done + 1, 10), total: 10 };
    }
    if (slug === 'lontano-dal-fuoco') {
      let w = null; try { w = JSON.parse(localStorage.getItem('scout.patrol.v2') || 'null'); } catch (e) {}
      if (!w) return null;
      const done = Array.from({ length: 10 }, (_, i) => w[i] === true).filter(Boolean).length;
      if (!done) return null;
      let next = 0; while (next < 10 && w[next] === true) next++;
      return { stars: null, done, open: Math.min(next + 1, 10), total: 10, label: SH.t['game.outing'] };
    }
    if (slug === 'il-guardiano-del-faro') {
      let f = null; try { f = JSON.parse(localStorage.getItem('small-hours:guardiano-del-faro:campaign-v1') || 'null'); } catch (e) {}
      const done = f ? Math.max(0, Math.min(10, f.highestCompletedLevel | 0)) : 0;
      if (!done) return null;
      return { stars: null, done, open: Math.min(done + 1, 10), total: 10, label: SH.t['game.watch'] + ' · ' + fmt(SH.t['game.watchDone'], { d: done, t: 10 }) };
    }
    if (slug === 'la-demeter') {
      let d = null; try { d = JSON.parse(localStorage.getItem('demeter-voyage-18') || 'null'); } catch (e) {}
      const v = d && d.current;
      if (!v || !v.night) return null;
      const done = v.won ? 10 : v.night - (v.day && !v.end ? 0 : 1);
      if (done <= 0) return null;
      return { stars: null, done, open: Math.min(v.day && !v.end ? v.night + 1 : v.night, 10), total: 10, label: SH.t['game.night'] };
    }
    return null;
  }
  let totS = 0, totC = 0;
  games.forEach((g) => {
    const p = progressOf(g.slug);
    if (!p) return;
    const step = fmt(p.label || SH.t['game.chapter'], { n: p.open, t: p.total });
    totS += p.stars || 0; totC += p.open;
    const label = p.stars == null ? step : step + ' · ' + fmt(SH.t['game.stars'], { n: p.stars });
    $$(`[data-mine="${g.slug}"]`).forEach((el) => (el.textContent = label));
    if (p.stars != null) $$(`[data-mine-stars="${g.slug}"]`).forEach((el) => (el.textContent = p.stars + ' ★'));
    const list = $('[data-continue-list]');
    if (list && p.done > 0) {
      $('[data-continue]').hidden = false;
      list.insertAdjacentHTML('beforeend', `<a class="row-card" data-game="${g.slug}" href="${SH.root + g.play}"><img src="${SH.root}${g.icon}" alt=""><div><p class="row-card__title">${g.title}</p><div class="t-small">${step}</div><div class="progress" style="margin-top:8px"><i style="width:${Math.round(p.done / p.total * 100)}%"></i></div></div>${p.stars == null ? '' : `<span class="stars">${p.stars} ★</span>`}</a>`);
    }
  });
  const ts = $('[data-total-stars]'); if (ts) ts.textContent = totS;
  const tc = $('[data-total-chapters]'); if (tc) tc.textContent = totC;

  const reset = $('[data-reset]');
  if (reset) reset.addEventListener('click', () => {
    if (!confirm(SH.t['progress.resetConfirm'])) return;
    try { Object.keys(localStorage).filter((k) => /^(uc-|nv-|sh:|demeter-voyage-|scout\.|small-hours:guardiano-del-faro:)/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch (e) {}
    location.reload();
  });

  /* uscita dal gioco */
  const ex = $('[data-exit]'); if (ex) ex.addEventListener('click', () => openSheet('exit'));
})();
