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
    /* v3.7 58-3: 포스터 줄 넷째(라이트박스 순서도 화면 순서대로) */
    { id: 'sophie', main: im('sophie-poster', 1131, 1600, 'SOPHIE ENGLISH 포스터'), meta: '영어학원 디자인',
      line: '영어학원 포스터입니다.' },
    /* v3.6 53-11: Figma 슬라이드에서 세 장만(학기 중이라 조금만). 팀원·작성자 이름 줄은 이미지에서 가렸다 */
    { id: 'binjari', main: im('binjari-slide-cover', 1428, 803, '오늘의 빈자리'), meta: '팀 프로젝트 · CDO',
      line: '결제 전에는 호텔을 숨기는 당일 할인 예약 앱입니다. 학기 중인 프로젝트라 발표 장표 몇 장만 보여 드립니다.',
      more: [im('binjari-slide-concept', 1428, 803, '오늘의 빈자리 서비스 개요 장표'), im('binjari-slide-screens', 1428, 803, '오늘의 빈자리 화면 세 개 장표')] },
    /* v3.7 58-1: 디자인 시스템(사용자가 처음부터 끝까지)을 크게, 장표(팀원과 같이 디자인)는 작게 따로.
       대표 = 최종 컬러 시트. ds-1은 유리 렌즈 시연 원이 박혀 있어(v3.5에서 뺀 이유), 원본 'Kite Labs Design Palette.pdf'에서 렌즈 층만 빼고 다시 구운 kitelabs-palette를 쓴다.
       그 아래 색 조합 시안 6장(dsv-1..6 = 'Kite Labs Design System 시안1' 폴더의 PNG 6장) + 포인트 컬러 카드 시안, 장표는 'Kite Labs 발표자료 축약버전.pdf'에서 6장 */
    { id: 'kite', main: im('kitelabs-palette', 1600, 900, 'Kite Labs 디자인 시스템: 최종 컬러 시트'), meta: '팀 프로젝트 · 디자인 시스템 설계 · 장표 공동 디자인 · 2026 2학기',
      line: 'Kite Labs의 디자인 시스템은 처음부터 끝까지 제가 짰습니다. 색과 그라데이션, 유리 질감, 로고를 놓는 법을 정하고, 색 조합은 여러 방향으로 시안을 잡아 비교한 뒤 인디고와 코퍼로 정했습니다.',
      note: '발표 장표는 이 디자인 시스템으로 팀원들과 함께 디자인했습니다.',
      ds: [1, 4, 3, 2, 5, 6].map(function (n, k) { return im('kitelabs-dsv-' + n, 1600, 900, 'Kite Labs 디자인 시스템 색 조합 시안 ' + (k + 1)); })
        .concat([im('kitelabs-ds-5', 1454, 1600, 'Kite Labs 포인트 컬러 카드 시안 12종')]),
      more: [['01', '표지'], ['05', 'AI와 사람의 역할 분담'], ['06', '의뢰부터 납품까지 아홉 단계'], ['08', '검수자 편집기'], ['11', '수익 구조'], ['15', '마무리']]
        .map(function (s) { return im('kitelabs-slide-' + s[0], 1600, 900, 'Kite Labs 발표 장표: ' + s[1]); }) },
    /* v3.6 53-11: 공모전 이미지는 페이체크 덱으로 교체. 진행 중 공모전이라 표지만 또렷하게, 나머지 두 장은 흐리게 구웠다 */
    { id: 'paycheck', main: im('paycheck-cover', 1600, 900, '이 월급도 통역이 되나요? 페이체크'), meta: '팀 프로젝트 · 공모전 진행 중',
      line: '사장님의 급여 이체 한 번으로 외국인 직원에게 모국어 명세서가 도착하는 은행 앱 탑재형 서비스입니다.',
      note: '공모전이 진행 중이라 표지만 보여 드리고 나머지는 흐리게 가렸습니다.',
      more: [im('paycheck-peek-1', 1600, 900, '페이체크 장표 (흐리게 가림)'), im('paycheck-peek-2', 1600, 900, '페이체크 장표 (흐리게 가림)')] },
    /* v3.6 53-11: 게임 */
    { id: 'btr', main: im('btr-thumbnail', 1600, 900, 'Beyond The Rift'), meta: '팀 프로젝트 · 아트 전담 · 개발 중',
      line: 'Build Tactics 팀이 개발 중인 게임 Beyond The Rift에서 아트를 전담했습니다. 썸네일과 캐릭터, 몬스터를 그렸습니다.', roster: true },
    { id: 'grow', main: im('grow-start', 1124, 627, 'GROW'), meta: '게임 UI',
      line: '원시별에서 블랙홀까지, 별이 자라는 과정을 따라가는 게임의 시작, 플레이, 진화 알림, 엔딩 화면입니다.',
      more: [im('grow-play-2', 1124, 628, 'GROW 플레이 화면: 원시별'), im('grow-play-1', 1124, 628, 'GROW 플레이 화면: 적색초거성'),
        im('grow-evolve', 1125, 628, 'GROW 진화 알림 화면'), im('grow-ending', 1130, 625, 'GROW 엔딩 화면: 블랙홀')] },
    { id: 'survival', main: im('survival-start', 1600, 865, '자연재해 서바이벌'), meta: '메타버스 게임 · 시작 화면',
      line: '메타버스 게임 자연재해 서바이벌의 시작 화면입니다.' },
    { id: 'ream', main: im('reamwalker-concept', 1600, 730, 'Reamwalker 게임 컨셉아트'), meta: '컨셉아트',
      line: '게임 Reamwalker의 컨셉아트 보드입니다.' },
    /* v3.6 53-11: 일러스트와 그래픽 */
    { id: 'fanart', main: im('fan-ahri', 1400, 1050, '악의 여단 아리'), meta: '일러스트 · 팬아트', collage: true,
      line: '리그 오브 레전드와 발로란트 캐릭터를 그린 팬아트입니다.',
      more: [im('fan-clove', 970, 1400, '클로브'), im('fan-gwen', 1400, 1012, '그웬'), im('fan-teemo', 1400, 1292, '티모'), im('fan-pengu', 1120, 1400, '펭구')] }
  ];
  var byId = {}; WORKS.forEach(function (w) { byId[w.id] = w; });

  /* 라이트박스 목록: 작업 대표 + 썸네일을 한 줄로 */
  var L = [];
  WORKS.forEach(function (w) {
    w.main.i = L.length; L.push({ img: w.main, work: w });
    (w.ds || []).forEach(function (m) { m.i = L.length; L.push({ img: m, work: w }); });
    (w.more || []).forEach(function (m) { m.i = L.length; L.push({ img: m, work: w }); });
  });

  /* 메타 한 줄을 둥근 칩으로 (v3). 팀 프로젝트 칩만 채운다 */
  function chips(meta) {
    return '<span class="dz-chips">' + String(meta || '').split(/\s*·\s*/).filter(Boolean).map(function (c) {
      return '<span class="dz-chip' + (/^팀 프로젝트$/.test(c) ? ' team' : '') + '">' + esc(c) + '</span>';
    }).join('') + '</span>';
  }
  /* v3.6 57-2: Beyond The Rift 무대. 던전/숲 배경 위에 캐릭터는 왼쪽, 몬스터는 오른쪽에서 걸어 들어온다.
     커서 가까운 유닛은 커지고 들썩이며(캐릭터는 커서 쪽을 본다), 누르면 앞으로 달려들며 이름표를 띄운다. 혈기사는 누를 때마다 공격폼/방어폼.
     [파일, 이름, 진영(h 캐릭터 / m 몬스터), 발 x%, 발 y%, 키(무대 높이 %)] */
  var ROSTER = [['archer','궁수','h',9,58,23],['knight','기사','h',22,47,24],['mage','마법사','h',11,90,24],['brawler','격투가','h',21,73,23],
    ['warrior','전사','h',33,61,24],['bloodknight','혈기사','h',32,93,25],
    ['chimera','키메라','m',85,29,18],['banshee','벤시','m',58,33,21],['pixie','픽시','m',48,41,14],['skeleton','해골','m',56,62,22],
    ['fire-spirit','불정령','m',45,68,15],['succubus','서큐버스','m',69,45,22],['necromancer','강령술사','m',64,84,23],['lava-slime','용암슬라임','m',47,93,13],
    ['minotaur','미노타우르스','m',78,67,27],['golem','골렘','m',92,54,29],['orc-chief','우두머리 오크','m',80,96,28],['treant','고대 트렌트','m',94,92,33]];
  function roster() {
    return '<div class="dz-stage" role="group" aria-label="Beyond The Rift 캐릭터와 몬스터 ' + ROSTER.length + '종">' +
      '<img class="dz-bg on" src="' + IMG + 'btr/stage-dungeon.webp" alt="" width="1600" height="900" loading="lazy" decoding="async" draggable="false">' +
      '<img class="dz-bg" src="' + IMG + 'btr/stage-forest.webp" alt="" width="1600" height="900" loading="lazy" decoding="async" draggable="false">' +
      '<p class="dz-stage-h">캐릭터와 몬스터 ' + ROSTER.length + ' · 눌러 보세요</p>' +
      '<p class="dz-stage-bg"><button type="button" data-bg="0" aria-pressed="true">던전</button><button type="button" data-bg="1" aria-pressed="false">숲</button></p>' +
      ROSTER.map(function (r, i) {
        return '<button class="dz-unit ' + r[2] + '" type="button" data-u="' + r[0] + '" style="left:' + r[3] + '%;top:' + r[4] + '%;height:' + r[5] + '%;z-index:' + r[4] +
          ';--d:' + (i * 0.23 % 1.6).toFixed(2) + 's;--in:' + ((r[2] === 'h' ? r[3] : 100 - r[3]) * 0.012 + (i % 3) * 0.08).toFixed(2) + 's" aria-label="' + r[1] + '">' +
          '<span class="dz-u-b"><img src="' + IMG + 'btr/' + r[0] + '.webp" alt="" loading="lazy" decoding="async" draggable="false"></span><span class="dz-unit-n">' + r[1] + '</span></button>';
      }).join('') +
      /* v3.7 57-2: 누르면 뜨는 이름표 카드(큰 초상 + 진영 + 이름). 사실만: 캐릭터/몬스터, 혈기사의 두 폼 */
      '<div class="dz-card" role="status" aria-live="polite" hidden><span class="dz-card-p"><img alt="" draggable="false"></span>' +
      '<span class="dz-card-t"><em class="dz-card-f"></em><b class="dz-card-n"></b><span class="dz-card-x"></span></span>' +
      '<button type="button" class="dz-card-c" aria-label="이름표 닫기">×</button></div></div>';
  }
  function stage(st) {
    var us = [].slice.call(st.querySelectorAll('.dz-unit')), raf = 0, px = 0, py = 0;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { st.classList.add('in'); io.disconnect(); } }, { threshold: 0.3 });
      io.observe(st);
    } else st.classList.add('in');
    function near() {
      raf = 0;
      us.forEach(function (u) {
        var b = u.getBoundingClientRect(), dx = px - (b.left + b.width / 2), dy = py - (b.top + b.height / 2);
        var f = Math.max(0, 1 - Math.hypot(dx, dy) / Math.max(110, b.height * 1.25));
        u.style.setProperty('--near', f.toFixed(3));
        if (u.classList.contains('h')) u.style.setProperty('--face', f > 0 && dx < -b.width * 0.3 ? -1 : 1);
      });
    }
    st.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(near); });
    st.addEventListener('pointerleave', function () { us.forEach(function (u) { u.style.setProperty('--near', 0); u.style.setProperty('--face', 1); }); });
    st.addEventListener('click', function (e) {
      var g = e.target.closest('[data-bg]');
      if (g) {
        [].forEach.call(st.querySelectorAll('.dz-bg'), function (b, k) { b.classList.toggle('on', k === +g.dataset.bg); });
        [].forEach.call(st.querySelectorAll('[data-bg]'), function (b) { b.setAttribute('aria-pressed', b === g); });
        return;
      }
      if (e.target.closest('.dz-card-c')) return card(null);
      var u = e.target.closest('.dz-unit');
      if (!u) return card(null);
      if (u.dataset.u === 'bloodknight') {
        var guard = !u.classList.contains('guard'), n = u.querySelector('.dz-unit-n');
        u.classList.toggle('guard', guard);
        u.querySelector('img').src = IMG + 'btr/bloodknight' + (guard ? '-guard' : '') + '.webp';
        n.textContent = '혈기사 · ' + (guard ? '방어폼' : '공격폼');
      }
      u.classList.remove('atk'); void u.offsetWidth; u.classList.add('atk');
      card(u);
    });
    var cd = st.querySelector('.dz-card'), cur = null, hideT = 0;
    function card(u) {
      clearTimeout(hideT);
      us.forEach(function (x) { x.classList.toggle('sel', x === u); });
      if (!u) { cd.classList.remove('on'); cur = null; hideT = setTimeout(function () { cd.hidden = true; }, 300); return; }
      var r = ROSTER.filter(function (x) { return x[0] === u.dataset.u; })[0], k = ROSTER.indexOf(r);
      cd.querySelector('img').src = u.querySelector('img').src;
      cd.querySelector('.dz-card-f').textContent = r[2] === 'h' ? '캐릭터' : '몬스터';
      cd.querySelector('.dz-card-n').textContent = u.querySelector('.dz-unit-n').textContent;
      cd.querySelector('.dz-card-x').textContent = (r[0] === 'bloodknight' ? '누를 때마다 공격폼과 방어폼이 바뀝니다 · ' : '') + String(k + 1).padStart(2, '0') + ' / ' + ROSTER.length;
      cd.classList.toggle('m', r[2] === 'm');
      cd.hidden = false; void cd.offsetWidth;
      cd.classList.remove('pop'); void cd.offsetWidth; cd.classList.add('on', 'pop');
      cur = u;
    }
    st.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) { var u = cur; card(null); u.focus(); } });
    st.addEventListener('animationend', function (e) { if (e.animationName === 'dzAtk') e.target.closest('.dz-unit').classList.remove('atk'); });
  }
  /* v3.7 58-2: 팬아트는 찢은 종이 콜라주. 가장자리를 손으로 찢은 듯한 다각형(씨앗 고정), 마스킹테이프, 스티커, 손글씨 이름과 낙서.
     그림은 원본 비율 그대로(종이 안에서 자르지 않는다). 올리면 앞으로 나와 바로 선다 */
  var tornSeed = 11;
  function tr() { tornSeed = (tornSeed * 16807) % 2147483647; return (tornSeed - 1) / 2147483646; }
  function torn() {
    /* 네 변을 따라 걸으며 안쪽으로 0~1.8%씩 들쭉날쭉 */
    var pts = [], n = 16, j = function () { return (tr() * 1.8).toFixed(2); };
    for (var i = 0; i < n; i++) pts.push((i * 100 / n).toFixed(2) + '% ' + j() + '%');
    for (i = 0; i < n; i++) pts.push((100 - j()) + '% ' + (i * 100 / n).toFixed(2) + '%');
    for (i = 0; i < n; i++) pts.push((100 - i * 100 / n).toFixed(2) + '% ' + (100 - j()) + '%');
    for (i = 0; i < n; i++) pts.push(j() + '% ' + (100 - i * 100 / n).toFixed(2) + '%');
    return 'polygon(' + pts.join(',') + ')';
  }
  var FAN = [['아리', 't1', 's-star'], ['클로브', 't2', ''], ['그웬', 't3', 's-heart'], ['티모', 't2', 's-smile'], ['펭구', 't1', '']];
  var STK = { 's-star': '<svg viewBox="0 0 40 40"><path d="M20 3l4.9 10.6 11.6 1.3-8.6 7.9 2.4 11.4L20 28.4 9.7 34.2l2.4-11.4L3.5 14.9l11.6-1.3z"/></svg>',
    's-heart': '<svg viewBox="0 0 40 40"><path d="M20 35S4 25.5 4 14.5C4 9 8 5 13 5c3.2 0 5.6 1.7 7 4 1.4-2.3 3.8-4 7-4 5 0 9 4 9 9.5C36 25.5 20 35 20 35z"/></svg>',
    's-smile': '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/><circle cx="14" cy="16" r="2.4" class="k"/><circle cx="26" cy="16" r="2.4" class="k"/><path d="M12.5 23.5q7.5 7 15 0" class="l"/></svg>' };
  function collage(w) {
    var all = [w.main].concat(w.more || []);
    return '<figure class="dz-work dz-col" id="dz-' + w.id + '"><div class="dz-collage">' + all.map(function (m, k) {
      var f = FAN[k] || ['', 't1', ''];
      return '<button class="dz-print p' + k + '" type="button" data-li="' + m.i + '" data-cursor="크게 보기" aria-label="' + esc(m.title) + ' 크게 보기">' +
        '<span class="dz-paper" style="clip-path:' + torn() + '"><img src="' + m.thumb + '" alt="' + esc(m.title) + '" width="' + m.w + '" height="' + m.h + '" decoding="async" draggable="false"></span>' +
        '<i class="dz-tape ' + f[1] + '" aria-hidden="true"></i>' + (k % 2 ? '<i class="dz-tape ' + f[1] + ' b" aria-hidden="true"></i>' : '') +
        (f[2] ? '<i class="dz-stk ' + f[2] + '" aria-hidden="true">' + STK[f[2]] + '</i>' : '') +
        '<span class="dz-hand" aria-hidden="true">' + esc(f[0]) + '</span></button>';
    }).join('') +
      /* 낙서: 종이 사이 빈자리에 연필 별과 화살표 */
      '<svg class="dz-doodle d1" viewBox="0 0 120 60" aria-hidden="true"><path d="M6 44c18-30 52-36 86-18"/><path d="M80 15l13 11-16 5"/></svg>' +
      '<svg class="dz-doodle d2" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 6l6 17 18 1-14 11 5 18-15-10-15 10 5-18L6 24l18-1z"/></svg>' +
      '<svg class="dz-doodle d3" viewBox="0 0 90 40" aria-hidden="true"><path d="M4 26c8-14 14 10 22-2s14 10 22-2 14 10 22-2 10 6 16 2"/></svg>' +
      '</div><figcaption class="dz-cap"><b>팬아트 일러스트</b><span class="dz-l">' + esc(w.line) + '</span>' + chips(w.meta) + '</figcaption></figure>';
  }
  /* v3.7 58-1: Kite Labs. 디자인 시스템은 크게(대표 + 시안 판), 같이 만든 장표는 작게 따로 */
  function btn(cls, m, src) {
    return '<button class="' + cls + '" type="button" data-li="' + m.i + '" data-cursor="크게 보기" aria-label="' + esc(m.title) + ' 크게 보기"><img src="' + (src || m.thumb) + '" alt="' + esc(m.title) + '" width="' + m.w + '" height="' + m.h + '" loading="lazy" decoding="async"></button>';
  }
  function kite(w) {
    var m = w.main, v = w.ds.slice(0, 6), pc = w.ds[6];
    return '<figure class="dz-work dz-w dz-kite" id="dz-' + w.id + '" style="--ar:' + (m.w / m.h).toFixed(4) + '">' +
      '<p class="dz-k-lab"><span>디자인 시스템</span><em>처음부터 끝까지 직접 설계</em></p>' +
      '<button class="dz-img" type="button" data-li="' + m.i + '" data-cursor="크게 보기" aria-label="' + esc(m.title) + ' 크게 보기">' +
      '<img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-src="' + m.src + '" alt="' + esc(m.title) + '" width="' + m.w + '" height="' + m.h + '" fetchpriority="low" decoding="async"></button>' +
      '<div class="dz-k-ds">' + v.map(function (x) { return btn('dz-k-v', x); }).join('') + btn('dz-k-pc', pc) + '</div>' +
      '<p class="dz-k-sub">색 조합 시안 여섯 가지와 포인트 컬러 카드 시안</p>' +
      '<p class="dz-k-lab dz-k-lab2"><span>발표 장표</span><em>팀원들과 함께 디자인</em></p>' +
      '<div class="dz-k-sl">' + w.more.map(function (x) { return btn('dz-th', x); }).join('') + '</div>' +
      '<figcaption class="dz-cap"><b>Kite Labs 디자인 시스템</b><span class="dz-l">' + esc(w.line) + '</span>' +
      chips(w.meta) + '<span class="dz-n">' + esc(w.note) + '</span></figcaption></figure>';
  }
  function figure(w, size) {
    if (w.ds) return kite(w);
    if (w.collage) return collage(w);
    var m = w.main, n = (w.more || []).length;
    return '<figure class="dz-work dz-' + size + '" id="dz-' + w.id + '" style="--ar:' + (m.w / m.h).toFixed(4) + '">' +
      '<button class="dz-img" type="button" data-li="' + m.i + '" data-cursor="크게 보기" aria-label="' + esc(m.title) + ' 크게 보기">' +
      '<img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-src="' + (size === 'm' ? m.thumb : m.src) + '" alt="' + esc(m.title) + '" width="' + m.w + '" height="' + m.h + '" fetchpriority="low" decoding="async"></button>' +
      (w.roster ? roster() : '') +
      (n ? '<div class="dz-more" style="--n:' + n + '">' + w.more.map(function (x) {
        return '<button class="dz-th" type="button" data-li="' + x.i + '" data-cursor="크게 보기" aria-label="' + esc(x.title) + ' 크게 보기"><img src="' + x.thumb + '" alt="' + esc(x.title) + '" width="' + x.w + '" height="' + x.h + '" loading="lazy" decoding="async"></button>';
      }).join('') + '</div>' : '') +
      '<figcaption class="dz-cap"><b>' + esc(m.title) + '</b>' + (w.line ? '<span class="dz-l">' + esc(w.line) + '</span>' : '') +
      chips(w.meta) + (w.note ? '<span class="dz-n">' + esc(w.note) + '</span>' : '') + '</figcaption></figure>';
  }

  var h = '<p class="lead dz-lead">디자인조형학부에서 제품, UI, 브랜드를 공부합니다. 도구를 만들 때도 화면과 움직임은 직접 정합니다. 팀 작업에는 팀 프로젝트라고 적었습니다.</p>';
  /* 묶음마다 띠 한 줄 */
  /* v3.7 58-3: 영어학원 포스터도 맨 위 포스터 줄에 */
  h += '<p class="dz-band"><span>포스터와 제품</span><i></i><em>4</em></p>';
  h += '<div class="dz-row dz-r1">' + figure(byId.adot, 'p') + figure(byId.dongle, 'p') + figure(byId.glare, 'p') + figure(byId.sophie, 'p') + '</div>';
  h += '<p class="dz-band"><span>팀 프로젝트</span><i></i><em>3</em></p>';
  h += '<div class="dz-row dz-r2">' + figure(byId.binjari, 'l') + figure(byId.paycheck, 'l') + '</div>';
  h += '<div class="dz-row dz-r3">' + figure(byId.kite, 'w') + '</div>';
  /* v3.6 53-11: 게임 4, 일러스트와 그래픽 2 */
  h += '<p class="dz-band"><span>게임</span><i></i><em>4</em></p>';
  h += '<div class="dz-row dz-r3">' + figure(byId.btr, 'w') + '</div>';
  h += '<div class="dz-row dz-r4">' + figure(byId.grow, 'l') + figure(byId.survival, 'l') + '</div>';
  h += '<div class="dz-row dz-r3 dz-flip">' + figure(byId.ream, 'w') + '</div>';
  h += '<p class="dz-band"><span>일러스트</span><i></i><em>5</em></p>';
  h += '<div class="dz-row dz-r5">' + figure(byId.fanart, 'c') + '</div>';
  /* 스케치 더미 (BRIEF 30): 그리기·물리는 js/site-pile.js */
  var SK = window.SKETCHES || [];
  if (SK.length) {
    h += '<div class="sk-head"><div><h3>스케치 더미</h3><p>제품디자인 수업에서 그린 아이디어 스케치 ' + SK.length + '장. 손으로 먼저 그려 보고 만듭니다.</p></div>' +
      '<div class="sk-tools"><button type="button" class="sk-btn" id="skShuffle">섞기</button><button type="button" class="sk-btn" id="skOpen" disabled>크게 보기</button></div></div>';
    /* 종이 34장은 site-pile.js가 더미가 800px 앞에 올 때 만든다(V34 리뷰 10: 첫 화면 무게·스크롤 끊김) */
    h += '<div class="sk-pile" id="skPile" role="group" aria-label="스케치 ' + SK.length + '장 더미">';
    /* v3.7 58-4: 흩뿌린 더미의 가운데 알약은 뺐다. 휴대폰 넘기기 더미의 안내(종이 위)만 남긴다 */
    h += '<p class="sk-hint" id="skHint" aria-hidden="true"><span class="sk-hint-t">옆으로 밀어 넘기기 · 누르면 크게</span></p>';
    h += '<p class="sk-count mono" id="skCount" aria-hidden="true"></p></div>';
    SK.forEach(function (s, i) { L.push({ img: { src: s.src, w: s.w, h: s.h, title: s.title }, sketch: s, sk: i }); });
  }
  root.innerHTML = h;
  /* 대표 이미지는 화면 800px 앞에서 미리 받는다: 들어온 순간 빈 흰 종이가 보이지 않게(FB48). 썸네일은 lazy 그대로 */
  var mains = [].slice.call(root.querySelectorAll('.dz-img img[data-src]'));
  function srcOf(im) { if (im.dataset.src) { im.src = im.dataset.src; im.removeAttribute('data-src'); } }
  if ('IntersectionObserver' in window) {
    var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { srcOf(e.target); pio.unobserve(e.target); } }); }, { rootMargin: '1400px 0px' });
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

  [].forEach.call(root.querySelectorAll('.dz-stage'), stage);
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-li]');
    if (b) return show(+b.getAttribute('data-li'), b);

  });

  W.design = { works: WORKS, items: L, open: show, skBase: skBase };
  document.dispatchEvent(new Event('design:ready'));
})();
