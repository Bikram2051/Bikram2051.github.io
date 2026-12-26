// The lesson pages: copy buttons, ticks, quizzes, flash cards, and the lists beside the text.
(function () {
  'use strict';
  var body = document.body;
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function mix(list) { for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = list[i]; list[i] = list[j]; list[j] = t; } return list; }
  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function keep(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ } }

  /* Remember this lesson, and tick it off */
  var id = body.getAttribute('data-lesson'), key = body.getAttribute('data-key');
  if (id) keep(body.getAttribute('data-last'), id);
  var tick = document.querySelector('[data-tick]');
  if (tick) {
    var ticks = function () { try { return JSON.parse(read(key)) || {}; } catch (e) { return {}; } };
    var show = function () {
      var on = !!ticks()[id];
      tick.textContent = on ? '\u2713 Done' : 'Mark this part as done';
      tick.setAttribute('aria-pressed', on ? 'true' : 'false');
    };
    tick.hidden = false;
    show();
    tick.addEventListener('click', function () {
      var now = ticks();
      now[id] = !now[id];
      keep(key, JSON.stringify(now));
      show();
      document.dispatchEvent(new CustomEvent('progresschange'));
    });
  }

  /* Copy buttons on code */
  all('figure.code').forEach(function (fig) {
    var cap = fig.querySelector('figcaption'), code = fig.querySelector('pre');
    if (!code || !navigator.clipboard) return;
    if (!cap) { cap = make('figcaption'); cap.appendChild(make('span')); fig.insertBefore(cap, fig.firstChild); }
    var btn = cap.querySelector('button.copy') || cap.appendChild(make('button', 'copy', 'Copy'));
    btn.type = 'button';
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(code.textContent.replace(/\n$/, '')).then(function () {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
      });
    });
  });

  /* A little colour in the code: words the language owns, text and numbers. The code itself doesn't change. */
  var WORDS = {
    py: 'and as assert async await break class continue def del elif else except finally for from global if import in is lambda not or pass raise return try while with yield None True False',
    sql: 'add all and as asc between by case cast copy create cross cte date desc distinct drop else end exists false from full group having in inner insert int integer into is join left like limit not null on or order over partition qualify replace right row_number schema select table then true try_cast union update using values varchar view when where with within',
    yaml: 'true false null on'
  };
  var NAMES = [[/^(PowerShell|WSL)|Docker|ignore\b|\.(csv|txt|tf|tfvars|md)\b/, ''], [/^SQL|\.sql\b/, 'sql'], [/^Python|\.py\b/, 'py'], [/^(YAML|JSON)|\.(ya?ml|json|toml)\b/, 'yaml']];
  function kind(fig) {
    var name = (fig.querySelector('figcaption span') || fig.querySelector('figcaption') || fig).textContent.trim();
    for (var i = 0; i < NAMES.length; i++) if (NAMES[i][0].test(name)) return NAMES[i][1];
    return '';
  }
  all('figure.code pre').forEach(function (pre) {
    var lang = kind(pre.parentNode);
    if (!WORDS[lang]) return;
    var own = {};
    WORDS[lang].split(' ').forEach(function (w) { own[w] = 1; });
    var line = /("""[\s\S]*?(?:"""|$)|'[^'\n]*'|"[^"\n]*")|((?:#|--).*)|\b(\d[\d_.]*)\b|([A-Za-z_]\w*)/g;
    var walk = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walk.nextNode())) if (!n.parentNode.closest('.c, .k, .s, .m')) nodes.push(n);
    var open = false;   // inside a text of several lines, between two """
    nodes.forEach(function (node) {
      var text = node.nodeValue, bits = document.createDocumentFragment(), at = 0, hit;
      if (open) {
        var end = text.indexOf('"""');
        at = end < 0 ? text.length : end + 3;
        open = end < 0;
        if (text.slice(0, at).trim()) bits.appendChild(make('span', 's', text.slice(0, at))); else at = 0;
      }
      line.lastIndex = at;
      while ((hit = line.exec(text))) {
        var cls = hit[1] ? 's' : hit[2] ? (lang === 'sql' ? (hit[2][0] === '-' ? 'c' : '') : (hit[2][0] === '#' ? 'c' : '')) : hit[3] ? 'm' : own[lang === 'sql' ? hit[4].toLowerCase() : hit[4]] ? 'k' : '';
        if (hit[2] && !cls) { line.lastIndex = hit.index + 1; continue; }
        if (!cls) continue;
        bits.appendChild(document.createTextNode(text.slice(at, hit.index)));
        bits.appendChild(make('span', cls, hit[0]));
        at = hit.index + hit[0].length;
        if (/^"""/.test(hit[0]) && !/^"""[\s\S]*"""$/.test(hit[0])) open = true;
      }
      if (!at) return;
      bits.appendChild(document.createTextNode(text.slice(at)));
      node.parentNode.replaceChild(bits, node);
    });
  });

  /* What's in this lesson, beside the text */
  var side = document.querySelector('[data-onpage]'), heads = all('.part > h2[id], .part > .tech > h2[id]');
  if (side && heads.length > 1) {
    var list = side.querySelector('ol'), links = heads.map(function (h) {
      var li = make('li'), a = make('a', '', h.textContent.trim());
      a.href = '#' + h.id;
      li.appendChild(a); list.appendChild(li);
      return a;
    });
    side.hidden = false;
    var mark = function () {
      var now = 0;
      heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < 160) now = i; });
      links.forEach(function (a, i) { if (i === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    var soon = 0;
    addEventListener('scroll', function () { if (!soon) soon = requestAnimationFrame(function () { soon = 0; mark(); }); }, { passive: true });
    mark();
  }

  /* On a small screen the list of lessons folds into one line */
  var fold = document.querySelector('.outline__fold');
  if (fold) {
    var more = fold.querySelector('.outline__more');
    var open = function (on) { fold.setAttribute('aria-expanded', on ? 'true' : 'false'); more.textContent = on ? 'Close' : 'All lessons'; };
    fold.hidden = false;
    fold.addEventListener('click', function () {
      var on = fold.getAttribute('aria-expanded') !== 'true', box = document.getElementById('outline-list'), here = box.querySelector('[aria-current="page"]');
      open(on);
      if (on && here) box.scrollTop += here.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 3;
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && fold.getAttribute('aria-expanded') === 'true') { open(false); fold.focus(); } });
    document.addEventListener('click', function (e) { if (!e.target.closest('.outline')) open(false); });
  }

  /* Quizzes */
  var YES = ['Yes!', "That's it!", 'Spot on!', 'Correct!'], LATER = ['Got it.', "That's the one.", 'Now you have it.'];
  all('.quiz[data-quiz]').forEach(function (quiz) {
    var cards = all('.qq', quiz), end = quiz.querySelector('.qend'), count = quiz.querySelector('.qcount');
    var done = 0, first = 0;
    function tell() { count.textContent = done ? done + ' of ' + cards.length + ' done' : ''; }
    function reset() {
      done = 0; first = 0; end.textContent = ''; tell();
      cards.forEach(function (c) {
        c.setAttribute('data-tries', '0');
        c.querySelector('.qfb').textContent = '';
        var box = c.querySelector('.qopts');
        mix(all('.qopt', box)).forEach(function (o) { o.disabled = false; o.className = 'qopt'; box.appendChild(o); });
      });
    }
    cards.forEach(function (c, n) {
      c.addEventListener('click', function (e) {
        var o = e.target.closest('.qopt');
        if (!o || o.disabled) return;
        var fb = c.querySelector('.qfb'), why = c.querySelector('.qwhy'), tries = +c.getAttribute('data-tries');
        if (o.hasAttribute('data-ok')) {
          all('.qopt', c).forEach(function (x) { x.disabled = true; if (x !== o && !x.classList.contains('is-wrong')) x.classList.add('is-rest'); });
          o.classList.add('is-right');
          fb.innerHTML = '<b>' + (tries ? LATER[n % LATER.length] : YES[n % YES.length]) + '</b> ' + why.innerHTML;
          done += 1; if (!tries) first += 1;
          tell();
          if (done === cards.length) {
            end.textContent = '';
            end.appendChild(make('span', '', first + ' out of ' + cards.length + ' on the first try. ' + (first === cards.length ? 'Perfect!' : first ? 'Nice work.' : 'Read the part again and have another go.')));
            var again = make('button', 'btn ghost', 'Try again');
            again.type = 'button';
            again.addEventListener('click', function () { reset(); cards[0].querySelector('.qopt').focus(); });
            end.appendChild(again);
          }
        } else {
          c.setAttribute('data-tries', String(tries + 1));
          o.classList.add('is-wrong'); o.disabled = true;
          fb.innerHTML = '<b>Not that one.</b> Have another go.';
        }
      });
    });
    reset();
  });

  /* Flash cards for the interview drill */
  var slot = document.getElementById('flash'), asked = all('.drill details');
  if (slot && asked.length) {
    var $ = function (x) { return document.getElementById(x); };
    var deck = asked.map(function (d) {
      return { q: d.querySelector('summary').innerHTML.replace(/^\s*\d+\.\s*/, ''), a: all('p', d).map(function (p) { return p.innerHTML; }).join('<br><br>') };
    });
    var queue = [], missed = [], at = 0, knew = 0;
    slot.innerHTML = '<div class="row"><strong>Flash cards</strong><span class="cnt" id="fl-n"></span></div>' +
      '<div class="face"><p class="fq" id="fl-q"></p><p class="fa" id="fl-a" aria-live="polite" hidden></p></div>' +
      '<div class="row"><button class="btn" type="button" id="fl-show">Show the answer</button><button class="btn" type="button" id="fl-yes" hidden>I knew it</button><button class="btn ghost" type="button" id="fl-no" hidden>Not yet</button><button class="btn" type="button" id="fl-go" hidden></button></div>';
    var card = function () {
      var over = at >= queue.length;
      $('fl-a').hidden = true; $('fl-yes').hidden = true; $('fl-no').hidden = true;
      $('fl-show').hidden = over; $('fl-go').hidden = !over;
      if (over) {
        $('fl-n').textContent = '';
        $('fl-q').textContent = missed.length ? 'You knew ' + knew + ' of ' + queue.length + '. Go again with the ' + (missed.length === 1 ? 'one' : missed.length) + ' you missed?' : 'You knew all ' + queue.length + ". You're ready!";
        $('fl-go').textContent = missed.length ? 'Practise the ones I missed' : 'Start again';
      } else {
        $('fl-n').textContent = 'Card ' + (at + 1) + ' of ' + queue.length;
        $('fl-q').innerHTML = queue[at].q; $('fl-a').innerHTML = queue[at].a;
      }
    };
    var deal = function (cards) { queue = mix(cards.slice()); missed = []; at = 0; knew = 0; card(); };
    var on = function () { $(at >= queue.length ? 'fl-go' : 'fl-show').focus(); };
    $('fl-show').addEventListener('click', function () { $('fl-a').hidden = false; $('fl-show').hidden = true; $('fl-yes').hidden = false; $('fl-no').hidden = false; $('fl-yes').focus(); });
    $('fl-yes').addEventListener('click', function () { knew += 1; at += 1; card(); on(); });
    $('fl-no').addEventListener('click', function () { missed.push(queue[at]); at += 1; card(); on(); });
    $('fl-go').addEventListener('click', function () { deal(missed.length ? missed : deck); $('fl-show').focus(); });
    deal(deck);
  }

  /* Look up a word in the glossary, or an error in the list of fixes */
  function finder(input, count, items, one, many) {
    input = document.getElementById(input); count = document.getElementById(count);
    if (!input) return;
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase(), n = 0;
      items.forEach(function (it) {
        var hit = !q || it.text.indexOf(q) !== -1;
        if (hit) n += 1;
        it.els.forEach(function (el) { el.classList.toggle('is-hidden', !hit); });
      });
      count.textContent = !q ? '' : n ? n + ' ' + (n === 1 ? one : many) : 'Nothing found. Try a shorter word.';
    });
  }
  finder('gl-q', 'gl-n', all('dl.gloss dt').map(function (dt) { var dd = dt.nextElementSibling; return { els: [dt, dd], text: (dt.textContent + ' ' + dd.textContent).toLowerCase() }; }), 'word', 'words');
  finder('fx-q', 'fx-n', all('#fixes tbody tr').map(function (tr) { return { els: [tr], text: tr.textContent.toLowerCase() }; }), 'fix', 'fixes');
})();
