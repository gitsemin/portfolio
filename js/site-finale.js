/* 피날레 (BRIEF 50, V34 A-50) + 그 밖에 카드 줄(V34 B-17).
   - 피날레: 외곽선 대형 글자 위에 채운 글자를 커서 중심 원형 마스크로만 보여 준다(스포트라이트). 빛은 마우스만 따라간다(v3.6).
     조각 오브제 다섯은 커서 반대쪽으로 시차 이동, 스크롤에 따라 회전. 모션 줄이기면 빛·오브제 모두 고정.
   - 그 밖에: 행에 올리면 이름이 커지고, 그 행의 한 줄 설명 카드가 커서를 느리게(lerp) 따라온다. 터치는 눌러서 펼친다. */
'use strict';
(function () {
  var reduce = W.reduce, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ---------- 피날레 (V34 A-50) ----------
     첫 화면: "짜잔."이 들어오는 동안 1.6배 → 1배로 내려앉고(--ts), 다 내려앉을 즈음 조각 다섯이 화면 밖에서 날아와 글자 둘레에 스프링으로 착지.
     둘째: 외곽선 문장 위 주황 채움을 커서 둘레 원으로만 보여 준다. 빛은 마우스만 따라간다(v3.6 53-19). 모션 줄이기면 모두 제자리 */
  var fin = document.getElementById('finale'), lit = document.getElementById('finLit'), finA = document.getElementById('finA'), tada = document.getElementById('finTada');
  if (fin && lit) {
    var toys = [].slice.call(fin.querySelectorAll('.fin-toy')).map(function (el, i) {
      var f = (el.getAttribute('data-from') || '0,0').split(',').map(Number);
      return { el: el, d: parseFloat(el.getAttribute('data-d')) || .5, ph: i * 1.3, fx: f[0], fy: f[1], x: f[0], y: f[1], vx: 0, vy: 0, r: 0, delay: i * .07 };
    });
    var tx = -999, ty = -999, x = -999, y = -999, cmx = .5, cmy = .5, mx = .5, my = .5, active = 0, vis = false, run = false, t0 = performance.now(), last = 0, hasMouse = false;
    var setSpot = function (px, py) { lit.style.setProperty('--mx', px.toFixed(0) + 'px'); lit.style.setProperty('--my', py.toFixed(0) + 'px'); };
    if (reduce) { if (tada) tada.style.setProperty('--ts', '1'); toys.forEach(function (o) { o.x = o.y = 0; }); fin.classList.add('in'); }
    else {
      /* 성능(2026-12-04): 매 프레임을 W.frame 읽기 단계에서 돌린다. 위치(구역·문장 rect)를 먼저 다 읽고, 스타일 쓰기는 같은 프레임의 쓰기 단계로 모은다.
         조각 transform과 --ts는 문장(lit)의 레이아웃에 영향이 없어 읽는 순서를 앞당겨도 값이 같다 */
      var go = function () { if (!run && vis && !document.hidden) { run = true; last = 0; W.frame.read(frame); } };
      var frame = function (now) {
        if (!vis || document.hidden) { run = false; return; }
        var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now;
        var t = (now - t0) / 1000, vh = innerHeight, vw = innerWidth / 100;
        /* 1. 짜잔: 구역 윗변이 화면 아래 → 위로 오는 동안 q 0→1 */
        var ar = finA ? finA.getBoundingClientRect() : fin.getBoundingClientRect();
        var lr = lit.getBoundingClientRect();
        /* v3.5 17: 구역이 화면 맨 위에 붙은 순간(고정 시작)이 1.6배, 고정된 채 45vh 내려가는 동안 1배로 내려앉는다. 다 내려앉을 즈음 조각이 착지 */
        var q = Math.max(0, Math.min(1, -ar.top / (vh * .45)));
        var k = 1 - Math.pow(1 - q, 3);
        var ts = (1.6 - .6 * k).toFixed(4);
        var land = q > .7;
        var tf = toys.map(function (o) {
          var gx = land ? 0 : o.fx * vw, gy = land ? 0 : o.fy * vh / 100;
          if (land && q < .7 + o.delay) { gx = o.fx * vw; gy = o.fy * vh / 100; }
          o.vx += (170 * (gx - o.x) - 13 * o.vx) * dt; o.vy += (170 * (gy - o.y) - 13 * o.vy) * dt;   /* 스프링(살짝 튄다) */
          o.x += o.vx * dt; o.y += o.vy * dt;
          var ox = (.5 - cmx) * 60 * o.d, oy = (.5 - cmy) * 46 * o.d + Math.sin(t * 1.4 + o.ph) * 6;
          o.r += ((land ? Math.sin(t * .8 + o.ph) * 6 : o.fx * .6) - o.r) * .08;
          return 'translate3d(' + (o.x + ox).toFixed(1) + 'px,' + (o.y + oy).toFixed(1) + 'px,0) rotate(' + o.r.toFixed(2) + 'deg)';
        });
        /* 2. 스포트라이트 (v3.6 53-19): 혼자 떠도는 움직임은 없다. 마우스 자리만 따라간다.
           스크롤해도(마우스는 가만있어도) 마지막 마우스 자리를 매 프레임 문장 좌표로 다시 재서 바로 따라온다 */
        if (hasMouse) { tx = cx - lr.left; ty = cy - lr.top; } else { tx = ty = -999; }
        if (x < -900 || tx < -900) { x = tx; y = ty; }
        x += (tx - x) * .3; y += (ty - y) * .3;
        var sx = x, sy = y;
        cmx += (mx - cmx) * .07; cmy += (my - cmy) * .07;
        W.frame.write(function () {
          if (tada) tada.style.setProperty('--ts', ts);
          toys.forEach(function (o, i) { o.el.style.transform = tf[i]; });
          setSpot(sx, sy);
        });
        W.frame.read(frame);
      };
      var cx = -1, cy = -1;
      window.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        cx = e.clientX; cy = e.clientY;
        mx = e.clientX / innerWidth; my = e.clientY / innerHeight;
        hasMouse = true; active = performance.now(); if (vis) go();
      }, { passive: true });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) fin.classList.add('in'); go(); }, { threshold: 0 }).observe(fin);
      else { vis = true; fin.classList.add('in'); go(); }
      document.addEventListener('visibilitychange', go);
      /* 첫 그림: 조각은 화면 밖에서 대기 */
      toys.forEach(function (o) { o.x = o.fx * innerWidth / 100; o.y = o.fy * innerHeight / 100; o.el.style.transform = 'translate3d(' + o.x + 'px,' + o.y + 'px,0)'; });
    }
  }

  /* ---------- 그 밖에 (V34 B-17): 가로로 끌리는 큰 카드 줄 ----------
     데스크톱: 커서를 양 끝에 두면 그쪽으로 계속 흐르고(v3.6), 끌면 넘어가며 놓으면 관성으로 미끄러진다. 끈 뒤에는 링크가 열리지 않는다.
     데모 카드 둘은 처음 올리거나(터치는 화면에 들어오면) 실제 데모를 iframe 썸네일로 띄운다. 좁은 화면은 기본 가로 스크롤 + 스냅 */
  var rail = document.getElementById('abRail'), track = document.getElementById('abTrack');
  if (!rail || !track) return;
  function mountDemo(card) {
    var sh = card.querySelector('.ab-shot[data-demo]');
    if (!sh || sh.querySelector('iframe')) return;
    var f = document.createElement('iframe');
    f.src = sh.getAttribute('data-demo'); f.setAttribute('loading', 'lazy'); f.setAttribute('tabindex', '-1'); f.setAttribute('title', '데모 미리보기');
    f.setAttribute('scrolling', 'no');
    f.addEventListener('load', function () { sh.classList.add('live'); }, { once: true });   /* 데모가 다 뜬 뒤에만 포스터 위로 */
    sh.appendChild(f);
  }
  [].forEach.call(track.querySelectorAll('.ab-demo'), function (c) {
    /* 올려 두면(250ms) 띄운다: 스크롤하다 커서가 스치기만 해서는 iframe을 만들지 않는다 */
    var dw = 0;
    c.addEventListener('pointerenter', function () { clearTimeout(dw); dw = setTimeout(function () { mountDemo(c); }, 250); });
    c.addEventListener('pointerleave', function () { clearTimeout(dw); });
    c.addEventListener('pointerdown', function () { mountDemo(c); });
    c.addEventListener('focusin', function () { mountDemo(c); });
  });
  var desk = matchMedia('(min-width:768px) and (hover:hover) and (pointer:fine)');
  /* v3.5 8: 터치에서는 실제 캡처 포스터 + '▶ 데모' 배지. iframe은 올리거나 누를 때만 */
  if (!desk.matches) return;
  rail.classList.add('ab-drag');
  var pos = 0, vel = 0, par = 0, parT = 0, drag = null, moved = false, loopOn = false, edge = 0;
  function minPos() { return Math.min(0, rail.clientWidth - track.scrollWidth); }
  function render() { track.style.transform = 'translate3d(' + (pos + par).toFixed(1) + 'px,0,0)'; }
  function tick() {
    /* v3.6 53-17: 커서를 양 끝(18%)에 두면 그쪽으로 계속 흐른다. 끝에 깊이 댈수록 빠르게(최대 9px/프레임), 줄 끝에서 멈춘다 */
    if (!drag && edge) { pos -= (edge > 0 ? 1 : -1) * Math.pow(Math.abs(edge), 1.4) * 9; pos = Math.max(minPos(), Math.min(0, pos)); }
    if (!drag) {
      pos += vel; vel *= .93;
      var lo = minPos();
      if (pos > 0) { pos += (0 - pos) * .18; vel *= .5; } else if (pos < lo) { pos += (lo - pos) * .18; vel *= .5; }
    }
    par += (parT - par) * (reduce ? 1 : .08);
    render();
    var flow = edge > 0 ? pos > minPos() + .5 : edge < 0 ? pos < -.5 : false;
    if (drag || flow || Math.abs(vel) > .05 || Math.abs(parT - par) > .3 || pos > .5 || pos < minPos() - .5) requestAnimationFrame(tick); else loopOn = false;
  }
  function go2() { if (!loopOn) { loopOn = true; requestAnimationFrame(tick); } }
  rail.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var r = rail.getBoundingClientRect();
    var fx = (e.clientX - r.left) / r.width;
    edge = drag ? 0 : fx > .82 ? Math.min(1, (fx - .82) / .18) : fx < .18 ? -Math.min(1, (.18 - fx) / .18) : 0;
    if (drag) {
      var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 5) moved = true;
      var lo = minPos(), np = drag.p + dx;
      pos = np > 0 ? np * .35 : np < lo ? lo + (np - lo) * .35 : np;   /* 끝에서는 고무줄 */
      vel = (e.clientX - drag.lx) * .9; drag.lx = e.clientX;
    }
    go2();
  });
  rail.addEventListener('pointerleave', function () { edge = 0; parT = 0; go2(); });
  rail.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, lx: e.clientX, p: pos }; moved = false; vel = 0;
    rail.classList.add('grabbing');
    try { rail.setPointerCapture(e.pointerId); } catch (er) {}
    go2();
  });
  function up() { if (!drag) return; drag = null; rail.classList.remove('grabbing'); go2(); }
  rail.addEventListener('pointerup', up); rail.addEventListener('pointercancel', up);
  rail.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  rail.addEventListener('dragstart', function (e) { e.preventDefault(); });
  /* 키보드: 카드에 초점이 가면 그 카드가 보이게 */
  track.addEventListener('focusin', function (e) {
    var c = e.target.closest('.ab-c'); if (!c) return;
    rail.scrollLeft = 0;
    var cl = c.offsetLeft, cw = c.offsetWidth, w = rail.clientWidth;
    if (cl + pos < 0 || cl + cw + pos > w) { pos = Math.max(minPos(), Math.min(0, -(cl - (w - cw) / 2))); vel = 0; go2(); }
  });
  window.addEventListener('resize', function () { pos = Math.max(minPos(), Math.min(0, pos)); render(); });
})();
