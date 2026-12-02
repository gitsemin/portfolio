/* 히어로: 유리 오브젝트(커서 시차, 스크롤 회전)와 헤드라인 위 디자인 툴 오버레이(선택 상자, 커서 라벨, 측정선). */
'use strict';
(function () {
  var wrap = document.getElementById('h1Wrap'), ov = document.getElementById('dtOv'), h1 = document.getElementById('heroTitle');
  if (!wrap || !ov || !h1) return;
  var sel = ov.querySelector('.dt-sel'), cur = ov.querySelector('.dt-cur');
  var still = W.reduce || !window.gsap;

  /* '직접' 낱말 상자: 어절로 쪼개진 뒤면 .wm, 아니면 글자 범위 */
  function wordBox() {
    var wms = h1.querySelectorAll('.wm');
    for (var i = 0; i < wms.length; i++) {
      if (wms[i].textContent.trim() === '직접') return { x: wms[i].offsetLeft, y: wms[i].offsetTop, w: wms[i].offsetWidth, h: wms[i].offsetHeight };
    }
    var it = document.createNodeIterator(h1, NodeFilter.SHOW_TEXT), n;
    while ((n = it.nextNode())) {
      var k = n.nodeValue.indexOf('직접');
      if (k < 0) continue;
      var r = document.createRange(); r.setStart(n, k); r.setEnd(n, k + 2);
      var b = r.getBoundingClientRect(), hb = h1.getBoundingClientRect();
      return { x: b.left - hb.left, y: b.top - hb.top, w: b.width, h: b.height };
    }
    return null;
  }
  function place() {
    var b = wordBox();
    if (!b || !b.w) return;
    var px = 6, py = 2;
    sel.style.left = (b.x - px) + 'px'; sel.style.top = (b.y + py) + 'px';
    sel.style.width = (b.w + px * 2) + 'px'; sel.style.height = (b.h - py * 2) + 'px';
    cur.style.setProperty('--cx', (b.x + b.w + px - 3) + 'px');
    cur.style.setProperty('--cy', (b.y + b.h * .42) + 'px');
  }
  function reveal() { place(); requestAnimationFrame(function () { ov.classList.add('in'); }); }

  if (still) reveal();
  else {
    document.addEventListener('hero:words', reveal, { once: true });
    setTimeout(function () { if (!ov.classList.contains('in')) reveal(); }, 4000);
  }
  if (document.fonts) document.fonts.ready.then(place);
  var rt = 0;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(place, 120); });

  /* 유리: 커서 시차 ±12px (CSS translate, 전환으로 부드럽게) */
  var gs = [].slice.call(document.querySelectorAll('.hero .g'));
  var depth = { 'g-star': 1, 'g-pill': -.7, 'g-spheres': .8, 'g-cursor': -1 };
  if (!W.reduce && matchMedia('(pointer:fine)').matches) {
    var hero = document.getElementById('hero'), raf = 0, ex = 0, ey = 0;
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || W.stage && W.stage.open) return;
      ex = (e.clientX / innerWidth - .5) * 2; ey = (e.clientY / innerHeight - .5) * 2;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        if (hero.getBoundingClientRect().bottom < 0) return;
        gs.forEach(function (g) {
          var d = depth[g.classList[1]] || 1;
          g.style.translate = (ex * 12 * d).toFixed(1) + 'px ' + (ey * 12 * d).toFixed(1) + 'px';
        });
      });
    }, { passive: true });
  }

  /* 스크롤에 따라 회전·크기 (GSAP 있을 때만) */
  if (!still && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    var spin = { 'g-star': [38, 1.18], 'g-pill': [-22, .9], 'g-spheres': [28, 1.1], 'g-cursor': [-14, 1.12] };
    gs.forEach(function (g) {
      var v = spin[g.classList[1]] || [20, 1];
      gsap.to(g, { rotation: v[0], scale: v[1], ease: 'none', scrollTrigger: { trigger: '#stage', start: 'top top', end: '+=60%', scrub: .6 } });
    });
    gsap.from('.hero .g img', { opacity: 0, duration: 1.2, stagger: .1, ease: 'power2.out', delay: .5 });
  }
})();
