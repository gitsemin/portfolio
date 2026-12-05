/* 공용: DOM 도우미, 효과음, 날짜, 가상 데스크톱·창, 코치마크, 토스트, 증거 서랍 마크업.
   세계(worlds)와 셸(stage, cases, motion)이 같이 쓴다. */
'use strict';
var W = window.W = { worlds: {}, order: [] };

W.reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- 프레임 읽기/쓰기 순서(성능, 2026-12-04) ----------
   여러 파일이 같은 프레임에 "스타일 쓰기 → 위치 읽기"를 섞으면 브라우저가 레이아웃을 여러 번 다시 계산한다(강제 레이아웃).
   W.frame.read(fn)  : 다음 프레임의 읽기 단계에 fn(t)를 넣는다(getBoundingClientRect, offsetHeight, scrollY, elementFromPoint …)
   W.frame.write(fn) : 같은 프레임의 쓰기 단계에 fn(t)를 넣는다(style, classList, setProperty …)
   한 프레임에서 모든 읽기가 먼저, 모든 쓰기가 나중에 돈다. 읽기 안에서 부른 write는 같은 프레임에, 쓰기 안에서 부른 read는 다음 프레임에 돈다. */
W.frame = (function () {
  var R = [], Q = [], raf = 0;
  function flush(t) {
    raf = 0;
    var r = R; R = [];
    for (var i = 0; i < r.length; i++) { try { r[i](t); } catch (e) { setTimeout(function () { throw e; }); } }
    var w = Q; Q = [];
    for (var j = 0; j < w.length; j++) { try { w[j](t); } catch (e) { setTimeout(function () { throw e; }); } }
  }
  var ticker = null;
  function ask() { if (!ticker && !raf) raf = requestAnimationFrame(flush); }
  return {
    read: function (fn) { R.push(fn); ask(); },
    write: function (fn) { Q.push(fn); ask(); },
    /* site-motion이 Lenis를 GSAP ticker에 건 뒤 부른다: 그 뒤로는 매 tick Lenis 다음에 flush해서, Lenis가 스크롤을 쓸 때 레이아웃이 이미 깨끗하다 */
    drive: function (tk) {
      if (ticker) return; ticker = tk;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      tk.add(function () { if (R.length || Q.length) flush(performance.now()); });   // rAF와 같은 기준(performance.now)의 시각을 넘긴다
    }
  };
})();

/* 도구마다 한 줄 캡션: 모니터 미리보기 기본 캡션, 케이스 목차 줄에 같이 쓴다 */
W.CAPTION = {
  jebi: '말로 일정을 넣으면 캘린더에 들어갑니다',
  nyang: '딴짓 창을 띄우면 고양이가 알아채고 닫습니다',
  dog: '공부 중에 SNS를 오래 보면 디스코드에서 짖습니다',
  talk: '자랑하듯 말하면 포트폴리오 문장이 됩니다'
};

/* ---------- 목업 맞춤: 기준 폭으로 그리고, 칸이 좁으면 비율째 줄인다(줄바꿈이 깨지지 않게) ----------
   W.fitMock(el[, baseW]) — baseW가 없으면 el의 data-base-w. el을 .fit-mock 상자로 감싸고 높이를 맞춘다. */
W.fitMock = function (el, baseW) {
  baseW = +baseW || +el.getAttribute('data-base-w');
  if (!el || !baseW || el.parentNode && el.parentNode.classList.contains('fit-mock')) return null;
  var box = document.createElement('div');
  box.className = 'fit-mock';
  el.parentNode.insertBefore(box, el); box.appendChild(el);
  el.style.width = baseW + 'px'; el.style.maxWidth = 'none'; el.style.transformOrigin = '0 0';
  function fit() {
    var k = Math.min(1, box.clientWidth / baseW);
    el.style.transform = k < 1 ? 'scale(' + k.toFixed(4) + ')' : '';
    box.style.height = k < 1 ? Math.ceil(el.offsetHeight * k) + 'px' : '';
  }
  fit();
  if (window.ResizeObserver) { var ro = new ResizeObserver(fit); ro.observe(box); ro.observe(el); return ro; }
  window.addEventListener('resize', fit);
  return null;
};

