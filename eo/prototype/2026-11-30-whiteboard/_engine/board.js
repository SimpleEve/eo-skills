/* eo 白板引擎：一整张画布，读 #board-data 的 JSON 布局；「下一步」在同一张画布上边讲边画，镜头跟着移动。 */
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

  var SEC = { flow: ['怎么工作', 'blue'], sequence: ['走一遍', 'blue'], choices: ['为什么这样', 'green'], tradeoffs: ['取舍', 'orange'], risks: ['会坏在哪', 'red'] };
  var NOTE = { choices: 'green', tradeoffs: 'yellow', risks: 'pink' };
  var TILT = [-1.6, 1.3, -0.7, 1.8, -1.2, 0.8, -1.9, 1.1];
  var DRAW_MS = 720;

  /* ---------- 外壳 ---------- */
  var based = data.basedOn ? '<code>基于 ' + esc(data.basedOn.commit) + ' · ' + esc(data.basedOn.date) + '</code>' : '';
  root.innerHTML =
    '<div class="wb-canvas"><div class="wb-world"></div></div>' +
    '<div class="wb-island wb-id"><b>' + esc(data.title) + '</b><span>' + esc(data.project) + '</span>' + based + '</div>' +
    '<div class="wb-island wb-dock"><div class="wb-say"><span class="wb-say-sec"></span><span class="wb-say-t">正在画白板…</span></div>' +
    '<div class="wb-ctl"><button class="wb-btn" data-act="prev" title="上一步（←）">←</button><span class="wb-count"></span>' +
    '<button class="wb-btn wb-btn--next" data-act="next" title="下一步（→ 或空格）">下一步</button>' +
    '<button class="wb-btn" data-act="fit" title="看全貌（F）">⤢</button></div></div>' +
    '<div class="wb-hint">拖动平移 · 滚轮缩放 · F 看全貌</div>' +
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="wb-rough" filterUnits="userSpaceOnUse" x="-20000" y="-20000" width="40000" height="40000">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/></filter></svg>';

  var canvas = root.querySelector('.wb-canvas');
  var world = root.querySelector('.wb-world');
  var dock = root.querySelector('.wb-dock');
  var sayT = root.querySelector('.wb-say-t');
  var saySec = root.querySelector('.wb-say-sec');

  function block(cls, html) {
    var el = document.createElement('div');
    el.className = 'wb-block ' + cls;
    el.innerHTML = html;
    world.appendChild(el);
    return el;
  }
  var titleEl = block('wb-titleblock', '<h1>' + esc(data.title) + '</h1>' +
    (data.summary ? '<p>' + esc(data.summary) + '</p>' : '') +
    (data.notes || []).map(function (n) { return '<div class="wb-memo">' + esc(n) + '</div>'; }).join(''));

  parts.forEach(function (p, i) {
    p.no = ('0' + (i + 1)).slice(-2);
    p.sec = SEC[p.type] || [p.type, 'blue'];
    var label = '<div class="wb-frame-label"><b>' + p.no + '</b>' + esc(p.title || p.sec[0]) + '</div>';
    if (p.type === 'flow' || p.type === 'sequence') {
      p.el = block('wb-frame ' + (p.type === 'flow' ? 'wb-flow' : 'wb-seq'), label + '<div class="wb-svgwrap"></div>');
    } else {
      p.el = block('wb-cluster', label + '<div class="wb-notes">' +
        (p.items || []).map(function (it, k) { return noteHTML(p.type, it, k); }).join('') + '</div>');
    }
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
    var text = document.getElementById('board-data').textContent.replace(/[\s"{}\[\]:,\\]/g, '');
    var fam = tok('--wb-font-draw');
    var timeout = new Promise(function (r) { setTimeout(r, 4000); });
    return Promise.race([
      Promise.all([document.fonts.load('20px ' + fam, text), document.fonts.load('600 20px ' + fam, text)]),
      timeout
    ]).catch(function () {});
  }
  function initMermaid() {
    window.mermaid.initialize({
      startOnLoad: false, securityLevel: 'strict', theme: 'base', look: 'handDrawn', handDrawnSeed: 11,
      fontFamily: tok('--wb-font-draw'),
      themeVariables: {
        fontFamily: tok('--wb-font-draw'), fontSize: '20px', background: tok('--wb-canvas'),
        primaryColor: tok('--wb-paper'), primaryBorderColor: tok('--wb-ink'), primaryTextColor: tok('--wb-ink'),
        secondaryColor: tok('--wb-paper'), tertiaryColor: tok('--wb-paper'), lineColor: tok('--wb-ink'), textColor: tok('--wb-ink'),
        edgeLabelBackground: tok('--wb-canvas'),
        actorBkg: tok('--wb-paper'), actorBorder: tok('--wb-ink'), actorTextColor: tok('--wb-ink'), actorLineColor: tok('--wb-ink-faint'),
        signalColor: tok('--wb-ink'), signalTextColor: tok('--wb-ink'), noteBkgColor: tok('--wb-note-yellow'), noteBorderColor: tok('--wb-ink')
      },
      flowchart: { curve: 'basis', padding: 12, nodeSpacing: 44, rankSpacing: 60, htmlLabels: true, useMaxWidth: false },
      sequence: {
        mirrorActors: false, useMaxWidth: false, actorMargin: 90, messageMargin: 50, boxMargin: 10, width: 150, height: 58,
        actorFontFamily: tok('--wb-font-draw'), messageFontFamily: tok('--wb-font-draw'), noteFontFamily: tok('--wb-font-draw'),
        actorFontSize: 18, messageFontSize: 17, noteFontSize: 16
      }
    });
  }
  var renderNo = 0;
  function render(p) {
    return window.mermaid.render('wbm' + (++renderNo), p.mermaid).then(function (r) {
      var wrap = p.el.querySelector('.wb-svgwrap');
      wrap.innerHTML = r.svg;
      p.svg = wrap.querySelector('svg');
      p.svg.removeAttribute('style');
    });
  }

  /* ---------- 排版：标题在上，两张图并排，便利贴一排 ---------- */
  function layout() {
    var GAP = 120, y = 0, x = 0, rowH = 0;
    place(titleEl, 0, 0);
    y = titleEl.offsetHeight + GAP;
    parts.forEach(function (p) {
      if (p.type !== 'flow' && p.type !== 'sequence') return;
      place(p.el, x, y); x += p.el.offsetWidth + GAP; rowH = Math.max(rowH, p.el.offsetHeight);
    });
    if (rowH) y += rowH + GAP;
    x = 0;
    parts.forEach(function (p) {
      if (p.type === 'flow' || p.type === 'sequence') return;
      place(p.el, x, y); x += p.el.offsetWidth + GAP;
    });
  }
  function place(el, x, y) { el.style.left = x + 'px'; el.style.top = y + 'px'; }

  /* ---------- 画布坐标：在镜头复位时量一次 ---------- */
  var cam = { x: 0, y: 0, k: 1 };
  function applyCam(anim) {
    var t = anim ? 'transform var(--wb-cam) var(--wb-ease)' : 'none';
    world.style.transition = t;
    world.style.transform = 'translate(' + cam.x + 'px,' + cam.y + 'px) scale(' + cam.k + ')';
    canvas.style.transition = anim ? 'background-size var(--wb-cam) var(--wb-ease), background-position var(--wb-cam) var(--wb-ease)' : 'none';
    canvas.style.backgroundSize = (20 * cam.k) + 'px ' + (20 * cam.k) + 'px';
    canvas.style.backgroundPosition = cam.x + 'px ' + cam.y + 'px';
  }
  var origin;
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
    var k = Math.max(0.1, Math.min(aw / r.w, ah / r.h, maxK || 1.2));
    cam = { k: k, x: W / 2 - (r.x + r.w / 2) * k, y: top + pad + ah / 2 - (r.y + r.h / 2) * k };
    applyCam(!instant);
  }

  /* ---------- 要画的东西与步骤 ---------- */
  var items = [];          /* {el, at} ：第 at 步画出来 */
  var steps = [];          /* {say, sec, cur:[el], focus, maxK} */
  function draw(el, at) { if (el) items.push({ el: el, at: at }); }

  function setup() {
    origin = world.getBoundingClientRect();
    var titleR = rectOf(titleEl);
    draw(titleEl, 0);
    steps.push({ say: '按「下一步」，边讲边画', cur: [], focus: titleR, maxK: 1 });

    parts.forEach(function (p) {
      var base = steps.length, frameR = rectOf(p.el);
      if (p.type === 'flow') {
        draw(p.el, base);
        var nodes = {}, at = {};
        [].forEach.call(p.svg.querySelectorAll('g[id*="-flowchart-"]'), function (g) {
          var m = /-flowchart-(.+)-\d+$/.exec(g.id);
          if (m) nodes[m[1]] = g;
        });
        (p.steps || []).forEach(function (s, k) { (s.on || []).forEach(function (id) { if (at[id] == null) at[id] = base + k; }); });
        var hatch = tok('--wb-paper').toLowerCase();
        Object.keys(nodes).forEach(function (id) {
          draw(nodes[id], at[id] != null ? at[id] : base);
          [].forEach.call(nodes[id].querySelectorAll('path'), function (pt) {
            if ((pt.getAttribute('stroke') || '').toLowerCase() === hatch) pt.classList.add('wb-hatch');
          });
        });
        var edges = [];
        [].forEach.call(p.svg.querySelectorAll('path[data-id^="L_"]'), function (path) {
          var did = path.getAttribute('data-id'), m = /^L_(.+?)_(.+?)_\d+$/.exec(did);
          if (!m) return;
          var a = Math.max(at[m[1]] != null ? at[m[1]] : base, at[m[2]] != null ? at[m[2]] : base);
          draw(path, a);
          var lab = p.svg.querySelector('.edgeLabel [data-id="' + did + '"]');
          if (lab) draw(lab.closest('.edgeLabel') || lab, a);
          edges.push({ from: m[1], to: m[2], el: path });
        });
        (p.steps || []).forEach(function (s) {
          var on = {}; (s.on || []).forEach(function (id) { on[id] = 1; });
          var cur = (s.on || []).map(function (id) { return nodes[id]; }).filter(Boolean)
            .concat(edges.filter(function (e) { return on[e.from] && on[e.to]; }).map(function (e) { return e.el; }));
          var rs = (s.on || []).map(function (id) { return nodes[id] && rectOf(nodes[id]); }).filter(Boolean);
          var focus = rs.length ? atLeast(union(rs), 1000, 520) : frameR;
          steps.push({ say: s.say, sec: p.sec, cur: cur, focus: focus, maxK: 1 });
        });
      } else if (p.type === 'sequence') {
        draw(p.el, base);
        var texts = [].slice.call(p.svg.querySelectorAll('.messageText'));
        var lines = [].slice.call(p.svg.querySelectorAll('.messageLine0, .messageLine1'));
        var says = p.says || [];
        var paired = texts.length === lines.length && texts.length === says.length;
        says.forEach(function (say, k) {
          if (paired) { draw(texts[k], base + k); draw(lines[k], base + k); }
          steps.push({ say: say, sec: p.sec, cur: paired ? [texts[k], lines[k]] : [], focus: frameR, maxK: 1.15 });
        });
      } else {
        draw(p.el.querySelector('.wb-frame-label'), base);
        var notes = [].slice.call(p.el.querySelectorAll('.wb-note'));
        notes.forEach(function (n, k) {
          draw(n, base + k);
          steps.push({ say: (p.items[k] || {}).say || '', sec: p.sec, cur: [n], focus: frameR, maxK: 1.2 });
        });
      }
    });
    steps.push({ say: '这就是全貌：随便拖、随便缩放，按 ← 回看任意一步', cur: [], focus: null, maxK: 1 });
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
  var at = -1, free = false;
  function drawnRect() {
    var rs = [rectOf0(titleEl)];
    parts.forEach(function (p) {
      var first = items.filter(function (it) { return it.el === p.el || it.el === p.el.querySelector('.wb-frame-label'); })[0];
      if (first && first.at <= at) rs.push(rectOf0(p.el));
    });
    return union(rs);
  }
  var rect0 = new Map();
  function rectOf0(el) { return rect0.get(el); }

  function go(n, instant) {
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
    fit(st.focus || drawnRect(), st.maxK, instant);

    dock.setAttribute('data-sec', st.sec ? st.sec[1] : '');
    saySec.textContent = st.sec ? st.sec[0] : '';
    if (instant) { sayT.textContent = st.say || ''; }
    else {
      sayT.classList.add('is-out');
      setTimeout(function () { sayT.textContent = st.say || ''; sayT.classList.remove('is-out'); }, 160);
    }
    root.querySelector('.wb-count').textContent = (n + 1) + ' / ' + steps.length;
    root.querySelector('[data-act="prev"]').disabled = n === 0;
    root.querySelector('[data-act="next"]').textContent = n === steps.length - 1 ? '重来' : '下一步';
    history.replaceState(null, '', '#' + (n + 1));
  }
  function next() { go(at === steps.length - 1 ? 0 : at + 1); }
  function prev() { go(at - 1); }
  function fitAll() { fit(drawnRect(), 1); }

  function bind() {
    root.querySelector('[data-act="next"]').onclick = next;
    root.querySelector('[data-act="prev"]').onclick = prev;
    root.querySelector('[data-act="fit"]').onclick = fitAll;
    document.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter' || e.key === 'PageDown') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
      else if (e.key === 'f' || e.key === 'F' || e.key === '0') fitAll();
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(steps.length - 1);
    });
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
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
      var k2 = Math.max(0.1, Math.min(4, cam.k * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016))));
      cam.x = mx - (mx - cam.x) * k2 / cam.k; cam.y = my - (my - cam.y) * k2 / cam.k; cam.k = k2; free = true;
      applyCam(false);
    }, { passive: false });
    canvas.addEventListener('dblclick', fitAll);
    window.addEventListener('resize', function () { if (!free) go(at); });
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
    [titleEl].concat(parts.map(function (p) { return p.el; })).forEach(function (el) { rect0.set(el, rectOf(el)); });
    bind();
    var start = parseInt((location.hash || '').slice(1) || document.body.getAttribute('data-start'), 10);
    world.classList.add('wb-noanim');
    go(isNaN(start) ? 0 : start - 1, true);
    requestAnimationFrame(function () { requestAnimationFrame(function () { world.classList.remove('wb-noanim'); }); });
  }).catch(function (err) {
    sayT.textContent = '白板没画出来：' + (err && err.message || err);
  });
})();
