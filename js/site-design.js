/* 디자인 섹션 (V3.1 항목 24–28). 기준: docs/사이트/디자인작업-후보.md + BRIEF '사용자 확인(담당 범위)', '대표 이미지 교체'.
   - ADOT(본인 작업, 대표작)를 맨 앞 크게, Dongle은 그 옆에 원본 비율 그대로. 이미지 위에 아무것도 겹치지 않는다.
   - 가라폰 조명, dongle-display, sketch-wk08/09, Banyan, 유학생 포스터, twobank-deck-1·3·4, twobank-showcase는 쓰지 않는다.
   - Kite Labs는 ds-1 대표 + ds-2–5 썸네일, 2BANK는 deck-2 대표 + deck-5·6 썸네일(사용자가 새 이미지를 주기 전 임시).
   - 팀 작업은 '팀 프로젝트'와 사용자가 확인해 준 역할만 쓴다. 칩 대신 회색 한 줄.
   - 끝에 스케치 월(window.SKETCHES): 기울어진 종이가 겹쳐 깔리고, 끌거나 가로로 굴려 넘기고, 누르면 크게 본다.
   모든 이미지는 원본 비율(height:auto 또는 width:auto)로만 그린다. 라이트박스는 ←/→/Esc, 닫으면 누른 자리로 포커스. */