/* ---------- 포인터 기울기: 케이스 목업, 디자인 작업, 창업 브라우저가 같이 쓴다 ----------
   W.tilt(host, target, {max, shift}) — host 위에서 커서를 따라 target을 max도까지 기울이고 shift px 끌어당긴다.
   target에 --rx --ry --tx --ty(자세)와 --mx --my(커서 %, 하이라이트·세계가 읽는다)를 쓴다. CSS는 .tilt. 터치·모션 줄이기에서는 끈다. */
W.fine = !!(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches);
W.tilt = function (host, target, o) {
  target = target || host; o = o || {};
  if (!host || !target) return;
  target.classList.add('tilt');
  if (W.reduce || !W.fine) return;
  var max = o.max || 6, shift = o.shift || 0, ev = null, raf = 0, rect = null;
  function apply() {
    raf = 0; if (!ev) return;
    var r = rect || (rect = target.getBoundingClientRect());
    var x = Math.max(-.2, Math.min(1.2, (ev.clientX - r.left) / r.width)), y = Math.max(-.2, Math.min(1.2, (ev.clientY - r.top) / r.height));
    var s = target.style;
    s.setProperty('--mx', (x * 100).toFixed(1) + '%'); s.setProperty('--my', (y * 100).toFixed(1) + '%');
    s.setProperty('--ry', ((x - .5) * 2 * max).toFixed(2) + 'deg'); s.setProperty('--rx', ((.5 - y) * 2 * max).toFixed(2) + 'deg');
    s.setProperty('--tx', ((x - .5) * 2 * shift).toFixed(1) + 'px'); s.setProperty('--ty', ((y - .5) * 2 * shift).toFixed(1) + 'px');
  }
  host.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { rect = null; target.classList.add('is-tilt'); } });
  host.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; ev = e; if (!raf) raf = requestAnimationFrame(apply); }, { passive: true });
  host.addEventListener('pointerleave', function () {
    ev = null; rect = null; target.classList.remove('is-tilt');
    ['--rx', '--ry', '--tx', '--ty'].forEach(function (p) { target.style.removeProperty(p); });
  });
  window.addEventListener('scroll', function () { rect = null; }, { passive: true });
};

/* ---------- 스포트라이트 (BRIEF 28 시그니처): host 위 커서 자리만 lit 층이 켜진다 ----------
   W.spot(host, lit) — lit에 --mx --my(lit 기준 px)를 쓴다. CSS가 mask-image: radial-gradient(… at var(--mx) var(--my))로 그린다.
   터치에서는 아무것도 하지 않는다(외곽선 글자만 보인다). */
W.spot = function (host, lit) {
  if (!host || !lit || !W.fine) return;
  var ev = null, raf = 0;
  function apply() {
    raf = 0; if (!ev) return;
    var r = lit.getBoundingClientRect();
    lit.style.setProperty('--mx', (ev.clientX - r.left).toFixed(0) + 'px'); lit.style.setProperty('--my', (ev.clientY - r.top).toFixed(0) + 'px');
  }
  host.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; ev = e; if (!raf) raf = requestAnimationFrame(apply); }, { passive: true });
  host.addEventListener('pointerleave', function () { ev = null; lit.style.setProperty('--mx', '-999px'); });
};

