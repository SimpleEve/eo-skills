/* eo 白板引擎：一整张画布，读 #board-data 的 JSON。
   打开是总览；点一张图（或从目录选）开始讲这张图，「下一步」只在这张图里逐步画，讲完可接下一张；随时回总览。带目录与搜索。 */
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
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  var COLOR = { flow: 'blue', sequence: 'blue', state: 'violet', facts: 'blue', choices: 'green', tradeoffs: 'orange', risks: 'red' };
  var NOTE = { choices: 'green', tradeoffs: 'yellow', risks: 'pink' };
  var GRAPH = { flow: 1, state: 1 };
  var TILT = [-1.6, 1.3, -0.7, 1.8, -1.2, 0.8, -1.9, 1.1];
  var DRAW_MS = 720;
  var OVERVIEW_SAY = '总览：点任意一张图开始讲，或按「开始讲」从第一张讲起';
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
    '<div class="wb-island wb-say"><span class="wb-say-sec"></span><span class="wb-say-t">正在画白板…</span></div>' +
    '<div class="wb-island wb-ctl">' +
    '<button class="wb-btn wb-btn--ov" data-act="ov" title="总览（O）">总览</button><span class="wb-sep"></span>' +
    '<button class="wb-btn" data-act="prev" title="上一步（←）">←</button><span class="wb-count"></span>' +
    '<button class="wb-btn wb-btn--next" data-act="next" title="下一步（→ 或空格）">开始讲</button></div>' +
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="wb-rough" filterUnits="userSpaceOnUse" x="-20000" y="-20000" width="40000" height="40000">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/></filter></svg>';

  var canvas = root.querySelector('.wb-canvas');
  var world = root.querySelector('.wb-world');
  var sayBox = root.querySelector('.wb-say');
  var sayT = root.querySelector('.wb-say-t');
  var saySec = root.querySelector('.wb-say-sec');
  var toc = root.querySelector('.wb-toc');
  var findInput = root.querySelector('.wb-find input');
  var findN = root.querySelector('.wb-find-n');
  var btnOv = root.querySelector('[data-act="ov"]');
  var btnPrev = root.querySelector('[data-act="prev"]');
  var btnNext = root.querySelector('[data-act="next"]');
  var countEl = root.querySelector('.wb-count');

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
    if (isNotes(p)) {
      p.el = block('wb-cluster', label + '<div class="wb-notes">' +
        (p.items || []).map(function (it, k) { return noteHTML(p.type, it, k); }).join('') + '</div>');
    } else {
      var frame;
      if (p.mermaid) {
        frame = '<div class="wb-frame wb-' + p.type + (GRAPH[p.type] ? ' wb-graph' : '') + '">' + label + '<div class="wb-svgwrap"></div></div>';
      } else {
        frame = '<div class="wb-frame wb-factsframe">' + label + '<div class="wb-facts">' + (p.items || []).map(function (it) {
          return '<div class="wb-fact"><span class="wb-fact-k">' + esc(it.k) + '</span><span class="wb-fact-v">' + rich(it.v) +
            '</span><span class="wb-fact-r">' + rich(it.ref || '') + '</span></div>';
        }).join('') + '</div></div>';
      }
      var aside = (p.aside || []).length ? '<div class="wb-aside">' + p.aside.map(function (t, k) {
        return '<div class="wb-tag" style="--r:' + (TILT[(i + k) % TILT.length] * 0.6).toFixed(2) + 'deg">' + rich(t) + '</div>';
      }).join('') + '</div>' : '';
      p.el = block('wb-part', frame + aside);
    }
    p.el.setAttribute('data-part', i);
    p.frame = p.el.querySelector('.wb-frame') || p.el;
    toc.insertAdjacentHTML('beforeend', '<button data-part="' + i + '"><b>' + p.no + '</b>' + esc(p.title) + '</button>');
  });
  toc.insertAdjacentHTML('beforeend', '<div class="wb-keys">→ 下一步　← 上一步　O 总览<br>1–9 跳到第几张图　F 适配视野<br>/ 搜索　T 目录　拖动平移　滚轮缩放</div>');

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

  /* ---------- 排版：标题在上；图（连同旁边的便签）两两一行；便利贴一排 ---------- */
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
  /* 视野要避开顶部的岛和底部的说明 / 操作栏 */
  function camFor(r, maxK) {
    var W = canvas.clientWidth, H = canvas.clientHeight, top = 64, bottom = W <= 760 ? 150 : 96, pad = 32;
    var aw = W - 2 * pad, ah = H - top - bottom - 2 * pad;
    var k = Math.max(0.08, Math.min(aw / r.w, ah / r.h, maxK || 1.2));
    return { k: k, x: W / 2 - (r.x + r.w / 2) * k, y: top + pad + ah / 2 - (r.y + r.h / 2) * k };
  }
  function fit(r, maxK, instant) { cam = camFor(r, maxK); applyCam(!instant); }

  /* ---------- 每张图自己的步骤与要画的东西；搜索索引 ---------- */
  var idx = [];   /* {el, text, rect, part} */
  var titleR;
  function index(el, part, text) {
    if (!el) return;
    var t = (text != null ? text : el.textContent || '').replace(/\s+/g, ' ').trim();
    if (t) idx.push({ el: el, text: t.toLowerCase(), rect: rectOf(el), part: part });
  }
  function draw(p, el, at) { if (el) p.drawn.push({ el: el, at: at }); }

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

  function setupGraph(p) {
    var re = p.type === 'state' ? /-state-(.+)-\d+$/ : /-flowchart-(.+)-\d+$/;
    var nodes = {}, at = {}, edges = [];
    each(p.svg.querySelectorAll('g[id]'), function (g) { var m = re.exec(g.id); if (m) nodes[m[1]] = g; });
    (p.steps || []).forEach(function (s, k) { (s.on || []).forEach(function (id) { if (at[id] == null) at[id] = k; }); });
    function atOf(id) { return at[id] != null ? at[id] : 0; }

    var hatch = tok('--wb-paper').toLowerCase();
    Object.keys(nodes).forEach(function (id) {
      draw(p, nodes[id], atOf(id));
      index(nodes[id], p);
      each(nodes[id].querySelectorAll('path'), function (pt) {
        if ((pt.getAttribute('stroke') || '').toLowerCase() === hatch) pt.classList.add('wb-hatch');
      });
    });

    if (p.type === 'flow') {
      var members = parseClusters(p.mermaid);
      each(p.svg.querySelectorAll('g.cluster'), function (g) {
        var cid = g.id.slice(p.rid.length + 1), ats = (members[cid] || []).filter(function (id) { return nodes[id]; }).map(atOf);
        draw(p, g, ats.length ? Math.min.apply(null, ats) : 0);
        var lab = g.querySelector('.cluster-label, foreignObject, text');
        index(g, p, lab ? lab.textContent : '');
      });
      each(p.svg.querySelectorAll('path[data-id^="L_"]'), function (path) {
        var m = /^L_(.+?)_(.+?)_\d+$/.exec(path.getAttribute('data-id'));
        if (m) edges.push({ from: m[1], to: m[2], el: path, did: path.getAttribute('data-id') });
      });
    } else {
      var tr = parseTransitions(p.mermaid);
      var eps = Array.prototype.filter.call(p.svg.querySelectorAll('path[id]'), function (pt) { return /(?:^|-)edge(\d+)$/.test(pt.id); });
      eps.sort(function (a, b) { return +/(\d+)$/.exec(a.id)[1] - +/(\d+)$/.exec(b.id)[1]; });
      var paired = eps.length === tr.length;
      eps.forEach(function (pt, i) {
        edges.push({ from: paired ? tr[i][0] : null, to: paired ? tr[i][1] : null, el: pt, did: pt.getAttribute('data-id') || pt.id });
      });
    }
    edges.forEach(function (e) {
      var a = e.from ? Math.max(atOf(e.from), atOf(e.to)) : 0;
      draw(p, e.el, a);
      var lab = p.svg.querySelector('.edgeLabel [data-id="' + e.did + '"]');
      lab = lab && (lab.closest('g.edgeLabel') || lab.closest('.edgeLabel'));
      if (lab) { draw(p, lab, a); index(lab, p); }
    });

    (p.steps || []).forEach(function (s) {
      var on = {};
      (s.on || []).forEach(function (id) { on[id] = 1; });
      var cur = (s.on || []).map(function (id) { return nodes[id]; }).filter(Boolean)
        .concat(edges.filter(function (e) { return on[e.from] && on[e.to]; }).map(function (e) { return e.el; }));
      var rs = (s.on || []).map(function (id) { return nodes[id] && rectOf(nodes[id]); }).filter(Boolean);
      p.plan.push({ say: s.say, cur: cur, focus: rs.length ? atLeast(union(rs), 1000, 520) : null });
    });
  }

  function setupSequence(p) {
    var texts = [].slice.call(p.svg.querySelectorAll('.messageText'));
    var lines = [].slice.call(p.svg.querySelectorAll('.messageLine0, .messageLine1'));
    var says = p.says || [];
    var paired = texts.length === lines.length && texts.length === says.length;
    each(p.svg.querySelectorAll('text'), function (t) { index(t, p); });
    says.forEach(function (say, k) {
      if (paired) { draw(p, texts[k], k); draw(p, lines[k], k); }
      p.plan.push({ say: say, cur: paired ? [texts[k], lines[k]] : [], focus: null });
    });
  }

  function setup() {
    origin = world.getBoundingClientRect();
    titleR = rectOf(titleEl);
    index(titleEl.querySelector('h1'), null);
    index(titleEl.querySelector('p'), null);
    each(titleEl.querySelectorAll('.wb-stat'), function (s) { index(s, null); });

    parts.forEach(function (p) {
      p.drawn = [];
      p.plan = [];
      p.rect = rectOf(p.el);
      index(p.el.querySelector('.wb-frame-label'), p);
      each(p.el.querySelectorAll('.wb-tag'), function (t) { index(t, p); });
      if (isNotes(p)) {
        each(p.el.querySelectorAll('.wb-note'), function (n, k) {
          draw(p, n, k);
          index(n, p);
          p.plan.push({ say: ((p.items || [])[k] || {}).say || '', cur: [n], focus: null });
        });
      } else if (p.type === 'facts') {
        each(p.el.querySelectorAll('.wb-fact'), function (f) { index(f, p); });
      } else if (p.svg && GRAPH[p.type]) {
        setupGraph(p);
      } else if (p.svg) {
        setupSequence(p);
      }
      if (!p.plan.length) p.plan.push({ say: p.say || '', cur: [], focus: null });
    });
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

  /* ---------- 导航：总览 / 讲一张图 ---------- */
  var mode = 'ov', cur = -1, k = 0, free = false, searching = false, back = null;

  function allRect() { return union([titleR].concat(parts.map(function (p) { return p.rect; }))); }
  function clearMarks() { each(world.querySelectorAll('.wb-cur'), function (el) { el.classList.remove('wb-cur'); }); }
  function showOthers(active) {
    parts.forEach(function (p, i) {
      if (i !== active) p.drawn.forEach(function (it) { it.el.classList.remove('wb-off'); });
    });
  }
  function setDim(active) {
    titleEl.classList.toggle('wb-dim', active >= 0);
    parts.forEach(function (p, i) {
      p.el.classList.toggle('wb-dim', active >= 0 && i !== active);
      p.el.classList.toggle('is-active', i === active);
    });
  }
  function say(part, text, instant) {
    sayBox.setAttribute('data-sec', part ? part.color : '');
    saySec.textContent = part ? part.title : '';
    if (instant) { sayT.textContent = text || ''; return; }
    sayT.classList.add('is-out');
    setTimeout(function () { sayT.textContent = text || ''; sayT.classList.remove('is-out'); }, 160);
  }
  /* 讲一张图时整张（连同旁边的便签）放在视野里，镜头不动；整张放下要缩到 0.5 以下才跟着当前步骤的节点走 */
  function focusStep(p, st, instant) {
    var whole = camFor(p.rect, 1);
    cam = (!st.focus || whole.k >= 0.5) ? whole : camFor(st.focus, 1);
    applyCam(!instant);
  }
  function syncCtl() {
    var ov = mode === 'ov', p = parts[cur];
    btnOv.classList.toggle('is-on', ov);
    btnPrev.disabled = ov || (cur === 0 && k === 0);
    countEl.textContent = ov ? parts.length + ' 张图' : (k + 1) + ' / ' + p.plan.length;
    btnNext.textContent = ov ? '开始讲' : k < p.plan.length - 1 ? '下一步' : cur < parts.length - 1 ? '下一张图' : '回到总览';
    each(toc.querySelectorAll('[data-part]'), function (b) { b.classList.toggle('is-on', !ov && +b.getAttribute('data-part') === cur); });
  }

  function overview(instant) {
    if (searching) endSearch();
    mode = 'ov'; cur = -1; k = 0;
    clearMarks(); showOthers(-1); setDim(-1);
    free = false;
    fit(allRect(), 1, instant);
    say(null, OVERVIEW_SAY, instant);
    syncCtl();
    history.replaceState(null, '', '#overview');
  }
  function show(pi, n, instant) {
    if (searching) endSearch();
    var p = parts[pi];
    n = Math.max(0, Math.min(p.plan.length - 1, n));
    var entering = mode !== 'part' || pi !== cur;
    var forward = entering ? n === 0 : n === k + 1;
    mode = 'part'; cur = pi; k = n;
    showOthers(pi); setDim(pi);
    p.drawn.forEach(function (it) {
      var on = it.at <= n;
      it.el.classList.toggle('wb-off', !on);
      if (forward && on && it.at === n && !instant) drawIn(it.el);
    });
    clearMarks();
    var st = p.plan[n];
    st.cur.forEach(function (el) { el.classList.add('wb-cur'); });
    free = false;
    focusStep(p, st, instant);
    say(p, st.say, instant);
    syncCtl();
    history.replaceState(null, '', '#' + (pi + 1) + '-' + (n + 1));
  }
  function next() {
    if (mode === 'ov') return show(0, 0);
    if (k < parts[cur].plan.length - 1) return show(cur, k + 1);
    if (cur < parts.length - 1) return show(cur + 1, 0);
    overview();
  }
  function prev() {
    if (mode === 'ov') return;
    if (k > 0) return show(cur, k - 1);
    if (cur > 0) show(cur - 1, parts[cur - 1].plan.length - 1);
  }
  function fitCurrent() {
    free = false;
    if (mode === 'part' && !searching) fit(parts[cur].rect, 1);
    else fit(allRect(), 1);
  }
  function route(spec, instant) {
    var m = /^(\d+)(?:-(\d+))?$/.exec(spec || '');
    if (m && +m[1] >= 1 && +m[1] <= parts.length) show(+m[1] - 1, m[2] ? +m[2] - 1 : 0, instant);
    else overview(instant);
  }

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
      if (!searching) return;
      searching = false;
      findN.textContent = '';
      if (back && back.mode === 'part') show(back.cur, back.k); else overview();
      return;
    }
    if (!searching) { searching = true; back = { mode: mode, cur: cur, k: k }; }
    showOthers(-1); setDim(-1); clearMarks();
    hits = idx.filter(function (e) { return e.text.indexOf(q) >= 0; });
    hits.forEach(function (h) { h.el.classList.add('wb-hit'); });
    if (hits.length) { stepHit(1); return; }
    findN.textContent = '0';
    say(null, '没找到「' + q + '」', false);
    free = false;
    fit(allRect(), 1);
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
    say(h.part, hits.length + ' 处命中：回车看下一处，Esc 退出搜索', false);
  }

  function bind() {
    btnNext.onclick = next;
    btnPrev.onclick = prev;
    btnOv.onclick = function () { overview(); };
    root.querySelector('[data-act="toc"]').onclick = function () { toc.classList.toggle('is-open'); };
    toc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-part]');
      if (!b) return;
      toc.classList.remove('is-open');
      show(+b.getAttribute('data-part'), 0);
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
      else if (e.key === 'o' || e.key === 'O') overview();
      else if (e.key === 'f' || e.key === 'F' || e.key === '0') fitCurrent();
      else if (e.key === 't' || e.key === 'T') toc.classList.toggle('is-open');
      else if (/^[1-9]$/.test(e.key) && +e.key <= parts.length) show(+e.key - 1, 0);
      else if (e.key === 'Escape') {
        if (toc.classList.contains('is-open')) toc.classList.remove('is-open');
        else if (searching) runSearch('');
        else if (mode === 'part') overview();
      }
    });

    /* 拖动平移；没拖动的一下点击 = 开始讲点中的那张图 */
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      toc.classList.remove('is-open');
      var t = e.target.closest && e.target.closest('[data-part]');
      drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false, part: t ? +t.getAttribute('data-part') : -1 };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 合成事件没有真实指针 */ }
      canvas.classList.add('is-dragging');
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && dx * dx + dy * dy < 25) return;
      drag.moved = true;
      cam.x = drag.cx + dx; cam.y = drag.cy + dy; free = true; applyCam(false);
    });
    canvas.addEventListener('pointerup', function () {
      var d = drag;
      drag = null; canvas.classList.remove('is-dragging');
      if (d && !d.moved && d.part >= 0 && (searching || mode !== 'part' || d.part !== cur)) show(d.part, 0);
    });
    canvas.addEventListener('pointercancel', function () { drag = null; canvas.classList.remove('is-dragging'); });
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      var b = canvas.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top;
      var k2 = Math.max(0.08, Math.min(4, cam.k * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016))));
      cam.x = mx - (mx - cam.x) * k2 / cam.k; cam.y = my - (my - cam.y) * k2 / cam.k; cam.k = k2; free = true;
      applyCam(false);
    }, { passive: false });
    window.addEventListener('resize', function () {
      if (free) return;
      if (searching && hitAt >= 0) fit(atLeast(hits[hitAt].rect, 760, 420), 1.3, true);
      else if (searching || mode === 'ov') fit(allRect(), 1, true);
      else focusStep(parts[cur], parts[cur].plan[k], true);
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
    bind();
    world.classList.add('wb-noanim');
    route((location.hash || '').slice(1) || document.body.getAttribute('data-start') || '', true);
    requestAnimationFrame(function () { requestAnimationFrame(function () { world.classList.remove('wb-noanim'); }); });
    var preset = document.body.getAttribute('data-search');
    if (preset) { findInput.value = preset; runSearch(preset); }
  }).catch(function (err) {
    sayT.textContent = '白板没画出来：' + (err && err.message || err);
  });
})();
