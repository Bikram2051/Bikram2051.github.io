/* The things to try in the Data Engineering lessons.
   Each block looks for its own box on the page and does nothing without it. */
(function () {
  "use strict";
  var DATA = {"sensitivity": [[400, 3500, 69301, 65294, 64117], [500, 3500, 69297, 65291, 64114], [600, 3500, 69291, 65286, 64109], [700, 3500, 69254, 65250, 64073], [800, 3500, 69067, 65073, 63900], [900, 3500, 67560, 63647, 62497], [1000, 3500, 63949, 60251, 59145], [600, 2500, 68171, 64221, 63067], [600, 3000, 69100, 65103, 63929], [600, 4000, 69375, 65365, 64185], [600, 5000, 69400, 65387, 64204]], "funnel": {"steps": ["All crashes", "Exactly two vehicles", "Both passenger vehicles", "Both tare weights in range", "One driver per vehicle", "Both years usable"], "dec": [203100, 115016, 71950, 69291, 65286, 64109], "nov": [202554, 114729, 71780, 69123, 65131, 63960]}};
  var fmt = function (n) { return Number(n).toLocaleString("en-AU"); };
  var signed = function (n) { return n === 0 ? "no change" : (n > 0 ? "+" : "\u2212") + fmt(Math.abs(n)); };
  var $ = function (id) { return document.getElementById(id); };
  var pressSeg = function (group, btn) {
    group.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
  };

  /* ---------- lesson 4: fingerprint ---------- */
  var fpIn = $("fp-in");
  if (fpIn) {
    var fpOut = $("fp-out");
    var hash = function () {
      if (!(window.crypto && crypto.subtle && window.TextEncoder)) { fpOut.textContent = "(this browser can't compute SHA-256 here)"; return; }
      crypto.subtle.digest("SHA-256", new TextEncoder().encode(fpIn.value)).then(function (buf) {
        fpOut.textContent = Array.prototype.map.call(new Uint8Array(buf), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
      }, function () { fpOut.textContent = "(this browser can't compute SHA-256 here)"; });
    };
    fpIn.addEventListener("input", hash);
    hash();
  }

  /* ---------- lesson 6: joins ---------- */
  var jw = $("jw");
  if (jw) {
    var crashes = [["T1", "2020-03-01"], ["T2", "2020-03-02"], ["T3", "2020-03-03"]];
    var vehicles = [["T1", "A", "Car"], ["T1", "B", "Utility"], ["T2", "A", "Bicycle"], ["T9", "A", "Car"]];
    var kind = "inner", count = "col";
    var cell = function (v) { return v === null ? '<td class="miss">NULL</td>' : "<td>" + v + "</td>"; };
    var table = function (cap, head, rows, hl) {
      var h = '<div><p class="cap">' + cap + '</p><table><thead><tr>' + head.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr></thead><tbody>";
      rows.forEach(function (r, i) { h += '<tr' + (hl && hl(r, i) ? ' class="hl"' : "") + ">" + r.map(cell).join("") + "</tr>"; });
      return h + "</tbody></table></div>";
    };
    var draw = function () {
      var joined = [];
      crashes.forEach(function (c) {
        var m = vehicles.filter(function (v) { return v[0] === c[0]; });
        if (m.length) m.forEach(function (v) { joined.push([c[0], v[1], v[2]]); });
        else if (kind === "left") joined.push([c[0], null, null]);
      });
      var groups = {};
      joined.forEach(function (r) {
        if (!(r[0] in groups)) groups[r[0]] = 0;
        if (count === "star" || r[1] !== null) groups[r[0]] += 1;
      });
      var counts = Object.keys(groups).map(function (k) { return [k, String(groups[k])]; });
      $("jw-tables").innerHTML =
        table("crashes as a", ["accident_no", "date"], crashes) +
        table("vehicles as v", ["accident_no", "vehicle_id", "type"], vehicles, function (r) { return r[0] === "T9"; }) +
        table(kind + " join result", ["a.accident_no", "v.vehicle_id", "v.type"], joined, function (r) { return r[1] === null; }) +
        table("vehicles per crash", ["accident_no", count === "col" ? "count(v.vehicle_id)" : "count(*)"], counts, function (r) { return r[0] === "T3"; });
      var say;
      if (kind === "inner") say = "An inner join keeps only the rows that match. Crash T3 has no vehicles, so it vanishes. Vehicle T9 has no crash, so it goes too. If you counted crashes now, you'd get 2, not 3.";
      else if (count === "col") say = "A left join keeps every crash. T3 is still here, with NULLs where its vehicle would be. count(v.vehicle_id) skips NULLs, so T3 rightly has 0 vehicles. T9 is still gone, because it isn't on the left side.";
      else say = "Careful! count(*) counts rows, and T3 has a row, even though it's full of NULLs. So it says 1 vehicle when there are none. After a left join, count a column from the right-hand table, not *.";
      $("jw-say").textContent = say;
    };
    $("jw-kind").querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { pressSeg($("jw-kind"), b); kind = b.getAttribute("data-kind"); draw(); });
    });
    $("jw-count").querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { pressSeg($("jw-count"), b); count = b.getAttribute("data-count"); draw(); });
    });
    draw();
  }

  /* ---------- lesson 8: the NULL trap ---------- */
  var nt = $("nt");
  if (nt) {
    var w = { a: "1400", b: "" };
    var rule = function (x) { return x === "" ? null : (Number(x) >= 600 && Number(x) <= 3500); };
    var show = function (v) { return v === null ? "NULL" : String(v); };
    var boolAnd = function (vals) {
      var known = vals.filter(function (v) { return v !== null; });
      if (!known.length) return null;
      return known.every(function (v) { return v; });
    };
    var lab = function (x) { return x === "" ? "blank" : fmt(x) + " kg"; };
    var col = function (vals, fixed) {
      var agg = boolAnd(vals);
      var final = agg === null ? false : agg;
      var h = "Car A (" + lab(w.a) + "): <b>" + show(vals[0]) + "</b><br>Car B (" + lab(w.b) + "): <b>" + show(vals[1]) + "</b><br>bool_and: <b>" + show(agg) + "</b>";
      if (agg === null) h += "<br><span style=\"color:var(--muted)\">(the next step turns this NULL into false)</span>";
      h += '<div class="verdict ' + (final ? "pass" : "fail") + '">' + (final ? "passes step 3" : "fails step 3") + "</div>";
      return h;
    };
    var draw2 = function () {
      var raw = [rule(w.a), rule(w.b)];
      var fixed = raw.map(function (v) { return v === null ? false : v; });
      $("nt-raw").innerHTML = col(raw, false);
      $("nt-fixed").innerHTML = col(fixed, true);
      var rawPass = boolAnd(raw) === true, fixedPass = boolAnd(fixed) === true;
      var say;
      if (rawPass && !fixedPass) say = "There's the trap! Without coalesce, bool_and skips the blank weight, so the crash passes. With coalesce, a blank counts as false, so the crash fails, as it should.";
      else if (!rawPass && !fixedPass && (w.a === "" || w.b === "")) say = "Both ways fail here, but without coalesce that was just luck. Now make one weight 1,400 kg and leave the other blank. You'll see the trap.";
      else if (rawPass && fixedPass) say = "We know both weights, and both make sense. So both ways agree, and the crash passes. The trap only shows up when a weight is blank.";
      else say = "One weight is outside 600 to 3,500 kg, so both ways say false. Now try one blank weight and one good one.";
      $("nt-say").textContent = say;
    };
    ["a", "b"].forEach(function (k) {
      $("nt-" + k).querySelectorAll("button").forEach(function (b) {
        b.addEventListener("click", function () { pressSeg($("nt-" + k), b); w[k] = b.getAttribute("data-w"); draw2(); });
      });
    });
    draw2();
  }

  /* ---------- lesson 8: sensitivity ---------- */
  var sens = $("sens");
  if (sens) {
    var rows = DATA.sensitivity;
    var base = rows.filter(function (r) { return r[0] === 600 && r[1] === 3500; })[0];
    var sets = {
      min: rows.filter(function (r) { return r[1] === 3500; }).sort(function (x, y) { return x[0] - y[0]; }),
      max: rows.filter(function (r) { return r[0] === 600; }).sort(function (x, y) { return x[1] - y[1]; })
    };
    var which = "min";
    var range = $("sens-range");
    var setRange = function () {
      var s = sets[which];
      range.max = String(s.length - 1);
      var i = s.indexOf(base);
      range.value = String(i);
    };
    var draw3 = function () {
      var r = sets[which][Number(range.value)];
      $("sens-label").textContent = (which === "min" ? "lowest " + fmt(r[0]) + " kg (highest 3,500)" : "highest " + fmt(r[1]) + " kg (lowest 600)");
      [3, 4, 5].forEach(function (step, k) {
        $("sens-" + step).textContent = fmt(r[2 + k]);
        $("sens-" + step + "d").textContent = r === base ? "our rule" : signed(r[2 + k] - base[2 + k]) + " against our rule";
      });
      var lost = base[4] - r[4];
      $("sens-say").textContent = r === base ? "This is our rule: 600 to 3,500 kg. Move the slider to see what happens with another one." :
        (lost > 0 ? "With this rule, " + fmt(lost) + " fewer crashes get through (" + (100 * lost / base[4]).toFixed(1) + "%)." : "With this rule, " + fmt(-lost) + " more crashes get through (" + (100 * -lost / base[4]).toFixed(1) + "%).");
    };
    $("sens-which").querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { pressSeg($("sens-which"), b); which = b.getAttribute("data-which"); setRange(); draw3(); });
    });
    range.addEventListener("input", draw3);
    setRange();
    draw3();
  }

  /* ---------- lesson 9: two releases ---------- */
  var rel = $("rel-rows");
  if (rel) {
    var f = DATA.funnel;
    rel.innerHTML = f.steps.map(function (s, i) {
      return "<tr><td>" + i + ". " + s + '</td><td class="r">' + fmt(f.nov[i]) + '</td><td class="r">' + fmt(f.dec[i]) + '</td><td class="r">' + signed(f.dec[i] - f.nov[i]) + "</td></tr>";
    }).join("");
  }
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
  function pressed(group) { return group.querySelector('[aria-pressed="true"]'); }
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Lesson 11: the runner */
  (function () {
    if (!$("rn")) return;
    var steps = [["ingest", 2.0], ["load", 3.3], ["dbt build", 7.0], ["reconcile", 2.6], ["export", 0.1]];
    var timer = null;
    function paint(state) {
      $("rn-list").innerHTML = steps.map(function (s, i) {
        var st = state[i] || "", ic = st === "ok" ? "\u2713" : st === "bad" ? "\u2717" : st === "run" ? "\u2026" : st === "skip" ? "\u2013" : "";
        var note = st === "ok" ? "done in " + s[1].toFixed(1) + " s" : st === "bad" ? "failed" : st === "skip" ? "never runs" : st === "run" ? "running" : "";
        return '<li class="' + st + '"><span class="ic">' + ic + '</span><span>' + s[0] + '</span><span>' + note + '</span></li>';
      }).join('');
    }
    function run() {
      clearTimeout(timer);
      var mode = pressed($("rn-s")).dataset.s, fail = mode === "dbt" ? 2 : mode === "dl" ? 0 : -1;
      var state = [], i = 0, msg = $("rn-msg");
      msg.className = "wmsg"; msg.textContent = "";
      function next() {
        if (i >= steps.length) { paint(state); msg.className = "wmsg"; msg.textContent = "Pipeline finished: every step passed, in 15.0 s. The exit code is 0, so a robot marks this run green."; return; }
        state[i] = "run"; paint(state);
        timer = setTimeout(function () {
          if (i === fail) {
            state[i] = "bad";
            for (var k = i + 1; k < steps.length; k++) state[k] = "skip";
            paint(state);
            msg.className = "wmsg warn";
            msg.textContent = mode === "dbt" ? "dbt says FAIL 3 assert_metrics_match_expected, so the runner stops. No recount, no CSV files, and the exit code is 1. That's just what we want." :
              "It tried three times, with waits of 10 and 20 seconds. Then it gave up at the first step. The exit code is 1, and nothing half-done was loaded.";
            return;
          }
          state[i] = "ok"; i++; next();
        }, still ? 0 : 450);
      }
      next();
    }
    seg($("rn-s"), function () { clearTimeout(timer); paint([]); $("rn-msg").textContent = "Press Run to start."; });
    $("rn-go").addEventListener("click", run);
    paint([]); $("rn-msg").textContent = "Press Run to start.";
  })();

  /* Lesson 14: cron translator */
  (function () {
    if (!$("cr")) return;
    var dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    function ranges(days) {
      days = days.slice().sort(function (a, b) { return a - b; });
      if (days.length === 7) return "*";
      var out = [], s = days[0], p = days[0];
      for (var i = 1; i <= days.length; i++) {
        if (i < days.length && days[i] === p + 1) { p = days[i]; continue; }
        out.push(s === p ? String(s) : s + "-" + p);
        if (i < days.length) { s = p = days[i]; }
      }
      return out.join(",");
    }
    function clamp(v, lo, hi) { v = parseInt(v, 10); return isNaN(v) ? lo : Math.max(lo, Math.min(hi, v)); }
    function tidy(id, lo, hi) { $(id).addEventListener("change", function () { this.value = clamp(this.value, lo, hi); draw(); }); }
    function list(days) { return days.length === 7 ? "every day" : days.length === 1 ? dayNames[days[0]] : dayNames[days[0]] + " to " + dayNames[days[days.length - 1]]; }
    function draw() {
      var h = clamp($("cr-h").value, 0, 23), m = clamp($("cr-m").value, 0, 59), off = +pressed($("cr-s")).dataset.o;
      var sel = $("cr-d").value, local = sel === "mon" ? [1] : sel === "wk" ? [1, 2, 3, 4, 5] : sel === "sat" ? [6] : [0, 1, 2, 3, 4, 5, 6];
      var uh = h - off, shift = 0;
      if (uh < 0) { uh += 24; shift = -1; }
      var udays = local.map(function (d) { return (d + shift + 7) % 7; });
      $("cr-out").textContent = m + " " + uh + " * * " + ranges(udays);
      var pad = function (n) { return (n < 10 ? "0" : "") + n; };
      $("cr-msg").textContent = pad(h) + ":" + pad(m) + " in Melbourne is " + pad(uh) + ":" + pad(m) + " in UTC" +
        (shift ? ", but on the day before. " + (local.length === 7 ? "You want every day, so nothing else changes." : "So " + list(local) + " becomes " + list(udays) + ".") : ", on the same day.");
    }
    ["cr-h", "cr-m", "cr-d"].forEach(function (id) { $(id).addEventListener("input", draw); $(id).addEventListener("change", draw); });
    tidy("cr-h", 0, 23); tidy("cr-m", 0, 59);
    seg($("cr-s"), draw);
    draw();
  })();
})();
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return Number(n).toLocaleString("en-AU"); };
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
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
    return '<div class="wb-row"><span class="wb-lab">' + label + '</span><span class="wb-track"><span class="wb-fill ' + (cls || "") + '" style="width:' + (100 * v / max).toFixed(1) + '%;display:block"></span></span><span class="wb-val">' + text + "</span></div>";
  }
  function table(head, rows) {
    return '<table class="mini"><thead><tr>' + head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
  }

  /* Start here: guess first */
  if ($("gw")) (function () {
    var l = $("gw-l"), h = $("gw-h");
    var show = function () { $("gw-lv").textContent = l.value; $("gw-hv").textContent = h.value; };
    l.addEventListener("input", show); h.addEventListener("input", show); show();
    $("gw-go").addEventListener("click", function () {
      var a = +l.value, b = +h.value, off = Math.max(Math.abs(a - 16.6), Math.abs(b - 9.4));
      $("gw-bars").innerHTML = bar("Lighter car, your guess", a, 50, a, "ink") + bar("Lighter car, real", 16.6, 50, "16.6") + bar("Heavier car, your guess", b, 50, b, "ink") + bar("Heavier car, real", 9.4, 50, "9.4");
      say("gw-msg", (off <= 3 ? "Wow, that's close! " : off <= 10 ? "Not bad. " : "Most people are surprised by this. ") +
        (a > b ? "You were right that the lighter car is riskier." : a === b ? "You guessed no difference, but there is one." : "It's the other way round: the lighter car is riskier.") + " Now you'll find out how we know.");
      $("gw-ans").open = true;
    });
  })();

  /* Lesson 1: a pretend terminal */
  if ($("pt")) (function () {
    var root = "C:\\Users\\you", dirs = {}, here = root, out = $("pt-out"), input = $("pt-in"), past = [], back = 0, left = 6;
    [root, root + "\\Desktop", root + "\\Documents", root + "\\Downloads", "C:\\Users", "C:\\"].forEach(function (d) { dirs[d] = true; });
    var up = function (p) { var i = p.lastIndexOf("\\"); return i <= 2 ? "C:\\" : p.slice(0, i); };
    var join = function (p, n) { return p === "C:\\" ? "C:\\" + n : p + "\\" + n; };
    var kids = function () { return Object.keys(dirs).filter(function (d) { return d !== here && d !== "C:\\" && up(d) === here; }).map(function (d) { return d.slice(d.lastIndexOf("\\") + 1); }).sort(); };
    var find = function (n) { var want = join(here, n).toLowerCase(); return Object.keys(dirs).filter(function (d) { return d.toLowerCase() === want; })[0]; };
    var tick = function (t) {
      var li = document.querySelector('#pt-tasks li[data-t="' + t + '"]');
      if (!li || li.classList.contains("ok")) return;
      li.classList.add("ok"); left -= 1;
      say("pt-msg", left ? "Ticked! " + left + (left === 1 ? " job" : " jobs") + " to go." : "All six done. You can drive a terminal! Now try it in the real one.");
    };
    var print = function (t, dim) { var s = document.createElement("span"); if (dim) s.className = "dim"; s.textContent = t + "\n"; out.appendChild(s); out.scrollTop = out.scrollHeight; };
    var run = function (line) {
      var parts = line.trim().split(/\s+/), c = parts[0].toLowerCase(), arg = parts.slice(1).join(" ").replace(/^["']|["']$/g, "").replace(/^\.[\\\/]/, "").replace(/[\\\/]$/, "");
      if (!parts[0]) return;
      if (c === "pwd") { print(here); tick("pwd"); }
      else if (c === "ls" || c === "dir") { var k = kids(); print(k.length ? k.map(function (n) { return n + "\\"; }).join("\n") : "(this folder is empty)"); tick("ls"); }
      else if (c === "mkdir" || c === "md") {
        if (!arg) print("Give the folder a name, like this: mkdir projects");
        else if (/[<>:"|?*\\\/]/.test(arg)) print("A folder's name can't have any of these in it: < > : \" | ? * \\ /");
        else if (find(arg)) print("There's already a folder called " + arg + ".");
        else { dirs[join(here, arg)] = true; print("Made a folder called " + arg + "."); tick("mkdir"); }
      } else if (c === "cd") {
        if (!arg || arg === "~" || arg.toLowerCase() === "$home") here = root;
        else if (arg === ".") { /* stay here */ }
        else if (arg === "..") { here = up(here); tick("up"); }
        else if (find(arg)) { here = find(arg); tick("cd"); }
        else print("cd: there's no folder called " + arg + " here. Type ls to see what there is.");
      } else if (c === "clear" || c === "cls") out.textContent = "";
      else if (c === "python" || c === "git" || c === "code" || c === "winget") print("That one only works in your real terminal.");
      else if (c === "cat" || c === "type") print("There are no files in this pretend computer, only folders.");
      else { print("The term '" + parts[0] + "' is not recognized. Check the spelling and try again."); tick("err"); }
    };
    $("pt-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var line = input.value; input.value = "";
      print("PS " + here + "> " + line, true);
      if (line.trim()) { past.push(line); back = past.length; }
      run(line);
      $("pt-prompt").textContent = "PS " + here + ">";
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp" && back > 0) { back -= 1; input.value = past[back]; e.preventDefault(); }
      else if (e.key === "ArrowDown" && back < past.length) { back += 1; input.value = past[back] || ""; e.preventDefault(); }
      else if (e.key === "Tab" && /^cd\s+\S/i.test(input.value)) {
        var start = input.value.replace(/^cd\s+/i, "").toLowerCase(), hit = kids().filter(function (n) { return n.toLowerCase().indexOf(start) === 0; })[0];
        if (hit && hit.toLowerCase() !== start) { input.value = "cd " + hit; e.preventDefault(); }
      }
    });
    print("Type a command below, then press Enter.", true);
  })();

  /* Lesson 2: add, commit, push */
  if ($("gs")) (function () {
    var names = ["README.md", ".gitignore", "query.py", "settings.py"], n, work, staged, commits, pushed;
    var chips = function (list, none) { return list.length ? list.map(function (x) { return "<div>" + x + "</div>"; }).join("") : "<div>" + none + "</div>"; };
    var draw = function () {
      var word = function (k) { return k + (k === 1 ? " commit" : " commits"); };
      $("gs-boxes").innerHTML = '<div class="' + (work.length ? "off" : "") + '"><h5>Your folder</h5>' + chips(work, "no new changes") + "</div>" +
        '<div class="' + (staged.length ? "on" : "") + '"><h5>Staged</h5>' + chips(staged, "empty") + "</div>" +
        '<div class="' + (commits > pushed ? "on" : "") + '"><h5>Your history</h5>' + word(commits) + "</div>" +
        '<div class="' + (pushed ? "on" : "") + '"><h5>GitHub</h5>' + word(pushed) + "</div>";
    };
    var reset = function () { n = 0; work = []; staged = []; commits = 0; pushed = 0; draw(); say("gs-msg", "Start by changing a file."); };
    $("gs").addEventListener("click", function (e) {
      var b = e.target.closest("[data-g]"); if (!b) return;
      var g = b.dataset.g;
      if (g === "reset") return reset();
      if (g === "edit") { var f = names[n % names.length]; n += 1; if (work.indexOf(f) < 0) work.push(f); say("gs-msg", "You changed <code>" + f + "</code>. Git can see it, but it isn't safe yet.", true); }
      if (g === "add") {
        if (!work.length) say("gs-msg", "There's nothing new to add.");
        else { work.forEach(function (f) { if (staged.indexOf(f) < 0) staged.push(f); }); work = []; say("gs-msg", "Staged. These files will go in your next save point."); }
      }
      if (g === "commit") {
        if (staged.length) { commits += 1; staged = []; say("gs-msg", "Saved! You can always come back to this point. But it's still only on your laptop."); }
        else if (work.length) say("gs-msg", 'Git says: <code>no changes added to commit (use "git add" and/or "git commit -a")</code>. Add first, then commit.', true);
        else say("gs-msg", "Git says: <code>nothing to commit, working tree clean</code>. That's a good thing!");
      }
      if (g === "push") {
        if (commits > pushed) { var k = commits - pushed; pushed = commits; say("gs-msg", (k === 1 ? "One commit is" : k + " commits are") + " now on GitHub. If your laptop falls in a lake, your work is safe."); }
        else say("gs-msg", "Git says: <code>Everything up-to-date</code>. " + (staged.length || work.length ? "A push only sends commits, and you haven't made a new one." : "There's nothing new to send."));
      }
      draw();
    });
    reset();
  })();

  /* Lesson 6: build a question */
  if ($("sb")) (function () {
    var D = {"year|all": {"sql": "select substr(ACCIDENT_DATE, 1, 4) as year, count(*) as crashes\nfrom raw.accident\ngroup by year\norder by year", "rows": [["2012", 13912], ["2013", 14023], ["2014", 14503], ["2015", 15684], ["2016", 15779], ["2017", 13351], ["2018", 12765], ["2019", 14399], ["2020", 12170], ["2021", 14013], ["2022", 15043], ["2023", 15567], ["2024", 15395], ["2025", 15793], ["2026", 703]]}, "year|fatal": {"sql": "select substr(ACCIDENT_DATE, 1, 4) as year, count(*) as crashes\nfrom raw.accident\nwhere SEVERITY = '1'\ngroup by year\norder by year", "rows": [["2012", 261], ["2013", 225], ["2014", 223], ["2015", 231], ["2016", 275], ["2017", 240], ["2018", 202], ["2019", 248], ["2020", 195], ["2021", 216], ["2022", 239], ["2023", 261], ["2024", 271], ["2025", 267], ["2026", 80]]}, "year|y2025": {"sql": "select substr(ACCIDENT_DATE, 1, 4) as year, count(*) as crashes\nfrom raw.accident\nwhere ACCIDENT_DATE like '2025%'\ngroup by year\norder by year", "rows": [["2025", 15793]]}, "severity|all": {"sql": "select SEVERITY as severity, count(*) as crashes\nfrom raw.accident\ngroup by severity\norder by severity", "rows": [["1", 3434], ["2", 72786], ["3", 126876], ["4", 4]]}, "severity|fatal": {"sql": "select SEVERITY as severity, count(*) as crashes\nfrom raw.accident\nwhere SEVERITY = '1'\ngroup by severity\norder by severity", "rows": [["1", 3434]]}, "severity|y2025": {"sql": "select SEVERITY as severity, count(*) as crashes\nfrom raw.accident\nwhere ACCIDENT_DATE like '2025%'\ngroup by severity\norder by severity", "rows": [["1", 267], ["2", 5282], ["3", 10244]]}, "speed|all": {"sql": "select SPEED_ZONE as speed_zone, count(*) as crashes\nfrom raw.accident\ngroup by speed_zone\norder by crashes desc limit 6", "rows": [["060", 66104], ["050", 33402], ["080", 30823], ["100", 28583], ["999", 13479], ["040", 13144]]}, "speed|fatal": {"sql": "select SPEED_ZONE as speed_zone, count(*) as crashes\nfrom raw.accident\nwhere SEVERITY = '1'\ngroup by speed_zone\norder by crashes desc limit 6", "rows": [["100", 1382], ["060", 688], ["080", 593], ["050", 302], ["070", 195], ["110", 108]]}, "speed|y2025": {"sql": "select SPEED_ZONE as speed_zone, count(*) as crashes\nfrom raw.accident\nwhere ACCIDENT_DATE like '2025%'\ngroup by speed_zone\norder by crashes desc limit 6", "rows": [["060", 4744], ["080", 2540], ["050", 2532], ["100", 2110], ["999", 1295], ["040", 1247]]}};
    var sev = { "1": "someone died", "2": "serious injury", "3": "other injury", "4": "no injury" };
    var draw = function () {
      var g = on($("sb-g")).dataset.v, f = on($("sb-f")).dataset.v, d = D[g + "|" + f];
      $("sb-sql").textContent = d.sql;
      var max = Math.max.apply(null, d.rows.map(function (r) { return r[1]; }));
      $("sb-out").innerHTML = d.rows.map(function (r) { return bar(r[0] + (g === "severity" ? " " + sev[r[0]] : ""), r[1], max, fmt(r[1])); }).join("");
      var m = "";
      if (g === "year") m = f === "y2025" ? "One year, so one bucket: 15,793 crashes." : f === "fatal" ? "Each bar is the number of crashes that year where someone died." : "2026 looks tiny, but that year isn't finished. Always check the last bar.";
      if (g === "severity") m = f === "fatal" ? "Fatal crashes all have severity 1, so there's just one bucket." : "The codes only make sense once you know what they mean. Lesson 6 turns them into words with <code>CASE</code>.";
      if (g === "speed") m = f === "fatal" ? "Look at the 100 zones. They come fourth for all crashes, but first for fatal ones." : "These are the six biggest buckets. Watch out for <code>999</code>. It isn't a very fast road. It means \u201cnot known\u201d.";
      say("sb-msg", m);
    };
    seg($("sb-g"), draw); seg($("sb-f"), draw); draw();
  })();

  /* Lesson 7: the two cleaning macros */
  if ($("cl")) (function () {
    var input = $("cl-in");
    var clean = function (t) { t = t.replace(/^ +| +$/g, ""); return t === "" ? null : t; };
    var toInt = function (t) {
      t = clean(t);
      if (t === null || !/^[+-]?(\d(_?\d)*\.?(\d(_?\d)*)?|\.\d(_?\d)*)([eE][+-]?\d+)?$/.test(t)) return null;
      var v = Math.trunc(Number(t.replace(/_/g, "")));
      return isFinite(v) && v >= -2147483648 && v <= 2147483647 ? (v === 0 ? 0 : v) : null;
    };
    window.__toInt = toInt; window.__clean = clean;
    var draw = function () {
      var t = input.value, a = clean(t), b = toInt(t);
      $("cl-a").textContent = a === null ? "NULL" : "'" + a + "'";
      $("cl-b").textContent = b === null ? "NULL" : String(b);
      var m;
      if (a === null) m = "Blank text becomes NULL. Now \u201cno value\u201d always looks the same.";
      else if (b === null && /\d/.test(a)) m = "There are digits in there, but it isn't a plain number. So <code>to_int()</code> gives NULL. It never guesses.";
      else if (b === null) m = "That's a word, so <code>clean()</code> is the one to use. <code>to_int()</code> gives NULL and nothing crashes.";
      else if (/\./.test(a) && Number(a) !== b) m = "The part after the dot is cut off, not rounded.";
      else if (/^0\d/.test(a)) m = "Careful! As a number, the first zero is gone. That's why we keep speed zones as text.";
      else if (a !== t) m = "The spaces are gone, and the value is ready to use.";
      else m = "A clean number. Both macros are happy.";
      say("cl-msg", m);
    };
    input.addEventListener("input", draw);
    $("cl-chips").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { input.value = b.dataset.v; draw(); } });
    draw();
  })();

  /* Lesson 10: which guard catches it? */
  if ($("bg")) (function () {
    var B = [
      { who: "dbt", yes: "Right. dbt says <code>FAIL 12357 not_null_int_vehicle_checks_is_tare_ok</code> and skips the 11 steps after it. The bug leaves blanks behind, and a shape test sees blanks.",
        no: { gold: "They'd catch it too, but they never get the chance. dbt stops first.", recount: "It never runs. dbt has already stopped the pipeline.", pytest: "pytest checks the Python code. This bug is in the SQL." } },
      { who: "recount", yes: "Right! dbt passes all 27 steps, because every table still has the right shape. Then the recount says <code>10 of 11 numbers differ</code>.",
        no: { dbt: "Surprise: all 27 steps pass. The tables look perfect, but the numbers are wrong.", gold: "Those run on their own small files, not on the real data.", pytest: "pytest checks the Python code. This bug is in the SQL." } },
      { who: "gold", yes: "Right. You worked out those answers by hand, so any change shows up: <code>FAIL 3 assert_metrics_match_expected</code>.",
        no: { dbt: "The shape tests all pass. No blanks, no doubles.", recount: "It would, but it runs after dbt, and dbt has already stopped.", pytest: "pytest checks the Python code. This bug is in the SQL." } },
      { who: "pytest", yes: "Right. One test has a car model with a line break in it. It says <code>assert 2 == 1</code>: two lines, but only one row.",
        no: { dbt: "dbt checks tables. This bug is in the Python that writes the receipt.", gold: "The practice files have no line breaks inside a value, so nothing looks wrong.", recount: "It counts crashes and drivers, not the rows in a file." } }
    ];
    var pick = 0;
    var clear = function () { $("bg-g").querySelectorAll("button").forEach(function (x) { x.className = "btn ghost"; x.disabled = false; }); say("bg-msg", "Tap a guard."); };
    seg($("bg-b"), function (b) { pick = +b.dataset.b; clear(); });
    $("bg-g").addEventListener("click", function (e) {
      var g = e.target.closest("button"); if (!g) return;
      var b = B[pick];
      if (g.dataset.g === b.who) { g.className = "btn"; $("bg-g").querySelectorAll("button").forEach(function (x) { x.disabled = x !== g; }); say("bg-msg", b.yes); }
      else { g.disabled = true; say("bg-msg", b.no[g.dataset.g] + " Try another guard.", true); }
    });
    clear();
  })();

  /* Lesson 13: the robot and the pull request */
  if ($("rb")) (function () {
    var steps = ["Start a fresh computer", "Get your code", "Install the packages", "Run the pipeline on the 7 practice crashes", "Run the Python tests"], timer = null, fixed = false;
    var paint = function (state) {
      $("rb-steps").innerHTML = steps.map(function (s, i) {
        var st = state[i] || "wait", ic = { ok: "\u2713", bad: "\u2717", run: "\u2026", skip: "\u2013", wait: "" }[st];
        return '<li class="' + (st === "wait" || st === "run" ? "" : st) + '"><span class="ic">' + ic + "</span><span>" + s + "</span><span>" + (st === "run" ? "running" : st === "skip" ? "skipped" : "") + "</span></li>";
      }).join("");
    };
    var idle = function () { clearTimeout(timer); paint([]); $("rb-merge").disabled = true; $("rb-merge").textContent = "Merge pull request"; $("rb-fix").hidden = true; $("rb-push").disabled = false; };
    var go = function () {
      var bad = on($("rb-c")).dataset.c === "bad" && !fixed, state = [], i = 0;
      idle(); $("rb-push").disabled = true; say("rb-msg", "The robot is on it.");
      var next = function () {
        if (i > 0) {
          if (bad && i === 4) {
            state[3] = "bad"; state[4] = "skip"; paint(state); $("rb-push").disabled = false; $("rb-fix").hidden = false;
            say("rb-msg", "Red cross. The log says <code>FAIL 3 assert_metrics_match_expected</code>, then <code>Error: Process completed with exit code 1.</code> The merge button stays locked.", true);
            return;
          }
          state[i - 1] = "ok";
        }
        if (i >= steps.length) { paint(state); $("rb-push").disabled = false; $("rb-merge").disabled = false; say("rb-msg", "Green tick! Every step ended with exit code 0. You may merge."); return; }
        state[i] = "run"; paint(state); i += 1; timer = setTimeout(next, 550);
      };
      next();
    };
    seg($("rb-c"), function () { fixed = false; idle(); say("rb-msg", "Press <strong>git push</strong> to send it."); });
    $("rb-push").addEventListener("click", go);
    $("rb-fix").addEventListener("click", function () { fixed = true; go(); });
    $("rb-merge").addEventListener("click", function () { this.disabled = true; this.textContent = "Merged"; say("rb-msg", "Merged into main. The next Monday run will use your change."); });
    idle(); say("rb-msg", "Press <strong>git push</strong> to send it.");
  })();

  /* Lesson 16: the guest list */
  if ($("oi")) (function () {
    var W = [
      { s: ["ok", "ok", "ok"], m: "Everything matches. Azure hands over a pass that runs out within the hour, and the upload starts." },
      { s: ["ok", "bad", "skip"], m: "The note is real, but it says <code>refs/heads/test</code>. Only <code>refs/heads/main</code> is on the list. Azure says <code>AADSTS700213: No matching federated identity record found</code>." },
      { s: ["ok", "bad", "skip"], m: "GitHub signs their note too, but it has <em>their</em> name and <em>their</em> repo's number on it. It isn't on the list, so there's no pass." },
      { s: ["bad", "skip", "skip"], m: "They have no note signed by GitHub, so it ends right here. The IDs are like a name tag. They don't open the door." }
    ];
    var Q = ["Did GitHub sign this note? (issuer)", "Is this repo and branch on the list? (subject)", "Is the note meant for Azure? (audience)"];
    var draw = function () {
      var w = W[+on($("oi-w")).dataset.w];
      $("oi-steps").innerHTML = Q.map(function (q, i) { return '<li class="' + w.s[i] + '"><span class="ic">' + { ok: "\u2713", bad: "\u2717", skip: "\u2013" }[w.s[i]] + "</span><span>" + q + "</span><span>" + { ok: "yes", bad: "no", skip: "not asked" }[w.s[i]] + "</span></li>"; }).join("");
      say("oi-msg", w.m, w.s[2] !== "ok");
    };
    seg($("oi-w"), draw); draw();
  })();

  /* Lesson 17: one crash, three layers (values from the real run on the practice crashes) */
  if ($("fc")) (function () {
    var N = "<em>NULL</em>", Y = "true", F = "false";
    var C = {
      1: { b: [["A", "Car", "1400", "2010"]], s: [["A", "Car", 1400, Y, 1, "ok"]], stop: 1, why: "It has only one vehicle, so there's no \u201cother car\u201d." },
      2: { b: [["A", "Car", "1400", "2010"], ["B", "Motor Cycle", "200", "2015"]], s: [["A", "Car", 1400, Y, 1, "ok"], ["B", "Motor Cycle", 200, F, 0, "ok"]], stop: 2, why: "A motorcycle isn't a passenger vehicle, so this isn't a fair match." },
      3: { b: [["A", "Car", "1400", "2010"], ["B", "Car", "(blank)", "2012"]], s: [["A", "Car", 1400, Y, 1, "ok"], ["B", "Car", N, F, 1, "ok"]], stop: 3, why: "We don't know car B's weight. Thanks to <code>coalesce</code>, that counts as a fail." },
      4: { b: [["A", "Car", "1400", "2010"], ["B", "Car", "1300", "2011"]], s: [["A", "Car", 1400, Y, 1, "ok"], ["B", "Car", 1300, Y, 0, "ok"]], stop: 4, why: "Nobody is listed as the driver of car B." },
      5: { b: [["A", "Car", "1400", "2010"], ["B", "Utility", "2100", "1900"]], s: [["A", "Car", 1400, Y, 1, "ok"], ["B", "Utility", 2100, Y, 1, "placeholder"]], stop: 5, why: "The year 1900 can't be right. So both drivers get a row, but they stay out of the model sample.",
        g: [["A", 1400, 2100, "lighter", F, F], ["B", 2100, 1400, "heavier", Y, F]] },
      6: { b: [["A", "Car", "1100", "2015"], ["B", "Station Wagon", "1900", "2008"]], s: [["A", "Car", 1100, Y, 1, "ok"], ["B", "Station Wagon", 1900, Y, 1, "ok"]], stop: 0, why: "It passes every rule. Two rows, one per driver, and each one knows the other car's weight.",
        g: [["A", 1100, 1900, "lighter", Y, Y], ["B", 1900, 1100, "heavier", F, Y]] },
      7: { b: [["A", "Taxi", "1500", "2018"], ["B", "Car", "1500", "2019"]], s: [["A", "Taxi", 1500, Y, 1, "ok"], ["B", "Car", 1500, Y, 1, "ok"]], stop: 0, why: "It passes every rule. The two cars weigh the same, so both rows say \u201cequal\u201d.",
        g: [["A", 1500, 1500, "equal", F, Y], ["B", 1500, 1500, "equal", F, Y]] }
    };
    var draw = function () {
      var c = C[+$("fc-n").value], l = on($("fc-l")).dataset.l;
      if (l === "bronze") {
        $("fc-out").innerHTML = table(["vehicle", "type", "tare_weight", "year"], c.b);
        say("fc-msg", "Bronze keeps the rows just as they came. Every value is still text, even the numbers.");
      } else if (l === "silver") {
        $("fc-out").innerHTML = table(["vehicle", "type", "tare_weight_kg", "is_tare_ok", "drivers", "year_check"], c.s);
        say("fc-msg", "Silver has real numbers and an answer for each rule. " + (c.stop ? "This crash gets stuck at step " + c.stop + "." : "This crash passes all five steps."));
      } else {
        $("fc-out").innerHTML = c.g ? table(["driver", "my car", "other car", "my car was", "is_ksi", "in_model_sample"], c.g) : '<p class="tree-out">No rows</p>';
        say("fc-msg", c.why, !c.g);
      }
    };
    $("fc-n").addEventListener("change", draw); seg($("fc-l"), draw); draw();
  })();

  /* Lesson 18: the publishing gates */
  if ($("pg")) (function () {
    $("pg-go").addEventListener("click", function () {
      var o = $("pg-out");
      if (!$("pg-a").checked) { o.textContent = "ValueError: The last dbt build did not pass, so no card is written."; say("pg-msg", "Gate 1 stopped it. In a full run, dbt would have stopped the pipeline even sooner.", true); }
      else if (!$("pg-b").checked) { o.textContent = "ValueError: The recount disagrees on ['drivers_ksi'], so no card is written."; say("pg-msg", "Gate 1 stopped it. A card would make people trust a number that may be wrong.", true); }
      else if (!$("pg-c").checked) { o.textContent = "ValueError: Describe these columns in the dbt .yml files first: ['fct_driver_pairs.is_fatal']"; say("pg-msg", "Gate 2 stopped it, and it tells you just which column to fix.", true); }
      else { o.textContent = "  fct_driver_pairs.parquet: 130,572 rows\n  rpt_selection_flow.parquet: 6 rows\n  rpt_metrics.parquet: 11 rows\n  dataset_card.json and DATASET_CARD.md: 3 tables, 18 columns documented"; say("pg-msg", "All clear. The data goes out with its label on."); }
    });
  })();

  /* Other stacks 1: swap the warehouse */
  if ($("sw")) (function () {
    var W = [
      ["try_cast(trunc(try_cast(nullif(trim(TARE_WEIGHT), '') as double)) as integer)", "bool_and(is_tare_ok)", "count(*) filter (where drivers = 1)", "This is what you wrote in lessons 7 to 9.", 0],
      ["CAST(TRUNC(TRY_CAST(NULLIF(TRIM(TARE_WEIGHT), '') AS DOUBLE)) AS INT)", "BOOLAND_AGG(is_tare_ok)", "COUNT_IF(drivers = 1)", "Ready to test. The names are new, but the idea is the same.", 0],
      ["SAFE_CAST(TRUNC(SAFE_CAST(NULLIF(TRIM(TARE_WEIGHT), '') AS FLOAT64)) AS INT64)", "LOGICAL_AND(is_tare_ok)", "COUNTIF(drivers = 1)", "Ready to test. BigQuery says SAFE_CAST where we say try_cast.", 0],
      ["TRY_CAST(TRUNC(TRY_CAST(NULLIF(TRIM(TARE_WEIGHT), '') AS DOUBLE PRECISION)) AS INTEGER)", "BOOL_AND(is_tare_ok)", "COUNT(*) FILTER(WHERE drivers = 1)", "Look at the last line. Redshift's guide doesn't list FILTER, so you'd fix that one by hand.", 1],
      ["TRY_CAST(CAST(TRY_CAST(NULLIF(TRIM(TARE_WEIGHT), '') AS DOUBLE) AS BIGINT) AS INT)", "BOOL_AND(is_tare_ok)", "COUNT(*) FILTER(WHERE drivers = 1)", "Ready to test. It cuts off the decimals with a cast, because Spark's TRUNC doesn't take numbers.", 0],
      ["TRY_CAST(ROUND(TRY_CAST(NULLIF(TRIM(TARE_WEIGHT), '') AS FLOAT), 0, 1) AS INTEGER)", "LOGICAL_AND(is_tare_ok)", "COUNT(IIF(drivers = 1, 1, NULL))", "Look at the middle line. T-SQL has no LOGICAL_AND, so you'd fix that one by hand.", 1]
    ];
    var draw = function () {
      var w = W[+on($("sw-w")).dataset.w];
      $("sw-out").innerHTML = '<span class="dim">-- text to a number</span>\n' + esc(w[0]) + '\n\n<span class="dim">-- are all of these true?</span>\n' + esc(w[1]) + '\n\n<span class="dim">-- count only some rows</span>\n' + esc(w[2]);
      say("sw-msg", w[3], w[4]);
    };
    seg($("sw-w"), draw); draw();
  })();
})();
