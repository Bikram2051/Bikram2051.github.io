/* Lesson "Read handwriting with PyTorch": the network the lesson trains, running on the page.
   Its 9,930 weights are stored as whole numbers from -127 to 127, one byte each, times a scale.
   Pictures from the test part of the digits data: Alpaydin and Kaynak, UCI, CC BY 4.0. */
(function () {
  "use strict";
  var D = {"net":[{"shape":[16,1,3,3],"scale":0.0060042692348361015,"data":"P93+WH/h1zIS3q689tzeAy5IygkgN9rnZUSjLgv2rqZNDRY4sf47uSkZTFMPAb0RStGiXRI6+E14NgxUFOak2aMnZ0kpMF/g7c77BA/Z+tLTI64cragN5lZP809xSBHSU6fsBtPK1v0VahxfGMjdGiQRNXExM0EiMUtcsATm88gldKgrXiIPSxTsCEMq3BMO"},{"shape":[16],"scale":0.0035893497988581657,"data":"21loRRZ21vnWf+wxzg8h7w=="},{"shape":[32,16,3,3],"scale":0.0047284928150475025,"data":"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"},{"shape":[32],"scale":0.0013883169740438461,"data":"DRwCKc1r6fMHGBOjIe8tDrEWCMsOioG7Nujv6ofhyRw="},{"shape":[10,512],"scale":0.004036181606352329,"data":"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"},{"shape":[10],"scale":0.0004785635101143271,"data":"4teBAb0b6gZ6Bg=="}],"ex":[{"i":72,"y":0,"x":"007gf10005gdg80009b04g400c800bb00b8008c008d00ca002g9cf30008gd500"},{"i":70,"y":1,"x":"00019g70004dgg2008gfdg3003708g2000008g5000008g4000008g800000cg70"},{"i":75,"y":2,"x":"02fd10000dce70000866d0000005f000000ba000002g500000bgdec003ge8870"},{"i":62,"y":3,"x":"01bgg40007g8eb00000ag600000fg60000008g2001500e9004gabg6001dgga00"},{"i":64,"y":4,"x":"000aa000006f300000f6510007f2g3500bb6gfa00cggg810048dc000000d9000"},{"i":71,"y":5,"x":"0078684000cdcc5000d0000005fc920003878f200000068000601d40007ff500"},{"i":65,"y":6,"x":"002c1000006d000000d4000000g1000005ggga1002f61a8000aa0990002cgf10"},{"i":61,"y":7,"x":"003dggd000be8f9000352e2000009b10002ffg90002fe820000ba000002f4000"},{"i":76,"y":8,"x":"0029dc2001ed7a6000d81770003dee000000ff1000095850000d4d20000df600"},{"i":69,"y":9,"x":"01ad920002c4ca0000e5bb0000288f2000000c50000004c0004108b000bgge30"},{"i":80,"y":1,"x":"00006g70015bgg800bggdg8003714g8000005g8000005g7000007g9000008g80"},{"i":137,"y":7,"x":"03dgd00009d8g510008egg50008gf200002g7000007g400000f9000002f30000"},{"i":138,"y":8,"x":"0018d100006gg90001fgga0006fe60000376600001a2b000004bd2000005c500"},{"i":156,"y":8,"x":"005cgf0003g89g0004geg70005gf500008f60000048e000003ag1000006f2000"},{"i":158,"y":0,"x":"000a9000003fd50000dd1d0000g70g0000gb3f0000e7gc00009df600000da000"},{"i":187,"y":3,"x":"00bfga0008g8fg00056ag800004gb100002f90000009g2000008g50000dgf000"},{"i":190,"y":3,"x":"009gga0000999f0000006e000002f700001eg400005gg8000006g40000bgc000"},{"i":196,"y":4,"x":"00ae000001g7170000f7cg2000agg4000009e000000ea000005g200000bc0000"},{"i":213,"y":4,"x":"005d000000c94d0000g5bd0000fdf700004ef000000e8000002g4000006g1000"},{"i":243,"y":9,"x":"007gg80000ecbe0000bfgc00005ff4000003ce0001a07f0001e6dc00007ggb00"},{"i":245,"y":4,"x":"00b7000005g32e3009f0cf0006gfg500006fb000001g4000009c000000da0000"},{"i":247,"y":9,"x":"007fgc000cgbgd000fgge50008gc0000002c90000009d000002g800000ac1000"},{"i":275,"y":3,"x":"04dgg70008cggd00009gg30000fg600000ab92000017fd2000347ga002bfb820"},{"i":312,"y":3,"x":"006bgd5002ggggc000005g40000af500009g300000dgd1000005ge00005eb600"},{"i":314,"y":3,"x":"004cd100004gg500009ga00008ggb4000048gg7000002ee00004fgb0005ge800"},{"i":350,"y":3,"x":"017dgd0007ggge00017ga10001gf0000008fe3000001ef300015dg70008fa600"}]};

  /* ---------- the network, by hand ---------- */
  var unpack = function (p) {
    var raw = atob(p.data), a = new Float32Array(raw.length);
    for (var i = 0; i < raw.length; i++) { var b = raw.charCodeAt(i); a[i] = (b > 127 ? b - 256 : b) * p.scale; }
    return a;
  };
  var N = D.net.map(unpack);
  /* One layer of small windows: a 3 by 3 window slides over 8 by 8 dots, with zeros around the edge. */
  var conv = function (x, inn, out, w, b) {
    var y = new Float32Array(out * 64);
    for (var o = 0; o < out; o++) for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      var s = b[o];
      for (var i = 0; i < inn; i++) for (var dr = -1; dr < 2; dr++) for (var dc = -1; dc < 2; dc++) {
        var R = r + dr, C = c + dc;
        if (R >= 0 && R < 8 && C >= 0 && C < 8) s += x[i * 64 + R * 8 + C] * w[(o * inn + i) * 9 + (dr + 1) * 3 + dc + 1];
      }
      y[o * 64 + r * 8 + c] = Math.max(0, s); /* ReLU */
    }
    return y;
  };
  var read = function (dots) {
    var x = dots.map(function (v) { return v / 16; });
    x = conv(conv(x, 1, 16, N[0], N[1]), 16, 32, N[2], N[3]);
    var z = [], i, d;
    for (var ch = 0; ch < 32; ch++) for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
      var at = ch * 64 + r * 16 + c * 2;
      z.push(Math.max(x[at], x[at + 1], x[at + 8], x[at + 9])); /* keep the strongest of 2 by 2 */
    }
    var score = [];
    for (d = 0; d < 10; d++) { var s = N[5][d]; for (i = 0; i < 512; i++) s += z[i] * N[4][d * 512 + i]; score.push(s); }
    var top = Math.max.apply(null, score), e = score.map(function (v) { return Math.exp(v - top); });
    var sum = e.reduce(function (a, b) { return a + b; }, 0);
    return e.map(function (v) { return v / sum; });
  };

  /* A drawing becomes 8 by 8 dots the way the real data was made: stretch it to a 32 by 32 picture,
     then count the inked points in each 4 by 4 block. */
  var PEN = 2.7;
  var shrink = function (lines) {
    var all = [].concat.apply([], lines);
    var xs = all.map(function (p) { return p[0]; }), ys = all.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var size = 32 - 2 * PEN, k = Math.min(size / Math.max(y1 - y0, 1e-6), (24 - 2 * PEN) / Math.max(x1 - x0, 1e-6));
    var mx = 16 - k * (x0 + x1) / 2, my = 16 - k * (y0 + y1) / 2;
    var L = lines.map(function (l) { return l.map(function (p) { return [p[0] * k + mx, p[1] * k + my]; }); });
    var dots = new Array(64).fill(0);
    for (var r = 0; r < 32; r++) for (var c = 0; c < 32; c++) {
      var px = c + 0.5, py = r + 0.5, hit = L.some(function (l) {
        for (var i = 0; i < l.length; i++) {
          var a = l[Math.max(0, i - 1)], b = l[i], dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy;
          var t = len ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / len)) : 0;
          var ex = px - a[0] - t * dx, ey = py - a[1] - t * dy;
          if (ex * ex + ey * ey <= PEN * PEN) return true;
        }
        return false;
      });
      if (hit) dots[(r >> 2) * 8 + (c >> 2)]++;
    }
    return dots;
  };
  if (typeof window !== "undefined") window.digitReader = { read: read, shrink: shrink, examples: D.ex };

  /* ---------- the box on the page ---------- */
  var pad = document.getElementById("dg-pad");
  if (!pad) return;
  var NS = "http://www.w3.org/2000/svg";
  var get = function (id) { return document.getElementById(id); };
  var ink = get("dg-ink"), small = get("dg-small"), lines = [], drawing = false, shown = { right: -1, wrong: -1 };
  var words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
  var cells = [];
  for (var i = 0; i < 64; i++) {
    var q = document.createElementNS(NS, "rect");
    q.setAttribute("x", (i % 8) * 10 + 0.5); q.setAttribute("y", (i >> 3) * 10 + 0.5); q.setAttribute("width", 9); q.setAttribute("height", 9);
    small.appendChild(q); cells.push(q);
  }
  var bars = get("dg-bars");
  words.forEach(function (w, d) {
    var row = document.createElement("div");
    row.className = "dg-row";
    row.innerHTML = '<b>' + d + '</b><div class="wb-track"><div class="wb-fill"></div></div><span></span>';
    bars.appendChild(row);
  });

  var show = function (dots, truth) {
    var empty = !dots;
    cells.forEach(function (c, i) { c.setAttribute("style", "fill:var(--ink);fill-opacity:" + (empty ? 0.05 : 0.05 + 0.95 * dots[i] / 16)); });
    var p = empty ? null : read(dots), best = 0;
    if (p) p.forEach(function (v, d) { if (v > p[best]) best = d; });
    [].forEach.call(bars.children, function (row, d) {
      row.querySelector(".wb-fill").style.width = p ? (100 * p[d]).toFixed(1) + "%" : "0";
      row.lastChild.textContent = p ? Math.round(100 * p[d]) + "%" : "";
      row.className = "dg-row" + (p && d === best ? " is-top" : "");
    });
    if (empty) { get("dg-msg").textContent = "Draw one digit in the box, as big as you can."; return; }
    var sure = Math.round(100 * p[best]), text = "It reads " + (best === 8 ? "an " : "a ") + best + ", and it's " + sure + "% sure.";
    if (truth !== undefined) text += best === truth ? " Right, the writer meant " + truth + "." : " Wrong. The writer meant " + truth + (sure > 80 ? ", so being sure is not the same as being right." : ".");
    get("dg-msg").textContent = text;
  };
  var drawInk = function () {
    ink.setAttribute("d", lines.map(function (l) { return "M" + l.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" L") + (l.length === 1 ? " h0.1" : ""); }).join(" "));
  };
  var clear = function () { lines = []; drawInk(); get("dg-dots").textContent = ""; };
  var at = function (e) {
    var b = pad.getBoundingClientRect();
    return [(e.clientX - b.left) / b.width * 160, (e.clientY - b.top) / b.height * 160];
  };
  pad.addEventListener("pointerdown", function (e) {
    if (get("dg-dots").childNodes.length) clear();
    drawing = true; lines.push([at(e)]); drawInk();
    if (pad.setPointerCapture) try { pad.setPointerCapture(e.pointerId); } catch (x) { /* a test pointer */ }
    e.preventDefault();
  });
  pad.addEventListener("pointermove", function (e) {
    if (!drawing) return;
    lines[lines.length - 1].push(at(e)); drawInk(); show(shrink(lines));
  });
  ["pointerup", "pointercancel"].forEach(function (n) {
    pad.addEventListener(n, function () { if (drawing) { drawing = false; show(shrink(lines)); } });
  });
  get("dg-clear").addEventListener("click", function () { clear(); show(null); });

  /* Real pictures from the exam: the first ten it reads right, the rest it gets wrong. */
  var real = function (kind) {
    var list = kind === "right" ? D.ex.slice(0, 10) : D.ex.slice(10);
    shown[kind] = (shown[kind] + 1) % list.length;
    var one = list[shown[kind]], dots = one.x.split("").map(function (c) { return parseInt(c, 17); });
    clear();
    dots.forEach(function (v, i) {
      var q = document.createElementNS(NS, "rect");
      q.setAttribute("x", (i % 8) * 20); q.setAttribute("y", (i >> 3) * 20); q.setAttribute("width", 20); q.setAttribute("height", 20);
      q.setAttribute("style", "fill:var(--ink);fill-opacity:" + v / 16);
      get("dg-dots").appendChild(q);
    });
    show(dots, one.y);
  };
  get("dg-right").addEventListener("click", function () { real("right"); });
  get("dg-wrong").addEventListener("click", function () { real("wrong"); });
  show(null);
})();