W.h = function (tag, attrs, kids) {
  var e = document.createElement(tag);
  for (var k in (attrs || {})) {
    var v = attrs[k];
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  [].concat(kids || []).forEach(function (c) {
    if (c == null || c === false) return;
    e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  });
  return e;
};

W.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
W.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
W.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

/* 세계가 꺼질 때 같이 지울 타이머 */
W.timers = function () {
  var ids = [];
  return {
    t: function (fn, ms) { var id = setTimeout(fn, ms); ids.push(id); return id; },
    i: function (fn, ms) { var id = setInterval(fn, ms); ids.push(id); return id; },
    clear: function () { ids.forEach(function (id) { clearTimeout(id); clearInterval(id); }); ids = []; }
  };
};

/* ---------- 효과음 (합성음, 파일 없음, 기본 꺼짐) ---------- */
W.sound = (function () {
  var ctx = null, on = false;
  try { on = localStorage.getItem('semin.sound') === 'on'; } catch (e) {}
  function ac() {
    if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, when, slide) {
    if (!on) return; var c = ac(); if (!c) return;
    var t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  return {
    get on() { return on; },
    toggle: function () { on = !on; try { localStorage.setItem('semin.sound', on ? 'on' : 'off'); } catch (e) {} if (on) this.blip(); return on; },
    blip: function () { tone(880, .06, 'triangle', .05); },
    pop: function () { tone(520, .09, 'sine', .08, 0, 980); },
    swoosh: function () { tone(220, .45, 'sine', .05, 0, 1200); },
    back: function () { tone(1000, .3, 'sine', .05, 0, 300); },
    ding: function () { tone(1046, .25, 'sine', .08); tone(1568, .4, 'sine', .06, .12); },
    bark: function () { tone(420, .12, 'sawtooth', .08, 0, 260); tone(460, .14, 'sawtooth', .08, .2, 250); },
    meow: function () { tone(700, .35, 'triangle', .06, 0, 1100); tone(1100, .25, 'triangle', .05, .3, 640); },
    chirp: function () { tone(2200, .06, 'sine', .06, 0, 3000); tone(2600, .07, 'sine', .06, .09, 3400); },
    alarm: function () { [0, .18, .36].forEach(function (d) { tone(988, .12, 'square', .04, d); }); }
  };
})();

/* ---------- 날짜 ---------- */
W.DAY = ['일', '월', '화', '수', '목', '금', '토'];
W.fmtDate = function (d) { return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + W.DAY[d.getDay()] + ')'; };
W.fmtTime = function (h, m) {
  if (h == null) return '하루 종일';
  var ap = h < 12 ? '오전' : '오후', hh = h % 12 || 12;
  return ap + ' ' + hh + ':' + String(m || 0).padStart(2, '0');
};
W.sameDay = function (a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); };

/* ---------- 토스트 ---------- */
W.toast = function (root, text, ms) {
  root = root || document.body;
  var host = root.closest && root.closest('.world') || root;
  var old = host.querySelector(':scope > .toast'); if (old) old.remove();
  var t = W.h('div', { class: 'toast', role: 'status' }, [W.h('i', { 'aria-hidden': 'true' }), text]);
  host.appendChild(t);
  setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 300); }, ms || 2400);
  return t;
};

/* ---------- 가상 데스크톱 ---------- */
var WIN_GLYPH = {
  min: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 5.5h8" stroke="currentColor" fill="none"/></svg>',
  max: '<svg viewBox="0 0 10 10" aria-hidden="true"><rect x="1.5" y="1.5" width="7" height="7" stroke="currentColor" fill="none"/></svg>',
  close: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" fill="none"/></svg>'
};

