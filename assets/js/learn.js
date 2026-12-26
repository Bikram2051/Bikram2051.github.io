// The Learn page and every course page: the two-course dashboard, your progress, and search.
(function () {
  'use strict';
  var root = document.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function all(sel, from) { return Array.prototype.slice.call((from || document).querySelectorAll(sel)); }
  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }

  /* ---------- your progress, kept in this browser ---------- */
  var COURSES = {};
  all('[data-course-info]').forEach(function (el) { var c = JSON.parse(el.textContent); COURSES[c.id] = c; });
  function done(c) { try { return JSON.parse(read(c.key)) || {}; } catch (e) { return {}; } }
  function progress() {
    Object.keys(COURSES).forEach(function (id) {
      var c = COURSES[id], ticks = done(c), n = c.lessons.filter(function (l) { return ticks[l[0]]; }).length;
      all('[data-progress="' + id + '"]').forEach(function (box) {
        var count = box.querySelector('[class$="__count"]'), bar = box.querySelector('.meter span');
        box.hidden = box.hasAttribute('data-started') && !n;
        count.textContent = n === c.lessons.length ? 'All ' + n + ' done' : n + ' of ' + c.lessons.length + ' done';
        bar.style.setProperty('--v', 100 * n / c.lessons.length);
      });
      all('[data-lessons="' + id + '"] a[data-id]').forEach(function (a) {
        var on = !!ticks[a.getAttribute('data-id')], word = a.querySelector('.visually-done');
        a.classList.toggle('is-done', on);
        if (on && !word) { word = make('span', 'visually-done', ' (done)'); a.lastElementChild.appendChild(word); }
        else if (!on && word) word.remove();
      });
      var last = read(c.last), at = -1;
      c.lessons.forEach(function (l, i) { if (l[0] === last) at = i; });
      if (at > -1 && ticks[last]) {
        // The last one you opened is done: offer the first one after it that isn't
        for (var i = 1; i <= c.lessons.length; i++) { var j = (at + i) % c.lessons.length; if (!ticks[c.lessons[j][0]]) { at = j; break; } }
      }
      all('[data-continue="' + id + '"]').forEach(function (a) {
        if (at < 0 || n === c.lessons.length) return;
        a.href = c.url + c.lessons[at][1] + '/';
        a.textContent = 'Continue: ' + c.lessons[at][2];
      });
    });
  }
  // The road on a course's front page: a stop fills in when every lesson up to the next one is done.
  // The last stop runs to the end of its part.
  function road() {
    var c = COURSES[document.body.getAttribute('data-course')], stops = all('.route a.stop');
    if (!c || !stops.length) return;
    var ticks = done(c), from = stops.map(function (a) { var bits = a.getAttribute('href').split('/'); for (var i = 0; i < c.lessons.length; i++) if (bits.indexOf(c.lessons[i][1]) > -1) return i; return -1; });
    stops.forEach(function (a, i) {
      var last = i + 1 === from.length, name = from[i] > -1 && c.lessons[from[i]][3];
      var part = c.lessons.slice(from[i], last ? c.lessons.length : from[i + 1]).filter(function (l) { return !last || l[3] === name; });
      a.classList.toggle('is-done', from[i] > -1 && part.every(function (l) { return ticks[l[0]]; }));
    });
  }
  progress(); road();
  document.addEventListener('progresschange', function () { progress(); road(); });
  addEventListener('storage', progress);
  addEventListener('pageshow', function (e) { if (e.persisted) progress(); });

  /* ---------- the two tabs ---------- */
  var tabs = all('[data-tab]'), dash = document.querySelector('.dash');
  if (dash && tabs.length > 1) {
    dash.classList.add('has-tabs');
    var bar = tabs[0].parentNode;
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', 'Choose a course');
    var choose = function (id, by) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-tab') === id, panel = document.getElementById(t.getAttribute('data-tab'));
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panel.hidden = !on;
        panel.classList.toggle('is-in', on && !!by && !still);
        if (on && by === 'key') t.focus();
      });
      document.dispatchEvent(new CustomEvent('figureshown'));
    };
    tabs.forEach(function (t, i) {
      var id = t.getAttribute('data-tab'), panel = document.getElementById(id);
      t.id = 'tab-' + id;
      t.setAttribute('role', 'tab');
      t.setAttribute('aria-controls', id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', t.id);
      t.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        choose(id, 'click');
        history.replaceState(null, '', '#' + id);
      });
      t.addEventListener('keydown', function (e) {
        var to = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if (e.key === ' ') { e.preventDefault(); t.click(); }
        if (to === null) return;
        e.preventDefault();
        to = tabs[(to + tabs.length) % tabs.length].getAttribute('data-tab');
        choose(to, 'key');
        history.replaceState(null, '', '#' + to);
      });
    });
    var wanted = function () { var h = location.hash.slice(1); return tabs.some(function (t) { return t.getAttribute('data-tab') === h; }) ? h : ''; };
    // A link to one course lands with both tabs in view, not below them
    var land = function () {
      var panel = document.getElementById(wanted());
      if (!panel) return;
      panel.style.scrollMarginTop = Math.round(panel.getBoundingClientRect().top - bar.getBoundingClientRect().top + 24) + 'px';
      panel.scrollIntoView({ behavior: 'instant', block: 'start' });
    };
    choose(wanted() || tabs[0].getAttribute('data-tab'));
    if (wanted()) { land(); addEventListener('load', land); }
    addEventListener('hashchange', function () { if (wanted()) { choose(wanted(), 'link'); land(); } });
  }

  /* ---------- the big numbers count up once ---------- */
  var nums = all('[data-count]').filter(function (el) { return /^\d+$/.test(el.textContent.trim()); });
  if (nums.length && !still && 'IntersectionObserver' in window) {
    var eye = new IntersectionObserver(function (list) {
      list.forEach(function (it) {
        if (!it.isIntersecting) return;
        eye.unobserve(it.target);
        var el = it.target, to = +el.textContent, from = performance.now();
        el.style.minWidth = el.offsetWidth + 'px';
        (function tick(now) {
          var p = Math.min(1, Math.max(0, (now - from) / 900));
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        })(from);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { eye.observe(el); });
  }

  /* ---------- search across both courses ---------- */
  var openers = all('[data-search]'), box, input, out, index, on = -1, hits = [];
  var GLASS = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.75"/><path d="M10.2 10.2 15 15"/></svg>';
  var TRY = ['null', 'incremental', 'data leakage', 'OIDC', 'gradient descent', 'execution policy'];
  function fold(s) { return s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u2013\u2014]/g, '-'); }
  function build() {
    box = make('dialog', 'seek');
    box.setAttribute('aria-label', 'Search the courses');
    box.innerHTML = '<div class="seek__top">' + GLASS + '<input class="seek__in" type="search" placeholder="Search both courses" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="seek-list" aria-label="Search both courses"><button class="seek__close" type="button">Close</button></div><div class="seek__list" id="seek-list" role="listbox" aria-label="Results"></div>';
    document.body.appendChild(box);
    input = box.querySelector('input'); out = box.querySelector('.seek__list');
    box.querySelector('.seek__close').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    input.addEventListener('input', look);
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); point(on + (e.key === 'ArrowDown' ? 1 : -1)); }
      if (e.key === 'Enter' && e.target === input && hits[Math.max(on, 0)]) { e.preventDefault(); hits[Math.max(on, 0)].click(); }
    });
    out.addEventListener('click', function (e) { if (e.target.closest('.seek__hit')) box.close(); });
  }
  function point(to) {
    if (!hits.length) return;
    on = (to + hits.length) % hits.length;
    hits.forEach(function (a, i) { a.classList.toggle('is-on', i === on); a.setAttribute('aria-selected', i === on ? 'true' : 'false'); });
    hits[on].scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', hits[on].id);
  }
  function say(text) { out.textContent = ''; hits = []; on = -1; input.removeAttribute('aria-activedescendant'); out.appendChild(make('p', 'seek__say', text)); }
  function idle() {
    say('Try a topic, a tool, or the words of an error message.');
    var row = make('div', 'seek__try');
    TRY.forEach(function (t) { var b = make('button', '', t); b.type = 'button'; b.addEventListener('click', function () { input.value = t; look(); input.focus(); }); row.appendChild(b); });
    out.appendChild(row);
  }
  // The words around the first match, with the matches marked
  function around(text, words) {
    var low = fold(text), at = -1;
    words.forEach(function (w) { var i = low.indexOf(w); if (i > -1 && (at < 0 || i < at)) at = i; });
    var from = at > 60 ? text.indexOf(' ', at - 55) + 1 : 0, cut = text.slice(from, from + 190), p = make('p'), lowCut = fold(cut), i = 0;
    if (from) p.appendChild(document.createTextNode('\u2026'));
    while (i < cut.length) {
      var next = -1, len = 0;
      words.forEach(function (w) { var j = lowCut.indexOf(w, i); if (j > -1 && (next < 0 || j < next)) { next = j; len = w.length; } });
      if (next < 0) break;
      p.appendChild(document.createTextNode(cut.slice(i, next)));
      p.appendChild(make('mark', '', cut.slice(next, next + len)));
      i = next + len;
    }
    p.appendChild(document.createTextNode(cut.slice(i) + (from + 190 < text.length ? '\u2026' : '')));
    return p;
  }
  function look() {
    var q = fold(input.value.trim()), words = q.split(/\s+/).filter(Boolean);
    if (!q) return idle();
    if (!index) return say('Loading the search\u2026');
    var here = document.body.getAttribute('data-course');
    var found = index.found.map(function (it) {
      var score = 0, title = it.low, whole = new RegExp('(^|[^a-z0-9])' + words[0].replace(/[^a-z0-9]/g, '\\$&'));
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (title.indexOf(w) > -1) score += 12; else if (it.text.indexOf(w) > -1) score += 2; else if ((it.p || '').toLowerCase().indexOf(w) > -1) score += 1; else return null;
      }
      if (title === q) score += 40; else if (title.indexOf(q) === 0) score += 20; else if (title.indexOf(q) > -1) score += 8;
      if (words.length > 1 && it.text.indexOf(q) > -1) score += 8;
      if (whole.test(title)) score += 6; else if (whole.test(it.text)) score += 2;
      if (!it.p) score += 5;
      if (here && index.courses[it.c].id === here) score += 2;
      return { it: it, score: score };
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score; });
    if (!found.length) return say('Nothing found for \u201c' + input.value.trim() + '\u201d. Try a shorter word.');
    out.textContent = ''; hits = []; on = -1;
    found.slice(0, 24).forEach(function (f, i) {
      var it = f.it, a = make('a', 'seek__hit');
      a.href = it.u; a.id = 'seek-' + i; a.setAttribute('role', 'option');
      a.appendChild(make('b', '', it.t));
      a.appendChild(make('span', '', (it.p ? it.p + ', ' : it.g ? 'Glossary, ' : '') + index.courses[it.c].short));
      if (it.x) a.appendChild(around(it.x, words));
      out.appendChild(a); hits.push(a);
    });
    out.scrollTop = 0;
    point(0);
  }
  function load() {
    if (index || load.busy) return;
    load.busy = true;
    fetch('/learn/search.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (data) {
      data.found.forEach(function (it) { it.low = fold(it.t); it.text = fold(it.x || ''); });
      index = data;
      if (box && box.open) look();
    }).catch(function () { load.busy = false; if (box) say("The search didn't load. Check your connection, then try again."); });
  }
  function start() {
    if (!box) build();
    load();
    if (!box.open) box.showModal();
    input.select(); look();
  }
  if (openers.length && 'HTMLDialogElement' in window) {
    openers.forEach(function (b) { b.hidden = false; b.addEventListener('click', start); b.addEventListener('pointerenter', load, { once: true }); });
    document.addEventListener('keydown', function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); start(); }
    });
  }

  /* ---------- fetch the next lesson early, so it opens at once ---------- */
  var next = document.querySelector('a[rel="next"]');
  if (next && !(navigator.connection && navigator.connection.saveData)) {
    addEventListener('load', function () { setTimeout(function () { var l = make('link'); l.rel = 'prefetch'; l.href = next.href; document.head.appendChild(l); }, 1500); });
  }
  root.classList.add('learn-ready');
})();
