/* Lesson "How a language model works": the lesson's own tokens and its tiny model, running on the page.
   tiny-gpt.json holds the tokens. tiny-gpt.bin holds the 333,600 weights, one byte each, and is only
   fetched when somebody asks for it. */
(function () {
  "use strict";
  var get = function (id) { return document.getElementById(id); };
  if (!get("tk-in")) return;
  var FILES = "/assets/learn/";
  var T = null, number = {}, rank = {}, net = null;
  var make = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  var show = function (t) { return t.replace(/\n/g, "\u21b5").replace(/^ /, "\u00b7"); };

  /* ---------- text to tokens, as in l17_tokens.py ---------- */
  var words = function (text) { return text.match(/ ?[\p{L}\p{N}_]+| ?[^\p{L}\p{N}_\s]+|\s/gu) || []; };
  var encode = function (text) {
    var out = [];
    words(text).forEach(function (word) {
      var parts = Array.from(word);
      while (parts.length > 1) {
        var best = -1, at = -1;
        for (var i = 0; i + 1 < parts.length; i++) {
          var r = rank[parts[i] + "\u0000" + parts[i + 1]];
          if (r !== undefined && (best < 0 || r < best)) { best = r; at = i; }
        }
        if (at < 0) break;
        var a = parts[at], b = parts[at + 1], joined = [];
        for (i = 0; i < parts.length; i++) {
          if (parts[i] === a && parts[i + 1] === b) { joined.push(a + b); i++; } else joined.push(parts[i]);
        }
        parts = joined;
      }
      out = out.concat(parts);
    });
    return out;
  };

  /* ---------- the model, as in l17_tiny_gpt.py ---------- */
  var unpack = function (buf) {
    var at = 0, W = {};
    T.parts.forEach(function (p) {
      var name = p[0], shape = p[1], n = shape.reduce(function (a, b) { return a * b; }, 1);
      if (!p[2]) { W[name] = new Float32Array(buf.slice(at, at + 4 * n)); at += 4 * n; return; }
      var rows = shape[0], cols = shape[1], scale = new Float32Array(buf.slice(at, at + 4 * rows)); at += 4 * rows;
      var bytes = new Int8Array(buf.slice(at, at + n)); at += n + (4 - n % 4) % 4;
      var w = new Float32Array(n);
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) w[r * cols + c] = bytes[r * cols + c] * scale[r];
      W[name] = w;
    });
    return W;
  };
  var linear = function (x, len, w, b, inn, out) {
    var y = new Float32Array(len * out);
    for (var t = 0; t < len; t++) for (var o = 0; o < out; o++) {
      var s = b ? b[o] : 0;
      for (var i = 0; i < inn; i++) s += x[t * inn + i] * w[o * inn + i];
      y[t * out + o] = s;
    }
    return y;
  };
  var norm = function (x, len, d, w, b) {
    var y = new Float32Array(len * d);
    for (var t = 0; t < len; t++) {
      var m = 0, v = 0, i;
      for (i = 0; i < d; i++) m += x[t * d + i];
      m /= d;
      for (i = 0; i < d; i++) v += (x[t * d + i] - m) * (x[t * d + i] - m);
      v = Math.sqrt(v / d + 1e-5);
      for (i = 0; i < d; i++) y[t * d + i] = (x[t * d + i] - m) / v * w[i] + b[i];
    }
    return y;
  };
  var scores = function (ids) {
    ids = ids.slice(-T.context);
    var d = T.width, H = T.heads, h = d / H, len = ids.length, x = new Float32Array(len * d), t, i;
    for (t = 0; t < len; t++) for (i = 0; i < d; i++) x[t * d + i] = net["what.weight"][ids[t] * d + i] + net["where.weight"][t * d + i];
    for (var l = 0; l < T.layers; l++) {
      var P = "blocks." + l + ".", n = norm(x, len, d, net[P + "norm1.weight"], net[P + "norm1.bias"]);
      var ask = linear(n, len, net[P + "ask.weight"], null, d, d), offer = linear(n, len, net[P + "offer.weight"], null, d, d), say = linear(n, len, net[P + "say.weight"], null, d, d);
      var seen = new Float32Array(len * d);
      for (var k = 0; k < H; k++) for (t = 0; t < len; t++) {
        var fit = [], top = -Infinity, sum = 0, u, s;
        for (u = 0; u <= t; u++) { /* only this token and the ones before it */
          s = 0;
          for (i = 0; i < h; i++) s += ask[t * d + k * h + i] * offer[u * d + k * h + i];
          s /= Math.sqrt(h); fit.push(s); if (s > top) top = s;
        }
        for (u = 0; u <= t; u++) { fit[u] = Math.exp(fit[u] - top); sum += fit[u]; }
        for (u = 0; u <= t; u++) for (i = 0; i < h; i++) seen[t * d + k * h + i] += fit[u] / sum * say[u * d + k * h + i];
      }
      var a = linear(seen, len, net[P + "mix.weight"], net[P + "mix.bias"], d, d);
      for (i = 0; i < x.length; i++) x[i] += a[i];
      n = norm(x, len, d, net[P + "norm2.weight"], net[P + "norm2.bias"]);
      var z = linear(n, len, net[P + "think.0.weight"], net[P + "think.0.bias"], d, 4 * d);
      for (i = 0; i < z.length; i++) if (z[i] < 0) z[i] = 0;
      z = linear(z, len, net[P + "think.2.weight"], net[P + "think.2.bias"], 4 * d, d);
      for (i = 0; i < x.length; i++) x[i] += z[i];
    }
    x = norm(x, len, d, net["norm.weight"], net["norm.bias"]);
    return linear(x.slice((len - 1) * d), 1, net["what.weight"], null, d, T.vocab.length);
  };
  var chances = function (ids, heat) {
    var s = Array.from(scores(ids)), top = Math.max.apply(null, s);
    if (!heat) { var first = s.indexOf(top); return s.map(function (v, i) { return i === first ? 1 : 0; }); }
    var e = s.map(function (v) { return Math.exp((v - top) / heat); }), sum = e.reduce(function (a, b) { return a + b; }, 0);
    return e.map(function (v) { return v / sum; });
  };

  /* ---------- box 1: cut your own text ---------- */
  var cut = function () {
    if (!T) return;
    var text = get("tk-in").value, tokens = encode(text), out = get("tk-out");
    out.textContent = "";
    tokens.forEach(function (t) {
      var chip = make("span", "tok" + (t in number ? "" : " is-new"));
      chip.appendChild(make("b", "", show(t)));
      chip.appendChild(make("i", "", t in number ? number[t] : "?"));
      out.appendChild(chip);
    });
    var strange = tokens.filter(function (t) { return !(t in number); }).length;
    get("tk-n").textContent = Array.from(text).length;
    get("tk-t").textContent = tokens.length;
    get("tk-msg").textContent = strange ? "A question mark means this alphabet has never met that sign." : tokens.length > words(text).length ? "Rare words fall into pieces. The model never sees the letters inside a token, only its number." : "Common words stay whole.";
  };
  get("tk-in").addEventListener("input", cut);
  document.querySelectorAll("#tk [data-text]").forEach(function (b) {
    b.addEventListener("click", function () { get("tk-in").value = b.getAttribute("data-text"); cut(); });
  });

  /* ---------- box 2: let the model write ---------- */
  var ids = [], from = 0, timer = null;
  var heat = function () { return Number(get("lm-t").value); };
  var stop = function () { if (timer) clearInterval(timer); timer = null; get("lm-write").textContent = "Write 30 tokens"; };
  var add = function (i) { ids.push(i); paint(); };
  var roll = function () {
    var p = chances(ids, heat()), r = Math.random(), i = 0;
    while (i < p.length - 1 && (r -= p[i]) > 0) i++;
    add(i);
  };
  var paint = function () {
    var out = get("lm-out");
    out.textContent = "";
    out.appendChild(make("b", "", ids.slice(0, from).map(function (i) { return T.vocab[i]; }).join("")));
    out.appendChild(document.createTextNode(ids.slice(from).map(function (i) { return T.vocab[i]; }).join("")));
    get("lm-tv").textContent = heat().toFixed(1);
    var p = chances(ids, heat()), best = p.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 6), rows = get("lm-next");
    rows.textContent = "";
    best.forEach(function (one) {
      var row = make("button", "lm-row"), track = make("span", "wb-track"), fill = make("span", "wb-fill");
      row.type = "button";
      row.setAttribute("aria-label", "Pick " + show(T.vocab[one[1]]) + ", " + (100 * one[0]).toFixed(0) + "%");
      fill.style.width = (100 * one[0]).toFixed(1) + "%";
      track.appendChild(fill);
      row.appendChild(make("b", "", show(T.vocab[one[1]]))); row.appendChild(track); row.appendChild(make("span", "", (100 * one[0]).toFixed(one[0] < 0.1 ? 1 : 0) + "%"));
      row.addEventListener("click", function () { stop(); add(one[1]); });
      rows.appendChild(row);
    });
  };
  var begin = function () {
    stop();
    ids = encode(get("lm-in").value || "The").filter(function (t) { return t in number; }).map(function (t) { return number[t]; });
    if (!ids.length) ids = [number.The];
    from = ids.length;
    paint();
  };
  get("lm-wake").addEventListener("click", function () {
    var b = this;
    b.disabled = true; b.textContent = "Waking up...";
    ready.then(function () { return fetch(FILES + "tiny-gpt.bin"); }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function (buf) {
      net = unpack(buf);
      b.parentNode.hidden = true; get("lm-box").hidden = false;
      begin();
    }).catch(function () { b.disabled = false; b.textContent = "Try again"; get("lm-note").textContent = "It didn't load. Check your connection and try once more."; });
  });
  get("lm-in").addEventListener("input", begin);
  get("lm-t").addEventListener("input", function () { paint(); });
  get("lm-one").addEventListener("click", function () { stop(); roll(); });
  get("lm-again").addEventListener("click", begin);
  get("lm-write").addEventListener("click", function () {
    if (timer) { stop(); return; }
    var left = 30;
    timer = setInterval(function () { roll(); if (!--left) stop(); }, 90);
    this.textContent = "Stop";
  });

  var ready = fetch(FILES + "tiny-gpt.json").then(function (r) { return r.json(); }).then(function (t) {
    T = t;
    t.vocab.forEach(function (v, i) { number[v] = i; });
    t.merges.forEach(function (m, i) { rank[m[0] + "\u0000" + m[1]] = i; });
    cut();
  });
  window.tinyGPT = { ready: ready, encode: encode, chances: chances, load: function (buf) { net = unpack(buf); }, number: number };
})();