W.desk = function (root, o) {
  o = o || {};
  root.innerHTML = '';
  var os = o.os === 'mac' ? 'mac' : 'win';
  var area = W.h('div', { class: 'vd-area' });
  var tray = W.h('div', { class: 'vd-tray' });
  var clock = W.h('span', { class: 'vd-clock' });
  var bar = W.h('div', { class: 'vd-bar' });
  var start = os === 'win'
    ? W.h('span', { class: 'vd-start', 'aria-hidden': 'true', html: '<svg viewBox="0 0 16 16"><path d="M1 1h6.5v6.5H1zM8.5 1H15v6.5H8.5zM1 8.5h6.5V15H1zM8.5 8.5H15V15H8.5z" fill="currentColor"/></svg>' })
    : W.h('span', { class: 'vd-apple', 'aria-hidden': 'true', html: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5" fill="currentColor"/></svg>' });
  var icons = W.h('div', { class: 'vd-icons' });
  (o.task || []).forEach(function (t) {
    icons.appendChild(W.h('button', { class: 'vd-task', 'data-task': t.id, title: t.label, 'aria-label': t.label, html: (t.icon || '') + '<span>' + W.esc(t.label) + '</span>', onclick: t.onclick || null }));
  });
  tray.appendChild(clock);
  bar.appendChild(start); bar.appendChild(icons); bar.appendChild(tray);
  var el = W.h('div', { class: 'vd vd-' + os }, os === 'mac' ? [bar, area] : [area, bar]);
  el.style.setProperty('--wall', o.wallpaper || 'linear-gradient(160deg,#5C6670,#2F353B)');
  root.appendChild(el);

  function tick() { var d = new Date(); clock.textContent = W.fmtTime(d.getHours(), d.getMinutes()); }
  tick();
  var tid = setInterval(function () { if (!el.isConnected) return clearInterval(tid); tick(); }, 20000);

  var ro = null;
  function fit() { el.classList.toggle('compact', el.clientWidth < 760); }
  fit();
  if (window.ResizeObserver) { ro = new ResizeObserver(fit); ro.observe(el); }

  var d = { el: el, area: area, tray: tray, bar: bar, os: os, z: 10,
    destroy: function () { clearInterval(tid); if (ro) ro.disconnect(); } };
  return d;
};

W.win = function (d, o) {
  o = o || {};
  var body = W.h('div', { class: 'vwin-body' });
  if (o.body != null) { if (typeof o.body === 'string') body.innerHTML = o.body; else body.appendChild(o.body); }
  var title = W.h('div', { class: 'vwin-title' }, [
    o.icon ? W.h('span', { class: 'vwin-ico', html: o.icon, 'aria-hidden': 'true' }) : null,
    W.h('span', { class: 'vwin-name' }, o.title || ''),
    W.h('span', { class: 'vwin-ctl', 'aria-hidden': 'true' }, [
      W.h('span', { html: WIN_GLYPH.min }), W.h('span', { html: WIN_GLYPH.max })
    ]),
    W.h('button', { class: 'vwin-x', 'aria-label': (o.title || '창') + ' 닫기', html: WIN_GLYPH.close, onclick: function () { api.close(); } })
  ]);
  var el = W.h('section', { class: 'vwin ' + (o.theme === 'dark' ? 'dark ' : '') + (o.cls || ''), 'data-win': o.id || '', 'aria-label': o.title || '' }, [title, body]);
  if (o.mobileOrder != null) el.setAttribute('data-mobile-order', o.mobileOrder);
  el.style.left = o.x || '5%'; el.style.top = o.y || '5%';
  el.style.width = o.w || '50%'; el.style.height = o.h || '70%';
  el.style.zIndex = ++d.z;
  d.area.appendChild(el);
  if (!W.reduce) el.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.16,1,.3,1)' });

  var dx = 0, dy = 0;
  function focus() { el.style.zIndex = ++d.z; }
  el.addEventListener('pointerdown', focus, true);
  title.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || e.target.closest('button') || d.el.classList.contains('compact')) return;
    var sx = e.clientX - dx, sy = e.clientY - dy;
    var ar = d.area.getBoundingClientRect(), r0 = el.getBoundingClientRect();
    var minX = ar.left - (r0.left - dx), maxX = ar.right - (r0.right - dx);
    var minY = ar.top - (r0.top - dy), maxY = ar.bottom - (r0.top - dy) - 32;
    title.setPointerCapture(e.pointerId); el.classList.add('dragging');
    function mv(ev) {
      dx = Math.max(minX, Math.min(maxX, ev.clientX - sx));
      dy = Math.max(minY, Math.min(maxY, ev.clientY - sy));
      el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    }
    function up() { title.removeEventListener('pointermove', mv); title.removeEventListener('pointerup', up); title.removeEventListener('pointercancel', up); el.classList.remove('dragging'); }
    title.addEventListener('pointermove', mv); title.addEventListener('pointerup', up); title.addEventListener('pointercancel', up);
  });

  var api = { el: el, body: body, focus: focus,
    close: function () { if (o.onclose && o.onclose() === false) return; el.remove(); } };
  return api;
};

