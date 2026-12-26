// Figures that move. A diagram plays step by step when it comes into view, charts draw themselves,
// and every moving figure has a pause button and steps you can jump to.
//
// To make a diagram move, wrap its parts in <g data-say="What happens here."> in the order they should appear.
//   data-chip="CSV"   the word that travels along the lines of this step
//   data-each         let the boxes of this step arrive one after the other
//   data-draw="2"     take this many seconds to draw the lines
//   data-still        nothing travels along the lines of this step
//   data-plain        don't mark the boxes of this step
// Visitors who ask for less motion get the finished figure, and can still step through it.
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var less = window.matchMedia('(prefers-reduced-motion: reduce)');
  function all(sel, from) { return Array.prototype.slice.call((from || document).querySelectorAll(sel)); }
  function clamp(v, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, v)); }
  function out(p) { p = clamp(p); return 1 - Math.pow(1 - p, 3); }
  function both(p) { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function svg(tag, set, text) { var e = document.createElementNS(NS, tag); for (var k in set) e.setAttribute(k, set[k]); if (text !== undefined) e.textContent = text; return e; }
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  // Long enough to read the line and see what moves
  function pace(say) { return Math.max(2.6, 0.9 + say.split(/\s+/).length * 0.24); }

  var PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.2v11.6L13.5 8z"/></svg>';
  var STOP = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2h3v12h-3zM9.5 2h3v12h-3z"/></svg>';
  var AGAIN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M13 8a5 5 0 1 1-1.6-3.7"/><path d="M13.9 1.2v4.6H9.3z"/></svg>';

  /* ---------- the player: a clock, a play button and one bar for each step ---------- */
  // steps: [{ say, len }]   draw(t, now): t in seconds, now is the step it belongs to, or -1 at the end
  function player(fig, steps, draw, after) {
    var starts = [], total = 0;
    steps.forEach(function (s) { starts.push(total); total += s.len; });
    var bar = make('div', 'mg__bar'), play = make('button', 'mg__play'), row = make('div', 'mg__steps'), say = make('p', 'mg__say');
    play.type = 'button';
    var right = make('div', 'mg__right');
    right.appendChild(row);
    bar.appendChild(play); bar.appendChild(right); bar.appendChild(say);
    var fills = steps.map(function (s, i) {
      var b = make('button'), f = make('i');
      b.type = 'button';
      b.setAttribute('aria-label', 'Step ' + (i + 1) + ': ' + s.say);
      b.appendChild(f); row.appendChild(b);
      b.addEventListener('click', function () { touched = true; t = starts[i]; run(!less.matches); if (less.matches) { t = starts[i] + s.len - 0.01; paint(); } });
      return f;
    });
    if (after) after.parentNode.insertBefore(bar, after.nextSibling); else fig.appendChild(bar);

    var t = total, on = false, last = 0, frame = 0, touched = false, begun = false, state = '';
    function at() { for (var i = starts.length - 1; i > 0; i--) if (t >= starts[i]) return i; return 0; }
    function paint() {
      var over = t >= total, now = at();
      draw(over ? total : t, over ? -1 : now);
      fills.forEach(function (f, i) { f.style.setProperty('--p', over ? 1 : clamp((t - starts[i]) / steps[i].len)); });
      say.textContent = steps[now].say;
      var want = on ? 'on' : over ? 'over' : 'off';
      if (want !== state) {
        state = want;
        play.innerHTML = on ? STOP : over ? AGAIN : PLAY;
        play.setAttribute('aria-label', on ? 'Pause' : over ? 'Play again' : 'Play');
      }
    }
    function tick(time) {
      frame = 0;
      if (!on) return;
      t += Math.min(0.1, (time - last) / 1000); last = time;
      if (t >= total) { t = total; on = false; }
      paint();
      if (on) frame = requestAnimationFrame(tick);
    }
    function run(go) {
      on = go;
      begun = true;
      if (on) { if (t >= total) t = 0; last = performance.now(); if (!frame) frame = requestAnimationFrame(tick); }
      paint();
    }
    play.addEventListener('click', function () {
      touched = true;
      if (!less.matches) return run(!on);
      // Less motion: the button goes to the next step instead
      var n = t >= total ? 0 : at() + 1;
      t = n < steps.length ? starts[n] + steps[n].len - 0.01 : total;
      begun = true; paint();
    });
    function fit() {
      var tall = 0, keep = say.textContent;
      say.style.minHeight = '';
      steps.forEach(function (s) { say.textContent = s.say; tall = Math.max(tall, say.offsetHeight); });
      say.textContent = keep;
      if (tall) say.style.minHeight = tall + 'px';
    }
    fit();
    addEventListener('resize', fit);
    document.addEventListener('figureshown', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

    // Play once when the figure is in view. Pause when it leaves.
    var held = false;
    if ('IntersectionObserver' in window && !less.matches) {
      t = 0;
      new IntersectionObserver(function (list) {
        var seen = list[list.length - 1].isIntersecting;
        if (seen && !begun) run(true);
        else if (seen && held) { held = false; run(true); }
        else if (!seen && on) { held = true; run(false); }
      }, { threshold: 0.45 }).observe(after || fig);
    }
    paint();
    var api = { seek: function (to) { t = clamp(to, 0, total); on = false; begun = true; paint(); }, total: total, starts: starts, run: run };
    fig.motion = api;
    return api;
  }

  /* ---------- lines, and what travels along them ---------- */
  function track(line) {
    var len = 0, spots = [];
    try { len = line.getTotalLength(); for (var i = 0; i <= 60; i++) { var p = line.getPointAtLength(len * i / 60); spots.push([p.x, p.y]); } } catch (e) { len = 0; }
    return { el: line, len: len, dash: /\bdash\b/.test(line.getAttribute('class')), tip: line.getAttribute('marker-end'), at: function (p) {
      if (!len) return [0, 0];
      p = clamp(p) * 60; var a = Math.floor(p), b = Math.min(60, a + 1), f = p - a;
      return [spots[a][0] + (spots[b][0] - spots[a][0]) * f, spots[a][1] + (spots[b][1] - spots[a][1]) * f];
    } };
  }
  function drawn(k, p) {
    var e = k.el;
    if (k.dash || !k.len) { e.style.opacity = 0.18 + 0.82 * p; return; }
    if (k.tip) { if (p < 1) e.removeAttribute('marker-end'); else e.setAttribute('marker-end', k.tip); }
    if (p >= 1) { e.style.strokeDasharray = ''; e.style.strokeDashoffset = ''; e.style.opacity = ''; return; }
    e.style.opacity = p > 0 ? 1 : 0;
    e.style.strokeDasharray = k.len + ' ' + (k.len + 4);
    e.style.strokeDashoffset = k.len * (1 - p);
  }
  function chip(word) {
    var g = svg('g', { 'class': 'mg-go' });
    if (!word) { g.appendChild(svg('circle', { r: 6.5, 'class': 'mg-chip' })); return g; }
    var text = svg('text', { 'class': 'mg-word', 'text-anchor': 'middle', y: 4 }, word), w = 14 + word.length * 7.1;
    g.appendChild(svg('rect', { x: -w / 2, y: -10.5, width: w, height: 21, rx: 10.5, 'class': 'mg-chip' }));
    g.appendChild(text);
    return g;
  }

  /* ---------- a drawing made of <g data-say> steps ---------- */
  all('figure.diagram').forEach(function (fig) {
    var pic = fig.querySelector('svg'), groups = all('g[data-say]', fig), box = fig.querySelector('.canvas');
    if (!pic || !groups.length || !pic.getBBox) return;
    var top = svg('g', { 'aria-hidden': 'true' });
    pic.appendChild(top);
    var parts = groups.map(function (g) {
      var lines = [], units = [];
      Array.prototype.forEach.call(g.children, function (e) {
        var cls = e.getAttribute('class') || '';
        if (/^(path|line)$/.test(e.tagName) && /\bedge\b/.test(cls)) return lines.push(track(e));
        if (!units.length || (g.hasAttribute('data-each') && (/\bbox\b/.test(cls) || !g.querySelector('.box')))) units.push([]);
        units[units.length - 1].push(e);
      });
      var go = g.hasAttribute('data-still') ? [] : lines.filter(function (k) { return k.len > 24; });
      var part = { g: g, lines: lines, units: units, go: go, draw: +g.getAttribute('data-draw') || 0.7, chips: [], dots: [] };
      part.gap = go.length > 5 ? 0.05 : 0.22;
      var word = g.getAttribute('data-chip');
      part.chips = go.map(function (k, i) { var c = chip(go.length > 5 ? '' : i && word ? '' : word); if (go.length > 5) c.firstChild.setAttribute('r', 4); c.style.display = 'none'; top.appendChild(c); return c; });
      part.dots = go.map(function () { var c = svg('circle', { r: 3, 'class': 'mg-dot' }); c.style.display = 'none'; top.insertBefore(c, top.firstChild); return c; });
      part.land = go.length ? 0.35 + part.draw + part.gap * (go.length - 1) : 0;
      try { var b = g.getBBox(); part.mid = b.x + b.width / 2; } catch (e) { part.mid = 0; }
      return part;
    });
    var steps = groups.map(function (g, i) {
      var say = g.getAttribute('data-say');
      return { say: say, len: Math.max(pace(say), parts[i].land + 1.4) };
    }), starts = [], sum = 0;
    steps.forEach(function (s) { starts.push(sum); sum += s.len; });
    var wide = pic.viewBox.baseVal.width || 900, was = -2;

    player(fig, steps, function (t, now) {
      parts.forEach(function (part, i) {
        var here = now < 0 ? 99 : t - starts[i], live = now >= 0;
        if (now !== was) part.g.classList.toggle('is-now', i === now);
        if (here > 6 && part.settled && !live) return hide(part);
        part.settled = here > 6;
        part.lines.forEach(function (k, j) { drawn(k, both((here - part.gap * Math.min(j, part.go.length)) / part.draw)); });
        part.units.forEach(function (unit, j) {
          var p = out((here - part.land - j * Math.min(0.14, 1.3 / part.units.length)) / 0.55);
          unit.forEach(function (e) {
            e.style.opacity = p >= 1 ? '' : 0.18 + 0.82 * p;
            e.style.transform = p >= 1 || less.matches ? '' : 'translateY(' + (7 * (1 - p)).toFixed(2) + 'px)';
          });
        });
        part.go.forEach(function (k, j) {
          var p = (here - 0.2 - part.gap * j) / (part.draw + 0.35), show = live && !less.matches && p > 0 && p < 1;
          part.chips[j].style.display = show ? '' : 'none';
          if (show) { var a = k.at(both(p)); part.chips[j].setAttribute('transform', 'translate(' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ')'); }
          // Once a line is there, small dots keep running along it
          var flow = here - part.land - 0.6, on = live && !less.matches && flow > 0 && part.go.length < 6;
          part.dots[j].style.display = on ? '' : 'none';
          if (on) { var q = (flow / 2.1 + j * 0.37) % 1, b = k.at(q); part.dots[j].setAttribute('cx', b[0].toFixed(1)); part.dots[j].setAttribute('cy', b[1].toFixed(1)); part.dots[j].style.opacity = Math.min(1, 5 * Math.min(q, 1 - q)); }
        });
      });
      // On a phone the drawing is wider than the screen, so follow the step
      if (now !== was && now >= 0 && box.scrollWidth > box.clientWidth + 4) {
        var to = parts[now].mid / wide * pic.clientWidth - box.clientWidth / 2;
        if (box.scrollTo) box.scrollTo({ left: Math.max(0, to), behavior: less.matches ? 'auto' : 'smooth' }); else box.scrollLeft = to;
      }
      was = now;
    }, box);
    function hide(part) { part.chips.concat(part.dots).forEach(function (c) { c.style.display = 'none'; }); }
  });

  /* ---------- charts draw themselves once, and answer when you point at them ---------- */
  function once(el, go, ms) {
    if (less.matches || !('IntersectionObserver' in window)) return go(1);
    go(0);
    var eye = new IntersectionObserver(function (list) { if (list[list.length - 1].isIntersecting) { eye.disconnect(); roll(go, ms); } }, { threshold: 0.4 });
    eye.observe(el);
  }
  function roll(go, ms) {
    var from = performance.now();
    (function step(now) { var p = clamp((now - from) / (ms || 1700)); go(p); if (p < 1) requestAnimationFrame(step); })(from);
  }
  all('figure.chart .chart-card').forEach(function (card, n) {
    var pic = card.querySelector('svg.bc, svg.lc');
    if (!pic) return;
    var go, bars = all('.bar', pic);
    if (pic.classList.contains('bc')) {
      var vals = all('.val', pic).map(function (v) { var s = v.textContent; return { el: v, text: s, to: parseFloat(s.replace(/,/g, '')), places: (s.split('.')[1] || '').length, x: +v.getAttribute('x') }; });
      go = function (p) {
        bars.forEach(function (b, i) {
          var q = out((p * 1.7 - i * 0.5 / bars.length) / 1.1);
          b.style.transform = q >= 1 ? '' : 'scaleX(' + Math.max(0.001, q) + ')';
        });
        vals.forEach(function (v, i) {
          var q = out((p * 1.7 - i * 0.5 / bars.length) / 1.1);
          if (q >= 1) { v.el.textContent = v.text; v.el.setAttribute('x', v.x); return; }
          v.el.textContent = (v.to * q).toFixed(v.places).replace(/\B(?=(\d{3})+(?!\d))/g, v.places ? '' : ',');
          v.el.setAttribute('x', 178 + (v.x - 178) * q);
        });
      };
      bars.forEach(function (b) { b.style.transformOrigin = '170px 0'; });
    } else {
      // A curtain opens from left to right over the lines and points
      var id = 'open-' + n, clip = svg('clipPath', { id: id }), hole = svg('rect', { x: 0, y: -10, height: 320, width: 720 }), g = svg('g', { 'clip-path': 'url(#' + id + ')' });
      clip.appendChild(hole); pic.appendChild(clip);
      var marks = all('.s, .p', pic), labels = all('.dl', pic);
      if (!marks.length) return;
      pic.insertBefore(g, marks[0]);
      marks.forEach(function (m) { g.appendChild(m); });
      go = function (p) { hole.setAttribute('width', p >= 1 ? 740 : 56 + 526 * both(p)); labels.forEach(function (l) { l.style.opacity = clamp((p - 0.85) / 0.15); }); };
    }
    once(card, go);
    if (!less.matches) {
      var again = make('button', 'chart-again');
      again.type = 'button'; again.innerHTML = AGAIN;
      again.setAttribute('aria-label', 'Draw the chart again');
      again.addEventListener('click', function () { roll(go); });
      card.appendChild(again);
    }

    // The numbers behind the marks, in one box that follows the pointer
    var tip = make('div', 'mg-tip'), rule = null, cols = [];
    tip.hidden = true; card.appendChild(tip);
    all('.bar, .p, .hit', pic).forEach(function (m) {
      var title = m.querySelector('title');
      if (!title) return;
      var x = m.hasAttribute('cx') ? +m.getAttribute('cx') : null, y = m.hasAttribute('cy') ? +m.getAttribute('cy') : null, words = title.textContent;
      m.setAttribute('aria-label', words); title.remove();
      if (x === null) { cols.push({ bar: m, words: [words] }); return; }
      var col = cols.filter(function (c) { return Math.abs(c.x - x) < 1; })[0];
      if (!col) cols.push(col = { x: x, y: y, words: [] });
      col.y = Math.min(col.y, y); col.words.push(words);
    });
    if (!cols.length) return;
    if (cols[0].x !== undefined) { rule = svg('line', { y1: 18, y2: 258, 'class': 'mg-rule' }); rule.style.display = 'none'; pic.insertBefore(rule, pic.firstChild); }
    function show(e) {
      var b = pic.getBoundingClientRect(), c = card.getBoundingClientRect(), k = b.width / pic.viewBox.baseVal.width, x = (e.clientX - b.left) / k, y = (e.clientY - b.top) / k, col, px, py;
      if (rule) {
        if (x < 40 || x > 600) return hide();
        col = cols.reduce(function (a, d) { return Math.abs(d.x - x) < Math.abs(a.x - x) ? d : a; });
        px = col.x; py = col.y;
        rule.setAttribute('x1', px); rule.setAttribute('x2', px); rule.style.display = '';
      } else {
        col = cols.filter(function (d) { var r = d.bar.getBoundingClientRect(); return e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8; })[0];
        if (!col) return hide();
        var r = col.bar.getBoundingClientRect();
        px = clamp(x, 60, 640); py = (r.top - b.top) / k;
      }
      tip.textContent = '';
      col.words.forEach(function (w) { tip.appendChild(make('div', '', w)); });
      tip.hidden = false;
      var half = tip.offsetWidth / 2 + 4;
      tip.style.left = clamp(b.left - c.left + px * k, half, Math.max(half, c.width - half)) + 'px';
      tip.style.top = Math.max(tip.offsetHeight + 4, b.top - c.top + py * k) + 'px';
    }
    function hide() { tip.hidden = true; if (rule) rule.style.display = 'none'; }
    pic.addEventListener('pointermove', show);
    pic.addEventListener('pointerdown', show);
    pic.addEventListener('pointerleave', hide);
  });

  /* ---------- the road on a course's front page: the stops arrive, and one car drives past them ---------- */
  all('.route svg').forEach(function (pic) {
    var stops = all('.stop', pic), car = svg('circle', { cy: 73, r: 8, 'class': 'mg-chip', 'aria-hidden': 'true' });
    if (!stops.length || less.matches) return;
    var xs = stops.map(function (s) { return +s.querySelector('circle').getAttribute('cx'); });
    pic.insertBefore(car, stops[0]);
    once(pic, function (p) {
      var x = 112 + 860 * both(p);
      car.setAttribute('cx', x);
      car.style.opacity = p >= 1 ? 0 : 1;
      stops.forEach(function (s, i) {
        var q = p >= 1 ? 1 : out((x - xs[i] + 40) / 90);
        s.style.opacity = q >= 1 ? '' : 0.15 + 0.85 * q;
        s.style.transformOrigin = xs[i] + 'px 73px';
        s.style.transform = q >= 1 ? '' : 'scale(' + (0.7 + 0.3 * q) + ')';
      });
    }, 2600);
  });

  /* ---------- bars in the exercises slide to their new length ---------- */
  if ('MutationObserver' in window && !less.matches && Element.prototype.animate) {
    all('.widget').forEach(function (w) {
      var old = all('.wb-fill', w).map(function (f) { return f.style.width; });
      new MutationObserver(function () {
        var now = all('.wb-fill', w), next = now.map(function (f) { return f.style.width; });
        if (now.length === old.length) now.forEach(function (f, i) { if (old[i] !== next[i]) f.animate([{ width: old[i] }, { width: next[i] }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' }); });
        old = next;
      }).observe(w, { childList: true, subtree: true });
    });
  }

  window.Motion = { player: player, pace: pace, clamp: clamp, out: out, both: both, svg: svg, less: less };
})();
