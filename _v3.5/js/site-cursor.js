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

  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY; target = e.target; wake();
  }, { passive: true });
  document.addEventListener('pointerleave', function () { mx = my = -100; target = null; wake(); });
  /* 라벨 달린 요소를 떠나면(창 밖 포함) 바로 다시 판정 */
  document.addEventListener('pointerout', function (e) { if (!e.relatedTarget) { mx = my = -100; target = null; } wake(); }, true);
  /* 스크롤하면 포인터 아래 요소가 바뀐다: 그 자리에서 다시 고른다 */
  window.addEventListener('scroll', function () { if (mx > -50) { target = document.elementFromPoint(mx, my); wake(); } }, { passive: true });


  function frame() {
    var busy = false;
    /* 라벨은 포인터에 바로 붙는다(늦게 따라오면 OS 커서와 겹친다) */
    px = mx; py = my;
    cur.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)';
    /* 라벨 */
    /* 포인터 아래를 매 프레임 다시 본다: 요소가 움직여 빠져나가도, 화면 밖으로 밀려나도 라벨이 남지 않게 */
    var under = mx > -50 ? document.elementFromPoint(mx, my) : null;
    var t = under && under.closest ? under.closest('[data-cursor]') : null;
    if (t) { var tr = t.getBoundingClientRect(); if (tr.bottom <= 0 || tr.top >= innerHeight || mx < tr.left || mx > tr.right || my < tr.top || my > tr.bottom) t = null; }
    var l = t && !html.classList.contains('entering') ? t.getAttribute('data-cursor') : '';
    if (l !== lastLab) { lastLab = l; cur.classList.toggle('label', !!l); if (l) lab.textContent = l; }
    /* 자석 */
    var open = W.stage && W.stage.open;
    mags.forEach(function (m) {
      var tx = 0, ty = 0;
      if (!open && mx > -50) {
        var r = m.el.getBoundingClientRect();
        if (r.width && r.bottom > 0 && r.top < innerHeight) {
          var cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = mx - cx, dy = my - cy;
          var reach = Math.max(r.width, r.height) / 2 + 80, d = Math.hypot(dx, dy);
          if (d < reach) { var k = (1 - d / reach); tx = Math.max(-8, Math.min(8, dx * .35 * k)); ty = Math.max(-8, Math.min(8, dy * .35 * k)); }
        }
      }
      m.x += (tx - m.x) * .18; m.y += (ty - m.y) * .18;
      if (Math.abs(tx - m.x) + Math.abs(ty - m.y) > .05) busy = true;
      var tf = Math.abs(m.x) + Math.abs(m.y) < .05 ? '' : 'translate(' + m.x.toFixed(2) + 'px,' + m.y.toFixed(2) + 'px)';
      if (m.el.style.transform !== tf) m.el.style.transform = tf;
      if (m.inner) { var ti = tf ? 'translate(' + (m.x * .5).toFixed(2) + 'px,' + (m.y * .5).toFixed(2) + 'px)' : ''; if (m.inner.style.transform !== ti) m.inner.style.transform = ti; }
    });
    /* 카드 들림 */
    lifts.forEach(function (c) {
      var ty = 0, rx = 0, ry = 0;
      if (mx > -50) {
        var r = c.el.getBoundingClientRect();
        if (r.bottom > -200 && r.top < innerHeight + 200) {
          var nx = Math.max(r.left, Math.min(mx, r.right)), ny = Math.max(r.top, Math.min(my, r.bottom));
          var d = Math.hypot(mx - nx, my - ny);
          if (d < 160) ty = -6 * (1 - d / 160);
          if (d === 0) { ry = ((mx - r.left) / r.width - .5) * 8; rx = -((my - r.top) / r.height - .5) * 8; }
        }
      }
      c.y += (ty - c.y) * .15; c.rx += (rx - c.rx) * .15; c.ry += (ry - c.ry) * .15;
      if (Math.abs(ty - c.y) + Math.abs(rx - c.rx) + Math.abs(ry - c.ry) > .02) busy = true;
      var tf = Math.abs(c.y) + Math.abs(c.rx) + Math.abs(c.ry) < .02 ? '' : 'perspective(900px) translateY(' + c.y.toFixed(2) + 'px) rotateX(' + c.rx.toFixed(2) + 'deg) rotateY(' + c.ry.toFixed(2) + 'deg)';
      if (c.el.style.transform !== tf) { c.el.style.transform = tf; c.el.classList.toggle('lifted', c.y < -1); }
    });
    if (busy) requestAnimationFrame(frame); else running = false;
  }
})();
