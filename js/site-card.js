/* 소개 (V33 4.5): 이름 세 글자가 솟고, 3D 명함은 커서를 따라 기울고 누르거나 끌어서 뒤집힌다.
   명함 디자인은 세민의 시안 02 '양면 대비'(D:/claude code/명함/시안.html): 앞면 종이 + 이름 + 로고, 뒷면 주황 그라데이션.
   연락처(전화·메일)는 넣지 않는다. 섹션에 들어올 때 rotateY(-28°) rotateX(14°)에서 제자리로 돌며 날아든다(스크롤 scrub). */
'use strict';
(function () {
  var sec = document.getElementById('about'), card = document.getElementById('bcard'), stageEl = document.getElementById('bcardStage');
  var name = sec && sec.querySelector('.about-name');
  if (!sec || !card) return;
  var reduce = W.reduce, fine = W.fine, html = document.documentElement;

  /* 이름이 아래에서 차례로 솟는다 */
  if (name && !reduce && 'IntersectionObserver' in window && name.getBoundingClientRect().top > innerHeight * .9) {
    html.classList.add('motion-ok'); name.classList.add('pre');
    var nio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { name.classList.remove('pre'); nio.disconnect(); } }, { threshold: .3 });
    nio.observe(name);
  }

  var face = 0;                 /* 0 앞, 1 뒤 */
  var a = 0, va = 0;            /* 뒤집기 각도(스프링) */
  var tx = 0, ty = 0, rx = 0, ry = 0;   /* 기울기 */
  var drag = null, running = false, last = 0, inView = false;

  function entry() {
    if (reduce) return 0;
    var r = sec.getBoundingClientRect();
    return Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * .85)));
  }
  function render() {
    var q = entry(), ex = 14 * (1 - q), ey = -28 * (1 - q);
    var X = ex + rx, Y = a + ey + ry;
    card.style.setProperty('--rx', X.toFixed(2) + 'deg'); card.style.setProperty('--ry', Y.toFixed(2) + 'deg');
    /* 광택 띠: 기울기 반대쪽으로 지나간다 */
    card.style.setProperty('--sp', (50 - ry * 2.2).toFixed(1) + '%');
    card.style.setProperty('--sa', (rx * 2).toFixed(1) + 'deg');
    card.style.setProperty('--so', Math.min(.9, (Math.abs(rx) + Math.abs(ry)) / 18 + .15).toFixed(2));
  }
  function frame(now) {
    var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now;
    var A = face * 180;
    if (!drag) { va += (520 * (A - a) - 38 * va) * dt; a += va * dt; }   /* v3.5 11: 0.5초 안에 다 돈다 */
    rx += (tx - rx) * .1; ry += (ty - ry) * .1;
    render();
    var busy = drag || Math.abs(A - a) > .05 || Math.abs(va) > .05 || Math.abs(tx - rx) + Math.abs(ty - ry) > .05;
    if (busy) requestAnimationFrame(frame); else { running = false; if (!drag) { a = A; render(); } }
  }
  function wake() { if (!running) { running = true; last = 0; requestAnimationFrame(frame); } }
  function flip() {
    face = face ? 0 : 1;
    card.setAttribute('aria-pressed', face ? 'true' : 'false');
    W.sound.pop();
    if (reduce) { a = face * 180; render(); return; }
    wake();
  }

  /* 기울기: 섹션 안에서 포인터를 따라 ±16° / ±22° */
  if (fine && !reduce) {
    sec.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || drag) return;
      var r = stageEl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.width * 50 / 90 / 2;
      var nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (r.width * .9))), ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (r.width * .6)));
      ty = nx * 22 * (face ? -1 : 1); tx = -ny * 16;
      wake();
    });
    sec.addEventListener('pointerleave', function () { tx = ty = 0; wake(); });
  }

  /* 누르면 뒤집기, 가로로 끌면 손을 따라 돌다가 놓으면 0°/180°로 스냅 */
  card.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, a0: a, moved: false, lx: e.clientX, lt: performance.now(), v: 0 };
    card.classList.add('press');
    try { card.setPointerCapture(e.pointerId); } catch (er) {}
  });
  card.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6 && !reduce) drag.moved = true;
    if (!drag.moved) return;
    var now = performance.now();
    drag.v = (e.clientX - drag.lx) / Math.max(8, now - drag.lt) * 1000 * .5; drag.lx = e.clientX; drag.lt = now;
    a = drag.a0 + dx * .5;
    if (!fine) { tx = -8; }
    wake();
  });
  function up() {
    if (!drag) return;
    var d = drag; drag = null; card.classList.remove('press');
    if (!d.moved) { flip(); return; }
    /* 놓을 때 각도와 속도로 가까운 면을 고른다 */
    var proj = a + d.v * .25, n = Math.round(proj / 180);
    face = ((n % 2) + 2) % 2;
    a = a - (n - face) * 180;   /* 여러 바퀴 돈 각도를 가까운 쪽으로 접는다 */
    va = d.v * .6;
    card.setAttribute('aria-pressed', face ? 'true' : 'false');
    if (!fine) tx = 0;
    wake();
  }
  card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
  card.addEventListener('lostpointercapture', function () { card.classList.remove('press'); });
  card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });

  /* 스크롤로 날아드는 진입 */
  if (!reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; if (inView) render(); }).observe(sec);
    var tk = false;
    window.addEventListener('scroll', function () { if (!inView || tk) return; tk = true; requestAnimationFrame(function () { tk = false; if (!running) render(); }); }, { passive: true });
  }
  render();
})();
