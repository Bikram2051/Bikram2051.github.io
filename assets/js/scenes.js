// The two moving pictures on the Learn page: what the pipeline does to the crashes,
// and how a decision tree sorts the drivers. The numbers come from lesson 9 and lesson 5.
(function () {
  'use strict';
  var M = window.Motion;
  if (!M) return;
  var clamp = M.clamp, both = M.both, out = M.out, svg = M.svg;
  function comma(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function mix(a, b, p) { return a + (b - a) * p; }
  // The same "random" order every time, so a step looks the same when you go back to it
  function order(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  var scenes = {};

  /* Each dot is 1,000 crashes. Five rules leave 64 of the 203. */
  scenes.funnel = function (fig, pic) {
    var LEFT = [203100, 115016, 71950, 69291, 65286, 64109], KEEP = [203, 115, 72, 69, 65, 64];
    var steps = ["Victoria's record holds 203,100 crashes. Some can't answer your question.", 'Keep the crashes with exactly two vehicles.', 'Both must be passenger vehicles.', 'Both weights must make sense.', 'Each car needs exactly one driver.', 'Both cars need a year you can use. That leaves 64,109 fair matches.'];
    var OUT = [['not two', 'vehicles', 20], ['not both', 'cars', 195], ['odd', 'weight', 312], ['no clear', 'driver', 384], ['no', 'year', 472]];
    var big = svg('text', { x: 14, y: 42, 'class': 'huge' }), unit = svg('text', { x: 158, y: 41, 'class': 'quiet unit' });
    pic.appendChild(big); pic.appendChild(unit);
    var lost = svg('text', { x: 14, y: 236, 'class': 'quiet' }, 'Left out');
    pic.appendChild(lost);
    var names = OUT.map(function (o) {
      var g = svg('g', {});
      g.appendChild(svg('text', { x: o[2] - 5, y: 376, 'class': 'quiet small' }, o[0]));
      g.appendChild(svg('text', { x: o[2] - 5, y: 397, 'class': 'quiet small' }, o[1]));
      pic.appendChild(g); return g;
    });
    var dots = [], i;
    for (i = 0; i < 203; i++) {
      var gone = 0; while (gone < 5 && i < KEEP[gone + 1]) gone++;   // the rule that takes this dot out, 5 for none
      var c = svg('circle', { r: 6, 'class': 'd' });
      pic.appendChild(c);
      dots.push({ c: c, gone: gone, x: 20 + Math.floor(i / 7) * 18.4, y: 72 + (i % 7) * 18.4, o: order(i), n: gone < 5 ? i - KEEP[gone + 1] : 0 });
    }
    dots.forEach(function (d) { if (d.gone < 5) { d.x2 = OUT[d.gone][2] + Math.floor(d.n / 8) * 13.2; d.y2 = 256 + (d.n % 8) * 13.2; } });
    var lens = steps.map(function (s) { return M.pace(s); }), starts = [], sum = 0;
    lens.forEach(function (l) { starts.push(sum); sum += l; });
    M.player(fig, steps.map(function (s, k) { return { say: s, len: lens[k] }; }), function (t, now) {
      var over = now < 0, n = LEFT[0], first = over ? 1 : clamp(t / 1.1);
      for (var k = 1; k < 6; k++) { var p = over ? 1 : both((t - starts[k] - 0.3) / 1.3); n -= (LEFT[k - 1] - LEFT[k]) * p; }
      big.textContent = comma(over ? LEFT[5] : n * out(first));
      unit.textContent = (over || now === 5) && n < 64500 ? 'fair matches' : 'crashes';
      unit.setAttribute('x', 22 + big.textContent.length * 20.2);
      lost.style.opacity = over ? 1 : clamp((t - starts[1]) * 2);
      names.forEach(function (g, k) { g.style.opacity = over ? 1 : out((t - starts[k + 1] - 0.9) / 0.5); });
      dots.forEach(function (d, i) {
        var pop = over ? 1 : out((t - 0.6 * i / 203) / 0.45), x = d.x, y = d.y, r = 6 * pop, went = 0;
        if (d.gone < 5) {
          went = over ? 1 : (t - starts[d.gone + 1] - 0.25 - d.o * 0.6) / 0.85;
          var e = both(went);
          x = mix(d.x, d.x2, e); y = mix(d.y, d.y2, went <= 0 ? 0 : went >= 1 ? 1 : went * went); r = mix(6 * pop, 4.3, e);
        }
        d.c.setAttribute('cx', x.toFixed(1)); d.c.setAttribute('cy', y.toFixed(1)); d.c.setAttribute('r', r.toFixed(2));
        d.c.setAttribute('class', went > 0 ? 'd is-out' : 'd');
      });
    });
  };

  /* Each dot is 1,000 drivers. Two questions put them in four boxes. */
  scenes.sorter = function (fig, pic) {
    var BINS = [{ n: 33, hurt: 3, rate: 8.2, x: 72, who: '60 or less' }, { n: 23, hurt: 3, rate: 13.1, x: 208, who: 'over 60' }, { n: 33, hurt: 5, rate: 15.6, x: 352, who: 'under 60' }, { n: 8, hurt: 2, rate: 28.8, x: 488, who: '60 or over*' }];
    var steps = ['96,976 drivers. Which ones were killed or badly hurt?', 'The tree asks one question first: was the other car much heavier?', 'Then one more on each side: how fast was the road, and how old was the driver?', 'Now look at the boxes. In the last one, 28.8% were killed or badly hurt.'];
    function text(x, y, cls, words, mid) { var e = svg('text', { x: x, y: y, 'class': cls, 'text-anchor': mid || 'middle' }, words); pic.appendChild(e); return e; }
    function line(d) { var e = svg('path', { d: d, 'class': 'line' }); pic.appendChild(e); return e; }
    var tree = [line('M280 112V122H140V136'), line('M280 112V122H420V136'), line('M140 214V224H72V238'), line('M140 214V224H208V238'), line('M420 214V224H352V238'), line('M420 214V224H488V238')];
    var asks = [text(280, 105, 'strong', 'Other car over 87.5 kg heavier?'), text(140, 207, 'strong', 'Speed limit'), text(420, 207, 'strong', "Driver's age")];
    var sides = [text(132, 135, 'quiet small', 'no', 'end'), text(428, 135, 'quiet small', 'yes', 'start')];
    var whos = BINS.map(function (b) { return text(b.x, 339, 'quiet small', b.who); });
    var rates = BINS.map(function (b) { return text(b.x, 371, 'huge rate', ''); });
    var note = text(556, 394, 'quiet tiny', '* or age unknown', 'end');
    var dots = [];
    BINS.forEach(function (b, k) { for (var i = 0; i < b.n; i++) { dots.push({ bin: k, i: i, hurt: i < b.hurt, o: 0 }); } });
    // Shuffle once so the start is a crowd, not four neat blocks
    dots.map(function (d, i) { return [order(i + 3), d]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (q, i) { q[1].a = i; });
    var seat = [0, 0];
    dots.slice().sort(function (a, b) { return a.a - b.a; }).forEach(function (d) {
      var side = d.bin < 2 ? 0 : 1, s = seat[side]++, cols = side ? 11 : 14, b = BINS[d.bin], w = d.bin === 3 ? 4 : 6;
      d.p = [[280 + (d.a % 20 - 9.5) * 13.4, 16 + Math.floor(d.a / 20) * 15.5], [(side ? 420 : 140) + (s % cols - (cols - 1) / 2) * 13.4, 146 + Math.floor(s / cols) * 13.4], [0, 0]];
      // the hurt ones sit in the first row of their box
      d.p[2] = [b.x + (d.i % w - (w - 1) / 2) * 13.4, 248 + Math.floor(d.i / w) * 13.4];
      d.o = order(d.a + 50);
      d.c = svg('circle', { r: 5.2, 'class': 'd' }); pic.appendChild(d.c);
    });
    var lens = steps.map(function (s) { return M.pace(s) + 0.7; }), starts = [], sum = 0;
    lens.forEach(function (l) { starts.push(sum); sum += l; });
    M.player(fig, steps.map(function (s, k) { return { say: s, len: lens[k] }; }), function (t, now) {
      var over = now < 0;
      function after(k, wait, len) { return over ? 1 : clamp((t - starts[k] - wait) / len); }
      function fade(e, p) { e.style.opacity = p; }
      fade(asks[0], after(1, 0, 0.4)); sides.concat(tree.slice(0, 2)).forEach(function (e) { fade(e, after(1, 0.2, 0.4)); });
      fade(asks[1], after(2, 0, 0.4)); fade(asks[2], after(2, 0, 0.4)); tree.slice(2).forEach(function (e) { fade(e, after(2, 0.2, 0.4)); });
      whos.forEach(function (e, k) { fade(e, after(2, 1.4 + k * 0.1, 0.4)); });
      rates.forEach(function (e, k) { var p = after(3, 0.5 + k * 0.25, 0.9); fade(e, clamp(p * 4)); e.textContent = (BINS[k].rate * out(p)).toFixed(1) + '%'; });
      fade(note, after(2, 1.8, 0.4));
      dots.forEach(function (d) {
        var pop = over ? 1 : out((t - d.o * 0.7) / 0.4);
        var a = both(after(1, 0.5 + d.o * 0.9, 0.9)), b = both(after(2, 0.5 + d.o * 0.9, 0.9)), h = d.hurt ? after(3, 0.3 + d.bin * 0.25, 0.3) : 0;
        var x = mix(mix(d.p[0][0], d.p[1][0], a), d.p[2][0], b), y = mix(mix(d.p[0][1], d.p[1][1], a), d.p[2][1], b);
        d.c.setAttribute('cx', x.toFixed(1)); d.c.setAttribute('cy', y.toFixed(1));
        d.c.setAttribute('r', (5.2 * pop + (h > 0 && h < 1 ? 3 * Math.sin(h * Math.PI) : 0)).toFixed(2));
        d.c.setAttribute('class', h > 0 ? 'd is-hurt' : 'd');
      });
    });
  };

  Array.prototype.forEach.call(document.querySelectorAll('.mg[data-scene]'), function (fig) {
    var pic = fig.querySelector('svg'), scene = scenes[fig.getAttribute('data-scene')];
    if (pic && scene) scene(fig, pic);
  });
})();
