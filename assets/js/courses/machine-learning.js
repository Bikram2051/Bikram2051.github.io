/* The things to try in the Machine Learning lessons.
   Each block looks for its own box on the page and does nothing without it. */
(function () {
  "use strict";
  var DATA = {"l1_bins": [[-1375.0, 3.9182282793867125, 587], [-1125.0, 5.705059203444564, 1858], [-875.0, 6.203779786359902, 4868], [-625.0, 7.81397100357748, 10622], [-375.0, 9.263682625402431, 19258], [-125.0, 11.300623350797354, 26149], [125.0, 13.59629294755877, 26544], [375.0, 16.533360854533257, 19379], [625.0, 19.450083041151505, 10838], [875.0, 20.982413583990297, 4947], [1125.0, 24.868835257082896, 1906], [1375.0, 24.874791318864776, 599]], "l3_thresholds": [[0.0, 3388, 27514, 0, 0], [0.01, 3388, 27514, 0, 0], [0.02, 3388, 27506, 0, 8], [0.03, 3387, 27452, 1, 62], [0.04, 3382, 27189, 6, 325], [0.05, 3360, 26395, 28, 1119], [0.06, 3301, 25069, 87, 2445], [0.07, 3187, 23158, 201, 4356], [0.08, 3034, 20901, 354, 6613], [0.09, 2850, 18447, 538, 9067], [0.1, 2652, 16101, 736, 11413], [0.11, 2471, 14096, 917, 13418], [0.12, 2293, 12374, 1095, 15140], [0.13, 2109, 10841, 1279, 16673], [0.14, 1944, 9514, 1444, 18000], [0.15, 1780, 8349, 1608, 19165], [0.16, 1631, 7295, 1757, 20219], [0.17, 1513, 6293, 1875, 21221], [0.18, 1377, 5417, 2011, 22097], [0.19, 1240, 4707, 2148, 22807], [0.2, 1118, 4050, 2270, 23464], [0.21, 1011, 3492, 2377, 24022], [0.22, 908, 3011, 2480, 24503], [0.23, 822, 2595, 2566, 24919], [0.24, 732, 2253, 2656, 25261], [0.25, 660, 1928, 2728, 25586], [0.26, 605, 1662, 2783, 25852], [0.27, 552, 1429, 2836, 26085], [0.28, 496, 1243, 2892, 26271], [0.29, 454, 1094, 2934, 26420], [0.3, 407, 962, 2981, 26552], [0.31, 376, 831, 3012, 26683], [0.32, 344, 743, 3044, 26771], [0.33, 312, 659, 3076, 26855], [0.34, 279, 568, 3109, 26946], [0.35, 252, 500, 3136, 27014], [0.36, 226, 447, 3162, 27067], [0.37, 211, 396, 3177, 27118], [0.38, 189, 347, 3199, 27167], [0.39, 177, 297, 3211, 27217], [0.4, 166, 258, 3222, 27256], [0.41, 152, 227, 3236, 27287], [0.42, 134, 200, 3254, 27314], [0.43, 120, 172, 3268, 27342], [0.44, 108, 146, 3280, 27368], [0.45, 94, 127, 3294, 27387], [0.46, 84, 106, 3304, 27408], [0.47, 72, 96, 3316, 27418], [0.48, 54, 85, 3334, 27429], [0.49, 45, 72, 3343, 27442], [0.5, 37, 64, 3351, 27450], [0.51, 32, 53, 3356, 27461], [0.52, 25, 43, 3363, 27471], [0.53, 25, 39, 3363, 27475], [0.54, 20, 21, 3368, 27493], [0.55, 15, 16, 3373, 27498], [0.56, 12, 12, 3376, 27502], [0.57, 10, 8, 3378, 27506], [0.58, 8, 7, 3380, 27507], [0.59, 7, 5, 3381, 27509], [0.6, 6, 5, 3382, 27509]], "l3_roc": [[0.0, 0.0], [0.0013, 0.0074], [0.0028, 0.0142], [0.004, 0.0248], [0.0054, 0.0319], [0.0071, 0.0387], [0.0087, 0.0472], [0.0111, 0.0528], [0.0132, 0.0587], [0.0149, 0.0643], [0.0171, 0.0697], [0.0187, 0.0759], [0.0204, 0.0823], [0.0229, 0.0891], [0.0246, 0.0956], [0.0267, 0.1012], [0.0288, 0.1071], [0.0308, 0.1128], [0.0335, 0.1169], [0.0358, 0.1219], [0.038, 0.129], [0.0406, 0.1352], [0.043, 0.1405], [0.0452, 0.1467], [0.0479, 0.152], [0.0503, 0.1582], [0.0526, 0.1638], [0.0552, 0.1694], [0.058, 0.175], [0.0614, 0.1803], [0.0651, 0.1865], [0.0686, 0.1916], [0.0723, 0.1986], [0.0759, 0.2045], [0.0793, 0.2104], [0.083, 0.2172], [0.0872, 0.2249], [0.09, 0.2349], [0.0934, 0.242], [0.0974, 0.2459], [0.1006, 0.2535], [0.1048, 0.263], [0.1097, 0.2686], [0.1141, 0.2736], [0.119, 0.2828], [0.123, 0.2913], [0.1271, 0.2984], [0.1317, 0.3073], [0.1357, 0.3126], [0.1395, 0.3202], [0.1449, 0.3285], [0.1493, 0.3344], [0.1539, 0.3436], [0.1591, 0.3501], [0.165, 0.3568], [0.1699, 0.3642], [0.1745, 0.3713], [0.1793, 0.3784], [0.1846, 0.3881], [0.189, 0.3952], [0.1939, 0.4008], [0.1987, 0.4082], [0.2045, 0.4144], [0.2099, 0.4215], [0.2155, 0.4292], [0.2216, 0.4365], [0.227, 0.4442], [0.2333, 0.4486], [0.2407, 0.4563], [0.2458, 0.4628], [0.2523, 0.4687], [0.2579, 0.4731], [0.2643, 0.4799], [0.2703, 0.4885], [0.2767, 0.4953], [0.2835, 0.5047], [0.2898, 0.5106], [0.2967, 0.5171], [0.3025, 0.5242], [0.3085, 0.5328], [0.3153, 0.5393], [0.3219, 0.5469], [0.3294, 0.5555], [0.3362, 0.5635], [0.3427, 0.57], [0.3493, 0.5773], [0.357, 0.5841], [0.3647, 0.5909], [0.3718, 0.6004], [0.3781, 0.6095], [0.387, 0.6175], [0.395, 0.6237], [0.4033, 0.6331], [0.4118, 0.6414], [0.4207, 0.6494], [0.4303, 0.6582], [0.438, 0.6644], [0.4448, 0.6727], [0.4536, 0.6809], [0.4613, 0.6874], [0.4697, 0.6963], [0.4783, 0.7045], [0.488, 0.7119], [0.4977, 0.7175], [0.5058, 0.7264], [0.5167, 0.7311], [0.5254, 0.7385], [0.5342, 0.745], [0.5443, 0.7515], [0.5529, 0.7603], [0.5637, 0.7674], [0.5741, 0.7772], [0.5845, 0.7816], [0.5953, 0.7922], [0.6058, 0.8008], [0.6161, 0.8064], [0.6273, 0.8152], [0.6385, 0.8211], [0.6486, 0.8288], [0.6614, 0.8344], [0.6734, 0.843], [0.6855, 0.8509], [0.6963, 0.8568], [0.7082, 0.8633], [0.7185, 0.8695], [0.7309, 0.876], [0.7425, 0.8822], [0.7526, 0.8911], [0.764, 0.8994], [0.7754, 0.9047], [0.7864, 0.91], [0.7961, 0.9153], [0.8063, 0.9194], [0.8157, 0.9253], [0.8253, 0.9315], [0.8338, 0.936], [0.8445, 0.9424], [0.8557, 0.9478], [0.8658, 0.9525], [0.8752, 0.9557], [0.8865, 0.9616], [0.8949, 0.9658], [0.9046, 0.9708], [0.9141, 0.9761], [0.9222, 0.977], [0.9291, 0.9793], [0.9363, 0.9808], [0.9428, 0.9844], [0.9492, 0.987], [0.9556, 0.9903], [0.9611, 0.992], [0.966, 0.9929], [0.9715, 0.9941], [0.9752, 0.9962], [0.9801, 0.9973], [0.9845, 0.9979], [0.9882, 0.9982], [0.9919, 0.9985], [0.9948, 0.9994], [1.0, 1.0]], "l3_auc": 0.661};
  var NS = "http://www.w3.org/2000/svg";
  var fmt = function (n) { return Number(n).toLocaleString("en-AU"); };
  var el = function (tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text !== undefined) e.textContent = text;
    return e;
  };
  var minus = function (s) { return String(s).replace(/^-/, "\u2212"); };

  /* ---------- lesson 1: gradient descent ---------- */
  var gd = document.getElementById("gd-svg");
  if (gd) {
    var X = DATA.l1_bins.map(function (b) { return b[0] / 100; });
    var Y = DATA.l1_bins.map(function (b) { return b[1]; });
    var W = 660, H = 300, L = 56, R = 16, T = 14, B = 50;
    var sx = function (kg) { return L + (kg + 1500) / 3000 * (W - L - R); };
    var sy = function (pct) { return T + (1 - pct / 30) * (H - T - B); };
    var defs = el("defs");
    var clip = el("clipPath", { id: "gd-clip" });
    clip.appendChild(el("rect", { x: L, y: T, width: W - L - R, height: H - T - B }));
    defs.appendChild(clip);
    gd.appendChild(defs);
    [0, 10, 20, 30].forEach(function (t) {
      gd.appendChild(el("line", { x1: L, x2: W - R, y1: sy(t), y2: sy(t), "class": "grid" }));
      gd.appendChild(el("text", { x: L - 8, y: sy(t) + 4, "text-anchor": "end", "class": "axis" }, t + "%"));
    });
    [-1500, -1000, -500, 0, 500, 1000, 1500].forEach(function (t) {
      gd.appendChild(el("text", { x: sx(t), y: H - B + 25, "text-anchor": "middle", "class": "axis" }, minus(fmt(t))));
    });
    gd.appendChild(el("text", { x: L, y: H - 2, "class": "axis ttl" }, "weight gap in kg: other car minus mine"));
    var fit = el("line", { "class": "fit", "clip-path": "url(#gd-clip)" });
    gd.appendChild(fit);
    DATA.l1_bins.forEach(function (b) {
      var c = el("circle", { cx: sx(b[0]), cy: sy(b[1]), r: 6, "class": "pt" });
      c.appendChild(el("title", {}, minus(fmt(b[0] - 125)) + " to " + minus(fmt(b[0] + 125)) + " kg: " + b[1].toFixed(1) + "% KSI, " + fmt(b[2]) + " drivers"));
      gd.appendChild(c);
    });
    var w = 0, b0 = 0, steps = 0, lr = 0.01;
    var loss = function () {
      var s = 0;
      for (var i = 0; i < X.length; i++) { var e = w * X[i] + b0 - Y[i]; s += e * e; }
      return s / X.length;
    };
    var step = function () {
      var gw = 0, gb = 0;
      for (var i = 0; i < X.length; i++) { var e = w * X[i] + b0 - Y[i]; gw += e * X[i]; gb += e; }
      w -= lr * 2 * gw / X.length;
      b0 -= lr * 2 * gb / X.length;
      steps += 1;
    };
    var draw = function () {
      var bad = !isFinite(w) || !isFinite(b0) || Math.abs(w) > 1e6;
      fit.setAttribute("x1", sx(-1500)); fit.setAttribute("x2", sx(1500));
      fit.setAttribute("y1", bad ? sy(-100) : sy(w * -15 + b0));
      fit.setAttribute("y2", bad ? sy(200) : sy(w * 15 + b0));
      document.getElementById("gd-n").textContent = fmt(steps);
      document.getElementById("gd-w").textContent = bad ? "huge" : minus(w.toFixed(3));
      document.getElementById("gd-b").textContent = bad ? "huge" : minus(b0.toFixed(2));
      var l = loss();
      document.getElementById("gd-loss").textContent = (!isFinite(l) || l > 1e9) ? "exploded" : fmt(l.toFixed(3));
    };
    document.querySelectorAll("#gd .btn[data-steps]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var n = Number(btn.getAttribute("data-steps"));
        for (var i = 0; i < n; i++) step();
        draw();
      });
    });
    document.getElementById("gd-reset").addEventListener("click", function () { w = 0; b0 = 0; steps = 0; draw(); });
    document.querySelectorAll("#gd-lr button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("#gd-lr button").forEach(function (o) { o.setAttribute("aria-pressed", o === btn ? "true" : "false"); });
        lr = Number(btn.getAttribute("data-lr"));
        w = 0; b0 = 0; steps = 0; draw();
      });
    });
    draw();
  }

  /* ---------- lesson 2: the odds calculator ---------- */
  var gap = document.getElementById("o-gap");
  if (gap) {
    var M = { bias: -2.3136, gap: 0.0799, fast: 0.7072, old: 1.0438 };
    var fast = document.getElementById("o-fast"), old = document.getElementById("o-old");
    var upd = function () {
      var g = Number(gap.value);
      var z = M.bias + M.gap * g / 100 + (fast.checked ? M.fast : 0) + (old.checked ? M.old : 0);
      var p = 1 / (1 + Math.exp(-z));
      document.getElementById("o-gapv").textContent = (g > 0 ? "+" : "") + minus(fmt(g)) + " kg";
      document.getElementById("o-p").textContent = (100 * p).toFixed(1) + "% chance of KSI";
      var parts = ["z = \u22122.3136", "0.0799 \u00d7 " + minus((g / 100).toString())];
      if (fast.checked) parts.push("0.7072");
      if (old.checked) parts.push("1.0438");
      document.getElementById("o-f").textContent = parts.join(" + ") + " = " + minus(z.toFixed(3)) + ", then p = 1 / (1 + e^(\u2212z))";
    };
    [gap, fast, old].forEach(function (x) { x.addEventListener("input", upd); x.addEventListener("change", upd); });
    upd();
  }

  /* ---------- lesson 3: threshold and ROC ---------- */
  var thr = document.getElementById("thr-r");
  if (thr) {
    var rows = DATA.l3_thresholds;
    var svg = document.getElementById("thr-roc");
    var S = 260, PL = 40, PR = 10, PT = 10, PB = 64, PW = S - PL - PR, PH = 290 - PT - PB;
    var rx = function (v) { return PL + v * PW; };
    var ry = function (v) { return PT + (1 - v) * PH; };
    [0, 0.5, 1].forEach(function (t) {
      svg.appendChild(el("line", { x1: rx(0), x2: rx(1), y1: ry(t), y2: ry(t), "class": "grid" }));
      svg.appendChild(el("line", { x1: rx(t), x2: rx(t), y1: ry(0), y2: ry(1), "class": "grid" }));
      svg.appendChild(el("text", { x: PL - 6, y: ry(t) + 4, "text-anchor": "end", "class": "axis" }, String(t)));
      if (t > 0) svg.appendChild(el("text", { x: rx(t), y: ry(0) + 16, "text-anchor": "middle", "class": "axis" }, String(t)));
    });
    svg.appendChild(el("line", { x1: rx(0), y1: ry(0), x2: rx(1), y2: ry(1), "class": "s s2 dash" }));
    var d = DATA.l3_roc.map(function (p, i) { return (i ? "L" : "M") + rx(p[0]).toFixed(1) + "," + ry(p[1]).toFixed(1); }).join(" ");
    svg.appendChild(el("path", { d: d, "class": "s s1" }));
    svg.appendChild(el("text", { x: rx(0.42), y: ry(0.28), "class": "dl s1" }, "AUC " + DATA.l3_auc.toFixed(3)));
    svg.appendChild(el("text", { x: PL, y: 290 - 26, "class": "axis ttl" }, "false alarm rate \u2192"));
    svg.appendChild(el("text", { x: PL, y: 290 - 8, "class": "axis" }, "up: share of KSI drivers caught"));
    var dot = el("circle", { r: 7, "class": "p s1" });
    svg.appendChild(dot);
    var pct = function (x) { return (100 * x).toFixed(1) + "%"; };
    var updT = function () {
      var i = Number(thr.value);
      var r = rows[i];
      var tp = r[1], fp = r[2], fn = r[3], tn = r[4];
      document.getElementById("thr-v").textContent = i + "%";
      document.getElementById("c-tp").textContent = fmt(tp);
      document.getElementById("c-fp").textContent = fmt(fp);
      document.getElementById("c-fn").textContent = fmt(fn);
      document.getElementById("c-tn").textContent = fmt(tn);
      document.getElementById("r-flag").textContent = fmt(tp + fp);
      document.getElementById("r-prec").textContent = tp + fp ? pct(tp / (tp + fp)) : "none flagged";
      document.getElementById("r-rec").textContent = pct(tp / (tp + fn));
      dot.setAttribute("cx", rx(fp / (fp + tn)));
      dot.setAttribute("cy", ry(tp / (tp + fn)));
    };
    thr.addEventListener("input", updT);
    updT();
  }
})();
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function bars(el, rows, lo, hi) {
    el.innerHTML = rows.map(function (r) {
      var w = Math.max(0, Math.min(100, 100 * (r.v - lo) / (hi - lo)));
      return '<div class="wb-row"><span class="wb-lab">' + r.l + '</span><span class="wb-track"><span class="wb-fill ' + (r.c || '') + '" style="width:' + w.toFixed(1) + '%;display:block"></span></span><span class="wb-val">' + r.t + '</span></div>';
    }).join('');
  }
  function seg(group, onPick) {
    group.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      group.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      onPick(b);
    });
  }
  function pressed(group) { return group.querySelector('[aria-pressed="true"]'); }

  /* Lesson 4: features and leakage */
  (function () {
    if (!$("lk")) return;
    var names = ["The weight gap alone", "Adding the speed zone", "Adding the age group too", "Using all 8 features"];
    var auc = [0.603, 0.646, 0.685, 0.702], ap = [0.153, 0.174, 0.217, 0.237];
    var leak = { none: null, partner: { auc: 0.712, ap: 0.249 }, sev: { auc: 0.975, ap: 0.780 } };
    var fg = $("lk-f"), lg = $("lk-l");
    function draw() {
      var i = +pressed(fg).dataset.i, l = pressed(lg).dataset.l, L = leak[l];
      if (L && i !== 3) { fg.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.i === "3" ? "true" : "false"); }); i = 3; }
      var a = L ? L.auc : auc[i], p = L ? L.ap : ap[i];
      bars($("lk-bars"), [
        { l: "AUC (0.5 is a coin toss)", v: a, t: a.toFixed(3), c: L ? "leak" : "" },
        { l: "Average precision (a coin toss is 0.110)", v: p, t: p.toFixed(3), c: L ? "leak" : "" }
      ], 0, 1);
      var m = $("lk-msg");
      if (l === "sev") { m.className = "wmsg warn"; m.textContent = "0.975 is too good to be true. This column is half of the answer in disguise."; }
      else if (l === "partner") { m.className = "wmsg warn"; m.textContent = "0.712 is a small gain that anyone would believe. That's what makes it so dangerous. You only know the other driver's injury after the crash."; }
      else { m.className = "wmsg"; m.textContent = names[i] + " gives an AUC of " + a.toFixed(3) + ". " + (i === 3 ? "That's what the model can really do." : "Add another fact and see the score go up."); }
    }
    seg(fg, function () { lg.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.l === "none" ? "true" : "false"); }); draw(); });
    seg(lg, draw);
    draw();
  })();

  /* Lesson 5: walk the tree */
  (function () {
    if (!$("tw")) return;
    var node = "root";
    var Q = {
      root: "Is the other car lighter, about the same, or at most 87.5 kg heavier?",
      left: "Was the speed limit 60 or less?",
      right: "Is the driver under 60?"
    };
    var leaf = {
      ly: ["8.2% KSI", "32,564 drivers ended up here. They weren't in a clearly lighter car, and the road was slow. This is the safest box."],
      ln: ["13.1% KSI", "23,382 drivers ended up here. They weren't in a clearly lighter car, but the road was faster (or we don't know its speed)."],
      ry: ["15.6% KSI", "33,111 drivers ended up here. They were in the lighter car and under 60."],
      rn: ["28.8% KSI", "7,919 drivers ended up here. They were in the lighter car and aged 60 or over. This is the riskiest box. (\u201cUnknown\u201d ages land here too, because U comes after 7.)"]
    };
    function show() {
      var done = leaf[node];
      $("tw-q").textContent = done ? "This driver lands in a box:" : Q[node];
      $("tw-out").textContent = done ? done[0] : "";
      $("tw-msg").textContent = done ? done[1] : (node === "root" ? "Question 1 of 2." : "Question 2 of 2.");
      $("tw-yes").hidden = !!done; $("tw-no").hidden = !!done;
    }
    function go(yes) {
      if (node === "root") node = yes ? "left" : "right";
      else if (node === "left") node = yes ? "ly" : "ln";
      else if (node === "right") node = yes ? "ry" : "rn";
      show();
    }
    $("tw-yes").addEventListener("click", function () { go(true); });
    $("tw-no").addEventListener("click", function () { go(false); });
    $("tw-reset").addEventListener("click", function () { node = "root"; show(); });
    show();
  })();

  /* Lesson 5: tree depth */
  (function () {
    if (!$("dp")) return;
    var d = ["1", "2", "3", "4", "6", "8", "10", "14", "20", "no limit"];
    var tr = [0.582, 0.615, 0.647, 0.667, 0.691, 0.710, 0.734, 0.818, 0.956, 1.000];
    var te = [0.574, 0.606, 0.640, 0.664, 0.681, 0.682, 0.668, 0.631, 0.555, 0.539];
    function draw() {
      var i = +$("dp-r").value;
      $("dp-v").textContent = d[i];
      bars($("dp-bars"), [
        { l: "Training years (seen)", v: tr[i], t: tr[i].toFixed(3), c: "ink" },
        { l: "Test years (new crashes)", v: te[i], t: te[i].toFixed(3) }
      ], 0.5, 1);
      var gap = tr[i] - te[i], m = $("dp-msg");
      if (i <= 3) { m.className = "wmsg"; m.textContent = "Both scores go up together. The tree is still learning real patterns. The gap is " + gap.toFixed(3) + "."; }
      else if (i <= 5) { m.className = "wmsg"; m.textContent = "This is the sweet spot. The test score is at its best here (0.682 at depth 8). The gap is " + gap.toFixed(3) + "."; }
      else { m.className = "wmsg warn"; m.textContent = "Overfitting! The training score keeps going up, but the test score falls. The gap is " + gap.toFixed(3) + ". The tree is learning old crashes by heart."; }
    }
    $("dp-r").addEventListener("input", draw);
    draw();
  })();

  /* Lesson 6: the margin rule */
  (function () {
    if (!$("mg")) return;
    var lr = 0.70614, gb = 0.70748;  // the two cross-validated scores, before rounding
    function draw() {
      var m = +$("mg-r").value / 1000;
      $("mg-v").textContent = m.toFixed(3);
      bars($("mg-bars"), [
        { l: "Logistic regression, practice exams", v: lr, t: lr.toFixed(3) },
        { l: "Gradient boosting, practice exams", v: gb, t: gb.toFixed(3), c: "ink" }
      ], 0.65, 0.75);
      var gain = gb - lr, pickGb = gb > lr + m;  // the same rule as ml/l6_tune.py
      var msg = $("mg-msg");
      if (pickGb) { msg.className = "wmsg warn"; msg.textContent = "With this rule, boosting wins, because it leads by " + gain.toFixed(4) + ". But a lead that small could be luck. And you'd give up a model that's faster and easier to read."; }
      else { msg.className = "wmsg"; msg.textContent = "Boosting leads by only " + gain.toFixed(4) + ", and you asked for more than " + m.toFixed(3) + ". So we keep the simple model. On the sealed test years, it scores 0.702."; }
    }
    $("mg-r").addEventListener("input", draw);
    draw();
  })();

  /* Lesson 7: partial dependence */
  (function () {
    if (!$("pd")) return;
    var pct = [5, 5, 6, 6, 6, 7, 7, 8, 8, 9, 9, 10, 11, 11, 12, 13, 14, 14, 15, 16, 17, 18, 19, 20, 21, 23, 24, 25, 26, 28, 29];
    function draw() {
      var g = +$("pd-r").value, p = pct[(g + 1500) / 100];
      $("pd-v").textContent = (g > 0 ? "+" : g < 0 ? "\u2212" : "") + Math.abs(g).toLocaleString("en-AU") + " kg";
      $("pd-out").textContent = "about " + p + "%";
      $("pd-msg").textContent = g === 0 ? "If both cars weighed the same, the average risk would be about 13%." :
        (g > 0 ? "In the lighter car, that's about " + (p - 13) + (p - 13 === 1 ? " point" : " points") + " more risk than if both cars weighed the same." : "In the heavier car, that's about " + (13 - p) + (13 - p === 1 ? " point" : " points") + " less risk than if both cars weighed the same.");
    }
    $("pd-r").addEventListener("input", draw);
    draw();
  })();

  /* Lesson 7: permutation importance */
  (function () {
    if (!$("sh")) return;
    var cols = [["speed_zone", 0.0508], ["driver_age_group", 0.0443], ["weight_gap_kg", 0.042], ["initial_impact", 0.0167], ["driver_sex", 0.0123], ["seatbelt", 0.008], ["vehicle_age_years", 0.0011], ["tare_weight_kg", 0.0]];
    var box = $("sh-btns"), base = 0.702;
    box.innerHTML = '<span class="lbl">Shuffle</span><span class="seg wrap" id="sh-seg">' + cols.map(function (c, i) { return '<button type="button" aria-pressed="' + (i === 0) + '" data-i="' + i + '">' + c[0] + '</button>'; }).join('') + '</span>';
    box.style.flexWrap = "wrap";
    var sg = $("sh-seg"); sg.style.flexWrap = "wrap";
    function draw() {
      var c = cols[+pressed(sg).dataset.i], after = base - c[1];
      bars($("sh-bars"), [
        { l: "Test AUC, nothing shuffled", v: base, t: base.toFixed(3), c: "ink" },
        { l: "Test AUC, " + c[0] + " shuffled", v: after, t: after.toFixed(3) }
      ], 0.5, 0.75);
      $("sh-msg").textContent = c[1] === 0 ? "Nothing happens. The model already knows the weight gap, so the car's own weight adds nothing new." :
        "The score drops by " + c[1].toFixed(4) + ". " + (c[1] > 0.03 ? "The model leans on this column a lot." : c[1] > 0.005 ? "This column helps a little." : "The model hardly uses this column.");
    }
    seg(sg, draw);
    draw();
  })();

  /* Lesson 8: epochs and size */
  (function () {
    if (!$("nn")) return;
    var auc = [0.652, 0.678, 0.688, 0.693, 0.696, 0.697, 0.699, 0.699, 0.7, 0.7];
    var loss = [0.3764, 0.37, 0.3668, 0.3659, 0.3651, 0.3647, 0.3648, 0.3641, 0.3642, 0.3639];
    function draw() {
      var e = +$("nn-r").value, i = e - 1;
      $("nn-v").textContent = e;
      bars($("nn-bars"), [
        { l: "Our network, test AUC", v: auc[i], t: auc[i].toFixed(3) },
        { l: "Logistic regression, test AUC", v: 0.702, t: "0.702", c: "ink" }
      ], 0.6, 0.72);
      $("nn-loss").textContent = loss[i].toFixed(4);
      $("nn-msg").textContent = e < 9 ? "Still learning. Each pass helps a little less than the last." : "It has stopped at 0.700. Plain logistic regression gets 0.702 with far fewer numbers. Eight good facts leave nothing hidden for extra layers to find.";
    }
    function size() {
      var h = +$("nn-h").value, p = 32 * h + h + h + 1;
      $("nn-hv").textContent = h;
      $("nn-p").textContent = p.toLocaleString("en-AU");
      $("nn-f").textContent = "32 \u00d7 " + h + " + " + h + " + " + h + " + 1 = " + p.toLocaleString("en-AU");
    }
    $("nn-r").addEventListener("input", draw);
    $("nn-h").addEventListener("input", size);
    draw(); size();
  })();
})();
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function seg(group, onPick) {
    group.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      group.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      onPick(b);
    });
  }
  function on(group) { return group.querySelector('[aria-pressed="true"]'); }
  function say(id, text, warn) { var m = $(id); m.className = warn ? "wmsg warn" : "wmsg"; m.innerHTML = text; }
  function bar(label, v, max, text, cls) {
    return '<div class="wb-row"><span class="wb-lab">' + label + '</span><span class="wb-track"><span class="wb-fill ' + (cls || "") + '" style="width:' + Math.max(0, Math.min(100, 100 * v / max)).toFixed(1) + '%;display:block"></span></span><span class="wb-val">' + text + "</span></div>";
  }
  function steps(id, list) {
    $(id).innerHTML = list.map(function (s) { return '<li class="' + s[0] + '"><span class="ic">' + { ok: "\u2713", bad: "\u2717", skip: "\u2013" }[s[0]] + "</span><span>" + s[1] + "</span><span>" + (s[2] || "") + "</span></li>"; }).join("");
  }

  /* Step 0: sort the facts */
  if ($("ft")) (function () {
    var F = [
      ["The speed limit on that road", true, "It's on the sign, and the police write it down."],
      ["How many days a driver spent in hospital", false, "Nobody knows that on the day of the crash."],
      ["How much heavier the other car is", true, "The police know which cars they were, and what each one weighs."],
      ["If anyone in the crash was badly hurt", false, "That's half of the answer in disguise. You'll meet this trick in lesson 4."],
      ["Which side of the car was hit first", true, "You can see it at the scene."],
      ["If the other driver was killed", false, "It's an injury, and injuries are the thing we're trying to guess."],
      ["The driver's age group", true, "It's on the report."],
      ["If the driver wore a seatbelt", true, "It goes in the report, though sometimes it says \u201cnot known\u201d."],
      ["What the doctor found a week later", false, "A week later is too late. The model has to answer now."],
      ["How old the car is", true, "The year it was made is on record."]
    ], order, at, right, tries;
    var show = function () {
      var over = at >= order.length;
      $("ft-q").textContent = over ? "All sorted!" : F[order[at]][0];
      $("ft-y").textContent = over ? "Play again" : "Yes, the model may use it"; $("ft-n").hidden = over;
      $("ft-c").textContent = at; $("ft-s").textContent = right;
      tries = 0;
    };
    var start = function () { order = F.map(function (_, i) { return i; }); for (var i = 9; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; } at = 0; right = 0; show(); say("ft-msg", "Tap one of the two buttons."); };
    var guess = function (yes) {
      if (at >= order.length) return start();
      var f = F[order[at]];
      if (yes === f[1]) { if (!tries) right += 1; at += 1; show(); say("ft-msg", "<strong>Right.</strong> " + f[2] + (at >= order.length ? " You got " + right + " of 10 on the first try." : "")); }
      else { tries += 1; say("ft-msg", "Think about <em>when</em> someone would find that out. Try again.", true); }
    };
    $("ft-y").addEventListener("click", function () { guess(true); });
    $("ft-n").addEventListener("click", function () { guess(false); });
    start();
  })();

  /* Lesson 9: the pass mark (same rule and same words as gate_problems in ml/train.py) */
  if ($("pm")) (function () {
    var auc = 0.702, pred = 0.1353, real = 0.1096, gap = Math.abs(pred - real);
    var draw = function () {
      var a = +$("pm-a").value / 100, g = +$("pm-g").value / 100, bad = [];
      $("pm-av").textContent = a.toFixed(2); $("pm-gv").textContent = $("pm-g").value + ($("pm-g").value === "1" ? " point" : " points");
      if (auc < a) bad.push("AUC " + auc + " is below " + (+a.toFixed(2)));
      if (gap > g) bad.push("average prediction is off by " + gap.toFixed(3) + " (limit " + (+g.toFixed(2)) + ")");
      $("pm-bars").innerHTML = bar("Our AUC", auc - 0.5, 0.5, "0.702") + bar("AUC needed", a - 0.5, 0.5, a.toFixed(2), "ink") + bar("How far off we are", gap, 0.1, (100 * gap).toFixed(1) + " pts") + bar("How far off is allowed", g, 0.1, (100 * g).toFixed(0) + " pts", "ink");
      $("pm-out").textContent = bad.length ? "FAILED the gate. The model in service was NOT replaced:\n" + bad.map(function (b) { return "  - " + b; }).join("\n") : "PASSED the gate: saved data\\models\\ksi_model.joblib";
      say("pm-msg", bad.length ? "The old model stays at work. Nobody gets answers from a model that didn't pass." : (a === 0.65 && g === 0.05 ? "These are the limits in our code. The model passes." : "It passes these limits too. But remember: in real life you set them <em>before</em> you see the scores."), bad.length);
    };
    $("pm-a").addEventListener("input", draw); $("pm-g").addEventListener("input", draw); draw();
  })();

  /* Lesson 10: the trained model itself */
  if ($("ap")) (function () {
    var M = {"intercept": -1.2656170974980374, "num": {"weight_gap_kg": [0.0, 479.5364584911908, 0.3505215221900241], "tare_weight_kg": [1467.5624484408513, 340.4917539465103, -0.0019359456234503928], "vehicle_age_years": [9.856727437716549, 6.457322303625809, 0.08157567652789527]}, "cat": {"speed_zone": {"60 or less": -0.2934030684778217, "above 60": 0.39997562138488385, "unknown": -0.8974271194922313}, "seatbelt": {"not known": -0.6007572583828089, "not worn": 0.47253084928318023, "other": -0.40313688333962444, "worn": -0.25949127414591233}, "initial_impact": {"front": -0.07658441860619913, "left": -0.07959087338316195, "other/unknown": -0.3619091476769758, "rear": -0.604492354427859, "right": 0.3317222275090558}, "driver_sex": {"female": 0.0347983298304986, "male": -0.35493971687935877, "unknown": -0.47071317953627817}, "driver_age_group": {"13-15": 0.03323899898704514, "16-17": -0.6566073778052425, "18-21": -0.370058778711095, "22-25": -0.26243227566053995, "26-29": -0.25524989162524914, "30-39": -0.13567662218150545, "40-49": -0.022083138954000502, "50-59": 0.13768778345613641, "60-64": 0.28791584606029996, "65-69": 0.41432620137241116, "70+": 0.8954567437131541, "Unknown": -0.85377622527513}}};
    var risk = function (x) {
      var z = M.intercept;
      Object.keys(M.num).forEach(function (k) { z += (x[k] - M.num[k][0]) / M.num[k][1] * M.num[k][2]; });
      Object.keys(M.cat).forEach(function (k) { z += M.cat[k][x[k]] || 0; });
      return 1 / (1 + Math.exp(-z));
    };
    window.__risk = risk;
    var draw = function () {
      var t = $("ap-t").value, o = $("ap-o").value, v = $("ap-v").value, wrong = [];
      var whole = function (s) { return /^\d+$/.test(s); };
      if (!whole(t) || +t < 600 || +t > 3500) wrong.push(["tare_weight_kg", "My car's weight must be a whole number from 600 to 3,500."]);
      if (!whole(v) || +v > 99) wrong.push(["vehicle_age_years", "My car's age must be a whole number from 0 to 99."]);
      if (!whole(o) || +o < 600 || +o > 3500) wrong.push(["weight_gap_kg", "The other car's weight must be a whole number from 600 to 3,500."]);
      if (wrong.length) {
        $("ap-p").textContent = "422: no answer"; $("ap-p").className = "wbig off";
        $("ap-out").textContent = '{"detail": [{"loc": ["body", "' + wrong[0][0] + '"], "msg": "..."}]}';
        say("ap-msg", wrong[0][1] + " The API turns this away before the model sees it.", true);
        return;
      }
      var x = { weight_gap_kg: +o - +t, tare_weight_kg: +t, vehicle_age_years: +v };
      Object.keys(M.cat).forEach(function (k) { x[k] = $("ap-" + k).value; });
      var p = risk(x), base = risk(Object.assign({}, x, { weight_gap_kg: 0 }));
      $("ap-p").textContent = (100 * p).toFixed(1) + "% risk"; $("ap-p").className = "wbig";
      $("ap-out").textContent = '{"ksi_risk": ' + (+p.toFixed(4)) + ', "data_snapshot": "ckan_2026-12-14"}';
      var d = 100 * (p - base);
      say("ap-msg", x.weight_gap_kg === 0 ? "The two cars weigh the same. Make one heavier and see what happens." : "If both cars weighed the same, it would be " + (100 * base).toFixed(1) + "%. The weight gap " + (d >= 0 ? "adds " : "takes off ") + Math.abs(d).toFixed(1) + " points.");
    };
    $("ap").addEventListener("input", draw); $("ap").addEventListener("change", draw); draw();
  })();

  /* Lesson 12: a blocking check */
  if ($("bk")) (function () {
    var draw = function () {
      var ok = on($("bk-m")).dataset.v === "ok", block = on($("bk-b")).dataset.v === "yes";
      steps("bk-steps", [
        ["ok", "ml_driver_features is ready", ""],
        ["ok", "ksi_model is trained", ""],
        [ok ? "ok" : "bad", "Check: passed_quality_gate", ok ? "passed" : "failed"],
        [ok || !block ? "ok" : "skip", "driver_risk_scores", ok || !block ? "runs" : "doesn't run"]
      ]);
      say("bk-msg", ok ? "A good day. The new model scores every driver." : block ? "The run stops at the cross. Last time's scores stay where they are, and nobody gets a bad number." : "Dagster shows the red cross, but the run carries on. It scores every driver again, and nobody is stopped. A warning isn't a wall.", !ok && !block);
    };
    seg($("bk-m"), draw); seg($("bk-b"), draw); draw();
  })();

  /* Lesson 13: year by year */
  if ($("yr")) (function () {
    var Y = [{"year": 2012, "actual": 0.1227, "pred": 0.1373, "fixed": null}, {"year": 2013, "actual": 0.1154, "pred": 0.1374, "fixed": null}, {"year": 2014, "actual": 0.1196, "pred": 0.1369, "fixed": null}, {"year": 2015, "actual": 0.1258, "pred": 0.1355, "fixed": null}, {"year": 2016, "actual": 0.1402, "pred": 0.1359, "fixed": null}, {"year": 2017, "actual": 0.1621, "pred": 0.1375, "fixed": null}, {"year": 2018, "actual": 0.1786, "pred": 0.1382, "fixed": null}, {"year": 2019, "actual": 0.1589, "pred": 0.1364, "fixed": null}, {"year": 2020, "actual": 0.1496, "pred": 0.1325, "fixed": null}, {"year": 2021, "actual": 0.1288, "pred": 0.133, "fixed": null}, {"year": 2022, "actual": 0.1062, "pred": 0.1354, "fixed": null}, {"year": 2023, "actual": 0.1152, "pred": 0.1372, "fixed": 0.1076}, {"year": 2024, "actual": 0.1067, "pred": 0.1344, "fixed": 0.1054}, {"year": 2025, "actual": 0.107, "pred": 0.1343, "fixed": 0.1054}], shift = -0.297;
    var pct = function (v) { return (100 * v).toFixed(1) + "%"; };
    var draw = function () {
      var y = +$("yr-r").value, r = Y.filter(function (x) { return x.year === y; })[0], fix = $("yr-f").checked, hasFix = r.fixed !== null;
      $("yr-v").textContent = y;
      var p = fix && hasFix ? r.fixed : r.pred, d = (Math.round(1000 * p) - Math.round(1000 * r.actual)) / 10;  // from the rounded numbers on screen
      $("yr-bars").innerHTML = bar("What really happened", r.actual, 0.2, pct(r.actual), "ink") + bar(fix && hasFix ? "The model, with the fix" : "The model's guess", p, 0.2, pct(p));
      var m = Math.abs(d) < 0.6 ? "Very close: only " + Math.abs(d).toFixed(1) + " points apart." : d > 0 ? "The guess is " + d.toFixed(1) + " points too high." : "The guess is " + (-d).toFixed(1) + " points too low.";
      if (fix && !hasFix) m += " We only use the fix on the test years, 2023 to 2025.";
      else if (!fix && y >= 2023) m += " Now tick the box and see what the fix does.";
      else if (y <= 2022) m += " The model learned from this year.";
      say("yr-msg", m, Math.abs(d) >= 2);
    };
    $("yr-r").addEventListener("input", draw); $("yr-f").addEventListener("change", draw); draw();
  })();
})();