'use strict';
(function () {
  var root = document.getElementById('designBody');
  if (!root) return;
  var IMG = 'assets/design/';
  var esc = W.esc;
  function im(slug, w, h, title, extra) { var o = { src: IMG + slug + '.webp', thumb: IMG + slug + '-thumb.webp', w: w, h: h, title: title }; for (var k in extra || {}) o[k] = extra[k]; return o; }

  /* 작업 단위: main(대표 이미지) + more(썸네일 줄) */
  var WORKS = [
    { id: 'adot', main: im('adot-poster', 1131, 1600, 'ADOT 과제전 포스터'), meta: '포스터 · 2026 2학기',
      line: '고려대 디자인조형학부 2026-2 과제전 ADOT의 포스터입니다. 전시는 2026.12.17–12.20 미디어관에서 열립니다.' },
    { id: 'dongle', main: im('dongle-poster', 1131, 1600, 'Dongle'), meta: '2026 1학기 제품디자인스튜디오 I',
      line: '오리 얼굴 모양 블루투스 스피커와 색깔별 패키지 박스를 하나의 브랜드로 묶은 포스터입니다.' },
    { id: 'glare', main: im('glare-panel', 1176, 1600, 'GLARE'), meta: '2026 1학기 재료와 프로세스',
      line: '리브 컷팅 유리와 금속 베이스로 만든 칵테일 바 무드조명입니다. 컨셉, 치수, 분해도, 소재를 한 장에 정리했습니다.',
      note: '메인 이미지의 캐스틱 라이팅과 스케일 이미지의 손은 AI의 도움을 받았습니다.' },
    { id: 'binjari', main: im('binjari-app-hero', 1600, 1080, '오늘의 빈자리'), meta: '팀 프로젝트 · CDO',
      line: '결제 전에는 호텔을 숨기는 당일 할인 예약 앱입니다. 딜 피드와 결제 뒤 호텔이 공개되는 화면을 나란히 놓았습니다.' },
    { id: 'kite', main: im('kitelabs-ds-1', 1600, 900, 'Kite Labs 디자인 시스템'), meta: '팀 프로젝트 · 2026 2학기',
      line: '인디고와 코퍼로 정리한 브랜드 시트입니다. 이 디자인 시스템을 제가 만들었습니다.',
      more: [im('kitelabs-ds-2', 1600, 900, 'Kite Labs 키 비주얼 장표'), im('kitelabs-ds-3', 1600, 900, 'Kite Labs 차트 장표'),
        im('kitelabs-ds-4', 1600, 900, 'Kite Labs 아웃라인 숫자 장표'), im('kitelabs-ds-5', 1454, 1600, 'Kite Labs 포인트 컬러 시안 12종')] },
    { id: 'twobank', main: im('twobank-deck-2', 1600, 900, '2BANK 발표 덱'), meta: '팀 프로젝트 · 발표 덱 디자인 참여',
      line: '',
      more: [im('twobank-deck-5', 1600, 900, '2BANK 데이터 장표'), im('twobank-deck-6', 1600, 900, '2BANK 서비스 흐름도')] }
  ];
  var byId = {}; WORKS.forEach(function (w) { byId[w.id] = w; });

  /* 라이트박스 목록: 작업 대표 + 썸네일을 한 줄로 */
  var L = [];
  WORKS.forEach(function (w) {
    w.main.i = L.length; L.push({ img: w.main, work: w });
    (w.more || []).forEach(function (m) { m.i = L.length; L.push({ img: m, work: w }); });
  });

  function figure(w, size) {
    var m = w.main;
    return '<figure class="dz-work dz-' + size + '" id="dz-' + w.id + '">' +
      '<button class="dz-img" type="button" data-li="' + m.i + '" data-cursor="크게 보기" aria-label="' + esc(m.title) + ' 크게 보기">' +
      '<img src="' + (size === 'xl' || size === 'l' ? m.src : m.thumb) + '" alt="' + esc(m.title) + '" width="' + m.w + '" height="' + m.h + '" loading="lazy" decoding="async"></button>' +
      (w.more ? '<div class="dz-more">' + w.more.map(function (x) {
        return '<button class="dz-th" type="button" data-li="' + x.i + '" data-cursor="크게 보기" aria-label="' + esc(x.title) + ' 크게 보기"><img src="' + x.thumb + '" alt="' + esc(x.title) + '" width="' + x.w + '" height="' + x.h + '" loading="lazy" decoding="async"></button>';
      }).join('') + '</div>' : '') +
      '<figcaption><b>' + esc(m.title) + '</b>' + (w.line ? '<span class="dz-l">' + esc(w.line) + '</span>' : '') +
      '<span class="dz-m">' + esc(w.meta) + '</span>' + (w.note ? '<span class="dz-n">' + esc(w.note) + '</span>' : '') + '</figcaption></figure>';
  }

  var h = '<p class="lead dz-lead">디자인조형학부에서 제품, UI, 브랜드를 공부합니다. 도구를 만들 때도 화면과 움직임은 직접 정합니다. 팀 작업에는 팀 프로젝트라고 적었습니다.</p>';
  h += '<div class="dz-row dz-r1">' + figure(byId.adot, 'xl') + figure(byId.dongle, 'l') + '</div>';
  h += '<div class="dz-row dz-r2">' + figure(byId.glare, 'm') + figure(byId.binjari, 'l') + '</div>';
  h += '<div class="dz-row dz-r3">' + figure(byId.kite, 'l') + figure(byId.twobank, 'm') + '</div>';

  /* 스케치 월 */
  var SK = window.SKETCHES || [];
  if (SK.length) {
    h += '<div class="sk-wall-head"><h3>스케치</h3><p>제품디자인 수업에서 그린 아이디어 스케치 ' + SK.length + '장입니다. 끌거나 옆으로 넘겨 보고, 누르면 크게 봅니다.</p></div>';
    h += '<div class="sk-wall" id="skWall" tabindex="0" aria-label="스케치 ' + SK.length + '장, 옆으로 넘겨 보기"><div class="sk-track">';
    SK.forEach(function (s, i) {
      /* 기울기와 들쭉날쭉한 높이는 번호로 정한다(새로 고쳐도 같은 배치) */
      var r = (((i * 37) % 17) / 16 * 8 - 4).toFixed(1), y = ((i * 53) % 11) - 5;
      h += '<button class="sk-p" type="button" data-sk="' + i + '" data-cursor="크게 보기" style="--r:' + r + 'deg;--y:' + y + 'px" aria-label="' + esc(s.title) + ' 크게 보기">' +
        '<img src="' + esc(s.thumb || s.src) + '" alt="' + esc(s.title) + '" width="' + s.w + '" height="' + s.h + '" loading="lazy" decoding="async"></button>';
    });
    h += '</div></div>';
    SK.forEach(function (s, i) { L.push({ img: { src: s.src, w: s.w, h: s.h, title: s.title }, sketch: s, sk: i }); });
  }
  root.innerHTML = h;
  var skBase = L.length - SK.length;

  /* ---------- 라이트박스 ---------- */
  var dlg = W.h('dialog', { class: 'dz-lb', 'aria-label': '디자인 작업 크게 보기', html:
    '<div class="dz-lb-in"><figure class="dz-lb-fig"><img alt=""></figure>' +
    '<div class="dz-lb-side"><p class="dz-lb-n mono"></p><h3 class="dz-lb-t"></h3><p class="dz-lb-l"></p><p class="dz-lb-m"></p><p class="dz-lb-x"></p>' +
    '<div class="dz-lb-nav"><button type="button" class="dz-prev" aria-label="이전">←</button><button type="button" class="dz-next" aria-label="다음">→</button><button type="button" class="dz-x">닫기 ×</button></div></div></div>' });
  document.body.appendChild(dlg);
  var lbImg = dlg.querySelector('img'), at = 0, back = null, lo = 0, hi = L.length;
  function txt(sel, t) { var e = dlg.querySelector(sel); e.textContent = t || ''; e.hidden = !t; }
  function fill(i) {
    var n = hi - lo;
    at = lo + (((i - lo) % n) + n) % n;
    var it = L[at], m = it.img;
    lbImg.src = m.src; lbImg.alt = m.title; lbImg.width = m.w; lbImg.height = m.h;
    txt('.dz-lb-n', (at - lo + 1) + ' / ' + n);
    txt('.dz-lb-t', m.title);
    if (it.sketch) { txt('.dz-lb-l', it.sketch.group); txt('.dz-lb-m', ''); txt('.dz-lb-x', ''); }
    else { txt('.dz-lb-l', it.work.line); txt('.dz-lb-m', it.work.meta); txt('.dz-lb-x', it.work.note); }
  }
  function show(i, from) {
    back = from || document.activeElement;
    /* 스케치는 스케치끼리, 작업은 작업끼리 넘긴다 */
    if (i >= skBase) { lo = skBase; hi = L.length; } else { lo = 0; hi = skBase; }
    fill(i);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    if (W.lenis) W.lenis.stop();
    dlg.querySelector('.dz-next').focus({ preventScroll: true });
  }
  dlg.addEventListener('close', function () {
    if (W.lenis) W.lenis.start();
    if (back && back.focus) try { back.focus({ preventScroll: true }); } catch (e) {}
  });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) return dlg.close();
    if (e.target.closest('.dz-prev')) fill(at - 1);
    else if (e.target.closest('.dz-next')) fill(at + 1);
    else if (e.target.closest('.dz-x')) dlg.close();
  });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); fill(at + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); fill(at - 1); }
  });

  /* ---------- 스케치 월: 끌기, 가로 휠(기본 스크롤), 천천히 흐르기(올리면 멈춤) ---------- */
  var wall = document.getElementById('skWall'), dragged = false;
  if (wall) {
    var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    var hov = false, seen = false, pos = 0, dir = 1, drag = null;
    wall.addEventListener('pointerenter', function () { hov = true; });
    wall.addEventListener('pointerleave', function () { hov = false; });
    if (fine) {
      wall.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        drag = { x: e.clientX, s: wall.scrollLeft, id: e.pointerId }; dragged = false;
      });
      window.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var dx = e.clientX - drag.x;
        if (!dragged && Math.abs(dx) > 5) { dragged = true; wall.classList.add('dragging'); try { wall.setPointerCapture(drag.id); } catch (er) {} }
        if (dragged) { wall.scrollLeft = drag.s - dx; pos = wall.scrollLeft; }
      });
      window.addEventListener('pointerup', function () { if (!drag) return; drag = null; wall.classList.remove('dragging'); setTimeout(function () { dragged = false; }, 0); });
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; pos = wall.scrollLeft; }).observe(wall);
    if (!W.reduce && fine) (function drift() {
      requestAnimationFrame(drift);
      if (hov || drag || !seen || document.hidden || document.activeElement === wall) return;
      var max = wall.scrollWidth - wall.clientWidth;
      if (max <= 0) return;
      if (Math.abs(wall.scrollLeft - pos) > 2) pos = wall.scrollLeft;   /* 사람이 넘겼으면 그 자리부터 */
      pos += .35 * dir;
      if (pos >= max) { pos = max; dir = -1; } else if (pos <= 0) { pos = 0; dir = 1; }
      wall.scrollLeft = pos;
    })();
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-li]');
    if (b) return show(+b.getAttribute('data-li'), b);
    b = e.target.closest('[data-sk]');
    if (b && !dragged) show(skBase + +b.getAttribute('data-sk'), b);
  });

  W.design = { works: WORKS, items: L, open: show };
  document.dispatchEvent(new Event('design:ready'));
})();
