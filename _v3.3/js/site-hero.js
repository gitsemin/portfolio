/* 히어로 v3.3 (V33 1): 키네틱 제목, 부푼 장난감 넷, 티커·바코드, 디자인 툴 주석(선택 상자 + Semin 커서), 배경 격자.
   rAF 하나(heroLoop)가 히어로가 보일 때만 돈다: 글자 굵기, 장난감 시차·스프링·스크롤 비행, 티커 속도, 제목 스크롤 아웃.
   W.heroP(히어로를 벗어난 비율 0..1)를 내보내 모니터(stage.js)와 셰이더(site-shader.js)가 같은 값으로 움직인다.
   그 밖에 섹션 꾸밈 두 가지(일하는 방식 타임라인 진행, G 키 격자)도 여기 있다. */
'use strict';
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var html = document.documentElement;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var mobile = matchMedia('(max-width:767px)');
  var reduce = W.reduce;
  var stage = $('stage'), pin = $('stagePin'), hero = $('hero'), wrap = $('h1Wrap'), h1 = $('heroTitle'), ov = $('dtOv');
  if (!pin || !h1) return;
  var sel = $('dtSel'), cur = $('dtCur');
  W.heroP = 0;

  /* ---------- 제목을 글자로 쪼갠다: .ln > .wd > .ch (스크린리더는 aria-label 한 번) ---------- */
  h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
  var lines = [].slice.call(h1.querySelectorAll('.ln')), chars = [], ci = 0;
  lines.forEach(function (ln) {
    var out = [];
    [].slice.call(ln.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        n.nodeValue.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { out.push(' '); return; }
          out.push('<span class="wd" aria-hidden="true">' + w.split('').map(function (c) { return '<span class="ch" style="--i:' + (ci++) + '">' + W.esc(c) + '</span>'; }).join('') + '</span>');
        });
      } else out.push(n.outerHTML.replace('<em class="dot"', '<em class="dot" style="--i:' + (ci++) + '" aria-hidden="true"'));
    });
    ln.innerHTML = out.join('');
  });
  /* 마침표는 마지막 낱말에 붙여 줄바꿈되지 않게 */
  var dot = h1.querySelector('.dot');
  if (dot && dot.previousElementSibling && dot.previousElementSibling.classList.contains('wd')) dot.previousElementSibling.appendChild(dot);
  var chEls = [].slice.call(h1.querySelectorAll('.ch'));
  var words = [].slice.call(h1.querySelectorAll('.wd'));
  var kin = fine && !reduce;
  if (kin) html.classList.add('js-kin');
  if (!reduce) html.classList.add('h-intro');

  /* 글자 폭을 820 굵기에서 재서 고정: 굵기가 바뀌어도 줄이 밀리지 않는다(CLS 0) */
  function fixWidths() {
    /* 등장 연출(글자 transform) 중이어도 맞게: 움직이지 않는 낱말(.wd) 상자 + 앞 글자 폭 합으로 잰다 */
    chEls.forEach(function (c) { c.style.width = ''; c.style.setProperty('--w', 820); });
    var r = h1.getBoundingClientRect(), lx = lines.map(function (l) { var t = l.style.transform; l.style.transform = ''; return t; });
    chars = [];
    words.forEach(function (wd) {
      var b = wd.getBoundingClientRect(), x = b.left - r.left, cy = b.top - r.top + b.height / 2, line = wd.closest('.ln') === lines[0] ? 0 : 1;
      [].forEach.call(wd.querySelectorAll('.ch'), function (c) {
        var w = c.offsetWidth; c.style.width = w + 'px';
        chars.push({ el: c, cx: x + w / 2, cy: cy, line: line, w: 820, set: 820 });
        x += w;
      });
    });
    lines.forEach(function (l, i) { l.style.transform = lx[i]; });
    placeSel();
  }

  /* ---------- 선택 상자: 낱말에서 낱말로 옮겨 다닌다 (BRIEF 37). 올린 낱말로, 가만두면 혼자 한 바퀴 ---------- */
  var selWd = null;
  function placeSel(wd) {
    if (!sel || !wrap) return;
    wd = wd || selWd || $('hkMic') || words.filter(function (w) { return w.textContent.replace('.', '') === '직접'; })[0] || words[0];
    if (!wd) return;
    selWd = wd;
    var wr = wrap.getBoundingClientRect(), b = wd.getBoundingClientRect(), x = b.left - wr.left - 4, y = b.top - wr.top + b.height * .1, w = b.width + 8, hh = b.height * .84;
    sel.style.width = w + 'px'; sel.style.height = hh + 'px';
    sel.style.setProperty('--sx', x + 'px'); sel.style.setProperty('--sy', y + 'px');
    /* Semin 커서는 상자 바깥 모서리: 윗줄 낱말이면 위, 아랫줄이면 아래. 글자를 덮지 않는다 */
    /* 훅의 '마이크'는 위(첫 줄 끝 빈자리), 한 줄짜리 부제 낱말은 아래(본문 앞 여백) */
    var top = wd.id === 'hkMic';
    ov.style.setProperty('--cx', (x + w + 2) + 'px'); ov.style.setProperty('--cy', (top ? y - 28 : y + hh - 2) + 'px');
  }
  var tourT = 0, hoverSel = false;
  function tour() {
    clearTimeout(tourT);
    if (reduce) return;
    tourT = setTimeout(function () {
      /* 한 바퀴: 훅의 '마이크' → 제목 낱말들 → 다시 '마이크' */
      var ring = ($('hkMic') ? [$('hkMic')] : []).concat(words);
      if (!hoverSel && shown && !document.hidden && (window.scrollY || 0) < innerHeight * .5) placeSel(ring[(ring.indexOf(selWd) + 1) % ring.length]);
      tour();
    }, 2600);
  }
  if (fine && wrap) {
    wrap.addEventListener('pointermove', function (e) {
      if (!shown) return;
      for (var i = 0; i < words.length; i++) {
        var b = words[i].getBoundingClientRect();
        if (e.clientX >= b.left - 4 && e.clientX <= b.right + 4 && e.clientY >= b.top && e.clientY <= b.bottom) { hoverSel = true; if (words[i] !== selWd) placeSel(words[i]); return; }
      }
    });
    wrap.addEventListener('pointerleave', function () { hoverSel = false; });
  }
  var shown = false;
  function showOv() {
    if (shown || !ov) return; shown = true;
    placeSel();
    requestAnimationFrame(function () { ov.classList.add('in'); hero.classList.add('ov-in'); });
    if (!reduce) setTimeout(function () { sel.classList.add('pulse'); setTimeout(function () { sel.classList.remove('pulse'); }, 800); }, 1400);
    tour();
  }
  setTimeout(showOv, reduce ? 0 : 900);
  document.addEventListener('hero:words', function () { setTimeout(showOv, 150); });

  /* ---------- 첫 줄 훅 (BRIEF 34): 글자가 뒤섞였다 제자리를 찾고, 마이크 끔 시계가 25:00부터 실제로 줄어든다 ---------- */
  var hkClock = $('hkClock'), hkEls = [].slice.call(document.querySelectorAll('#heroHook .hk-t'));
  /* '마이크를'·'끕니다'는 주황. '마이크'는 선택 상자가 처음 앉는 자리(#hkMic) */
  function hkFinal(el, txt) {
    el.innerHTML = W.esc(txt).replace('마이크를', '<span class="sc"><span id="hkMic">마이크</span>를</span>').replace('끕니다', '<span class="sc">끕니다</span>');
    var mic = $('hkMic');
    if (mic && el.contains(mic)) {
      if (fine) mic.addEventListener('pointerenter', function () { hoverSel = true; placeSel(mic); });
      if (fine) mic.addEventListener('pointerleave', function () { hoverSel = false; });
      if (shown && !hoverSel) placeSel(mic);
    }
  }
  if (hkEls.length) {
    var hook = $('heroHook'), HKS = hkEls.map(function (e) { return e.textContent; });
    if (reduce) { hkEls.forEach(function (e, n) { hkFinal(e, HKS[n]); }); }
    else {
      var POOL = '가나다라마바사아자차카타파하집중시간봇마이크끕뽀모도로', hk0 = performance.now() + 250;
      hook.setAttribute('aria-label', HKS.join(' '));
      (function scr(now) {
        var t = now - hk0, done = true, k = 0;
        hkEls.forEach(function (el, n) {
          var src = HKS[n], out = '';
          for (var i = 0; i < src.length; i++, k++) {
            var c = src[i], at = k * 34 + 260;                    /* 글자마다 34ms씩 늦게 자리 잡는다 */
            if (/[\s,.]/.test(c) || t >= at) out += c;
            else { done = false; out += t < 0 ? ' ' : POOL[(Math.random() * POOL.length) | 0]; }
          }
          el.textContent = out;
        });
        if (done) { hook.removeAttribute('aria-label'); hkEls.forEach(function (e, n) { hkFinal(e, HKS[n]); }); return; }
        requestAnimationFrame(scr);
      })(performance.now());
    }
  }
  /* 훅의 시계 = 모니터 속 딴짓개 미리보기의 타이머(BRIEF 34). 따로 돌리지 않고 그 숫자를 그대로 받아 적는다.
     미리보기가 딴짓개 첫 장면(마이크 끔 → 타이머)이 아닐 때는 마지막 값에 멈춰 둔다 */
  var pvT = document.querySelector('.slide[data-key="dog"] .dgp-st-t') || document.querySelector('#slides .dgp-st-t');
  if (hkClock && pvT && 'MutationObserver' in window) {
    new MutationObserver(function () {
      var stt = W.preview && W.preview.state;
      if (stt && (stt.key !== 'dog' || stt.i !== 0)) return;
      var m = /^(\d+):(\d\d)$/.exec(pvT.textContent.trim());
      if (m) hkClock.textContent = m[1].padStart(2, '0') + ':' + m[2];
    }).observe(pvT, { childList: true, characterData: true, subtree: true });
  }

  /* ---------- 배경 격자선: 여백 두 줄 + 모니터 칸 시작 + 가로 한 줄 ---------- */
  var gEl = $('heroGrid');
  function grid() {
    if (!gEl) return;
    var pr = pin.getBoundingClientRect(), cs = getComputedStyle(pin);
    var pl = parseFloat(cs.paddingLeft), prr = parseFloat(cs.paddingRight), Wd = pr.width, H = pr.height;
    var cw = Wd - pl - prr, col = innerWidth >= 768 ? pl + cw * 6 / 12 + 4 : -10;
    var k = hero.querySelector('.hero-en'), ky = k ? k.getBoundingClientRect().top - pr.top - 14 : -10;
    var xs = [pl - .5, col, Wd - prr + .5];
    gEl.innerHTML = xs.map(function (x) { return '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + H + '"/>'; }).join('') +
      '<line x1="0" y1="' + ky + '" x2="' + Wd + '" y2="' + ky + '"/>';
  }

  /* ---------- 바코드: 이름 글자로 막대 폭을 정한다(늘 같은 모양) ---------- */
  var bc = $('barcode');
  if (bc) {
    var s = '*HONGSEMIN*', x = 0, out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      for (var j = 0; j < 5; j++) { var bw = ((c >> j) & 1) ? 3 : 1, gap = ((c >> (j + 1)) & 1) ? 2 : 1; out += '<rect x="' + x + '" y="0" width="' + bw + '" height="28"/>'; x += bw + gap; }
      x += 2;
    }
    bc.setAttribute('width', x); bc.setAttribute('viewBox', '0 0 ' + x + ' 28'); bc.setAttribute('preserveAspectRatio', 'none'); bc.innerHTML = out;
  }

  /* ---------- 장난감 ---------- */
  var toysBox = $('toys');
  var T = toysBox ? [].slice.call(toysBox.querySelectorAll('.toy')).map(function (el, n) {
    return { el: el, inn: el.querySelector('.toy-in'), img: el.querySelector('img'), k: el.getAttribute('data-toy'), d: parseFloat(el.getAttribute('data-depth')) || .5,
      ox: 0, oy: 0, vx: 0, vy: 0, px: 0, py: 0, rot: 0, rv: 0, aim: 0, ph: n * 1.7, drag: null, blur: -1 };
  }) : [];
  var byK = {}; T.forEach(function (t) { byK[t.k] = t; });
  if (toysBox) requestAnimationFrame(function () { toysBox.classList.add('ready'); });
  if (toysBox) setTimeout(function () { toysBox.classList.add('placed'); }, 2600);   /* 폰트가 끝내 안 와도 보이게 */

  /* 돌·석고 오브제라 찌그러지지 않고 살짝 흔들린다 */
  function squash(t) {
    if (reduce || !t.inn.animate) return;
    t.inn.animate([{ transform: 'none' }, { transform: 'translateY(-8px) rotate(-6deg)', offset: .3 }, { transform: 'translateY(-2px) rotate(4deg)', offset: .6 }, { transform: 'rotate(-1.5deg)', offset: .82 }, { transform: 'none' }],
      { duration: 700, easing: 'ease-out' });
  }
  function burst(t) {
    if (reduce) return;
    var r = t.el.getBoundingClientRect(), pr = pin.getBoundingClientRect();
    for (var i = 0; i < 6; i++) {
      var b = document.createElement('i'); b.className = 'burst';
      b.style.left = (r.left - pr.left + r.width / 2) + 'px'; b.style.top = (r.top - pr.top + r.height / 2) + 'px';
      toysBox.appendChild(b);
      var a = i / 6 * Math.PI * 2 + Math.random() * .5, dist = 70 + Math.random() * 50, sc = .6 + Math.random() * .8;
      b.animate([{ transform: 'translate(0,0) scale(.2) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + (Math.cos(a) * dist).toFixed(0) + 'px,' + (Math.sin(a) * dist).toFixed(0) + 'px) scale(' + sc.toFixed(2) + ') rotate(180deg)', opacity: 0 }],
        { duration: 700 + Math.random() * 200, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = (function (n) { return function () { n.remove(); }; })(b);
    }
  }
  function special(t) {
    squash(t);
    if (t.k === 'ring') { t.rv += 900; burst(t); W.sound.pop(); }
    else if (t.k === 'dome' || t.k === 'arch') { if (W.stage && !W.stage.open) W.stage.go(W.stage.cur + 1); }
    else W.sound.blip();
  }

  var dragOn = fine && !reduce;
  T.forEach(function (t) {
    t.el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !t.drag) squash(t); });
    t.el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      e.preventDefault();
      t.drag = { sx: e.clientX, sy: e.clientY, ox: t.ox, oy: t.oy, moved: false, lx: e.clientX, ly: e.clientY, lt: performance.now(), vx: 0, vy: 0 };
      try { t.el.setPointerCapture(e.pointerId); } catch (er) {}
      wake();
    });
    t.el.addEventListener('pointermove', function (e) {
      var d = t.drag; if (!d) return;
      if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6 && dragOn) { d.moved = true; t.el.classList.add('drag'); }
      if (!d.moved) return;
      var now = performance.now(), dt = Math.max(8, now - d.lt);
      d.vx = (e.clientX - d.lx) / dt * 1000; d.vy = (e.clientY - d.ly) / dt * 1000; d.lx = e.clientX; d.ly = e.clientY; d.lt = now;
      t.ox = d.ox + e.clientX - d.sx; t.oy = d.oy + e.clientY - d.sy;
      t.rv = Math.max(-600, Math.min(600, d.vx * .3));
    });
    var up = function () {
      var d = t.drag; if (!d) return;
      t.drag = null; t.el.classList.remove('drag');
      if (d.moved) { t.vx = Math.max(-2400, Math.min(2400, d.vx)); t.vy = Math.max(-2400, Math.min(2400, d.vy)); }
      else special(t);
      wake();
    };
    t.el.addEventListener('pointerup', up); t.el.addEventListener('pointercancel', up);
  });

  /* ---------- 마침표: 자석 + 누르면 통 ---------- */
  if (dot) dot.addEventListener('click', function () {
    dot.classList.remove('pop'); void dot.offsetWidth; dot.classList.add('pop'); W.sound.pop();
  });

  /* ---------- 루프 ---------- */
  var track = $('tickerTrack'), half = 0, tkX = 0, tkDir = 1;
  function measureTicker() { if (track) half = track.scrollWidth / 2; }
  var mx = -9999, my = -9999, mnx = 0, mny = 0, A = 0;
  if (fine) window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY; mnx = mx / innerWidth - .5; mny = my / innerHeight - .5; wake();
  }, { passive: true });
  document.addEventListener('pointerleave', function () { mx = my = -9999; });

  var running = false, visible = true, last = 0, lastY = window.scrollY || 0, vel = 0, stageH = 1, t0 = performance.now();
  function wake() { if (!running && !reduce) { running = true; last = 0; requestAnimationFrame(frame); } }
  if ('IntersectionObserver' in window && stage) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) wake(); }).observe(stage);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
  window.addEventListener('scroll', function () { if (!reduce) W.heroP = Math.max(0, Math.min(1, (window.scrollY || 0) / stageH)); wake(); }, { passive: true });

  function sstep(e0, e1, x) { var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
  var cmdBlur = -1;
  function frame(now) {
    if (document.hidden || !visible) { running = false; return; }
    var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now;
    var y = window.scrollY || 0, dy = y - lastY; lastY = y;
    vel += ((dy / Math.max(dt, .001)) - vel) * .2;              /* px/s, 부드럽게 */
    var p = Math.max(0, Math.min(1, y / stageH)); W.heroP = p;
    var vw = innerWidth / 100, vh = innerHeight / 100, small = mobile.matches;
    var tt = (now - t0) / 1000;

    /* 제목: 스크롤 아웃(위 60% 구간) */
    var pl = Math.max(0, Math.min(1, y / (stageH * .6)));
    var l0 = -8 * vw * pl, l1 = 6 * vw * pl;
    if (lines[0]) { lines[0].style.transform = pl ? 'translate3d(' + l0.toFixed(1) + 'px,0,0)' : ''; lines[0].style.opacity = pl ? (1 - .8 * pl).toFixed(3) : ''; }
    if (lines[1]) { lines[1].style.transform = pl ? 'translate3d(' + l1.toFixed(1) + 'px,0,0)' : ''; lines[1].style.opacity = pl ? (1 - .8 * pl).toFixed(3) : ''; }

    /* 키네틱 굵기: 커서 바로 아래 글자가 900으로 부풀고, 제목을 떠나면 820으로 돌아간다 */
    if (kin && chars.length) {
      var r = h1.getBoundingClientRect();
      var near = mx > r.left - 140 && mx < r.right + 140 && my > r.top - 120 && my < r.bottom + 120 ? 1 : 0;
      A += (near - A) * .25;
      for (var i = 0; i < chars.length; i++) {
        var c = chars[i], cx = r.left + c.cx + (c.line ? l1 : l0), cy = r.top + c.cy;
        var d = Math.hypot(mx - cx, my - cy);
        var target = 820 * (1 - A) + (600 + 300 * sstep(220, 0, d)) * A;
        c.w += (target - c.w) * .3;
        if (Math.abs(c.w - c.set) > .6) { c.set = c.w; c.el.style.setProperty('--w', c.w.toFixed(0)); }
      }
      if (dot) {
        var dr = dot.getBoundingClientRect(), dcx = dr.left + dr.width / 2, dcy = dr.top + dr.height / 2, dd = Math.hypot(mx - dcx, my - dcy);
        var k = dd < 120 ? (1 - dd / 120) : 0, txd = k ? (mx - dcx) / (dd || 1) * 10 * k : 0, tyd = k ? (my - dcy) / (dd || 1) * 10 * k : 0;
        dot._x = (dot._x || 0) + (txd - (dot._x || 0)) * .2; dot._y = (dot._y || 0) + (tyd - (dot._y || 0)) * .2;
        dot.style.translate = dot._x.toFixed(1) + 'px ' + dot._y.toFixed(1) + 'px';
      }
      /* Semin 커서는 실제 커서를 5% 따라 */
      if (cur && shown) cur.style.translate = (mnx * innerWidth * .05).toFixed(1) + 'px ' + (mny * innerHeight * .05).toFixed(1) + 'px';
    }

    /* 장난감 */
    for (var n = 0; n < T.length; n++) {
      var t = T[n];
      if (!t.drag) {
        /* 제자리로 스프링 (k=120, damping=14) */
        t.vx += (-120 * t.ox - 14 * t.vx) * dt; t.vy += (-120 * t.oy - 14 * t.vy) * dt;
        t.ox += t.vx * dt; t.oy += t.vy * dt;
      }
      var tx = fine && !small ? mnx * 72 * t.d : 0, ty = fine && !small ? mny * 56 * t.d : 0;
      t.px += (tx - t.px) * .08; t.py += (ty - t.py) * .08;
      var fl = Math.sin(tt * Math.PI / 2 + t.ph) * 6;             /* 4초 주기 ±6px */
      var sx = 0, sy = 0, sc = 1, extra = 0;
      t.rv *= Math.pow(.25, dt);                                   /* 회전 관성 감쇠 */
      /* 스크롤 퍼짐: 모니터 중심에서 바깥으로 흩어진다(방향은 placeToys가 잰다) */
      var spx = (t.dx || 0) * 26 * vw * p, spy = (t.dy || 0) * 26 * vh * p;
      if (t.k === 'ring') { t.rot += (20 + t.rv + Math.abs(vel) * .6) * dt; sx = spx; sy = spy; sc = 1 + .15 * p; }
      else if (t.k === 'steps') {
        /* 계단은 커서 쪽으로 살짝(±8°) 돈다 */
        var er = t.el.getBoundingClientRect(), want = mx < -9000 ? 0 : Math.max(-8, Math.min(8, (mx - (er.left + er.width / 2)) / 40));
        t.aim += (want - t.aim) * .06;
        t.rot = t.aim + t.rv * .05 - 20 * p; sx = spx; sy = spy;
      } else if (t.k === 'arch') { t.rot = Math.sin(tt * .8 + t.ph) * 3 + t.rv * .05 + 12 * p; sx = spx; sy = spy; }
      else if (t.k === 'cyl') { t.rot = Math.sin(tt * .6 + t.ph) * 4 + t.rv * .05 - 30 * p; sx = spx; sy = spy; }
      else if (t.k === 'dome') {
        t.rot = Math.sin(tt * .5) * 6 + t.rv * .05 + 180 * p; sx = spx; sy = spy;
        var bl = 1.2 * (1 - Math.min(1, p * 2.2));
        if (Math.abs(bl - cmdBlur) > .05) { cmdBlur = bl; t.img.style.filter = 'blur(' + bl.toFixed(2) + 'px) drop-shadow(0 22px 22px rgba(70,40,20,.2))'; }
      }
    var fo = p > .35 ? Math.max(0, 1 - (p - .35) / .4) : 1;   /* 퍼지며 사라진다: 다음 무대 글자 위에 남지 않게 */
      if (t.fo !== fo) { t.fo = fo; t.inn.style.opacity = fo < 1 ? fo.toFixed(3) : ''; t.el.style.setProperty('--fo', fo.toFixed(3)); }
      t.el.style.transform = 'translate3d(' + (t.px + t.ox + sx).toFixed(1) + 'px,' + (t.py + t.oy + sy + fl).toFixed(1) + 'px,0) rotate(' + t.rot.toFixed(2) + 'deg)' + (sc !== 1 ? ' scale(' + sc.toFixed(3) + ')' : '');
    }

    /* 티커: 기본 60px/s 왼쪽, 스크롤 속도만큼 최대 6배, 위로 스크롤하면 오른쪽, 빠를수록 기울어진다 */
    if (track && half) {
      if (vel < -30) tkDir = -1; else if (vel > 30) tkDir = 1;
      var sp = 60 * (1 + Math.min(5, Math.abs(vel) / 160));
      tkX -= sp * tkDir * dt;
      if (tkX <= -half) tkX += half; if (tkX > 0) tkX -= half;
      var skew = Math.max(-8, Math.min(8, -vel * .02));
      track.style.transform = 'translate3d(' + tkX.toFixed(1) + 'px,0,0) skewX(' + skew.toFixed(2) + 'deg)';
    }
    requestAnimationFrame(frame);
  }

  /* ---------- 오브제 배치 (BRIEF 52, V33): 크기 사다리(링 크게·앞, 아치 중간·뒤, 계단 중간·앞, 반구·원기둥 작게)와
     글자 금지 구역. 모니터·글자 상자를 재서 후보 자리 중 글자·바닥띠와 안 겹치는 첫 자리에 둔다. 자리가 없으면 줄이고, 그래도 없으면 숨긴다 ---------- */
  function placeToys() {
    if (!toysBox || !T.length) return;
    var tr = toysBox.getBoundingClientRect(), Wv = innerWidth, H = innerHeight, small = mobile.matches;
    var bez = $('bezel'), stand = pin.ownerDocument.querySelector('#scene .stand'), cap = pin.ownerDocument.querySelector('#stageCap .cap-line');
    if (!bez) return;
    var duo = html.classList.contains('duo-on'), stick = duo ? pin.ownerDocument.querySelector('.duo-stick') : null;
    var oy = duo && stick ? stick.getBoundingClientRect().top : tr.top;   /* 고정 모니터는 맨 위(스크롤 0) 기준으로 */
    function rel(r, y0) { return { l: r.left - tr.left, t: r.top - y0, r: r.right - tr.left, b: r.bottom - y0 }; }
    var m = rel(bez.getBoundingClientRect(), oy), st = stand ? rel(stand.getBoundingClientRect(), oy) : m;
    var lx = lines.map(function (l) { var x = l.style.transform; l.style.transform = ''; return x; });
    var no = [], placed = [];
    words.forEach(function (w) { no.push(rel(w.getBoundingClientRect(), tr.top)); });
    [].forEach.call(hero.querySelectorAll('.hero-en, .lead, .hero-cta > *'), function (e) { no.push(rel(e.getBoundingClientRect(), tr.top)); });
    /* 모니터 턱의 재생 바(01 / 04)와 화면 아래 "직접 써 보기" 칩도 가리지 않는다 */
    [].forEach.call(document.querySelectorAll('#player > *, #screenCta'), function (e) { var b = e.getBoundingClientRect(); if (b.width) no.push(rel(b, oy)); });
    lines.forEach(function (l, i) { l.style.transform = lx[i]; });
    if (cap) no.push(rel(cap.getBoundingClientRect(), oy));
    var foot = pin.querySelector('.hero-foot'), floor = foot ? foot.getBoundingClientRect().top - tr.top - 6 : tr.height;
    var ceil = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 72) + 4;
    var mw = m.r - m.l, mh = m.b - m.t, mcx = (m.l + m.r) / 2, mcy = (m.t + m.b) / 2;
    function hit(a, b, pad) { return a.l < b.r + pad && a.r > b.l - pad && a.t < b.b + pad && a.b > b.t - pad; }
    function cover(a, b) { return Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t)); }
    function vis(a) { /* 보이는 비율(뒤에 둔 오브제용): 모니터·받침·앞에 둔 오브제에 가린 만큼 뺀다 */
      var hid = cover(a, m) + cover(a, { l: st.l, r: st.r, t: m.b, b: st.b });
      placed.forEach(function (q) { if (q.front) hid += cover(a, q); });
      return 1 - Math.min(1, hid / ((a.r - a.l) * (a.b - a.t)));
    }
    /* k, 폭(px), 앞/뒤, 후보 중심 [x, y](폭 S 기준 함수) */
    var plan = small ? [
      /* 모바일: 링은 모니터 오른쪽 위 모서리에 걸치고, 아치는 그 왼쪽 뒤, 계단은 바닥 왼쪽(바코드 반대편). 재생 바·칩·캡션은 비운다 */
      ['ring', Math.min(.2 * Wv, 88), 1, function (S) { return [[m.r - S * .32, m.t - S * .3], [m.r - S * .2, m.t - S * .1], [m.r - S * .2, m.b + S * .05], [m.l + S * .2, m.b + S * .1]]; }],
      ['steps', Math.min(.15 * Wv, 64), 1, function (S) { return [[m.l + S * .55, floor - S * .55], [m.l + S * .3, st.b - S * .2], [m.l + S * .1, m.b + S * .5]]; }],
      ['arch', Math.min(.2 * Wv, 84), 0, function (S) { return [[m.r - S * 1.3, m.t - S * .12], [m.r - S * 1.6, m.t - S * .1], [m.l + S * .3, m.t - S * .3]]; }]
    ] : [
      ['ring', Math.min(.34 * H, .25 * Wv, mw * .52), 1, function (S) { return [[m.l - S * .09, m.b + S * .05], [m.l - S * .05, m.b - S * .02], [m.l, m.b + S * .1], [m.l + S * .18, m.b + S * .14], [m.l + S * .32, m.b + S * .26], [m.l - S * .1, m.b + S * .3], [m.l + S * .45, floor - S * .55], [mcx, floor - S * .5]]; }],
      /* 계단(앞)은 받침 오른쪽 바닥, 아치(뒤)는 모니터 오른쪽 아래 모서리 뒤에서 솟아 대부분 보인다. 원기둥은 히어로에서 뺐다(피날레에만) */
      ['steps', Math.min(.17 * H, .12 * Wv), 1, function (S) { return [[m.r - S * .38, floor - S * .5], [m.r - S * .1, floor - S * .55], [m.r - S * .42, m.b + S * .5], [m.r - S * .1, m.b + S * .4]]; }],
      ['arch', Math.min(.22 * H, .17 * Wv), 0, function (S) { return [[m.l - S * .25, m.t + S * .4], [m.l - S * .2, m.t + S * .62], [m.r - S * .3, m.b + S * .12], [m.r - S * .5, m.b + S * .1], [m.r - S * .2, m.b + S * .2], [m.r - S * .55, m.b + S * .3], [(m.r + st.r) / 2, st.b - S * .45]]; }],
      ['dome', Math.min(.12 * H, .09 * Wv), 1, function (S) { return [[m.l - mw * .32, m.b + S * .9], [m.l - mw * .45, floor - S * .6], [m.l - mw * .2, floor - S * .5]]; }]
    ];
    T.forEach(function (t) { t.off = true; });
    plan.forEach(function (p) {
      var t = byK[p[0]]; if (!t) return;
      var ar = (t.img.naturalHeight || +t.img.getAttribute('height')) / (t.img.naturalWidth || +t.img.getAttribute('width')) || 1;
      for (var S = p[1], tries = 0; tries < 4; tries++, S *= .84) {
        var c = p[3](S), ok = null;
        for (var i = 0; i < c.length && !ok; i++) {
          var a = { l: c[i][0] - S / 2, r: c[i][0] + S / 2, t: c[i][1] - S * ar / 2, b: c[i][1] + S * ar / 2 };
          if (a.l < 4 - tr.left || a.r > Wv - tr.left - 4 || a.t < ceil || a.b > floor) continue;   /* 히어로 칸 밖 화면 여백까지 쓴다 */
          if (no.some(function (n) { return hit(a, n, 12); })) continue;
          if (placed.some(function (q) { return (p[2] || !q.front) && hit(a, q, 4); })) continue;   /* 뒤 오브제는 앞 오브제 뒤로 겹쳐도 된다(깊이) */
          if (!p[2] && vis(a) < .55) continue;
          ok = a;
        }
        if (ok) {
          ok.front = !!p[2]; placed.push(ok); t.off = false;
          t.el.style.left = ok.l.toFixed(0) + 'px'; t.el.style.top = ok.t.toFixed(0) + 'px'; t.el.style.right = 'auto'; t.el.style.bottom = 'auto'; t.el.style.width = S.toFixed(0) + 'px';
          t.el.classList.toggle('front', !!p[2]); t.el.classList.toggle('behind', !p[2]);
          var dx = (ok.l + ok.r) / 2 - mcx, dy = (ok.t + ok.b) / 2 - mcy, dl = Math.hypot(dx, dy) || 1;
          t.dx = dx / dl; t.dy = dy / dl;
          break;
        }
      }
    });
    T.forEach(function (t) { t.el.classList.toggle('off', !!t.off); });
    toysBox.classList.add('placed');
  }

  function layout() {
    stageH = Math.max(1, stage.offsetHeight);
    if (document.fonts && document.fonts.status !== 'loaded') return;
    fixWidths(); grid(); measureTicker(); placeToys();
  }
  var rT = 0;
  window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(layout, 120); });
  stageH = Math.max(1, stage.offsetHeight);
  grid();
  if (document.fonts) document.fonts.ready.then(function () { layout(); wake(); }); else { layout(); }
  setTimeout(layout, 1500);   /* 폰트가 늦게 와도 한 번 더 */
  wake();

  /* ---------- 일하는 방식: 지나간 단계에 점이 켜지고 선이 차오른다 ---------- */
  var steps = [].slice.call(document.querySelectorAll('.m-step')), mLine = $('mLine'), mBox = $('mSteps');
  if (steps.length && mBox) {
    var onSc = function () {
      var mid = innerHeight * .5;
      steps.forEach(function (s) { s.classList.toggle('on', s.getBoundingClientRect().top < mid); });
      if (mLine) { var r = mBox.getBoundingClientRect(); mLine.style.setProperty('--p', Math.max(0, Math.min(1, (mid - r.top) / r.height)).toFixed(3)); }
    };
    window.addEventListener('scroll', onSc, { passive: true }); onSc();
  }

  /* ---------- G 키: 12열 격자 보기 ---------- */
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'g' || e.key === 'G') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || '')) && !e.target.isContentEditable && !html.classList.contains('in-world')) document.body.classList.toggle('show-grid');
  });
})();