/* ---------- 요소 보이게 하기: 가장 가까운 스크롤 영역만 움직인다 ----------
   scrollIntoView는 overflow:hidden인 #world까지 밀어 올려서 쓰지 않는다. */
W.revealIn = function (el) {
  if (!el || !el.getBoundingClientRect) return;
  var sc = el.parentElement;
  while (sc && sc !== document.body) {
    var oy = getComputedStyle(sc).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && sc.scrollHeight > sc.clientHeight + 1) break;
    sc = sc.parentElement;
  }
  if (!sc || sc === document.body) return;
  var r = el.getBoundingClientRect(), b = sc.getBoundingClientRect();
  if (r.top >= b.top && r.bottom <= b.bottom) return;
  var top = sc.scrollTop + (r.top - b.top) - sc.clientHeight / 2 + r.height / 2;
  try { sc.scrollTo({ top: Math.max(0, top), behavior: W.reduce ? 'auto' : 'smooth' }); } catch (e) { sc.scrollTop = top; }
};

/* ---------- 코치마크 (튜토리얼) ---------- */
W.coach = (function () {
  var last = null, live = null;

  function resolve(t, root) {
    if (!t) return null;
    if (typeof t === 'string') return (root && root.querySelector(t)) || document.querySelector(t);
    return t.isConnected ? t : null;
  }
  function seenKey(o) { return 'semin.coach.' + (o.key || W.curWorld || 'x'); }

  function run(root, steps, o, force) {
    o = o || {};
    if (live) live.stop(true);
    last = { root: root, steps: steps, o: o };
    try { if (!force && sessionStorage.getItem(seenKey(o))) return { stop: function () {}, next: function () {} }; } catch (e) {}

    var host = (root.closest && root.closest('.world')) || document.body;
    var layer = W.h('div', { class: 'coach', 'aria-hidden': 'false' });
    var ring = W.h('div', { class: 'coach-ring' });
    var stepEl = W.h('span', { class: 'coach-step' });
    var txt = W.h('p', { class: 'coach-text' });
    var skip = W.h('button', { class: 'coach-skip', type: 'button' }, '건너뛰기');
    var tip = W.h('div', { class: 'coach-tip', role: 'dialog', 'aria-live': 'polite', 'aria-label': '튜토리얼' }, [stepEl, txt, W.h('div', { class: 'coach-foot' }, [skip])]);
    layer.appendChild(ring); layer.appendChild(tip);
    host.appendChild(layer);

    var i = -1, raf = 0, off = null, clickOff = null, dead = false, waitT = 0, introEl = null, introT = 0;
    var total = steps.length;

    if (o.intro) {
      /* 위치는 CSS(.coach-intro): 세계 아래 가운데 칩. 첫 창의 제목 표시줄을 가리지 않는다 */
      introEl = W.h('div', { class: 'coach-intro', role: 'status' }, [W.h('i', { 'aria-hidden': 'true' }), o.intro]);
      host.appendChild(introEl);
      introT = setTimeout(function () { introEl && introEl.classList.add('out'); }, 4000);
    }

    function clearStep() {
      if (off) { try { off(); } catch (e) {} off = null; }
      if (clickOff) { clickOff(); clickOff = null; }
      clearTimeout(waitT);
    }
    function finish(skipped) {
      if (dead) return;
      dead = true; clearStep(); cancelAnimationFrame(raf);
      layer.remove();
      clearTimeout(introT); if (introEl) introEl.remove();
      try { sessionStorage.setItem(seenKey(o), '1'); } catch (e) {}
      if (!skipped && o.done) W.toast(root, o.done);
      if (live === api) live = null;
    }
    function go(n) {
      if (dead) return;
      clearStep();
      i = n;
      if (i >= total) return finish(false);
      var s = steps[i], tries = 0;
      layer.classList.remove('show');
      (function wait() {
        if (dead) return;
        var el = resolve(s.target, root);
        if (!el) { if (tries++ < 15) { waitT = setTimeout(wait, 100); return; } return go(i + 1); }
        stepEl.textContent = 'STEP ' + (i + 1) + ' / ' + total;
        txt.textContent = s.text;
        tip.setAttribute('data-place', s.placement || 'top');
        W.revealIn(el);
        layer.classList.add('show');
        if (s.until === 'click' || !s.until) {
          var h = function (e) {
            var cur = resolve(s.target, root);
            if (cur && (cur === e.target || cur.contains(e.target))) setTimeout(function () { if (i === n) go(n + 1); }, 0);
          };
          document.addEventListener('click', h, true);
          clickOff = function () { document.removeEventListener('click', h, true); };
        } else if (typeof s.until === 'function') {
          var r2 = s.until(function () { if (i === n) go(n + 1); });
          if (typeof r2 === 'function') off = r2;
        }
      })();
    }
    var lastKey = '';
    function place() {
      raf = requestAnimationFrame(place);
      if (i < 0 || i >= total) return;
      var el = resolve(steps[i].target, root);
      if (!el) return;
      /* 읽기를 모두 먼저 하고 쓰기는 한 번에 (강제 레이아웃 방지), 그대로면 쓰지 않는다 */
      var r = el.getBoundingClientRect(), pad = 4;
      var tw = tip.offsetWidth, th = tip.offsetHeight, gap = 14, p = steps[i].placement || 'top', x, y;
      var key = [i, r.left, r.top, r.width, r.height, tw, th, innerWidth, innerHeight].join(',');
      if (key === lastKey) return;
      lastKey = key;
      ring.style.transform = 'translate(' + (r.left - pad) + 'px,' + (r.top - pad) + 'px)';
      ring.style.width = (r.width + pad * 2) + 'px'; ring.style.height = (r.height + pad * 2) + 'px';
      var vw = innerWidth, vh = innerHeight;
      if (p === 'top' && r.top - th - gap < 60) p = 'bottom';
      if (p === 'bottom' && r.bottom + th + gap > vh - 8) p = 'top';
      if (p === 'left' && r.left - tw - gap < 8) p = r.right + tw + gap < vw ? 'right' : 'top';
      if (p === 'right' && r.right + tw + gap > vw - 8) p = r.left - tw - gap > 8 ? 'left' : 'top';
      if (p === 'top') { x = r.left + r.width / 2 - tw / 2; y = r.top - th - gap; }
      else if (p === 'bottom') { x = r.left + r.width / 2 - tw / 2; y = r.bottom + gap; }
      else if (p === 'left') { x = r.left - tw - gap; y = r.top + r.height / 2 - th / 2; }
      else { x = r.right + gap; y = r.top + r.height / 2 - th / 2; }
      var cx = Math.max(8, Math.min(vw - tw - 8, x)), cy = Math.max(60, Math.min(vh - th - 8, y));
      tip.setAttribute('data-place', p);
      tip.style.transform = 'translate(' + Math.round(cx) + 'px,' + Math.round(cy) + 'px)';
      var tail = (p === 'top' || p === 'bottom') ? (r.left + r.width / 2 - cx) : (r.top + r.height / 2 - cy);
      tip.style.setProperty('--tail', Math.max(14, Math.min((p === 'top' || p === 'bottom' ? tw : th) - 14, tail)) + 'px');
    }
    skip.addEventListener('click', function () { finish(true); });

    var api = { stop: function () { finish(true); }, next: function () { go(i + 1); } };
    live = api;
    raf = requestAnimationFrame(place);
    go(0);
    return api;
  }

  var coach = function (root, steps, o) { return run(root, steps, o, false); };
  coach.replay = function () { if (last && last.root.isConnected) return run(last.root, last.steps, last.o, true); };
  coach.stop = function () { if (live) live.stop(); };
  coach.has = function () { return !!(last && last.root.isConnected); };
  return coach;
})();

