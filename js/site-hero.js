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
  var kin = fine && !reduce, BASE = 880;   /* 쉬는 굵기. 커서가 오면 가까운 글자 900, 먼 글자 600 (V34 A-33) */
  if (kin) html.classList.add('js-kin');
  if (!reduce) html.classList.add('h-intro');

  /* 글자 폭을 820 굵기에서 재서 고정: 굵기가 바뀌어도 줄이 밀리지 않는다(CLS 0) */
  function fixWidths() {
    /* 등장 연출(글자 transform) 중이어도 맞게: 움직이지 않는 낱말(.wd) 상자 + 앞 글자 폭 합으로 잰다 */
    chEls.forEach(function (c) { c.style.width = ''; c.style.setProperty('--w', BASE); });
    var r = h1.getBoundingClientRect(), lx = lines.map(function (l) { var t = l.style.transform; l.style.transform = ''; return t; });
    chars = [];
    words.forEach(function (wd) {
      var b = wd.getBoundingClientRect(), x = b.left - r.left, cy = b.top - r.top + b.height / 2, line = wd.closest('.ln') === lines[0] ? 0 : 1;
      [].forEach.call(wd.querySelectorAll('.ch'), function (c) {
        var w = c.offsetWidth; c.style.width = w + 'px';
        chars.push({ el: c, cx: x + w / 2, cy: cy, line: line, w: BASE, set: BASE });
        x += w;
      });
    });
    lines.forEach(function (l, i) { l.style.transform = lx[i]; });
    placeSel();
  }

  /* ---------- 선택 상자: 낱말에서 낱말로 옮겨 다닌다 (BRIEF 37). 올린 낱말로, 가만두면 혼자 한 바퀴 ---------- */
  var selWd = null;
  /* defer: W.frame 읽기 단계에서 부를 때 true. 읽기는 지금, 쓰기는 같은 프레임 쓰기 단계로 미룬다(강제 레이아웃 방지) */
  function placeSel(wd, defer) {
    if (!sel || !wrap) return;
    wd = wd || selWd || words.filter(function (w) { return w.textContent.replace('.', '') === '직접'; })[0] || words[0];
    if (!wd) return;
    selWd = wd;
    var wr = wrap.getBoundingClientRect(), b = wd.getBoundingClientRect(), x = b.left - wr.left - 4, y = b.top - wr.top + b.height * .1, w = b.width + 8, hh = b.height * .84;
    /* Semin 커서는 상자 바깥 모서리(V34 B-37): 아랫줄 낱말은 오른쪽 아래(훅 위 여백), 윗줄 낱말은 제목 위 여백(글자를 덮지 않는다) */
    var up = wd.closest('.ln') === lines[0];   /* 윗줄 낱말: 아랫줄 글자를 덮지 않게 오른쪽 위 바깥으로 */
    var cyy = up ? -46 : y + hh + 3, hdrH = parseFloat(getComputedStyle(html).getPropertyValue('--hdr')) || 64;
    cyy = Math.max(cyy, hdrH + 12 - wr.top);   /* v3.5 13: 라벨은 헤더·알약 줄 아래에만 */
    var lastW = !!wd.querySelector('.dot');   /* 마지막 낱말: 마침표 옆 반구 자리를 비워 두고 낱말 아래 안쪽에 */
    var put = function () {
      sel.style.width = w + 'px'; sel.style.height = hh + 'px';
      sel.style.setProperty('--sx', x + 'px'); sel.style.setProperty('--sy', y + 'px');
      ov.style.setProperty('--cx', (lastW ? x + w - 110 : x + w + 6) + 'px'); ov.style.setProperty('--cy', cyy + 'px');
    };
    if (defer) W.frame.write(put); else put();
  }
  var tourT = 0, hoverSel = false, selMoved = 0;   /* V34 리뷰 20: 커서가 2.5초 가만있으면 다시 혼자 돈다 */
  var scY = window.scrollY || 0;   /* 성능: 스크롤 핸들러가 이미 읽은 scrollY를 타이머가 다시 쓰게(타이머에서 읽으면 강제 레이아웃) */
  function tour() {
    clearTimeout(tourT);
    if (reduce) return;
    tourT = setTimeout(function () {
      /* 한 바퀴: 제목 낱말 다섯(제가 → 쓸 → 도구는 → 직접 → 만듭니다)만 돈다 */
      if (hoverSel && performance.now() - selMoved > 2500) hoverSel = false;
      if (!hoverSel && shown && !document.hidden && scY < innerHeight * .5) W.frame.read(function () { placeSel(words[(words.indexOf(selWd) + 1) % words.length], true); });
      tour();
    }, 1600);
  }
  if (fine && wrap && !reduce) {
    /* 성능: 이벤트에서는 좌표만 적고, 낱말 rect 판정은 프레임 읽기 단계에서 한 번(placeSel의 쓰기는 같은 프레임 쓰기 단계) */
    var pmX = 0, pmY = 0, pmQ = false, pmIn = false;
    var pmRead = function () {
      pmQ = false;
      if (!pmIn) return;   /* 같은 프레임에 이미 제목을 떠났으면 판정하지 않는다(원래처럼 떠나는 즉시 투어 재개) */
      for (var i = 0; i < words.length; i++) {
        var b = words[i].getBoundingClientRect();
        if (pmX >= b.left - 4 && pmX <= b.right + 4 && pmY >= b.top && pmY <= b.bottom) { if (words[i] !== selWd) { hoverSel = true; selMoved = performance.now(); placeSel(words[i], true); } else if (performance.now() - selMoved < 2500) hoverSel = true; return; }
      }
    };
    wrap.addEventListener('pointermove', function (e) {
      if (!shown) return;
      if (e.movementX || e.movementY) selMoved = performance.now();
      pmX = e.clientX; pmY = e.clientY; pmIn = true;
      if (!pmQ) { pmQ = true; W.frame.read(pmRead); }
    });
    wrap.addEventListener('pointerleave', function () { pmIn = false; hoverSel = false; });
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
    el.innerHTML = W.esc(txt).replace('마이크를', '<span class="sc">마이크를</span>').replace('끕니다', '<span class="sc">끕니다</span>');
  }
  if (hkEls.length) {
    /* v3.5 4: 첫 프레임부터 진짜 글자와 주황. 가짜 낱말을 만들던 뒤섞기는 없앴다. '마이크를'·'끕니다'만 0.4초 안에 왼쪽에서 오른쪽으로 쓸려 나타난다 */
    hkEls.forEach(function (e) { hkFinal(e, e.textContent); });
    if (!reduce) [].forEach.call(document.querySelectorAll('#heroHook .sc'), function (s, n) {
      if (s.animate) s.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 220, delay: n * 180, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    });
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

  /* 모니터 '눌러서 써 보기' 알약(v3.4 QA 7): 베젤 모서리에 붙은 힌트. 누르면 화면을 누른 것과 같다 */
  var monTap = $('monTap'), scrHit = $('screenHit');
  if (monTap && scrHit) monTap.addEventListener('click', function () { scrHit.click(); });

  /* ---------- 장난감 ---------- */
  var toysBox = $('toys');
  var T = toysBox ? [].slice.call(toysBox.querySelectorAll('.toy')).map(function (el, n) {
    return { el: el, inn: el.querySelector('.toy-in'), img: el.querySelector('img'), k: el.getAttribute('data-toy'), d: parseFloat(el.getAttribute('data-depth')) || .5,
      ox: 0, oy: 0, vx: 0, vy: 0, px: 0, py: 0, rot: 0, rv: 0, aim: 0, ph: n * 1.7, drag: null, blur: -1 };
  }) : [];
  var byK = {}; T.forEach(function (t) { byK[t.k] = t; });
  /* 53-2 조정 모드(site-hero-edit.js)가 쓰는 손잡이 */
  W.heroToys = { T: T, byK: byK, box: toysBox, m: null, relayout: function () { layout(); wake(); }, wake: function () { wake(); } };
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
  var track = $('tickerTrack'), half = 0, tkX = 0, tkDir = 1, tkEl = pin && pin.querySelector('.ticker'), standEl = document.querySelector('#scene .stand'), toolsEl = $('tools');
  function measureTicker() { if (track) half = track.scrollWidth / 2; }
  var mx = -9999, my = -9999, mnx = 0, mny = 0, A = 0;
  if (fine) window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY; mnx = mx / innerWidth - .5; mny = my / innerHeight - .5; wake();
  }, { passive: true });
  document.addEventListener('pointerleave', function () { mx = my = -9999; });

  var running = false, visible = true, last = 0, lastY = window.scrollY || 0, vel = 0, stageH = 1, t0 = performance.now();
  function wake() { if (!running && !reduce) { running = true; last = 0; W.frame.read(frame); } }
  if ('IntersectionObserver' in window && stage) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) wake(); }).observe(stage);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
  window.addEventListener('scroll', function () { if (!reduce) W.heroP = Math.max(0, Math.min(1, (scY = window.scrollY || 0) / stageH)); wake(); }, { passive: true });

  /* v3.7 55(관찰): 넓은 화면에서 티커 띠는 모니터가 떠나기(돌기) 시작할 때 이미 사라져 있다. 올라오는 검은 Tools 시트 위에 붙어 남거나 조각 밑에 걸리지 않게.
     화면 높이의 3%→16%를 내려가는 동안 옅어지고, 그 전에라도 받침 발에 닿으면 사라진다. 움직임 줄이기에서도 같다 */
  function tickFade(y, duoOn, small) {
    if (!tkEl) return;
    var tkO = 1;   /* v3.9: 스크롤해도 티커는 사라지지 않는다(사용자 요청). 아래 옅어지기는 꺼 둔다 */
    if (false && duoOn && !small && y > 0) {
      tkO = 1 - sstep(innerHeight * .03, innerHeight * .16, y);
      if (standEl && tkO > 0) tkO = Math.min(tkO, Math.max(0, Math.min(1, (tkEl.getBoundingClientRect().top - standEl.getBoundingClientRect().bottom) / 40)));
    }
    if (tkO !== tkEl._o) { tkEl._o = tkO; tkEl.style.opacity = tkO < 1 ? tkO.toFixed(3) : ''; tkEl.style.visibility = tkO < .01 ? 'hidden' : ''; }
  }
  if (reduce) window.addEventListener('scroll', function () { tickFade(window.scrollY || 0, html.classList.contains('duo-on'), mobile.matches); }, { passive: true });
  function sstep(e0, e1, x) { var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
  var cmdBlur = -1;
  /* 성능(2026-12-04): 한 프레임을 W.frame의 읽기 단계(scrollY·rect) → 쓰기 단계(스타일)로 나눈다.
     전에는 제목 줄·글자 굵기·장난감을 쓴 뒤 h1·마침표·장난감·Tools 시트 rect를 읽어 매 프레임 강제 레이아웃이 걸렸다.
     마침표 rect만 이번 프레임 줄 이동(translateX)이 아직 안 들어가 있어, 그 차이를 더해 예전과 같은 값을 만든다 */
  var lnX = [], dotLn = dot ? lines.indexOf(dot.closest('.ln')) : -1;   /* 줄마다 지금 걸린 translateX(px), 마침표가 든 줄 */
  function frame(now) {
    if (document.hidden || !visible) { running = false; return; }
    var y = window.scrollY || 0, small = mobile.matches, duoOn = html.classList.contains('duo-on');
    var hdrOn = y > 0 && hdrEl && !hdrEl.classList.contains('hide');
    var hr = kin && chars.length ? h1.getBoundingClientRect() : null, dr = hr && dot ? dot.getBoundingClientRect() : null;
    var fadeOn = duoOn && !small && !W.heroEdit && toolsEl, shTop = fadeOn ? toolsEl.getBoundingClientRect().top : 0;
    var trs = T.map(function (t) { return t.k === 'steps' || fadeOn ? t.el.getBoundingClientRect() : null; });
    W.frame.write(function () { draw(now, y, small, duoOn, hdrOn, hr, dr, fadeOn, shTop, trs); });
    W.frame.read(frame);
  }
  function draw(now, y, small, duoOn, hdrOn, hr, dr, fadeOn, shTop, trs) {
    var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now;
    var dy = y - lastY; lastY = y;
    vel += ((dy / Math.max(dt, .001)) - vel) * .2;              /* px/s, 부드럽게 */
    var p = Math.max(0, Math.min(1, y / stageH)); W.heroP = p;
    var vw = innerWidth / 100, vh = innerHeight / 100;
    var tt = (now - t0) / 1000;

    /* 제목: 스크롤 0→600px 동안 두 줄이 서로 반대로 ±6vw 미끄러진다 (V34 A-33) */
    var pl = Math.max(0, Math.min(1, y / 600));
    var l0 = -6 * vw * pl, l1 = 6 * vw * pl;
    /* v3.5 1: 두 줄이 함께 250→520px에서 사라진다(갈라짐이 60px 넘게 보인 뒤). 헤더·알약이 보일 때(위로 스크롤)만 그 밑으로 들어가는 줄을 먼저 지운다 */
    var fadeAll = 1 - sstep(250, 520, y), dotX0 = lnX[dotLn] || 0;
    for (var li = 0; li < lines.length; li++) {
      var lop = hdrOn ? Math.min(fadeAll, Math.max(0, Math.min(1, ((lnTop[li] || 0) - y - pillB) / 30))) : fadeAll;
      var lxs = (li ? l1 : l0).toFixed(1); lnX[li] = pl ? +lxs : 0;
      lines[li].style.transform = pl ? 'translate3d(' + lxs + 'px,0,0)' : '';
      lines[li].style.opacity = pl ? lop.toFixed(3) : '';
      lines[li].style.visibility = pl && lop < .01 ? 'hidden' : '';
    }

    /* 키네틱 굵기: 커서 바로 아래 글자가 900으로 부풀고, 제목을 떠나면 820으로 돌아간다 */
    if (kin && chars.length) {
      var r = hr;
      var near = mx > r.left - 140 && mx < r.right + 140 && my > r.top - 120 && my < r.bottom + 120 ? 1 : 0;
      A += (near - A) * .25;
      for (var i = 0; i < chars.length; i++) {
        var c = chars[i], cx = r.left + c.cx + (c.line ? l1 : l0), cy = r.top + c.cy;
        var d = Math.hypot(mx - cx, my - cy);
        var target = BASE * (1 - A) + (600 + 300 * sstep(260, 0, d)) * A;
        c.w += (target - c.w) * .3;
        if (Math.abs(c.w - c.set) > .6) { c.set = c.w; c.el.style.setProperty('--w', c.w.toFixed(0)); }
      }
      if (dot) {
        var dcx = dr.left + dr.width / 2 + (lnX[dotLn] || 0) - dotX0, dcy = dr.top + dr.height / 2, dd = Math.hypot(mx - dcx, my - dcy);
        var k = dd < 120 ? (1 - dd / 120) : 0, txd = k ? (mx - dcx) / (dd || 1) * 10 * k : 0, tyd = k ? (my - dcy) / (dd || 1) * 10 * k : 0;
        dot._x = (dot._x || 0) + (txd - (dot._x || 0)) * .2; dot._y = (dot._y || 0) + (tyd - (dot._y || 0)) * .2;
        dot.style.translate = dot._x.toFixed(1) + 'px ' + dot._y.toFixed(1) + 'px';
      }
      /* Semin 커서는 실제 커서를 5% 따라 */
      if (cur && shown) cur.style.translate = (mnx * 16).toFixed(1) + 'px ' + (mny * 6).toFixed(1) + 'px';   /* 아주 조금만: 글자에 닿지 않게 */
    }

    /* v3.6 53-3/55: 넓은 화면에서 모니터와 함께 머무는 조각들은 올라오는 검은 Tools 시트가 제 가운데에 닿기 전에 작아지며 사라진다(시트에 반쪽만 잘려 걸리지 않게).
       조각마다: 시트 윗변 ~ 조각 가운데 거리가 처음 거리(≈ 지금 거리 + 스크롤)의 90%→20%로 줄어드는 동안 */
    /* (fadeOn·shTop은 읽기 단계에서 재 온다) */
    /* 장난감 */
    for (var n = 0; n < T.length; n++) {
      var t = T[n];
      if (!t.drag) {
        /* 제자리로 스프링 (k=120, damping=14) */
        t.vx += (-120 * t.ox - 14 * t.vx) * dt; t.vy += (-120 * t.oy - 14 * t.vy) * dt;
        t.ox += t.vx * dt; t.oy += t.vy * dt;
      }
      var tx = fine && !small ? mnx * 24 * t.d : 0, ty = fine && !small ? mny * 18 * t.d : 0;   /* placeToys가 이 폭만큼 글자에서 더 띄운다 */
      t.px += (tx - t.px) * .08; t.py += (ty - t.py) * .08;
      var fl = Math.sin(tt * Math.PI / 2 + t.ph) * 6;             /* 4초 주기 ±6px */
      var sx = 0, sy = 0, sc = 1, extra = 0;
      t.rv *= Math.pow(.25, dt);                                   /* 회전 관성 감쇠 */
      /* 스크롤: 깊이(data-depth)마다 다른 속도로 위로 빠진다(앞 오브제일수록 빠르게), 옆으로는 살짝 퍼진다 (V34 A-33) */
      /* v3.5 1: 흐려지지 않는다. 아래 조각(링·계단)은 페이지보다 느리게 올라가 티커 띠 뒤로 먹히고, 위 조각(원기둥·아치·반구)은 더 빨리 위로 날아 나간다. 모바일은 페이지와 같이 움직인다 */
      var yy = small ? 0 : Math.min(y, stageH), low = t.k === 'ring' || t.k === 'steps';
      var spx = t.k === 'dome' ? yy * .3 : 0, spy = low ? yy * .35 : -yy * t.d * .9;
      /* v3.6 53-3: 넓은 화면에서는 조각들이 모니터와 한 덩어리로 머문다(모니터가 옮겨 앉는 만큼만 같이). 올라오는 Tools 검은 시트가 히어로 끝에서 조각을 덮는다 */
      if (duoOn && !small) { spx = 0; spy = Math.min(y, stageH + innerHeight) - (mon.sh - mon.cur); }
      if (t.k === 'ring') { t.rot += (20 + t.rv + Math.abs(vel) * .6) * dt; sx = spx; sy = spy; }
      else if (t.k === 'steps') {
        /* 계단은 커서 쪽으로 살짝(±8°) 돈다 */
        var er = trs[n], want = mx < -9000 ? 0 : Math.max(-8, Math.min(8, (mx - (er.left + er.width / 2)) / 40));
        t.aim += (want - t.aim) * .06;
        t.rot = t.aim + t.rv * .05 - 20 * p; sx = spx; sy = spy;
      } else if (t.k === 'arch') { t.rot = Math.sin(tt * .8 + t.ph) * 3 + t.rv * .05 + 12 * p; sx = spx; sy = spy; }
      else if (t.k === 'cyl') { t.rot = Math.sin(tt * .6 + t.ph) * 4 + t.rv * .05 - 30 * p; sx = spx; sy = spy; }
      else if (t.k === 'dome') {
        t.rot = Math.sin(tt * .5) * 6 + t.rv * .05 + 180 * p; sx = spx; sy = spy;
      }
      /* 53-2 조정 모드: 손으로 놓은 자리 그대로 보이게 흔들림·시차·스크롤 움직임을 멈춘다(회전은 정한 각도만) */
      var tOp = 1;
      if (fadeOn) { var tr0 = trs[n], dist = shTop - (tr0.top + tr0.bottom) / 2; tOp = sstep(.2, .9, dist / Math.max(60, dist + y)); }
      if (tOp < 1) { sc = .8 + .2 * tOp; t.el.style.transition = 'none'; t.el.style.opacity = tOp.toFixed(3); t.el.style.visibility = tOp < .01 ? 'hidden' : ''; }
      else if (t.el.style.opacity) { t.el.style.opacity = t.el.style.visibility = t.el.style.transition = ''; }
      if (W.heroEdit) { t.el.style.transform = 'rotate(' + (t.r0 || 0).toFixed(1) + 'deg)'; continue; }
      t.el.style.transform = 'translate3d(' + (t.px + t.ox + sx).toFixed(1) + 'px,' + (t.py + t.oy + sy + fl).toFixed(1) + 'px,0) rotate(' + (t.rot + (t.r0 || 0)).toFixed(2) + 'deg)' + (sc !== 1 ? ' scale(' + sc.toFixed(3) + ')' : '');
    }

    /* v3.6 55: 티커 띠는 모니터(받침 발) 밑으로 들어가기 직전에 사라진다. 모니터 뒤로 걸리거나 Tools 시트 위에 붙지 않게 */
    tickFade(y, duoOn, small);
    /* 티커: 기본 60px/s 왼쪽, 스크롤 속도만큼 최대 6배, 위로 스크롤하면 오른쪽, 빠를수록 기울어진다 */
    if (track && half) {
      if (vel < -30) tkDir = -1; else if (vel > 30) tkDir = 1;
      var sp = 60 * (1 + Math.min(5, Math.abs(vel) / 160));
      tkX -= sp * tkDir * dt;
      if (tkX <= -half) tkX += half; if (tkX > 0) tkX -= half;
      var skew = Math.max(-8, Math.min(8, -vel * .02));
      track.style.transform = 'translate3d(' + tkX.toFixed(1) + 'px,0,0) skewX(' + skew.toFixed(2) + 'deg)';
    }
  }

  /* ---------- 오브제 배치 (BRIEF 52, V34 A-52): 고정 구도 + 후보 점수.
     큼(링, 모니터 왼쪽 아래 모서리 앞, 턱에 걸침) → 중소(계단, 받침 발 옆 바닥) → 작(원기둥, 모니터 윗변 위) → 중(아치, 오른쪽 위 뒤) → 아주 작(반구, 맨 오른쪽 위).
     왼쪽 아래 → 오른쪽 위 대각선. 글자(제목·훅·풀이·리드·버튼)·바코드·재생 버튼·캡션과는 절대 겹치지 않고, 자리가 없으면 숨기지 않고 줄인다 ---------- */
  function placeToys() {
    if (!toysBox || !T.length) return;
    var tr = toysBox.getBoundingClientRect(), Wv = innerWidth, H = innerHeight, small = mobile.matches;
    var D = document, bez = $('bezel'), stand = D.querySelector('#scene .stand'), cap = D.querySelector('#stageCap .cap-line > span');
    if (!bez) return;
    var duo = html.classList.contains('duo-on'), stick = duo ? D.querySelector('.duo-stick') : null;
    var oy = duo && stick ? stick.getBoundingClientRect().top + (mon.cur - mon.sh) : tr.top;   /* 고정 모니터는 맨 위(스크롤 0) 기준으로 */
    function rel(r, y0) { return { l: r.left - tr.left, t: r.top - y0, r: r.right - tr.left, b: r.bottom - y0 }; }
    var m = rel(bez.getBoundingClientRect(), oy), st = stand ? rel(stand.getBoundingClientRect(), oy) : m;
    var lx = lines.map(function (l) { var x = l.style.transform; l.style.transform = ''; return x; });
    var no = [], soft = [], placed = [];
    words.forEach(function (w) { no.push(rel(w.getBoundingClientRect(), tr.top)); });
    [].forEach.call(hero.querySelectorAll('.hero-hook, .hero-gloss, .lead, .hero-cta > *'), function (e) { var b = e.getBoundingClientRect(); if (b.width) no.push(rel(b, tr.top)); });
    lines.forEach(function (l, i) { l.style.transform = lx[i]; });
    var shp = [];   /* 모니터 안 단추·캡션: 링은 몸통(띠)만 안 닿으면 된다(구멍 너머로 보인다) */
    [].forEach.call(D.querySelectorAll('#barcodeBox, .hdr-id, #hdrNav, .hdr-right > *'), function (e) { var b = e.getBoundingClientRect(); if (b.width && getComputedStyle(e).visibility !== 'hidden') no.push(rel(b, e.closest('.hdr,#hdrNav') ? tr.top : oy)); });
    [].forEach.call(D.querySelectorAll('#plBtn, #plNum, #screenCta, #monTap'), function (e) { var b = e.getBoundingClientRect(); if (b.width) shp.push(rel(b, oy)); });
    if (cap && cap.getBoundingClientRect().width && getComputedStyle($('stageCap')).display !== 'none') shp.push(rel(cap.getBoundingClientRect(), oy));
    [].forEach.call(D.querySelectorAll('#capSteps'), function (e) { soft.push(rel(e.getBoundingClientRect(), oy)); });   /* 진행 칸은 가급적 피한다 */
    var foot = pin.querySelector('.hero-foot'), tk = pin.querySelector('.ticker');
    var floor = foot ? foot.getBoundingClientRect().top - tr.top - 6 : tr.height, floorL = tk ? tk.getBoundingClientRect().top - tr.top - 6 : floor;
    var hdrH = parseFloat(getComputedStyle(html).getPropertyValue('--hdr')) || 64, ceil = hdrH - 6;
    var mw = m.r - m.l;
    function hit(a, b, pad) { return a.l < b.r + pad && a.r > b.l - pad && a.t < b.b + pad && a.b > b.t - pad; }
    function cover(a, b) { return Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t)); }
    function band(a, n, pad) {   /* 링 띠(바깥 타원 안, 구멍 밖)에 rect가 닿는가 */
      var w = a.r - a.l, h = a.b - a.t;
      for (var i = 0; i <= 6; i++) for (var j = 0; j <= 4; j++) {
        var x = n.l - pad + (n.r - n.l + 2 * pad) * i / 6, y = n.t - pad + (n.b - n.t + 2 * pad) * j / 4;
        var ox = (x - a.l - .5 * w) / (.47 * w), oyy = (y - a.t - .5 * h) / (.47 * h), ix = (x - a.l - .47 * w) / (.28 * w), iy = (y - a.t - .52 * h) / (.32 * h);
        if (ox * ox + oyy * oyy <= 1 && ix * ix + iy * iy >= 1) return true;
      }
      return false;
    }
    function vis(a) { var hid = cover(a, m) + cover(a, { l: st.l, r: st.r, t: m.b, b: st.b }); placed.forEach(function (q) { if (q.front) hid += cover(a, q); }); return 1 - Math.min(1, hid / ((a.r - a.l) * (a.b - a.t))); }
    var bcR = D.getElementById('barcodeBox'), bc = bcR && bcR.getBoundingClientRect().width ? rel(bcR.getBoundingClientRect(), tr.top) : null;
    /* [k, 폭, 최소 폭, 앞?, 기준 중심(S, ar) → [x,y], 필요한 최소 보임(뒤 오브제), 위 한계] */
    /* A-52(v3.4 QA 3): 앞에 서는 조각은 모니터 화면 속 글자(모든 장면의 글자)를 덮지 않는다. 베젤·받침에만 걸친다 */
    var scrEl = D.querySelector('#scene .screen'), scrTxt = [];
    if (scrEl) [].forEach.call(scrEl.querySelectorAll('*'), function (e) {
      if (![].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); })) return;
      var b = e.getBoundingClientRect(); if (b.width && b.height) scrTxt.push(rel(b, oy));
    });
    var dotEl = h1.querySelector('.dot'), dot = dotEl ? rel(dotEl.getBoundingClientRect(), tr.top) : null;
    var hdrTop = hdrH + 16;
    /* v3.5 2: 1280·1366도 1440과 같은 자리 표. 링은 clamp(300px, 28vw, 460px) */
    var ringS = Math.min(Math.max(300, .28 * Wv), 460, (floorL - ceil) * .92);
    var domeAt = function (S, ar) { return dot ? [dot.r + S * .62, dot.b - S * ar * .45] : [Math.min(Wv - tr.left - S * .62, m.r + S * .2), m.t - S * ar * .15]; };
    var ctaEl = hero.querySelector('.hero-cta'), ctaB = ctaEl ? rel(ctaEl.getBoundingClientRect(), tr.top).b + 16 : ceil;   /* 모바일: 버튼 아래 16px부터 */
    var plan = small ? [
      /* v3.5 12: 모바일 링은 모니터 오른쪽 위 모서리에 걸친다(구멍 너머로 화면이 보인다) */
      /* v3.5 2: 모바일 링은 모니터 뒤(베젤 아래 층)에서 오른쪽 위로 고개를 내민다. 화면 속 칩을 덮지 않는다 */
      ['ring', 96, 60, 0, function (S, ar) { return [m.r - S * .05, m.t - S * ar * .3]; }, .5, ctaB],
      ['ring', 120, 72, 1, function (S, ar) { return [m.r - S * .35, m.b + S * ar * .5]; }, 0, ctaB, 'alt'],   /* 위가 버튼으로 막히면 받침 오른쪽 바닥 */
      ['arch', Math.min(92, .24 * Wv), 60, 0, function (S, ar) { return [m.l + S * .5, m.t - S * ar * .3]; }, .4, ctaB]
    ] : [
      ['ring', ringS, Wv >= 1200 ? 300 : 200, 1, function (S, ar) { return [m.l + S * .02, m.b + S * ar * .4]; }, 0, ceil],
      /* 낮은 화면에서 앞에 둘 자리가 없으면(화면 속 글자를 덮게 되면) 같은 크기로 모니터 왼쪽 아래 모서리 뒤에서 내민다(60% 이상 보임) */
      ['ring', ringS, Wv >= 1200 ? 300 : 200, 0, function (S, ar) { return [m.l + S * .02, m.b + S * ar * .3]; }, .6, ceil, 'alt'],
      /* v3.6: 낮은 화면(1280×720)에서 둘 다 안 맞으면 조금 작게, 모니터 왼쪽 아래 뒤에서 절반 이상 */
      ['ring', ringS * .85, 170, 0, function (S, ar) { return [m.l - S * .1, m.b + S * ar * .2]; }, .5, ceil, 'alt'],
      /* v3.5 6 자리 표: 대각선 = 왼쪽 아래(계단·링) → 반구(제목 마침표) → 아치 → 원기둥(모니터 위, 오른쪽 위).
         계단은 링 왼쪽 아래 바닥(버튼과 링 사이), 자리가 없으면 받침 옆 */
      ['steps', Math.min(170, .2 * H, ringS * .5), 80, 1, function (S, ar) { return [m.l - ringS * .42 - S * .55, floorL - S * ar * .55]; }, 0, ceil],
      ['steps', Math.min(150, .18 * H, ringS * .45), 70, 1, function (S, ar) { return [st.r + S * .55, st.b - S * ar * .5]; }, 0, ceil, 'alt'],
      ['cyl', Math.min(84, ringS * .28), 40, 1, function (S, ar) { return [m.l + mw * .58, m.t - S * ar * .5 + 3]; }, 0, Math.max(ceil, hdrTop)],
      ['cyl', Math.min(60, ringS * .2), 34, 1, function (S, ar) { return [m.r + S * .62, m.t + S * ar * .55]; }, 0, Math.max(ceil, hdrTop), 'alt'],   /* 위 여백이 없으면 모니터 오른쪽 위 옆 */
      ['cyl', Math.min(84, ringS * .28), 40, 1, function (S, ar) { return [st.l - S * .9, st.b - S * ar * .5]; }, 0, Math.max(ceil, hdrTop), 'alt'],
      /* 아치: 넓은 화면은 모니터 오른쪽 위 모서리 위(뒤로 1/3 이하만 숨김), 좁은(1366 이하) 화면은 위 여백이 없어 받침 오른쪽 옆 바닥. 어느 쪽이든 2/3 이상 보이고 화면 안 */
      ['arch', Math.min(Math.max(160, .12 * Wv), 230, .2 * H), 110, 0, function (S, ar) { return [m.r - S * .3, m.t - S * ar * .3]; }, .67, Math.max(ceil, hdrTop)],
      ['arch', Math.min(Math.max(150, .12 * Wv), 200, .24 * H), 90, 0, function (S, ar) { return [st.r + S * .6, st.b - S * ar * .5]; }, .67, Math.max(ceil, hdrTop), 'alt'],
      ['dome', function () { return Math.min(64, (ringPut || ringS) * .24); }, 36, 1, domeAt, 0, ceil]
    ];
    T.forEach(function (t) { t.off = true; });
    var ringPut = 0;   /* 가장 작은 조각(반구)은 실제로 놓인 링의 1/4 이하 */
    plan.forEach(function (p) {
      var t = byK[p[0]]; if (!t || (p[7] && !t.off)) return;
      if (typeof p[1] === 'function') p[1] = p[1]();
      if (p[2] > p[1]) p[2] = p[1];
      var ar = (t.img.naturalHeight || +t.img.getAttribute('height')) / (t.img.naturalWidth || +t.img.getAttribute('width')) || 1;
      var best = null, bestS = 0, bestSc = 1e18;
      for (var S = p[1]; S >= p[2] - .5; S = S > p[2] ? Math.max(p[2], S * .94) : -1) {
        var c0 = p[4](S, ar), Hh = S * ar, stp = Math.max(6, S * .05);
        for (var gy = -10; gy <= 10; gy++) for (var gx = -10; gx <= 10; gx++) {
          var cx = c0[0] + gx * stp, cy = c0[1] + gy * stp;
          var a = { l: cx - S / 2, r: cx + S / 2, t: cy - Hh / 2, b: cy + Hh / 2 };
          var fl = bc && a.r > bc.l - 8 ? floor : floorL;
          if (a.l < 4 - tr.left || a.r > Wv - tr.left - 4 || a.t < p[6] || a.b > fl) continue;
          var pad = small ? 8 : 16;
          if (no.some(function (n) { return hit(a, n, pad); })) continue;
          if (shp.some(function (n) { return p[0] === 'ring' ? band(a, n, 6) : hit(a, n, 8); })) continue;
          if (p[3] && !(small && p[0] === 'ring') && scrTxt.some(function (n) { return hit(a, n, 10); })) continue;
          if (placed.some(function (q) { return !!p[3] === !!q.front && hit(a, q, 6); })) continue;   /* 앞-앞, 뒤-뒤만 서로 비킨다(앞이 뒤를 덮는 건 깊이) */
          if (!p[3] && vis(a) < p[5]) continue;
          var sc = gx * gx + gy * gy + (p[1] - S) / p[1] * 220;   /* 크게 둘수록 좋다(줄이는 건 마지막 수단) */
          soft.forEach(function (q) { sc += cover(a, q) / 40; });
          if (p[0] === 'ring' && !small) { if (a.t >= m.b) sc += 60; sc += cover(a, { l: m.l, r: m.r, t: m.t, b: m.b - 40 }) / (S * S) * 260; }   /* 링은 턱에 걸치되 화면은 덜 가린다 */
          if (sc < bestSc) { bestSc = sc; best = a; bestS = S; }
        }
      }
      if (!best) return;
      best.front = !!p[3]; placed.push(best); t.off = false;
      if (p[0] === 'ring') ringPut = bestS;
      t.el.style.left = best.l.toFixed(0) + 'px'; t.el.style.top = best.t.toFixed(0) + 'px'; t.el.style.right = 'auto'; t.el.style.bottom = 'auto'; t.el.style.width = bestS.toFixed(0) + 'px';
      t.el.classList.toggle('front', !!p[3]); t.el.classList.toggle('behind', !p[3]);
      var dx = (best.l + best.r) / 2 - (m.l + m.r) / 2, dy = (best.t + best.b) / 2 - (m.t + m.b) / 2, dl = Math.hypot(dx, dy) || 1;
      t.dx = dx / dl; t.dy = dy / dl;
    });
    /* 53-2 손으로 정한 자리(site-hero-edit.js의 W.heroLayout): 화면 폭에 가장 가까운 칸의 값이 자동 배치를 덮는다.
       값은 모니터 베젤 기준(왼쪽 위 = 0,0, 단위 = 베젤 폭): x·y = 조각 중심, s = 폭, r = 각도, front = 모니터 앞, hide = 숨김 */
    var L = W.heroLayout && W.heroLayout.pick ? W.heroLayout.pick() : null;
    T.forEach(function (t) { t.r0 = 0; });
    if (L) Object.keys(L).forEach(function (k) {
      var t = byK[k], v = L[k]; if (!t || !v) return;
      if (v.hide) { t.off = true; return; }
      var ar = (t.img.naturalHeight || +t.img.getAttribute('height')) / (t.img.naturalWidth || +t.img.getAttribute('width')) || 1;
      var S = v.s * mw, cx = m.l + v.x * mw, cy = m.t + v.y * mw;
      t.el.style.left = (cx - S / 2).toFixed(0) + 'px'; t.el.style.top = (cy - S * ar / 2).toFixed(0) + 'px'; t.el.style.right = 'auto'; t.el.style.bottom = 'auto'; t.el.style.width = S.toFixed(0) + 'px';
      t.el.classList.toggle('front', !!v.front); t.el.classList.toggle('behind', !v.front);
      t.r0 = +v.r || 0; t.off = false;
    });
    W.heroToys.m = m;
    T.forEach(function (t) { t.el.classList.toggle('off', !!t.off); });
    toysBox.classList.add('placed');
    if (W.heroToys.onPlace) W.heroToys.onPlace();
  }

  /* v3.5 3·8: 넓은 화면의 모니터는 티커와 절대 겹치지 않는다. 히어로 동안은 페이지와 함께 올라가 화면 위로 나가고(받침 발은 늘 티커 위),
     다 나간 뒤 화면 아래에서 Tools 무대로 들어와 고정 자리에 앉는다(티커는 그때 이미 화면 위). 짧은 화면은 위 여백을 만들려고 히어로에서만 조금 내려 둔다 */
  var hdrEl = $('hdr'), duoGridEl = $('duoGrid'), mon = { on: false, sh: 0, t: 0, b: 0, pin: 1e9, cur: 0 }, lnTop = [], pillB = 66;
  /* v3.6 53-3: 모니터는 하나. 히어로에서 Tools 무대까지 화면을 떠나지 않고, 히어로 자리(sh만큼 아래)에서 무대 자리로 부드럽게 옮겨 앉는다.
     티커 띠·히어로 종이는 모니터 밑으로 지나간다(site-v36.css) */
  function monOff(y) {
    if (!mon.on) return 0;
    return mon.sh * (1 - sstep(0, Math.max(1, mon.pin), y));
  }
  function monApply() {
    var y = window.scrollY || 0, o = Math.round(monOff(y));
    html.classList.toggle('mon-up', mon.on && y > 0 && y < mon.pin);
    if (o !== mon.cur) { mon.cur = o; duoGridEl.style.translate = o ? '0 ' + o + 'px' : ''; }
    /* v3.6 55-1: 옮겨 앉는 동안 모니터가 살짝 돌고 기울고 물러났다 돌아온다(정적으로 따라 내려오면 버그처럼 보여서). 조각이 사라진 뒤에 시작 */
    /* v3.7: 3D 모델이 떠 있으면 이 기울기는 모델이 직접(한 바퀴 돌며) 그린다(site-monitor3d.js) */
    var bump = mon.on && !reduce && !(W.mon3d && W.mon3d.ready) ? Math.sin(Math.PI * sstep(.5 * innerHeight, Math.max(.5 * innerHeight + 1, mon.pin), y)) : 0;
    if (Math.abs(bump - (mon.bump || 0)) > .002 || (!bump && mon.bump)) {
      mon.bump = bump;
      duoGridEl.style.transform = bump > .002 ? 'perspective(1600px) rotateY(' + (-14 * bump).toFixed(2) + 'deg) rotateX(' + (5 * bump).toFixed(2) + 'deg) rotateZ(' + (-2.5 * bump).toFixed(2) + 'deg) scale(' + (1 - .1 * bump).toFixed(3) + ')' : '';
    }
  }
  window.addEventListener('scroll', monApply, { passive: true });
  function measureFixed() {
    var y = window.scrollY || 0, pn = $('hdrNav');
    lnTop = lines.map(function (l) { return l.getBoundingClientRect().top + y; });
    pillB = (pn && innerWidth >= 768 ? pn.getBoundingClientRect().bottom : 58) + 8;
    mon.on = html.classList.contains('duo-on') && !!duoGridEl;
    if (duoGridEl) { duoGridEl.style.translate = duoGridEl.style.transform = ''; } mon.cur = 0; mon.bump = 0;
    if (mon.on) {
      var sc = document.querySelector('.duo-grid .scene'), bz = $('bezel'), tk = pin.querySelector('.ticker'), cp = document.querySelector('.duo-grid .stage-cap'), tl = $('tlPin');
      var r = sc.getBoundingClientRect(), b = bz.getBoundingClientRect(), k0 = document.querySelector('.duo-stick').getBoundingClientRect().top;
      mon.t = r.top - k0 - 30; mon.b = r.bottom - k0 + 20;   /* 위 '눌러서 써 보기' 알약·아래 받침 그림자까지 */
      var hdrH = parseFloat(getComputedStyle(html).getPropertyValue('--hdr')) || 64;
      var tkTop = tk ? tk.getBoundingClientRect().top + y : 1e9, low = Math.max(r.bottom, cp ? cp.getBoundingClientRect().bottom : 0) - k0;
      /* 모니터 윗변이 헤더 아래 86px보다 높으면(1280×720 등) 원기둥·아치가 설 자리만큼 내린다. 캡션은 티커 위 16px까지 */
      /* v3.7: 3D 모델은 본체가 낮아(16:9, 턱 없음) 상자를 rig 안에서 내려 둔다(받침 발은 예전 자리). 그 몫은 빼고 잰다 → v3.6과 같은 구도 */
      var rgEl = sc.querySelector('.rig'), rgOff = rgEl ? rgEl.offsetTop : 0;
      mon.sh = Math.max(0, Math.min(Math.round(hdrH + 86 - (b.top - rgOff - k0)), Math.round(tkTop - 16 - low)));
      mon.pin = tl ? tl.getBoundingClientRect().top + y : 1e9;
      monApply();
    }
  }
  function layout() {
    stageH = Math.max(1, stage.offsetHeight);
    measureFixed();
    if (document.fonts && document.fonts.status !== 'loaded') { placeToys(); return; }   /* 글꼴 전에도 자리를 잡아 오른쪽 위가 비지 않게(글꼴이 오면 다시) */
    fixWidths(); grid(); measureTicker(); placeToys();
  }
  var rT = 0;
  window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(layout, 120); });
  stageH = Math.max(1, stage.offsetHeight);
  grid();
  requestAnimationFrame(layout);
  if (document.fonts) document.fonts.ready.then(function () { layout(); wake(); }); else { layout(); }
  setTimeout(layout, 1500);   /* 폰트가 늦게 와도 한 번 더 */
  wake();

  /* ---------- 일하는 방식: 지나간 단계에 점이 켜지고 선이 차오른다 ---------- */
  var steps = [].slice.call(document.querySelectorAll('.m-step')), mLine = $('mLine'), mBox = $('mSteps');
  if (steps.length && mBox) {
    /* 성능: 스크롤 이벤트에서 바로 rect를 읽지 않고(앞 핸들러가 쓴 직후라 강제 레이아웃) 프레임 읽기 단계에서 한 번 읽고 쓰기 단계에서 쓴다 */
    var scQ = false;
    var onSc = function () {
      scQ = false;
      var mid = innerHeight * .5, on = steps.map(function (s) { return s.getBoundingClientRect().top < mid; }), r = mLine ? mBox.getBoundingClientRect() : null;
      W.frame.write(function () {
        steps.forEach(function (s, i) { s.classList.toggle('on', on[i]); });
        if (r) mLine.style.setProperty('--p', Math.max(0, Math.min(1, (mid - r.top) / r.height)).toFixed(3));
      });
    };
    window.addEventListener('scroll', function () { if (!scQ) { scQ = true; W.frame.read(onSc); } }, { passive: true }); W.frame.read(onSc);
  }

  /* ---------- G 키: 12열 격자 보기 ---------- */
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'g' || e.key === 'G') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || '')) && !e.target.isContentEditable && !html.classList.contains('in-world')) document.body.classList.toggle('show-grid');
  });
})();
