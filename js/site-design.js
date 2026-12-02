/* DESIGN WORK 섹션 (DESIGN V6). 기준: docs/사이트/디자인작업-후보.md + BRIEF '사용자 확인(디자인 작업 담당 범위)'.
   - Banyan, 유학생 포스터, lunar-control, ADOT는 넣지 않는다(사용자 확인 · 플레이스홀더 · 미확인).
   - 팀 작업은 칩에 '팀 프로젝트'와 사용자가 확인해 준 역할만 쓴다.
   데이터 한 배열 → 마크업 + 라이트박스(←/→, Esc, 포커스 복귀). */
'use strict';
(function () {
  var root = document.getElementById('designBody');
  if (!root) return;
  var IMG = 'assets/design/';

  var GROUPS = [
    { id: 'product', label: 'PRODUCT · SKETCH', line: '손에 쥐는 물건의 형태와 소재를 손스케치부터 펼쳐 봅니다.' },
    { id: 'ui', label: 'UI · DECK', line: '서비스의 흐름과 화면, 발표 장표를 설계합니다.' },
    { id: 'brand', label: 'BRAND · SYSTEM', line: '로고, 색, 효과를 묶어 한 벌의 시스템으로 만듭니다.' }
  ];
  /* span: 12열 중 차지하는 칸, w/h: 원본 비율. span 6 이상은 큰 이미지, 그 아래는 -thumb.
     BRIEF 23: 가라폰 조명과 dongle-display(학번 가림 블러)는 뺀다. BRIEF '대표 이미지 교체': Kite Labs는 ds-1/ds-2, 2BANK는 deck-2(임시), twobank-showcase는 뺀다. */
  var D = [
    { slug: 'dongle-poster', group: 'open', title: 'Dongle', kind: '블루투스 스피커 · 패키지 · BI', when: '2026 1학기 제품디자인스튜디오 I', w: 1131, h: 1600,
      line: '오리 얼굴 모양 스피커와 색깔별 패키지 박스를 하나의 브랜드로 묶은 포스터입니다.' },
    { slug: 'adot-poster', group: 'open2', span: 12, w: 1131, h: 1600, title: 'ADOT 과제전 포스터', kind: '포스터', when: '2026 2학기',
      line: '고려대 디자인조형학부 2026-2 과제전 ADOT의 포스터입니다. 전시는 2026.12.17–12.20 미디어관에서 열립니다.' },
    { slug: 'glare-panel', group: 'product', span: 3, w: 470, h: 640, title: 'GLARE', kind: '칵테일 무드조명 · CMF', when: '2026 1학기 재료와 프로세스',
      line: '리브 컷팅 유리와 금속 베이스로 만든 칵테일 바 무드조명입니다. 컨셉, 치수, 분해도, 소재를 한 장에 정리했습니다.',
      notes: ['메인 이미지의 캐스틱 라이팅과 스케일 이미지의 손은 AI의 도움을 받았습니다.'] },
    { slug: 'sketch-wk08', group: 'product', span: 5, w: 640, h: 537, title: '스피커 아이디어 스케치 WK-08', kind: '손스케치', when: '2026 1학기',
      line: '노브를 바꿔 끼우는 큐브형 스피커와 뒷면 단자를 펼쳐 본 손스케치입니다.' },
    { slug: 'sketch-wk09', group: 'product', span: 4, w: 640, h: 537, title: '스피커 아이디어 스케치 WK-09', kind: '손스케치', when: '2026 1학기',
      line: '볼륨 다이얼이 달린 원뿔형 스피커와 삼각대를 펼쳐 본 손스케치입니다.' },
    { slug: 'binjari-app-hero', group: 'ui', span: 6, w: 1600, h: 1080, title: '오늘의 빈자리', kind: '앱 UI', when: '2026', team: '팀 프로젝트 · CDO',
      line: '결제 전에는 호텔을 숨기는 당일 할인 예약 앱입니다. 딜 피드와 결제 뒤 호텔이 공개되는 화면을 나란히 놓았습니다.' },
    { slug: 'twobank-deck-2', group: 'ui', span: 6, w: 1600, h: 900, title: '2BANK 발표 덱', kind: '발표 덱 · 공모전 기획안', when: '2026', team: '팀 프로젝트 · 발표 덱 디자인 참여',
      line: '외국인 직원 급여 이체를 다룬 공모전 기획안의 발표 덱입니다. 저는 팀원으로 덱 디자인에 참여했습니다.',
      notes: ['공식 서비스가 아니라 공모전 기획안입니다.'] },
    { slug: 'kitelabs-ds-1', group: 'brand', span: 6, w: 1600, h: 900, title: 'Kite Labs 브랜드 시스템', kind: '브랜딩 · 디자인 시스템', when: '2026 2학기', team: '팀 프로젝트 · 디자인 시스템 제작',
      line: '인디고와 코퍼로 정리한 최종 브랜드 시트입니다. 이 디자인 시스템을 제가 만들었습니다.' },
    { slug: 'kitelabs-ds-2', group: 'brand', span: 6, w: 1600, h: 900, title: 'Kite Labs 키 비주얼', kind: '키 비주얼 · 장표', when: '2026 2학기', team: '팀 프로젝트 · 디자인 시스템 제작',
      line: '같은 디자인 시스템으로 만든 키 비주얼 장표입니다.' }
  ];
  var ORDER = ['open', 'open2', 'product', 'ui', 'brand'];
  D.sort(function (a, b) { return ORDER.indexOf(a.group) - ORDER.indexOf(b.group); });
  var esc = W.esc;

  function chips(d) {
    return '<p class="dz-chips">' + (d.team ? '<span class="mono team">' + esc(d.team) + '</span>' : '') + '<span class="mono">' + esc(d.kind) + '</span><span class="mono">' + esc(d.when) + '</span></p>';
  }
  function card(d, i) {
    var big = (d.span || 4) >= 6;
    return '<button class="dz-card" type="button" data-i="' + i + '" data-lift data-cursor="VIEW" style="--span:' + (d.span || 4) + '" aria-label="' + esc(d.title) + ' 크게 보기">' +
      '<span class="dz-media" style="aspect-ratio:' + d.w + '/' + d.h + '"><img src="' + IMG + d.slug + (big ? '' : '-thumb') + '.webp" alt="' + esc(d.title + ', ' + d.kind) + '" width="' + d.w + '" height="' + d.h + '" loading="lazy" decoding="async"></span>' +
      '<span class="dz-meta"><span class="dz-t">' + esc(d.title) + '</span><span class="dz-l">' + esc(d.line) + '</span>' + (d.notes ? '<span class="dz-n">' + esc(d.notes.join(' ')) + '</span>' : '') + chips(d).replace(/^<p/, '<span').replace(/<\/p>$/, '</span>') + '</span></button>';
  }

  var open = D[0], h = '';
  h += '<div class="dz-open">';
  h += '<button class="dz-poster" type="button" data-i="0" data-cursor="VIEW" aria-label="Dongle 포스터 크게 보기"><img src="' + IMG + open.slug + '.webp" alt="Dongle 블루투스 스피커와 색깔별 패키지 포스터" width="' + open.w + '" height="' + open.h + '" loading="lazy" decoding="async">' +
    '<span class="dz-cap glass-card"><span class="dz-cap-t">Dongle</span><span>블루투스 스피커 · 패키지 · BI</span><span class="mono">2026 1학기 제품디자인스튜디오 I</span></span></button>';
  h += '<div class="dz-intro"><p class="lead">디자인조형학부에서 제품, UI, 브랜드를 공부합니다. 도구를 만들 때도 화면과 움직임은 직접 정합니다. 팀 작업에는 팀 프로젝트라고 적었습니다.</p>' +
    D.map(function (d, i) { return d.group === 'open2' ? card(d, i) : ''; }).join('') + '</div>';
  h += '</div>';
  GROUPS.forEach(function (g, j) {
    h += '<div class="dz-group" id="dz-' + g.id + '"><div class="dz-gh"><span class="mono">' + esc(g.label) + '</span><i></i><p>' + esc(g.line) + '</p></div><div class="dz-grid">';
    D.forEach(function (d, i) { if (d.group === g.id) h += card(d, i); });
    h += '</div></div>';
  });
  root.innerHTML = h;

  /* ---------- 라이트박스 ---------- */
  var dlg = W.h('dialog', { class: 'dz-lb', 'aria-label': '디자인 작업 크게 보기', html:
    '<div class="dz-lb-in"><figure class="dz-lb-fig"><img alt=""></figure>' +
    '<div class="dz-lb-side"><p class="mono dz-lb-n"></p><h3 class="dz-lb-t"></h3><p class="dz-lb-l"></p><div class="dz-lb-c"></div><ul class="dz-lb-notes"></ul>' +
    '<div class="dz-lb-nav"><button type="button" class="dz-prev" aria-label="이전 작업">←</button><button type="button" class="dz-next" aria-label="다음 작업">→</button><button type="button" class="dz-x mono">CLOSE ×</button></div></div></div>' });
  document.body.appendChild(dlg);
  var lbImg = dlg.querySelector('img'), at = 0, back = null;
  function fill(i) {
    at = (i + D.length) % D.length;
    var d = D[at];
    lbImg.src = IMG + d.slug + '.webp'; lbImg.alt = d.title + ', ' + d.kind; lbImg.width = d.w; lbImg.height = d.h;
    dlg.querySelector('.dz-lb-n').textContent = (function (g) { return g ? g.label : 'DESIGN'; })(GROUPS.filter(function (g) { return g.id === d.group; })[0]);
    dlg.querySelector('.dz-lb-t').textContent = d.title;
    dlg.querySelector('.dz-lb-l').textContent = d.line;
    dlg.querySelector('.dz-lb-c').innerHTML = chips(d);
    dlg.querySelector('.dz-lb-notes').innerHTML = (d.notes || []).map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');
  }
  function show(i, from) {
    back = from || document.activeElement;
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
    var b = e.target.closest('[data-i]');
    if (b) show(+b.getAttribute('data-i'), b);
  });

  W.design = { items: D, open: show };
  document.dispatchEvent(new Event('design:ready'));
})();
