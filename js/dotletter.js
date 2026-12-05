/* v3.8 59: 영문 섹션 레터링 시안 B (docs/사이트/시안/lettering.html).
   글자 하나하나를 제자리(Range 위치)에 Instrument Serif로 오프스크린에 그리고, 격자 칸이 0.45 이상 덮이면 둥근 점을 찍는다.
   점 간격 = 글자 크기 × 5/120, 점 반지름 = 간격 × 0.36. 작은 글자는 간격을 조금 좁힌다(읽힘 우선). 글자가 바뀌면(숫자 세기·필터) 다시 찍는다 */
(function () {
  var SEL = '.h-en.doto, .tl-en, .fd-title, .ab-stats b, .skx-title, .say-t, .all-t';
  var FACE = '"Instrument Serif", Georgia, serif';
  var els = [].slice.call(document.querySelectorAll(SEL));
  if (!els.length || !document.fonts || !window.CanvasRenderingContext2D) return;
  var TH = .5; // 가는 획 보강 = 점 간격 × 0.5 굵기의 외곽선(0이면 시안 B 그대로, H 가로줄이 빠진다)
  var off = document.createElement('canvas'), ox = off.getContext('2d', { willReadFrequently: true });

  els.forEach(function (el) {
    el.classList.add('dl');
    var c = document.createElement('canvas');
    c.className = 'dl-c'; c.setAttribute('aria-hidden', 'true');
    el.appendChild(c); el._dlc = c;
  });

  function chars(el) {
    var out = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while ((n = tw.nextNode())) {
      var p = n.parentElement;
      if (p.closest('.skl-count')) continue;
      var cs = getComputedStyle(p), font = cs.fontStyle + ' 400 ' + cs.fontSize + ' ' + FACE;
      for (var i = 0; i < n.length; i++) {
        var ch = n.data[i]; if (!ch.trim()) continue;
        var r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1);
        var b = r.getClientRects()[0]; if (!b || !b.height) continue;
        out.push({ ch: ch, font: font, color: cs.color, x: b.left, bottom: b.bottom });
      }
    }
    return out;
  }

  /* 성능(2026-12-04): 그리기를 재기(measure: 위치 읽기 + 오프스크린 계산)와 찍기(paint: 캔버스·스타일 쓰기)로 나눴다.
     여러 글자를 한 번에 그릴 때 모두 먼저 재고 나서 모두 찍는다(읽기·쓰기가 섞여 생기던 강제 레이아웃 제거). 결과 점은 같다.
     캔버스는 position:absolute라 글자 위치에 영향이 없어, 다시 붙이는 일도 찍기 단계로 옮겼다 */
  function measure(el) {
    var er = el.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return { el: el };
    var k = er.width / w || 1; // 변형(scale) 중이어도 제자리 좌표로
    var size = parseFloat(getComputedStyle(el).fontSize);
    // ponytail: 작은 제목(모바일 44~64px)은 간격을 최대 25% 좁힌다. 더 작아지면 아래 0.75에서 멈춘다
    var g = size * 5 / 120 * Math.max(.75, Math.min(1, size / 96));
    var padX = Math.ceil(size * .25), padY = Math.ceil(size * .35);
    var W = w + padX * 2, H = h + padY * 2;
    var s = Math.min(4, Math.max(1, 9 / g)); // 오프스크린 배율: 한 칸이 9px 이상이 되게
    off.width = Math.ceil(W * s); off.height = Math.ceil(H * s);
    ox.setTransform(s, 0, 0, s, 0, 0); ox.fillStyle = ox.strokeStyle = '#000'; ox.lineJoin = 'round'; ox.textBaseline = 'alphabetic';
    var list = chars(el), cols = [];
    list.forEach(function (t) {
      ox.font = t.font;
      var m = ox.measureText(t.ch);
      var x = (t.x - er.left) / k + padX, y = (t.bottom - er.top) / k + padY - (m.fontBoundingBoxDescent || size * .22);
      ox.fillText(t.ch, x, y);
      if (TH) { ox.lineWidth = g * TH; ox.strokeText(t.ch, x, y); } // 가는 가로획(H의 가로줄 등)이 빠지지 않게 살짝 두껍게
      var a = m.actualBoundingBoxLeft || 0, z = m.actualBoundingBoxRight || m.width;
      cols.push([x - a - 1, x + z + 1, y - (m.actualBoundingBoxAscent || size * .7) - g, y + (m.actualBoundingBoxDescent || 0) + g, t.color]);
    });
    var d = ox.getImageData(0, 0, off.width, off.height).data, OW = off.width, OH = off.height;
    var dpr = Math.min(2, window.devicePixelRatio || 1);   // 성능: 캔버스 해상도 상한 2(다른 캔버스와 같게)
    var r = g * .36, paths = {}, ofs = [-g / 3, 0, g / 3];
    // 격자는 요소 왼쪽 위에 맞춘다
    var x0 = padX % g + g / 2 - g, y0 = padY % g + g / 2 - g;
    for (var y = y0; y < H; y += g) for (var X = x0; X < W; X += g) {
      var sum = 0, n = 0;
      for (var iy = 0; iy < 3; iy++) for (var ix = 0; ix < 3; ix++) {
        var py = Math.round((y + ofs[iy]) * s), px = Math.round((X + ofs[ix]) * s);
        if (px < 0 || py < 0 || px >= OW || py >= OH) continue;
        sum += d[(py * OW + px) * 4 + 3]; n++;
      }
      if (!n || sum / (n * 255) < .45) continue;
      // 점 색 = 그 자리(x·줄)에 걸친 글자 색(겹치면 뒤 글자). 없으면 첫 글자
      var col = list.length ? list[0].color : '#000';
      for (var q = cols.length - 1; q >= 0; q--) if (X >= cols[q][0] && X < cols[q][1] && y >= cols[q][2] && y < cols[q][3]) { col = cols[q][4]; break; }
      var p = paths[col] || (paths[col] = new Path2D());
      p.moveTo(X + r, y); p.arc(X, y, r, 0, Math.PI * 2);
    }
    return { el: el, W: W, H: H, padX: padX, padY: padY, dpr: dpr, paths: paths };
  }
  function paint(m) {
    var el = m.el, c = el._dlc;
    if (c.parentNode !== el) el.appendChild(c); // textContent로 숫자를 바꾸면 캔버스도 지워진다
    if (!m.paths) return;
    var W = m.W, H = m.H, dpr = m.dpr;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    c.style.cssText = 'left:' + (-m.padX) + 'px;top:' + (-m.padY) + 'px;width:' + W + 'px;height:' + H + 'px';
    var x2 = c.getContext('2d'); x2.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (var key in m.paths) { x2.fillStyle = key; x2.fill(m.paths[key]); }
    el.classList.add('dl-on');
  }
  function drawAll(a) { a.map(measure).forEach(paint); }

  var due = new Set(), raf = 0, F = window.W && window.W.frame;
  /* 다음 프레임: 읽기 단계에서 모두 재고, 같은 프레임 쓰기 단계에서 모두 찍는다 */
  function later(el) {
    due.add(el); if (raf) return; raf = 1;
    var run = function () { raf = 0; var a = Array.from(due); due.clear(); var ms = a.map(measure); if (F) F.write(function () { ms.forEach(paint); }); else ms.forEach(paint); };
    if (F) F.read(run); else requestAnimationFrame(run);
  }

  Promise.all([document.fonts.load('400 1em ' + FACE), document.fonts.load('italic 400 1em ' + FACE)]).catch(function () {}).then(function () { return document.fonts.ready; }).then(function () {
    drawAll(els);
    var ro = 'ResizeObserver' in window && new ResizeObserver(function (es) { es.forEach(function (e) { later(e.target); }); });
    var mo = new MutationObserver(function (ms) { ms.forEach(function (m) { var el = (m.target.nodeType === 3 ? m.target.parentElement : m.target).closest('.dl'); if (!el) return; if (el._dlc.parentNode !== el) el.appendChild(el._dlc); later(el); }); });
    els.forEach(function (el) { if (ro) ro.observe(el); mo.observe(el, { childList: true, characterData: true, subtree: true }); });
    if (!ro) addEventListener('resize', function () { els.forEach(later); });
  });
})();
