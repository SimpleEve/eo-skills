/* eo 白板引擎：一整张画布，读 #board-data 的 JSON；「下一步」在同一张画布上边讲边画，镜头跟着移动；带目录与搜索。 */
(function () {
  'use strict';

  var root = document.getElementById('wb');
  var data = JSON.parse(document.getElementById('board-data').textContent);
  var parts = data.parts || [];
  var css = getComputedStyle(document.documentElement);
  function tok(n) { return css.getPropertyValue(n).trim(); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function rich(s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>'); }

  var COLOR = { flow: 'blue', sequence: 'blue', state: 'violet', facts: 'blue', choices: 'green', tradeoffs: 'orange', risks: 'red' };
  var NOTE = { choices: 'green', tradeoffs: 'yellow', risks: 'pink' };
  var GRAPH = { flow: 1, state: 1 };
  var TILT = [-1.6, 1.3, -0.7, 1.8, -1.2, 0.8, -1.9, 1.1];
  var DRAW_MS = 720;
  function isNotes(p) { return !!NOTE[p.type]; }

  /* ---------- 外壳 ---------- */
  var based = data.basedOn ? '<code>基于 ' + esc(data.basedOn.commit) + ' · ' + esc(data.basedOn.date) + '</code>' : '';
  root.innerHTML =
    '<div class="wb-canvas"><div class="wb-world"></div></div>' +
    '<div class="wb-island wb-id"><b>' + esc(data.title) + '</b><span>' + esc(data.project) + '</span>' + based +
    '<button class="wb-btn wb-btn--s" data-act="toc" title="目录（T）">目录 ▾</button></div>' +
    '<div class="wb-island wb-toc"></div>' +
    '<label class="wb-island wb-find"><input type="search" placeholder="搜索白板" autocomplete="off" spellcheck="false">' +
    '<span class="wb-find-n"></span><kbd>/</kbd></label>' +
    '<div class="wb-island wb-dock"><div class="wb-say"><span class="wb-say-sec"></span><span class="wb-say-t">正在画白板…</span></div>' +
    '<div class="wb-ctl"><button class="wb-btn" data-act="prev" title="上一步（←）">←</button><span class="wb-count"></span>' +
    '<button class="wb-btn wb-btn--next" data-act="next" title="下一步（→ 或空格）">下一步</button>' +
    '<button class="wb-btn" data-act="fit" title="看全貌（F）">⤢</button></div></div>' +
    '<div class="wb-hint">/ 搜索 · 拖动平移 · 滚轮缩放 · F 看全貌</div>' +
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="wb-rough" filterUnits="userSpaceOnUse" x="-20000" y="-20000" width="40000" height="40000">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/></filter></svg>';

  var canvas = root.querySelector('.wb-canvas');
  var world = root.querySelector('.wb-world');
  var dock = root.querySelector('.wb-dock');
  var sayT = root.querySelector('.wb-say-t');
  var saySec = root.querySelector('.wb-say-sec');
  var toc = root.querySelector('.wb-toc');
  var findInput = root.querySelector('.wb-find input');
  var findN = root.querySelector('.wb-find-n');

  function block(cls, html) {
    var el = document.createElement('div');
    el.className = 'wb-block ' + cls;
    el.innerHTML = html;
    world.appendChild(el);
    return el;
  }
  var titleEl = block('wb-titleblock', '<h1>' + esc(data.title) + '</h1>' +
    (data.summary ? '<p>' + esc(data.summary) + '</p>' : '') +
    (data.stats && data.stats.length ? '<div class="wb-stats">' + data.stats.map(function (s) {
      return '<div class="wb-stat"><b>' + esc(s.v) + '</b><span>' + esc(s.l) + '</span></div>';
    }).join('') + '</div>' : '') +
    (data.notes || []).map(function (n) { return '<div class="wb-memo">' + esc(n) + '</div>'; }).join(''));

  parts.forEach(function (p, i) {
    p.no = ('0' + (i + 1)).slice(-2);
    p.color = COLOR[p.type] || 'blue';
    p.title = p.title || p.type;
    var label = '<div class="wb-frame-label"><b>' + p.no + '</b>' + esc(p.title) + '</div>';
    if (p.mermaid) {
      p.el = block('wb-frame wb-' + p.type + (GRAPH[p.type] ? ' wb-graph' : ''), label + '<div class="wb-svgwrap"></div>');
    } else if (p.type === 'facts') {
      p.el = block('wb-frame wb-factsframe', label + '<div class="wb-facts">' + (p.items || []).map(function (it) {
        return '<div class="wb-fact"><span class="wb-fact-k">' + esc(it.k) + '</span><span class="wb-fact-v">' + rich(it.v) +
          '</span><span class="wb-fact-r">' + rich(it.ref || '') + '</span></div>';
      }).join('') + '</div>');
    } else {
      p.el = block('wb-cluster', label + '<div class="wb-notes">' +
        (p.items || []).map(function (it, k) { return noteHTML(p.type, it, k); }).join('') + '</div>');
    }
    toc.insertAdjacentHTML('beforeend', '<button data-part="' + i + '"><b>' + p.no + '</b>' + esc(p.title) + '</button>');
  });

  function noteHTML(type, it, k) {
    var ref = it.ref ? '<span class="wb-note-ref">' + esc(it.ref) + '</span>' : '';
    var inner;
    if (type === 'choices') {
      inner = '<div class="wb-note-main">✓ ' + esc(it.pick) + '</div><div class="wb-note-drop">✗ <s>' + esc(it.drop) + '</s></div>' +
        (it.why ? '<div class="wb-note-why">' + esc(it.why) + '</div>' : '');
    } else if (type === 'tradeoffs') {
      inner = '<div class="wb-note-main">＋ ' + esc(it.gain) + '</div><div class="wb-note-cost">－ ' + esc(it.cost) + '</div>';
    } else {
      inner = '<div class="wb-note-when">当 ' + esc(it.when) + '</div><div class="wb-note-main">→ ' + esc(it.then) + '</div>' +
        '<span class="wb-stamp wb-stamp--' + (it.guard ? (it.tone || 'good') : 'none') + '">' + esc(it.guard ? '防：' + it.guard : '没防住') + '</span>';
    }
    return '<div class="wb-note wb-note--' + (NOTE[type] || 'yellow') + '" style="--r:' + TILT[k % TILT.length] + 'deg">' + inner + ref + '</div>';
  }

  /* ---------- 字体与 Mermaid ---------- */
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var fam = tok('--wb-font'), sample = 'Aa 中文 0123';
    var timeout = new Promise(function (r) { setTimeout(r, 3000); });
    return Promise.race([
      Promise.all([document.fonts.load('18px ' + fam, sample), document.fonts.load('600 18px ' + fam, sample),
        document.fonts.load('14px ' + tok('--wb-font-mono'), 'abc')]),
      timeout
    ]).catch(function () {});
  }
  function initMermaid() {
    var font = tok('--wb-font');
    window.mermaid.initialize({
      startOnLoad: false, securityLevel: 'strict', theme: 'base', look: 'handDrawn', handDrawnSeed: 11, fontFamily: font,
      themeVariables: {
        fontFamily: font, fontSize: '18px', background: tok('--wb-canvas'),
        primaryColor: tok('--wb-paper'), primaryBorderColor: tok('--wb-ink'), primaryTextColor: tok('--wb-ink'),
        secondaryColor: tok('--wb-paper'), tertiaryColor: tok('--wb-paper'), lineColor: tok('--wb-ink'), textColor: tok('--wb-ink'),
        edgeLabelBackground: tok('--wb-canvas'), clusterBkg: tok('--wb-canvas'), clusterBorder: tok('--wb-ink-faint'),
        actorBkg: tok('--wb-paper'), actorBorder: tok('--wb-ink'), actorTextColor: tok('--wb-ink'), actorLineColor: tok('--wb-ink-faint'),
        signalColor: tok('--wb-ink'), signalTextColor: tok('--wb-ink'), noteBkgColor: tok('--wb-note-yellow'), noteBorderColor: tok('--wb-ink')
      },
      flowchart: { curve: 'basis', padding: 12, nodeSpacing: 40, rankSpacing: 56, htmlLabels: true, useMaxWidth: false },
      state: { useMaxWidth: false },
      sequence: {
        mirrorActors: false, useMaxWidth: false, actorMargin: 90, messageMargin: 50, boxMargin: 10, width: 150, height: 58,
        actorFontFamily: font, messageFontFamily: font, noteFontFamily: font, actorFontSize: 17, messageFontSize: 16, noteFontSize: 15
      }
    });
  }
  var renderNo = 0;
  function render(p) {
    p.rid = 'wbm' + (++renderNo);
    return window.mermaid.render(p.rid, p.mermaid).then(function (r) {
      var wrap = p.el.querySelector('.wb-svgwrap');
      wrap.innerHTML = r.svg;
      p.svg = wrap.querySelector('svg');
      p.svg.removeAttribute('style');
    }).catch(function (err) {
      p.el.querySelector('.wb-svgwrap').textContent = '这张图没画出来：' + (err && err.message || err);
    });
  }

  /* ---------- 排版：标题在上；图和表两两一行；便利贴一排 ---------- */
  function layout() {
    var GAP = 120, x = 0, y, rowH = 0, inRow = 0;
    place(titleEl, 0, 0);
    y = titleEl.offsetHeight + GAP;
    parts.filter(function (p) { return !isNotes(p); }).forEach(function (p) {
      if (inRow === 2) { y += rowH + GAP; x = 0; rowH = 0; inRow = 0; }
      place(p.el, x, y); x += p.el.offsetWidth + GAP; rowH = Math.max(rowH, p.el.offsetHeight); inRow++;
    });
    if (inRow) y += rowH + GAP;
    x = 0;
    parts.filter(isNotes).forEach(function (p) { place(p.el, x, y); x += p.el.offsetWidth + GAP; });
  }
  function place(el, x, y) { el.style.left = x + 'px'; el.style.top = y + 'px'; }

  /* ---------- 镜头 ---------- */
  var cam = { x: 0, y: 0, k: 1 };
  function applyCam(anim) {
    world.style.transition = anim ? 'transform var(--wb-cam) var(--wb-ease)' : 'none';
    world.style.transform = 'translate(' + cam.x + 'px,' + cam.y + 'px) scale(' + cam.k + ')';
    canvas.style.transition = anim ? 'background-size var(--wb-cam) var(--wb-ease), background-position var(--wb-cam) var(--wb-ease)' : 'none';
    canvas.style.backgroundSize = (20 * cam.k) + 'px ' + (20 * cam.k) + 'px';
    canvas.style.backgroundPosition = cam.x + 'px ' + cam.y + 'px';
  }
  var origin;
  /* 只在镜头复位（k=1、原点）时量，量到的就是画布坐标 */
  function rectOf(el) {
    var b = el.getBoundingClientRect();
    return { x: b.left - origin.left, y: b.top - origin.top, w: b.width, h: b.height };
  }
  function union(rs) {
    var x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    rs.forEach(function (r) { x1 = Math.min(x1, r.x); y1 = Math.min(y1, r.y); x2 = Math.max(x2, r.x + r.w); y2 = Math.max(y2, r.y + r.h); });
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }
  function atLeast(r, w, h) {
    var nw = Math.max(r.w, w), nh = Math.max(r.h, h);
    return { x: r.x - (nw - r.w) / 2, y: r.y - (nh - r.h) / 2, w: nw, h: nh };
  }
  function fit(r, maxK, instant) {
    var W = canvas.clientWidth, H = canvas.clientHeight, top = 64, bottom = 88, pad = 36;
    var aw = W - 2 * pad, ah = H - top - bottom - 2 * pad;
    var k = Math.max(0.08, Math.min(aw / r.w, ah / r.h, maxK || 1.2));
    cam = { k: k, x: W / 2 - (r.x + r.w / 2) * k, y: top + pad + ah / 2 - (r.y + r.h / 2) * k };
    applyCam(!instant);
  }

  /* ---------- 要画的东西、步骤、搜索索引 ---------- */
  var items = [];   /* {el, at}：第 at 步画出来 */
  var steps = [];   /* {say, part, cur:[el], focus, maxK} */
  var idx = [];     /* {el, text, rect, part}：搜索用 */
  function draw(el, at) { if (el) items.push({ el: el, at: at }); }
  function index(el, part, text) {
    if (!el) return;
    var t = (text != null ? text : el.textContent || '').replace(/\s+/g, ' ').trim();
    if (t) idx.push({ el: el, text: t.toLowerCase(), rect: rectOf(el), part: part });
  }

  function parseClusters(src) {
    var out = {}, stack = [];
    src.split('\n').forEach(function (raw) {
      var l = raw.trim(), m = /^subgraph\s+([A-Za-z]\w*)/.exec(l);
      if (m) { out[m[1]] = []; stack.push(m[1]); return; }
      if (l === 'end') { stack.pop(); return; }
      if (!stack.length) return;
      var ids = l.replace(/\|[^|]*\|/g, ' ').replace(/\[[^\]]*\]|\(\([^)]*\)\)|\([^)]*\)|\{[^}]*\}|"[^"]*"/g, ' ').match(/[A-Za-z]\w*/g) || [];
      stack.forEach(function (c) { out[c] = out[c].concat(ids); });
    });
    return out;
  }
  function parseTransitions(src) {
    var out = [];
    src.split('\n').forEach(function (raw) {
      var m = /^\s*([^\s:]+)\s*-->\s*([^\s:]+)/.exec(raw);
      if (m) out.push([m[1], m[2]]);
    });
    return out;
  }

  function setupGraph(p, base, frameR) {
    var re = p.type === 'state' ? /-state-(.+)-\d+$/ : /-flowchart-(.+)-\d+$/;
    var nodes = {}, at = {}, edges = [];
    [].forEach.call(p.svg.querySelectorAll('g[id]'), function (g) { var m = re.exec(g.id); if (m) nodes[m[1]] = g; });
    (p.steps || []).forEach(function (s, k) { (s.on || []).forEach(function (id) { if (at[id] == null) at[id] = base + k; }); });
    function atOf(id) { return at[id] != null ? at[id] : base; }

    var hatch = tok('--wb-paper').toLowerCase();
    Object.keys(nodes).forEach(function (id) {
      draw(nodes[id], atOf(id));
      index(nodes[id], p);
      [].forEach.call(nodes[id].querySelectorAll('path'), function (pt) {
        if ((pt.getAttribute('stroke') || '').toLowerCase() === hatch) pt.classList.add('wb-hatch');
      });
    });

    if (p.type === 'flow') {
      var members = parseClusters(p.mermaid);
      [].forEach.call(p.svg.querySelectorAll('g.cluster'), function (g) {
        var cid = g.id.slice(p.rid.length + 1), ats = (members[cid] || []).filter(function (id) { return nodes[id]; }).map(atOf);
        draw(g, ats.length ? Math.min.apply(null, ats) : base);
        var lab = g.querySelector('.cluster-label, foreignObject, text');
        index(g, p, lab ? lab.textContent : '');
      });
      [].forEach.call(p.svg.querySelectorAll('path[data-id^="L_"]'), function (path) {
        var m = /^L_(.+?)_(.+?)_\d+$/.exec(path.getAttribute('data-id'));
        if (m) edges.push({ from: m[1], to: m[2], el: path, did: path.getAttribute('data-id') });
      });
    } else {
      var tr = parseTransitions(p.mermaid);
      var eps = [].filter.call(p.svg.querySelectorAll('path[id]'), function (pt) { return /(?:^|-)edge(\d+)$/.test(pt.id); });
      eps.sort(function (a, b) { return +/(\d+)$/.exec(a.id)[1] - +/(\d+)$/.exec(b.id)[1]; });
      var paired = eps.length === tr.length;
      eps.forEach(function (pt, i) {
        edges.push({ from: paired ? tr[i][0] : null, to: paired ? tr[i][1] : null, el: pt, did: pt.getAttribute('data-id') || pt.id });
      });
    }
    edges.forEach(function (e) {
      var a = e.from ? Math.max(atOf(e.from), atOf(e.to)) : base;
      draw(e.el, a);
      var lab = p.svg.querySelector('.edgeLabel [data-id="' + e.did + '"]');
      lab = lab && (lab.closest('g.edgeLabel') || lab.closest('.edgeLabel'));
      if (lab) { draw(lab, a); index(lab, p); }
    });

    (p.steps || []).forEach(function (s) {
      var on = {};
      (s.on || []).forEach(function (id) { on[id] = 1; });
      var cur = (s.on || []).map(function (id) { return nodes[id]; }).filter(Boolean)
        .concat(edges.filter(function (e) { return on[e.from] && on[e.to]; }).map(function (e) { return e.el; }));
      var rs = (s.on || []).map(function (id) { return nodes[id] && rectOf(nodes[id]); }).filter(Boolean);
      steps.push({ say: s.say, part: p, cur: cur, focus: rs.length ? atLeast(union(rs), 1000, 520) : frameR, maxK: 1 });
    });
  }

  function setupSequence(p, base, frameR) {
    var texts = [].slice.call(p.svg.querySelectorAll('.messageText'));
    var lines = [].slice.call(p.svg.querySelectorAll('.messageLine0, .messageLine1'));
    var says = p.says || [];
    var paired = texts.length === lines.length && texts.length === says.length;
    [].forEach.call(p.svg.querySelectorAll('text'), function (t) { index(t, p); });
    if (!says.length) { steps.push({ say: p.say || '', part: p, cur: [], focus: frameR, maxK: 1.15 }); return; }
    says.forEach(function (say, k) {
      if (paired) { draw(texts[k], base + k); draw(lines[k], base + k); }
      steps.push({ say: say, part: p, cur: paired ? [texts[k], lines[k]] : [], focus: frameR, maxK: 1.15 });
    });
  }

  function setup() {
    origin = world.getBoundingClientRect();
    draw(titleEl, 0);
    index(titleEl.querySelector('h1'), null);
    index(titleEl.querySelector('p'), null);
    [].forEach.call(titleEl.querySelectorAll('.wb-stat'), function (s) { index(s, null); });
    steps.push({ say: '按「下一步」，边讲边画', part: null, cur: [], focus: rectOf(titleEl), maxK: 1 });

    parts.forEach(function (p) {
      var base = steps.length, frameR = rectOf(p.el);
      p.base = base;
      p.rect = frameR;
      var label = p.el.querySelector('.wb-frame-label');
      index(label, p);
      if (isNotes(p)) {
        draw(label, base);
        [].forEach.call(p.el.querySelectorAll('.wb-note'), function (n, k) {
          draw(n, base + k);
          index(n, p);
          steps.push({ say: (p.items[k] || {}).say || '', part: p, cur: [n], focus: frameR, maxK: 1.2 });
        });
        return;
      }
      draw(p.el, base);
      if (p.type === 'facts') {
        [].forEach.call(p.el.querySelectorAll('.wb-fact'), function (f) { index(f, p); });
        steps.push({ say: p.say || '', part: p, cur: [], focus: frameR, maxK: 1.1 });
      } else if (!p.svg) {
        steps.push({ say: p.say || '', part: p, cur: [], focus: frameR, maxK: 1 });
      } else if (GRAPH[p.type]) {
        setupGraph(p, base, frameR);
        if (steps.length === base) steps.push({ say: p.say || '', part: p, cur: [], focus: frameR, maxK: 1 });
      } else {
        setupSequence(p, base, frameR);
      }
    });
    steps.push({ say: '这就是全貌：随便拖、随便缩放，按 / 搜索，按 ← 回看任意一步', part: null, cur: [], focus: null, maxK: 1 });
  }

  /* 线条一笔画出来；虚线保持原样 */
  function drawIn(el) {
    var shapes = /^(path|line|polyline)$/i.test(el.tagName) ? [el] : [].slice.call(el.querySelectorAll ? el.querySelectorAll('path, line, polyline') : []);
    shapes.forEach(function (s) {
      if (!s.getTotalLength) return;
      var cls = s.getAttribute('class') || '';
      if (/dotted|dashed|messageLine1/.test(cls) || s.getAttribute('stroke-dasharray')) return;
      var len;
      try { len = s.getTotalLength(); } catch (e) { return; }
      if (!len || len > 9000) return;
      s.style.transition = 'none';
      s.style.strokeDasharray = len + ' ' + len;
      s.style.strokeDashoffset = len;
      s.getBoundingClientRect();
      s.style.transition = 'stroke-dashoffset ' + DRAW_MS + 'ms cubic-bezier(.4,.1,.2,1)';
      s.style.strokeDashoffset = '0';
      setTimeout(function () { s.style.strokeDasharray = ''; s.style.strokeDashoffset = ''; s.style.transition = ''; }, DRAW_MS + 80);
    });
  }

  /* ---------- 导航 ---------- */
  var at = -1, free = false, searching = false, titleR;
  function shownRect(all) {
    var rs = [titleR];
    parts.forEach(function (p) { if (all || p.base <= at) rs.push(p.rect); });
    return union(rs);
  }
  function say(part, text, instant) {
    dock.setAttribute('data-sec', part ? part.color : '');
    saySec.textContent = part ? part.title : '';
    if (instant) { sayT.textContent = text || ''; return; }
    sayT.classList.add('is-out');
    setTimeout(function () { sayT.textContent = text || ''; sayT.classList.remove('is-out'); }, 160);
  }
  function go(n, instant) {
    if (searching) endSearch();
    n = Math.max(0, Math.min(steps.length - 1, n));
    var forward = n === at + 1;
    at = n;
    items.forEach(function (it) {
      var on = it.at <= n;
      it.el.classList.toggle('wb-off', !on);
      if (forward && on && it.at === n && n > 0) drawIn(it.el);
    });
    world.querySelectorAll('.wb-cur').forEach(function (el) { el.classList.remove('wb-cur'); });
    var st = steps[n];
    st.cur.forEach(function (el) { el.classList.add('wb-cur'); });
    free = false;
    fit(st.focus || shownRect(true), st.maxK, instant);
    say(st.part, st.say, instant);
    [].forEach.call(toc.children, function (b) { b.classList.toggle('is-on', st.part && +b.getAttribute('data-part') === parts.indexOf(st.part)); });
    root.querySelector('.wb-count').textContent = (n + 1) + ' / ' + steps.length;
    root.querySelector('[data-act="prev"]').disabled = n === 0;
    root.querySelector('[data-act="next"]').textContent = n === steps.length - 1 ? '重来' : '下一步';
    history.replaceState(null, '', '#' + (n + 1));
  }
  function next() { go(at === steps.length - 1 ? 0 : at + 1); }
  function prev() { go(at - 1); }
  function fitAll() { free = false; fit(shownRect(searching), 1); }

  /* ---------- 搜索：全部亮出来，命中的用荧光笔标，回车跳下一个 ---------- */
  var hits = [], hitAt = -1;
  function clearHits() {
    hits.forEach(function (h) { h.el.classList.remove('wb-hit', 'wb-hit-cur'); });
    hits = []; hitAt = -1;
  }
  function endSearch() {
    searching = false;
    clearHits();
    findInput.value = '';
    findN.textContent = '';
  }
  function runSearch(q) {
    q = q.trim().toLowerCase();
    clearHits();
    if (!q) {
      if (searching) { searching = false; findN.textContent = ''; go(at, false); }
      return;
    }
    searching = true;
    items.forEach(function (it) { it.el.classList.remove('wb-off'); });
    world.querySelectorAll('.wb-cur').forEach(function (el) { el.classList.remove('wb-cur'); });
    hits = idx.filter(function (e) { return e.text.indexOf(q) >= 0; });
    hits.forEach(function (h) { h.el.classList.add('wb-hit'); });
    if (hits.length) { stepHit(1); return; }
    findN.textContent = '0';
    say(null, '没找到「' + q + '」', false);
    free = false;
    fit(shownRect(true), 1);
  }
  function stepHit(d) {
    if (!hits.length) return;
    if (hitAt >= 0) hits[hitAt].el.classList.remove('wb-hit-cur');
    hitAt = (hitAt + d + hits.length) % hits.length;
    var h = hits[hitAt];
    h.el.classList.add('wb-hit-cur');
    findN.textContent = (hitAt + 1) + '/' + hits.length;
    free = false;
    fit(atLeast(h.rect, 760, 420), 1.3);
    say(h.part, hits.length + ' 处命中，回车看下一处，Esc 退出搜索', false);
  }

  function bind() {
    root.querySelector('[data-act="next"]').onclick = next;
    root.querySelector('[data-act="prev"]').onclick = prev;
    root.querySelector('[data-act="fit"]').onclick = fitAll;
    root.querySelector('[data-act="toc"]').onclick = function () { toc.classList.toggle('is-open'); };
    toc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-part]');
      if (!b) return;
      toc.classList.remove('is-open');
      go(parts[+b.getAttribute('data-part')].base);
    });

    var timer;
    findInput.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { runSearch(findInput.value); }, 120);
    });
    findInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); clearTimeout(timer); if (!searching) runSearch(findInput.value); else stepHit(e.shiftKey ? -1 : 1); }
      else if (e.key === 'Escape') { e.preventDefault(); findInput.value = ''; runSearch(''); findInput.blur(); }
      e.stopPropagation();
    });

    document.addEventListener('keydown', function (e) {
      if (e.target === findInput) return;
      if (e.key === '/' || ((e.metaKey || e.ctrlKey) && (e.key === 'f' || e.key === 'F'))) { e.preventDefault(); findInput.focus(); findInput.select(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter' || e.key === 'PageDown') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
      else if (e.key === 'f' || e.key === 'F' || e.key === '0') fitAll();
      else if (e.key === 't' || e.key === 'T') toc.classList.toggle('is-open');
      else if (e.key === 'Escape') { toc.classList.remove('is-open'); if (searching) runSearch(''); }
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(steps.length - 1);
    });

    var drag = null;
    canvas.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      toc.classList.remove('is-open');
      drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y };
      canvas.setPointerCapture(e.pointerId);
      canvas.classList.add('is-dragging');
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      cam.x = drag.cx + e.clientX - drag.x; cam.y = drag.cy + e.clientY - drag.y; free = true; applyCam(false);
    });
    function end() { drag = null; canvas.classList.remove('is-dragging'); }
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      var b = canvas.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top;
      var k2 = Math.max(0.08, Math.min(4, cam.k * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016))));
      cam.x = mx - (mx - cam.x) * k2 / cam.k; cam.y = my - (my - cam.y) * k2 / cam.k; cam.k = k2; free = true;
      applyCam(false);
    }, { passive: false });
    canvas.addEventListener('dblclick', fitAll);
    window.addEventListener('resize', function () {
      if (free) return;
      if (searching && hitAt >= 0) fit(atLeast(hits[hitAt].rect, 760, 420), 1.3, true);
      else if (!searching) fit(steps[at].focus || shownRect(true), steps[at].maxK, true);
    });
  }

  /* ---------- 启动 ---------- */
  fontsReady().then(function () {
    if (!window.mermaid) throw new Error('没加载到 Mermaid，需要联网');
    initMermaid();
    var q = Promise.resolve();
    parts.forEach(function (p) { if (p.mermaid) q = q.then(function () { return render(p); }); });
    return q;
  }).then(function () {
    layout();
    cam = { x: 0, y: 0, k: 1 }; applyCam(false);
    setup();
    titleR = rectOf(titleEl);
    bind();
    var start = parseInt((location.hash || '').slice(1) || document.body.getAttribute('data-start'), 10);
    world.classList.add('wb-noanim');
    go(isNaN(start) ? 0 : start - 1, true);
    requestAnimationFrame(function () { requestAnimationFrame(function () { world.classList.remove('wb-noanim'); }); });
    var preset = document.body.getAttribute('data-search');
    if (preset) { findInput.value = preset; runSearch(preset); }
  }).catch(function (err) {
    sayT.textContent = '白板没画出来：' + (err && err.message || err);
  });
})();
