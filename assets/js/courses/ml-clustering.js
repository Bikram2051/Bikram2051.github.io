/* Lesson "Find groups": k-means on a map of the 178 wines, one round at a time.
   Each wine is [across, up, grower]. Wine data: Aeberhard and Forina, UCI, CC BY 4.0. */
(function () {
  "use strict";
  var WINES = [[3.32,1.44,0],[2.21,-0.33,0],[2.52,1.03,0],[3.76,2.76,0],[1.01,0.87,0],[3.05,2.12,0],[2.45,1.17,0],[2.06,1.61,0],[2.51,0.92,0],[2.75,0.79,0],[3.48,1.3,0],[1.75,0.61,0],[2.11,0.68,0],[3.46,1.13,0],[4.31,2.1,0],[2.31,1.66,0],[2.17,2.33,0],[1.9,1.63,0],[3.54,2.52,0],[2.08,1.06,0],[3.12,0.79,0],[1.09,0.24,0],[2.54,-0.09,0],[1.64,-0.52,0],[1.76,-0.32,0],[0.99,0.94,0],[1.78,0.69,0],[1.24,-0.09,0],[2.19,0.69,0],[2.26,0.19,0],[2.5,1.24,0],[2.68,1.47,0],[1.63,0.05,0],[1.9,1.63,0],[1.41,0.7,0],[1.9,0.18,0],[1.38,0.66,0],[1.12,0.11,0],[1.5,-0.77,0],[2.53,1.8,0],[2.59,0.78,0],[0.67,0.17,0],[3.07,1.16,0],[0.46,0.33,0],[2.1,-0.07,0],[1.14,1.78,0],[2.73,1.19,0],[2.82,0.65,0],[2.01,1.25,0],[2.71,1.75,0],[3.21,0.17,0],[2.86,0.75,0],[3.51,1.61,0],[2.22,1.88,0],[2.15,1.02,0],[2.47,1.33,0],[2.74,1.44,0],[2.17,1.21,0],[3.14,1.73,0],[-0.93,-3.07,1],[-1.54,-1.38,1],[-1.84,-0.83,1],[0.03,-1.26,1],[2.05,-1.93,1],[-0.61,-1.91,1],[0.9,-0.76,1],[2.25,-1.88,1],[0.18,-2.43,1],[-0.81,-0.22,1],[1.98,-1.4,1],[-1.57,-0.88,1],[1.66,-0.96,1],[-0.73,-1.06,1],[2.56,0.26,1],[1.83,-1.29,1],[-0.87,-2.44,1],[0.37,-2.15,1],[-1.46,-1.38,1],[1.26,-0.77,1],[0.38,-1.03,1],[0.76,-3.38,1],[1.03,-1.45,1],[-0.49,-2.38,1],[-2.54,-0.09,1],[0.84,-1.47,1],[0.79,-2.03,1],[-0.81,-2.23,1],[-0.56,-2.37,1],[-1.12,-1.8,1],[-0.56,-2.66,1],[-1.35,-2.12,1],[-1.56,-1.85,1],[-1.93,-1.56,1],[0.75,-2.31,1],[0.96,-2.22,1],[2.54,0.17,1],[-0.54,-0.37,1],[1.03,-2.57,1],[2.25,-1.43,1],[1.41,-2.17,1],[0.8,-2.38,1],[-0.55,-2.29,1],[-0.16,-1.16,1],[-0.66,-2.68,1],[0.39,-2.1,1],[-1.77,-1.72,1],[-0.37,-2.17,1],[-1.62,-1.36,1],[0.08,-2.31,1],[1.58,-1.46,1],[1.42,-1.42,1],[-0.28,-1.93,1],[-1.3,-0.76,1],[-0.46,-2.27,1],[-0.49,-1.94,1],[0.48,-3.87,1],[-0.25,-2.82,1],[-0.11,-1.93,1],[-2.43,-1.26,1],[-0.55,-2.22,1],[0.74,-1.41,1],[1.34,0.25,1],[-1.18,-0.66,1],[-0.46,-0.62,1],[0.98,-1.45,1],[-0.1,-2.11,1],[0.04,-1.27,1],[-1.6,-1.21,1],[-0.48,-1.94,1],[-1.79,-1.15,1],[-1.33,0.17,2],[-2.38,0.37,2],[-2.94,0.26,2],[-2.15,0.37,2],[-2.37,-0.46,2],[-3.06,0.35,2],[-3.92,0.15,2],[-3.94,0.66,2],[-3.09,0.35,2],[-2.37,0.29,2],[-2.78,0.29,2],[-2.29,0.37,2],[-2.99,0.49,2],[-2.38,0.48,2],[-2.21,1.16,2],[-2.63,0.56,2],[-4.28,0.65,2],[-3.58,1.27,2],[-2.81,1.57,2],[-2.9,2.04,2],[-2.32,2.36,2],[-2.55,2.05,2],[-1.81,1.53,2],[-2.76,2.14,2],[-2.74,0.41,2],[-3.6,1.8,2],[-2.89,1.93,2],[-3.39,1.31,2],[-1.05,3.52,2],[-1.61,2.41,2],[-3.14,0.74,2],[-2.24,1.18,2],[-2.85,0.56,2],[-2.6,0.7,2],[-2.95,1.56,2],[-3.53,0.88,2],[-2.41,2.59,2],[-2.93,1.27,2],[-2.18,2.08,2],[-2.38,2.59,2],[-3.21,-0.25,2],[-3.68,0.85,2],[-2.47,2.19,2],[-3.37,2.22,2],[-2.6,1.76,2],[-2.68,2.76,2],[-2.39,2.3,2],[-3.21,2.77,2]];
  var svg = document.getElementById("km-svg");
  if (!svg) return;
  var NS = "http://www.w3.org/2000/svg";
  var FILL = ["var(--series-1)", "var(--series-2)", "var(--ok)", "var(--ink)", "var(--mark-quiet)"];
  var get = function (id) { return document.getElementById(id); };
  var el = function (tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text !== undefined) e.textContent = text;
    return e;
  };
  /* As wide as the page allows, so the dots stay readable on a phone. */
  var W = 660, H = 400;
  var fit = function () {
    W = Math.min(660, Math.max(300, Math.round(svg.getBoundingClientRect().width) || 660));
    H = Math.max(300, Math.round(W * 0.6));
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
  };
  var sx = function (v) { return 24 + (v + 4.5) / 9 * (W - 48); };
  var sy = function (v) { return H - 24 - (v + 4.1) / 7.8 * (H - 48); };

  /* A shape for each group, so that colour is not the only sign. */
  var shape = function (g, x, y, r) {
    var p = function (a) { return a.map(function (q) { return (x + q[0] * r).toFixed(1) + "," + (y + q[1] * r).toFixed(1); }).join(" "); };
    if (g === 1) return el("polygon", { points: p([[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]]) });
    if (g === 2) return el("polygon", { points: p([[0, -1.2], [1.1, 0.8], [-1.1, 0.8]]) });
    if (g === 3) return el("polygon", { points: p([[0, -1.25], [1.25, 0], [0, 1.25], [-1.25, 0]]) });
    return el("circle", { cx: x, cy: y, r: r });
  };

  var dots = svg.appendChild(el("g")), marks = svg.appendChild(el("g"));
  var k = 3, flags = [], group = [], round = 0, next = "join", done = false, timer = null, showGrower = false;

  var start = function () {
    stop();
    var left = WINES.slice();
    flags = [];
    while (flags.length < k) flags.push(left.splice(Math.floor(Math.random() * left.length), 1)[0].slice(0, 2));
    group = WINES.map(function () { return -1; });
    round = 0; next = "join"; done = false;
    draw(k + " flags are down, each on a random wine. No wine has a group yet.");
  };
  var far = function (a, b) { var x = a[0] - b[0], y = a[1] - b[1]; return x * x + y * y; };
  var spread = function () { return WINES.reduce(function (s, w, i) { return s + far(w, flags[group[i]]); }, 0); };

  var step = function () {
    if (done) return;
    if (next === "join") {
      var changed = 0;
      WINES.forEach(function (w, i) {
        var best = 0;
        flags.forEach(function (f, j) { if (far(w, f) < far(w, flags[best])) best = j; });
        if (group[i] !== best) { changed++; group[i] = best; }
      });
      round++;
      if (!changed) { done = true; stop(); return finish(); }
      next = "move";
      draw("Round " + round + ", step 1: every wine joined its nearest flag. " + changed + (changed === 1 ? " wine" : " wines") + " changed group.");
    } else {
      flags = flags.map(function (f, j) {
        var mine = WINES.filter(function (w, i) { return group[i] === j; });
        if (!mine.length) return f;
        return [0, 1].map(function (a) { return mine.reduce(function (s, w) { return s + w[a]; }, 0) / mine.length; });
      });
      next = "join";
      draw("Round " + round + ", step 2: each flag moved to the middle of its group.");
    }
  };
  var finish = function () {
    var text = "Nobody wants to move, so it's done after " + round + " rounds.";
    if (k === 3) {
      var right = 0;
      for (var j = 0; j < 3; j++) {
        var n = [0, 0, 0];
        WINES.forEach(function (w, i) { if (group[i] === j) n[w[2]]++; });
        right += Math.max.apply(null, n);
      }
      text += " Each group has a main grower, and " + right + " of the 178 wines come from the main grower of their group.";
    } else {
      text += " You asked for " + k + " groups, so you got " + k + ". It never says that the number is wrong.";
    }
    draw(text);
  };

  var draw = function (text) {
    fit();
    dots.textContent = ""; marks.textContent = "";
    WINES.forEach(function (w, i) {
      var g = showGrower ? w[2] : group[i];
      var d = shape(g, sx(w[0]), sy(w[1]), 5);
      d.setAttribute("style", g < 0 ? "fill:none;stroke:var(--mark-quiet);stroke-width:1.5" : "fill:" + FILL[g] + ";fill-opacity:.82");
      d.appendChild(el("title", {}, "a wine from grower " + (w[2] + 1)));
      dots.appendChild(d);
    });
    if (!showGrower) flags.forEach(function (f, j) {
      var x = sx(f[0]), y = sy(f[1]);
      marks.appendChild(el("path", { d: "M" + x + "," + y + " v-30 h22 l-6,7 l6,7 h-22", style: "fill:" + FILL[j] + ";stroke:var(--wash);stroke-width:5;paint-order:stroke;stroke-linejoin:round" }));
      marks.appendChild(el("path", { d: "M" + x + "," + y + " v-30", style: "stroke:" + FILL[j] + ";stroke-width:2.5" }));
      marks.appendChild(el("circle", { cx: x, cy: y, r: 3.5, style: "fill:" + FILL[j] }));
    });
    get("km-msg").textContent = showGrower ? "These are the real growers, one shape and colour each. K-means never saw this." : text;
    get("km-round").textContent = round;
    get("km-spread").textContent = group[0] < 0 ? "none yet" : Math.round(spread());
    get("km-step").disabled = done || showGrower;
    get("km-run").disabled = done || showGrower;
    get("km-run").textContent = timer ? "Pause" : "Run it";
    svg.setAttribute("aria-label", "A map of 178 wines. " + get("km-msg").textContent);
    last = text;
  };
  var last = "";
  var stop = function () { if (timer) { clearInterval(timer); timer = null; } };

  get("km-step").addEventListener("click", function () { stop(); step(); });
  get("km-run").addEventListener("click", function () {
    if (timer) { stop(); draw(last); return; }
    timer = setInterval(step, 650); step();
  });
  get("km-new").addEventListener("click", start);
  get("km-grower").addEventListener("click", function () {
    stop(); showGrower = !showGrower;
    this.setAttribute("aria-pressed", showGrower ? "true" : "false");
    draw(last);
  });
  document.querySelectorAll("#km-k button").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#km-k button").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      k = Number(b.getAttribute("data-k")); start();
    });
  });
  window.addEventListener("resize", function () { draw(last); });
  start();
})();
