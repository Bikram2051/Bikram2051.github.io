/* Lesson "Ask your own documents": the "better words" search from l18_ask.py, running on the page
   over the same pieces of the course. The text is only fetched when somebody asks something. */
(function () {
  "use strict";
  var SKIP = " a about above across after afterwards again against all almost alone along already also although always am among amongst amoungst amount an and another any anyhow anyone anything anyway anywhere are around as at back be became because become becomes becoming been before beforehand behind being below beside besides between beyond bill both bottom but by call can cannot cant co con could couldnt cry de describe detail do done down due during each eg eight either eleven else elsewhere empty enough etc even ever every everyone everything everywhere except few fifteen fifty fill find fire first five for former formerly forty found four from front full further get give go had has hasnt have he hence her here hereafter hereby herein hereupon hers herself him himself his how however hundred i ie if in inc indeed interest into is it its itself keep last latter latterly least less ltd made many may me meanwhile might mill mine more moreover most mostly move much must my myself name namely neither never nevertheless next nine no nobody none noone nor not nothing now nowhere of off often on once one only onto or other others otherwise our ours ourselves out over own part per perhaps please put rather re same see seem seemed seeming seems serious several she should show side since sincere six sixty so some somehow someone something sometime sometimes somewhere still such system take ten than that the their them themselves then thence there thereafter thereby therefore therein thereupon these they thick thin third this those though three through throughout thru thus to together too top toward towards twelve twenty two un under until up upon us very via was we well were what whatever when whence whenever where whereafter whereas whereby wherein whereupon wherever whether which while whither who whoever whole whom whose why will with within without would yet you your yours yourself yourselves ";
  var FILE = "/assets/learn/course-text.txt", LONGEST = 1200;
  var get = function (id) { return document.getElementById(id); };
  if (!get("aq-in")) return;
  var make = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

  /* The same cut as in Python: short sections join their neighbour, long ones are split. */
  var cut = function (text) {
    var pieces = [];
    text.trim().split("\n\n").forEach(function (block) {
      var lines = block.split("\n"), head = lines.shift().replace("## ", ""), bar = head.lastIndexOf(" | ");
      var title = head.slice(0, bar), address = head.slice(bar + 3), at = title.indexOf(" > "), lesson = title.slice(0, at), last = pieces[pieces.length - 1];
      if (!last || last.lesson !== lesson || last.text.length > LONGEST / 2) pieces.push({ lesson: lesson, address: address, text: "" });
      [title.slice(at + 3)].concat(lines).forEach(function (p) {
        var t = pieces[pieces.length - 1].text;
        if (t.length > LONGEST / 2 && t.length + p.length > LONGEST) pieces.push({ lesson: lesson, address: address, text: "" });
        pieces[pieces.length - 1].text += p + "\n";
      });
    });
    return pieces;
  };
  var words = function (t) { return (t.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) || []).filter(function (w) { return SKIP.indexOf(" " + w + " ") < 0; }); };
  var weigh = function (list, idf) {
    var n = {}, sum = 0;
    list.forEach(function (w) { if (idf[w]) n[w] = (n[w] || 0) + 1; });
    Object.keys(n).forEach(function (w) { n[w] = (1 + Math.log(n[w])) * idf[w]; sum += n[w] * n[w]; });
    sum = Math.sqrt(sum) || 1;
    Object.keys(n).forEach(function (w) { n[w] /= sum; });
    return n;
  };
  var B = null;
  var build = function (text) {
    var pieces = cut(text), bags = pieces.map(function (p) { return words(p.lesson + "\n" + p.text); }), seen = Object.create(null), idf = Object.create(null);
    bags.forEach(function (b) { Array.from(new Set(b)).forEach(function (w) { seen[w] = (seen[w] || 0) + 1; }); });
    Object.keys(seen).forEach(function (w) { idf[w] = Math.log((1 + pieces.length) / (1 + seen[w])) + 1; });
    B = { pieces: pieces, idf: idf, weights: bags.map(function (b) { return weigh(b, idf); }) };
  };
  var find = function (question, many) {
    var q = weigh(words(question), B.idf);
    return B.weights.map(function (w, i) { return [Object.keys(q).reduce(function (s, k) { return s + (w[k] || 0) * q[k]; }, 0), i]; })
      .sort(function (a, b) { return b[0] - a[0]; }).slice(0, many);
  };
  window.askCourse = { build: build, find: find };

  var ready = null, asked = "";
  var load = function () {
    if (!ready) ready = fetch(FILE).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(build);
    return ready;
  };
  /* The best stretch of a piece: the sentence that shares the most with the question, and the one after it. */
  var stretch = function (piece, q) {
    var parts = piece.text.replace(/\n/g, " ").split(/(?<=[.?!:]) /), best = 0, top = -1;
    parts.forEach(function (p, i) { var s = words(p).reduce(function (a, w) { return a + (q.indexOf(w) > -1 ? B.idf[w] || 0 : 0); }, 0); if (s > top) { top = s; best = i; } });
    return parts.slice(best, best + 3).join(" ").slice(0, 320);
  };
  var marked = function (text, q) {
    var p = make("p");
    text.split(/([\p{L}\p{N}_]+)/u).forEach(function (bit) { p.appendChild(q.indexOf(bit.toLowerCase()) > -1 ? make("mark", "", bit) : document.createTextNode(bit)); });
    return p;
  };
  var ask = function () {
    asked = get("aq-in").value.trim();
    if (!asked) return;
    get("aq-msg").textContent = B ? "" : "Fetching the words of the course...";
    load().then(show, function () { ready = null; get("aq-msg").textContent = "The text didn't load. Check your connection and try again."; });
  };
  var show = function () {
    var line = Number(get("aq-r").value) / 100, hits = find(asked, 3), q = words(asked), list = get("aq-list"), top = hits[0][0];
    get("aq-rv").textContent = line.toFixed(2);
    list.textContent = "";
    hits.forEach(function (h, i) {
      var piece = B.pieces[h[1]], li = make("li"), a = make("a", "", piece.lesson.replace(", ", ": "));
      a.href = piece.address;
      var head = make("div", "aq-head"); head.appendChild(make("b", "", "[" + (i + 1) + "]")); head.appendChild(a); head.appendChild(make("span", "", h[0].toFixed(2)));
      li.appendChild(head);
      if (h[0] > 0) li.appendChild(marked(stretch(piece, q), q));
      list.appendChild(li);
    });
    var no = top < line;
    get("aq-list").classList.toggle("is-off", no);
    get("aq-msg").className = "wmsg" + (no ? " warn" : "");
    get("aq-msg").textContent = no ? "The best score is " + top.toFixed(2) + ". That's below your line, so the app would say: the course doesn't cover that." : "The best score is " + top.toFixed(2) + ". These three pieces would go into the prompt. Is the answer in them?";
  };
  get("aq-form").addEventListener("submit", function (e) { e.preventDefault(); ask(); });
  get("aq-r").addEventListener("input", function () { get("aq-rv").textContent = (Number(this.value) / 100).toFixed(2); if (B && asked) show(); });
  document.querySelectorAll("#aq [data-q]").forEach(function (b) {
    b.addEventListener("click", function () { get("aq-in").value = b.textContent; ask(); });
  });
})();
