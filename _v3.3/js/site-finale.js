/* 피날레 (BRIEF 50) + 그 밖에 목록(BRIEF 33의 "노잼 표" 탈출).
   - 피날레: 외곽선 대형 글자 위에 채운 글자를 커서 중심 원형 마스크로만 보여 준다(스포트라이트). 커서가 쉬면(터치 포함) 빛이 천천히 떠돈다.
     조각 오브제 다섯은 커서 반대쪽으로 시차 이동, 스크롤에 따라 회전. 모션 줄이기면 빛·오브제 모두 고정.
   - 그 밖에: 행에 올리면 이름이 커지고, 그 행의 한 줄 설명 카드가 커서를 느리게(lerp) 따라온다. 터치는 눌러서 펼친다. */
'use strict';
(function () {
  var reduce = W.reduce, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ---------- 피날레 ---------- */
  var fin = document.getElementById('finale'), lit = document.getElementById('finLit');
  if (fin && lit) {
    var toys = [].slice.call(fin.querySelectorAll('.fin-toy')).map(function (el, i) { return { el: el, d: parseFloat(el.getAttribute('data-d')) || .5, ph: i * 1.3 }; });
    var tx = .5, ty = .45, x = .5, y = .45, mx = .5, my = .5, cmx = .5, cmy = .5, active = 0, vis = false, run = false, t0 = performance.now();
    var setSpot = function (px, py) { lit.style.setProperty('--mx', (px * 100).toFixed(2) + '%'); lit.style.setProperty('--my', (py * 100).toFixed(2) + '%'); };
    setSpot(x, y);
    if (!reduce) {
      var go = function () { if (!run && vis && !document.hidden) { run = true; requestAnimationFrame(frame); } };
      var frame = function (now) {
        if (!vis || document.hidden) { run = false; return; }
        var t = (now - t0) / 1000;
        if (now - active > 2200) { tx = .5 + Math.sin(t * .45) * .38; ty = .5 + Math.sin(t * .7 + 1) * .32; }   /* 쉬면 빛이 떠돈다 */
        x += (tx - x) * .12; y += (ty - y) * .12; setSpot(x, y);
        cmx += (mx - cmx) * .07; cmy += (my - cmy) * .07;
        var fr = fin.getBoundingClientRect(), p = (innerHeight - fr.top) / (innerHeight + fr.height);   /* 0..1 스크롤 진행 */
        toys.forEach(function (o) {
          var ox = (.5 - cmx) * 90 * o.d, oy = (.5 - cmy) * 70 * o.d + Math.sin(t * 1.4 + o.ph) * 7;
          o.el.style.transform = 'translate3d(' + ox.toFixed(1) + 'px,' + oy.toFixed(1) + 'px,0) rotate(' + ((p - .5) * 70 * o.d).toFixed(2) + 'deg)';
        });
        requestAnimationFrame(frame);
      };
      fin.addEventListener('pointermove', function (e) {
        var r = lit.getBoundingClientRect(), fr = fin.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height;
        mx = (e.clientX - fr.left) / fr.width; my = (e.clientY - fr.top) / fr.height;
        active = performance.now(); go();
      }, { passive: true });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) fin.classList.add('in'); go(); }, { threshold: .05 }).observe(fin);
      else { vis = true; fin.classList.add('in'); go(); }
      document.addEventListener('visibilitychange', go);
    } else fin.classList.add('in');
  }

  /* ---------- 그 밖에: 커지는 이름 + 따라오는 설명 카드 ---------- */
  var list = document.querySelector('.idx-list');
  if (!list) return;
  var rows = [].slice.call(list.querySelectorAll('.idx-row'));
  rows.forEach(function (r, i) { r.style.setProperty('--n', '"' + String(i + 1).padStart(2, '0') + '"'); });
  if (fine) {
    var card = document.createElement('div');
    card.className = 'idx-peek'; card.setAttribute('aria-hidden', 'true');
    card.innerHTML = '<span class="ip-no"></span><b class="ip-nm"></b><p class="ip-ln"></p><span class="ip-st"></span>';
    document.body.appendChild(card);
    var no = card.querySelector('.ip-no'), nm = card.querySelector('.ip-nm'), ln = card.querySelector('.ip-ln'), stt = card.querySelector('.ip-st');
    var px = 0, py = 0, qx = 0, qy = 0, on = null, loop = false, rot = 0;
    var step = function () {
      var nx = reduce ? qx : px + (qx - px) * .16, ny = reduce ? qy : py + (qy - py) * .16;
      rot += ((nx - px) * .35 - rot) * .2; px = nx; py = ny;
      card.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0) rotate(' + Math.max(-8, Math.min(8, rot)).toFixed(2) + 'deg)';
      if (on || Math.abs(qx - px) + Math.abs(qy - py) > .5) requestAnimationFrame(step); else loop = false;
    };
    var aim = function (e) {
      var w = card.offsetWidth || 320, h = card.offsetHeight || 160, il = on && on.querySelector('.i-line');
      /* 커진 이름을 가리지 않게: 설명 칸(가려진 자리)보다 왼쪽으로는 오지 않는다 */
      qx = Math.max(e.clientX + 28, il ? il.getBoundingClientRect().left : 0); qy = e.clientY - h / 2;
      if (qx + w > innerWidth - 12) qx = e.clientX - 28 - w;
      qy = Math.max(12, Math.min(innerHeight - h - 12, qy));
    };
    var off = function () { on = null; card.classList.remove('on'); list.classList.remove('peeking'); };
    rows.forEach(function (r, i) {
      r.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse') return;
        on = r; list.classList.add('peeking');
        no.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(rows.length).padStart(2, '0');
        nm.textContent = r.querySelector('.i-name').textContent;
        ln.textContent = r.querySelector('.i-line').textContent;
        stt.textContent = r.querySelector('.i-st').textContent.trim();
        card.classList.toggle('demo', r.tagName === 'A');
        aim(e);
        if (!card.classList.contains('on')) { px = qx; py = qy; }
        card.classList.add('on');
        if (!loop) { loop = true; requestAnimationFrame(step); }
      });
      r.addEventListener('pointermove', function (e) { if (on === r) aim(e); });
      r.addEventListener('pointerleave', function () { if (on === r) off(); });
    });
    window.addEventListener('scroll', function () { if (on) off(); }, { passive: true });
  } else {
    /* 터치: 링크가 아닌 행은 눌러서 펼친다(링크 행은 그대로 열린다) */
    rows.forEach(function (r) {
      if (r.tagName === 'A') return;
      r.setAttribute('tabindex', '0');
      r.addEventListener('click', function () {
        var was = r.classList.contains('open');
        rows.forEach(function (o) { o.classList.remove('open'); });
        if (!was) r.classList.add('open');
      });
    });
  }
})();
