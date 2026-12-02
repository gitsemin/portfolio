/* 히어로 (DESIGN V10, BRIEF 추가 피드백 15로 덜어 냄)
   남긴 것: 세로 그리드 선, 제목 첫 줄 끝의 커서 라벨 'Semin' 하나(페이지 커서를 5% 따라온다).
   측정선, 선택 상자, 회전 상자, 바코드, 반짝이, 유리 오브젝트, 펜툴 경로는 뺐다. */
'use strict';
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var pin = $('stagePin'), hero = $('hero'), ov = $('dtOv'), h1 = $('heroTitle'), cur = $('dtCur');
  if (!pin || !ov || !h1 || !cur) return;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* 첫 줄 '도구는' 끝, 비어 있는 오른쪽에 커서를 둔다(글자나 리드 문단을 가리지 않게) */
  var WORD = '도구는';
  function wordBox() {
    var wms = h1.querySelectorAll('.wm');
    for (var i = 0; i < wms.length; i++) {
      if (wms[i].textContent.trim() === WORD) return { x: wms[i].offsetLeft, y: wms[i].offsetTop, w: wms[i].offsetWidth, h: wms[i].offsetHeight };
    }
    var it = document.createNodeIterator(h1, NodeFilter.SHOW_TEXT), n;
    while ((n = it.nextNode())) {
      var k = n.nodeValue.indexOf(WORD);
      if (k < 0) continue;
      var r = document.createRange(); r.setStart(n, k); r.setEnd(n, k + WORD.length);
      var b = r.getBoundingClientRect(), hb = h1.getBoundingClientRect();
      return { x: b.left - hb.left, y: b.top - hb.top, w: b.width, h: b.height };
    }
    return null;
  }
  function placeOverlay() {
    var b = wordBox();
    if (!b || !b.w) return;
    cur.style.setProperty('--cx', (b.x + b.w + 14) + 'px');
    cur.style.setProperty('--cy', (b.y + b.h * .3) + 'px');
  }
  function reveal() { placeOverlay(); requestAnimationFrame(function () { ov.classList.add('in'); hero.classList.add('ov-in'); }); }
  if (W.reduce) reveal();
  else {
    document.addEventListener('hero:words', reveal, { once: true });
    setTimeout(function () { if (!ov.classList.contains('in')) reveal(); }, 4000);
  }

  /* 세로 그리드 선 5개 (12열 격자의 열 경계) */
  var grid = $('heroGrid');
  function drawGrid() {
    if (!grid) return;
    var W0 = pin.clientWidth, m = Math.min(56, Math.max(16, innerWidth * .04)), g = Math.min(24, Math.max(16, innerWidth * .02));
    var col = (W0 - 2 * m - 11 * g) / 12, out = '';
    [0, 3, 6, 9, 12].forEach(function (c) { var x = Math.round(m + c * (col + g) - (c ? g / 2 : 0)) + .5; if (c === 12) x = Math.round(W0 - m) + .5; out += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="100%"/>'; });
    grid.innerHTML = out;
  }

  function layout() { placeOverlay(); drawGrid(); }
  var rt = 0;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 120); });
  if (document.fonts) document.fonts.ready.then(layout);
  window.addEventListener('load', layout);
  setTimeout(layout, W.reduce ? 0 : 1300);   /* 첫 등장 애니메이션이 끝난 뒤 실제 자리를 잰다 */
  layout();

  /* 가짜 커서 'Semin'이 페이지 커서를 5% 따라온다 */
  if (!W.reduce && fine) {
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || (W.stage && W.stage.open)) return;
      if (pin.getBoundingClientRect().bottom < 0 || window.scrollY > innerHeight * 1.2) return;
      var ex = (e.clientX / innerWidth - .5) * 2, ey = (e.clientY / innerHeight - .5) * 2;
      cur.style.setProperty('--fx', (ex * innerWidth * .025).toFixed(1) + 'px');
      cur.style.setProperty('--fy', (ey * innerHeight * .025).toFixed(1) + 'px');
      if (ov.classList.contains('in')) cur.classList.add('live');
    }, { passive: true });
  }
})();
