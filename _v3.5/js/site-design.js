/* 디자인 섹션 (V3.1 항목 24–28). 기준: docs/사이트/디자인작업-후보.md + BRIEF '사용자 확인(담당 범위)', '대표 이미지 교체'.
   - ADOT(본인 작업, 대표작)를 맨 앞 크게, Dongle은 그 옆에 원본 비율 그대로. 이미지 위에 아무것도 겹치지 않는다.
   - 가라폰 조명, dongle-display, sketch-wk08/09, Banyan, 유학생 포스터, twobank-deck-1·3·4, twobank-showcase는 쓰지 않는다.
   - Kite Labs는 ds-1 대표 + ds-2–5 썸네일, 2BANK는 deck-2 대표 + deck-5·6 썸네일(사용자가 새 이미지를 주기 전 임시).
   - 팀 작업은 '팀 프로젝트'와 사용자가 확인해 준 역할만 쓴다. 메타는 둥근 칩(v3), 설명은 이미지 아래 유리 카드.
   - 끝에 스케치 더미(window.SKETCHES): 마크업만 여기서, 물리와 손놀림은 js/site-pile.js.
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
    /* v3.5 12: 대표는 키 비주얼 장표. 브랜드 시트(ds-1)는 원본에 유리 렌즈 시연 원이 박혀 있어 표지에서 깨진 화면처럼 보여 더 보기로 */
    { id: 'kite', main: im('kitelabs-ds-2', 1600, 900, 'Kite Labs 키 비주얼 장표'), meta: '팀 프로젝트 · 디자인 시스템 제작 · 2026 2학기',
      line: '인디고와 코퍼로 정리한 디자인 시스템과 그것으로 만든 장표입니다. 이 디자인 시스템을 제가 만들었습니다.',
      more: [im('kitelabs-ds-1', 1600, 900, 'Kite Labs 브랜드 시트'), im('kitelabs-ds-3', 1600, 900, 'Kite Labs 차트 장표'),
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

  /* 메타 한 줄을 둥근 칩으로 (v3). 팀 프로젝트 칩만 채운다 */
  function chips(meta) {
    return '<span class="dz-chips">' + String(meta || '').split(/\s*·\s*/).filter(Boolean).map(function (c) {
      return '<span class="dz-chip' + (/^팀 프로젝트$/.test(c) ? ' team' : '') + '">' + esc(c) + '</span>';
    }).join('') + '</span>';
  }
  function figure(w, size) {
    var m = w.main, n = (w.more || []).length;
    return '<figure class="dz-work dz-' + size + '" id="dz-' + w.id + '" style="--ar:' + (m.w / m.h).toFixed(4) + '">' +
      '<button class="dz-img" type="button" data-li="' + m.i + '" data-cursor="크게 보기" aria-label="' + esc(m.title) + ' 크게 보기">' +
      '<img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-src="' + (size === 'm' ? m.thumb : m.src) + '" alt="' + esc(m.title) + '" width="' + m.w + '" height="' + m.h + '" fetchpriority="low" decoding="async"></button>' +
      (n ? '<div class="dz-more" style="--n:' + n + '">' + w.more.map(function (x) {
        return '<button class="dz-th" type="button" data-li="' + x.i + '" data-cursor="크게 보기" aria-label="' + esc(x.title) + ' 크게 보기"><img src="' + x.thumb + '" alt="' + esc(x.title) + '" width="' + x.w + '" height="' + x.h + '" loading="lazy" decoding="async"></button>';
      }).join('') + '</div>' : '') +
      '<figcaption class="dz-cap"><b>' + esc(m.title) + '</b>' + (w.line ? '<span class="dz-l">' + esc(w.line) + '</span>' : '') +
      chips(w.meta) + (w.note ? '<span class="dz-n">' + esc(w.note) + '</span>' : '') + '</figcaption></figure>';
  }

  var h = '<p class="lead dz-lead">디자인조형학부에서 제품, UI, 브랜드를 공부합니다. 도구를 만들 때도 화면과 움직임은 직접 정합니다. 팀 작업에는 팀 프로젝트라고 적었습니다.</p>';
  /* 묶음마다 띠 한 줄 */
  h += '<p class="dz-band"><span>포스터와 제품</span><i></i><em>3</em></p>';
  h += '<div class="dz-row dz-r1">' + figure(byId.adot, 'p') + figure(byId.dongle, 'p') + figure(byId.glare, 'p') + '</div>';
  h += '<p class="dz-band"><span>팀 프로젝트</span><i></i><em>3</em></p>';
  h += '<div class="dz-row dz-r2">' + figure(byId.binjari, 'l') + figure(byId.twobank, 'l') + '</div>';
  h += '<div class="dz-row dz-r3">' + figure(byId.kite, 'w') + '</div>';

  /* 스케치 더미 (BRIEF 30): 그리기·물리는 js/site-pile.js */
  var SK = window.SKETCHES || [];
  if (SK.length) {
    h += '<div class="sk-head"><div><h3>스케치 더미</h3><p>제품디자인 수업에서 그린 아이디어 스케치 ' + SK.length + '장을 책상에 쏟아 두었습니다.</p></div>' +
      '<div class="sk-tools"><button type="button" class="sk-btn" id="skShuffle">섞기</button><button type="button" class="sk-btn" id="skOpen" disabled>크게 보기</button></div></div>';
    /* 종이 34장은 site-pile.js가 더미가 800px 앞에 올 때 만든다(V34 리뷰 10: 첫 화면 무게·스크롤 끊김) */
    h += '<div class="sk-pile" id="skPile" role="group" aria-label="스케치 ' + SK.length + '장 더미">';
    h += '<p class="sk-hint" id="skHint" aria-hidden="true"><span class="sk-hint-f">뒤져 보세요 · 끌어서 던지기 · 더블클릭 크게</span><span class="sk-hint-t">옆으로 밀어 넘기기 · 누르면 크게</span></p>';
    h += '<p class="sk-count mono" id="skCount" aria-hidden="true"></p></div>';
    SK.forEach(function (s, i) { L.push({ img: { src: s.src, w: s.w, h: s.h, title: s.title }, sketch: s, sk: i }); });
  }
  root.innerHTML = h;
  /* 대표 이미지는 화면 800px 앞에서 미리 받는다: 들어온 순간 빈 흰 종이가 보이지 않게(FB48). 썸네일은 lazy 그대로 */
  var mains = [].slice.call(root.querySelectorAll('.dz-img img[data-src]'));
  function srcOf(im) { if (im.dataset.src) { im.src = im.dataset.src; im.removeAttribute('data-src'); } }
  if ('IntersectionObserver' in window) {
    var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { srcOf(e.target); pio.unobserve(e.target); } }); }, { rootMargin: '800px 0px' });
    mains.forEach(function (im) { pio.observe(im); });
  } else mains.forEach(srcOf);
  /* 작업 이미지는 커서를 따라 기울고 들린다 (케이스 목업과 같은 W.tilt) */
  [].forEach.call(root.querySelectorAll('.dz-img'), function (b) { W.tilt(b, b, { max: 5 }); });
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

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-li]');
    if (b) return show(+b.getAttribute('data-li'), b);

  });

  W.design = { works: WORKS, items: L, open: show, skBase: skBase };
  document.dispatchEvent(new Event('design:ready'));
})();