/* ---------- 증거 서랍 마크업 ---------- */
W.CRIT = {
  build: ['BUILT', '어떻게 만들었나'],
  publish: ['RUNS', '어디서 돌아가나'],
  validate: ['USED', '누가 쓰나'],
  ai: ['AI', 'AI가 하는 일']
};
W.fmtNum = function (n) { return Number(n).toLocaleString('en-US'); };
W.metricText = function (m) { return m.text != null ? m.text : (m.prefix || '') + W.fmtNum(m.value) + (m.suffix || ''); };

W.infoCard = function (c, w) {
  /* 옛 모양({title, what, build…, stack, note})을 그대로 받으면 그 모양으로 만든다 (호환) */
  if (c && !w && c.title && c.build) {
    w = { title: c.title };
    c = { what: c.what, bpv: { build: c.build, publish: c.publish, validate: c.validate, ai: c.ai }, meta: [['STACK', (c.stack || []).join(' · ')]], note: c.note };
  }
  c = c || {}; w = w || {};
  var idx = W.order.indexOf(w.key), n = idx < 0 ? '' : String(idx + 1).padStart(2, '0') + ' / ' + String(W.order.length).padStart(2, '0');
  var bpv = c.bpv || {};
  var dl = ['build', 'publish', 'validate', 'ai'].filter(function (k) { return bpv[k] && bpv[k].length; }).map(function (k) {
    return '<div class="ev-row"><dt><i aria-hidden="true"></i><span class="mono">' + W.CRIT[k][0] + '</span><span>' + W.CRIT[k][1] + '</span></dt><dd><ul>' +
      bpv[k].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></dd></div>';
  }).join('');
  var stack = '';
  (c.meta || []).forEach(function (m) { if (m[0] === 'STACK') stack = m[1]; });
  var metrics = (c.metrics || []).map(function (m) {
    return '<div class="ev-m"><b' + (m.text != null ? ' class="is-text"' : '') + '>' + W.esc(W.metricText(m)) + '</b><span>' + W.esc(m.label) + '</span></div>';
  }).join('');
  return '<div class="ev-head"><span class="mono">EVIDENCE' + (n ? ' · ' + n : '') + '</span>' +
    '<button class="ev-x" data-close type="button" aria-label="증거 서랍 닫기"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" stroke-width="1.4" fill="none"/></svg></button></div>' +
    '<h3 class="ev-title">' + W.esc(w.title || '') + '</h3>' +
    (c.what ? '<p class="ev-what">' + c.what + '</p>' : '') +
    (dl ? '<dl class="ev-dl">' + dl + '</dl>' : '') +
    (metrics ? '<div class="ev-metrics">' + metrics + '</div>' : '') +
    (stack ? '<div class="ev-stack">' + stack.split(/\s*·\s*/).map(function (s) { return '<span>' + W.esc(s) + '</span>'; }).join('') + '</div>' : '') +
    (c.links && c.links.length ? '<div class="ev-links">' + c.links.map(function (l) { return '<a href="' + W.esc(l.href) + '" target="_blank" rel="noopener">' + W.esc(l.label.replace(/\s*↗$/, '')) + ' ↗</a>'; }).join('') + '</div>' : '') +
    (c.note ? '<p class="ev-note">' + c.note + '</p>' : '') +
    (w.key && document.getElementById('case-' + w.key) ? '<a class="btn ghost ev-case" href="#case-' + w.key + '" data-case="' + w.key + '">케이스 스터디 전체 보기 <span aria-hidden="true">↓</span></a>' : '');
};
