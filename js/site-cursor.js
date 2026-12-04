/* 커서 인터랙션 (DESIGN V11). (pointer:fine)에서만.
   - [data-cursor](모니터 화면·디자인 이미지·스킬 카드)에서만 포인터 오른쪽 아래 22px에 알약 라벨. 점은 그리지 않는다(OS 커서와 둘이 되지 않게).
     스크롤만 해서 포인터 아래가 바뀌어도 elementFromPoint로 다시 판정하고, 타깃이 없으면 바로 숨긴다.
   - 자석 버튼(.magnetic): 반경 80px 안에서 최대 8px 끌림, 글자는 절반
   - 카드 들림([data-lift]): 160px 안이면 거리 비례로 최대 6px 위로, 바로 위면 ±4° 기울기
   포인터 좌표는 pointermove에서 저장만 하고 rAF 하나에서 그린다. 터치에서는 아무것도 하지 않는다(정보는 버튼 글자·aria-label에 이미 있다). */
'use strict';
(function () {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches || W.reduce) return;
  var html = document.documentElement;
  var cur = document.getElementById('cursor');
  if (!cur) return;
  html.classList.add('has-cursor');
  var lab = cur.querySelector('span');
  cur.style.transform = 'translate(-100px,-100px)';
  var mx = -100, my = -100, px = -100, py = -100, lastLab = '', target = null, running = false;
  var mags = [], lifts = [];
  function collect() {
    mags = [].slice.call(document.querySelectorAll('.magnetic')).map(function (el) {
      var inner = el.querySelector('.mg-in');
      if (!inner && el.classList.contains('btn')) {
        /* 글자를 감싸 절반만 따라오게 한다 */
        inner = document.createElement('span'); inner.className = 'mg-in';
        while (el.firstChild) inner.appendChild(el.firstChild);
        el.appendChild(inner);
      }
      return { el: el, inner: inner, x: 0, y: 0 };
    });
    lifts = [].slice.call(document.querySelectorAll('[data-lift]')).map(function (el) { return { el: el, y: 0, rx: 0, ry: 0 }; });
  }
  collect();
  document.addEventListener('design:ready', collect);

  /* 성능(2026-12-04): 한 프레임을 W.frame.read(포인터 아래 판정·위치 읽기)와 W.frame.write(스타일 쓰기)로 나눈다.
     이벤트 핸들러는 값만 저장하고 프레임을 부른다. elementFromPoint는 프레임당 한 번, 읽기 단계에서만 부른다. */
  function wake() { if (!running) { running = true; W.frame.read(frame); } }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY; target = e.target; wake();
  }, { passive: true });
  document.addEventListener('pointerleave', function () { mx = my = -100; target = null; wake(); });
  /* 라벨 달린 요소를 떠나면(창 밖 포함) 바로 다시 판정 */
  document.addEventListener('pointerout', function (e) { if (!e.relatedTarget) { mx = my = -100; target = null; } wake(); }, true);
  /* 스크롤하면 포인터 아래 요소가 바뀐다: 다음 프레임의 읽기 단계에서 다시 고른다(frame이 매번 elementFromPoint로 판정) */
  window.addEventListener('scroll', function () { if (mx > -50) wake(); }, { passive: true });

  var magTf = [], liftTf = [];
  function frame() {
    var busy = false, i;
    /* ---- 읽기 단계: 레이아웃을 읽고 값만 계산한다 ---- */
    /* 라벨은 포인터에 바로 붙는다(늦게 따라오면 OS 커서와 겹친다) */
    px = mx; py = my;
    var curTf = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)';
    /* 라벨 */
    /* 포인터 아래를 매 프레임 다시 본다: 요소가 움직여 빠져나가도, 화면 밖으로 밀려나도 라벨이 남지 않게 */
    var under = mx > -50 ? document.elementFromPoint(mx, my) : null;
    var t = under && under.closest ? under.closest('[data-cursor]') : null;
    var vh = innerHeight;
    if (t) { var tr = t.getBoundingClientRect(); if (tr.bottom <= 0 || tr.top >= vh || mx < tr.left || mx > tr.right || my < tr.top || my > tr.bottom) t = null; }
    var l = t && !html.classList.contains('entering') ? t.getAttribute('data-cursor') : '';
    /* 자석 */
    var open = W.stage && W.stage.open;
    magTf.length = mags.length;
    for (i = 0; i < mags.length; i++) {
      var m = mags[i], tx = 0, ty = 0;
      if (!open && mx > -50) {
        var r = m.el.getBoundingClientRect();
        if (r.width && r.bottom > 0 && r.top < vh) {
          var cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = mx - cx, dy = my - cy;
          var reach = Math.max(r.width, r.height) / 2 + 80, d = Math.hypot(dx, dy);
          if (d < reach) { var k = (1 - d / reach); tx = Math.max(-8, Math.min(8, dx * .35 * k)); ty = Math.max(-8, Math.min(8, dy * .35 * k)); }
        }
      }
      m.x += (tx - m.x) * .18; m.y += (ty - m.y) * .18;
      if (Math.abs(tx - m.x) + Math.abs(ty - m.y) > .05) busy = true;
      var tf = Math.abs(m.x) + Math.abs(m.y) < .05 ? '' : 'translate(' + m.x.toFixed(2) + 'px,' + m.y.toFixed(2) + 'px)';
      magTf[i] = [tf, tf ? 'translate(' + (m.x * .5).toFixed(2) + 'px,' + (m.y * .5).toFixed(2) + 'px)' : ''];
    }
    /* 카드 들림 */
    liftTf.length = lifts.length;
    for (i = 0; i < lifts.length; i++) {
      var c = lifts[i], ly = 0, rx = 0, ry = 0;
      if (mx > -50) {
        var cr = c.el.getBoundingClientRect();
        if (cr.bottom > -200 && cr.top < vh + 200) {
          var nx = Math.max(cr.left, Math.min(mx, cr.right)), ny = Math.max(cr.top, Math.min(my, cr.bottom));
          var cd = Math.hypot(mx - nx, my - ny);
          if (cd < 160) ly = -6 * (1 - cd / 160);
          if (cd === 0) { ry = ((mx - cr.left) / cr.width - .5) * 8; rx = -((my - cr.top) / cr.height - .5) * 8; }
        }
      }
      c.y += (ly - c.y) * .15; c.rx += (rx - c.rx) * .15; c.ry += (ry - c.ry) * .15;
      if (Math.abs(ly - c.y) + Math.abs(rx - c.rx) + Math.abs(ry - c.ry) > .02) busy = true;
      liftTf[i] = Math.abs(c.y) + Math.abs(c.rx) + Math.abs(c.ry) < .02 ? '' : 'perspective(900px) translateY(' + c.y.toFixed(2) + 'px) rotateX(' + c.rx.toFixed(2) + 'deg) rotateY(' + c.ry.toFixed(2) + 'deg)';
    }
    var ms = mags, ls = lifts;
    /* ---- 쓰기 단계: 같은 프레임에서 모아 쓴다 ---- */
    W.frame.write(function () {
      cur.style.transform = curTf;
      if (l !== lastLab) { lastLab = l; cur.classList.toggle('label', !!l); if (l) lab.textContent = l; }
      for (var j = 0; j < ms.length && j < magTf.length; j++) {
        var mm = ms[j], a = magTf[j];
        if (mm.el.style.transform !== a[0]) mm.el.style.transform = a[0];
        if (mm.inner && mm.inner.style.transform !== a[1]) mm.inner.style.transform = a[1];
      }
      for (j = 0; j < ls.length && j < liftTf.length; j++) {
        var cc = ls[j];
        if (cc.el.style.transform !== liftTf[j]) { cc.el.style.transform = liftTf[j]; cc.el.classList.toggle('lifted', cc.y < -1); }
      }
    });
    if (busy) W.frame.read(frame); else running = false;
  }
})();
