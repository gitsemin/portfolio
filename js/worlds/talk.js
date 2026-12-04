/* 토크폴리오 / 쉐어폴리오
 * 체험: 가상 macOS 데스크톱 위 브라우저 창에 실제 Talkfolio 앱 사본(demo/talkfolio/index.html#sample)을 iframe으로 띄운다.
 * #sample이면 앱이 업로드 화면을 샘플 작업(Dongle 패키지 렌더)으로 채운 채 시작한다(demo/talkfolio/sample.js).
 * 앱 안 상태와 버튼 위치는 앱이 postMessage로 알려 준다. file://에서도 같은 길로 돈다(iframe 안을 직접 읽지 않는다).
 * 코치마크는 그 위치에 맞춘 투명 대리 요소(.tk-px)를 가리킨다. */
'use strict';
(function () {
  var h = W.h;
  var APP_SRC = 'demo/talkfolio/index.html#sample';
  var APP_W = 1040, APP_H = 650;  /* 앱이 넓은 화면 배치(961px 이상, 높이 640 이상이면 한 화면에 맞춤)로 보이게 이 크기 이상으로 그리고 창에 맞게 줄인다 */
  var MIN_SCALE = .8;            /* 이보다 작게 줄이면 글자가 읽히지 않는다. 그때는 높이 맞춤을 포기하고 앱 안에서 스크롤 */
  var SAMPLE_IMG = 'assets/talk/dongle-box-720.webp';
  var WALL = 'radial-gradient(55% 70% at 88% 0%,rgba(255,160,74,.34),transparent 70%),radial-gradient(45% 60% at 0% 100%,rgba(255,74,54,.14),transparent 70%),linear-gradient(160deg,#F4F1EC,#E2DBD1)';
  var OBJ_3D = 'assets/talk/arch.webp';   /* 3d-final 아치 사본, 427x340 41KB */

  /* 케이스 viz용 데이터. 실제 앱(demo/talkfolio/app.js)의 규칙 모드 순서와 같다. */
  var SHORT = { role: '역할', constraint: '힘든 점', why: '고른 이유', iterate: '갈아엎기', change: '뿌듯한 데', again: '다시 한다면' };
  var SIGNALS = [
    { tag: 'TEAM', words: '팀 · 조별 · 같이', order: ['role', 'constraint', 'why', 'iterate', 'change', 'again'] },
    { tag: 'CLASS', words: '과제 · 수업 · 공모', order: ['constraint', 'why', 'role', 'iterate', 'change', 'again'] },
    { tag: 'SOLO', words: '혼자 · 취미 · 그냥', order: ['why', 'iterate', 'constraint', 'change', 'again', 'role'] }
  ];
  var DEFAULT_ORDER = ['role', 'constraint', 'why', 'iterate', 'change', 'again'];
  var CELLS = ['무슨 문제였나', '어떤 제약과 결정', '무엇이 바뀌었나', '배운 것, 다시 한다면'];

  /* ---------- 아이콘 ---------- */
  var MARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="tkg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF4A36"/><stop offset=".5" stop-color="#FF6B2B"/><stop offset="1" stop-color="#FFA04A"/></linearGradient></defs><rect width="24" height="24" rx="7" fill="url(#tkg)"/><ellipse cx="9" cy="11.6" rx="2" ry="3" fill="#1B0F0C"/><ellipse cx="15" cy="11.6" rx="2" ry="3" fill="#1B0F0C"/></svg>';
  var LOCK = '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2.5" y="5.5" width="7" height="5" rx="1" fill="none" stroke="currentColor"/><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" fill="none" stroke="currentColor"/></svg>';
  var GUIDE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#FAFAF7" stroke="#0C0C0D" stroke-width="1.2"/><path d="M8 12.5l2.6 2.6L16 9.5" fill="none" stroke="#FF4D00" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* 질문은 실제 앱(demo/talkfolio/app.js)의 질문 그대로, 답은 앱이 보기로 내미는 예시 답(quick, hint)이다.
     칸 4개 중 마지막(배운 것)은 앱에 예시 답이 없어서 앱의 회색 안내 글씨를 그대로 둔다.
     p는 케이스 예시 그림에만 쓰는 다듬어진 문장(아래 VIZ_EXAMPLE 설명 참고). */
  var HOME_EX = [
    { chip: '이거 뭐야?', react: '오 새 작업이다', q: '우와, 이거 뭐야?', a: '블루투스 스피커 패키지야', s: 0, p: '블루투스 스피커 Dongle의 패키지 디자인 작업이다.' },
    { chip: '뭐가 힘들었어?', react: '', q: '만들면서 뭐가 제일 힘들었어?', a: '시간이 너무 없었어', s: 1, p: '작업 기간이 짧다는 점이 가장 큰 제약이었다.' },
    { chip: '뭐가 좋아졌어?', react: '', q: '끝나고 나서 뭐가 제일 좋아졌어?', a: '손에 잡기 편해졌어', s: 2, p: '손에 쥐기 편한 형태가 되었다.' }
  ];
  /* ---------- 케이스 viz (BRIEF 사실 목록 안에서만) ---------- */
  /* 예시는 "막 한 말 → 다듬어진 문장"이 보이게 그린다(BRIEF 53-10). 문장 다듬기는 AI를 연결했을 때의 일이라 태그도 그렇게 단다.
     다듬어진 문장(HOME_EX[].p)은 앱의 정리 규칙(답에 없는 내용은 보태지 않는다, 평서체)을 따라 말한 내용만 옮긴 예시다.
     처음 모습은 "시간이 너무 없었어"(VZ_START)를 막 다듬은 순간이다. 그 전 질문(이거 뭐야?)은 이미 문장으로 들어가 있다. */
  var VZ_START = 1;
  function vzCell(k, e, on) {
    var l = '<span class="tk-vz-l">0' + (k + 1) + ' ' + CELLS[k] + '</span>';
    if (!e) return l + '<i class="tk-vz-sk"></i><i class="tk-vz-sk s"></i>';
    if (!on) return l + '<p class="tk-vz-done">' + e.p + '</p>';
    return l + '<div class="tk-vz-tr"><span class="tk-vz-k">말</span><p class="tk-vz-raw">' + e.a + '</p>' +
      '<span class="tk-vz-k on">문장</span><p class="tk-vz-s"><span class="tk-vz-hl">' + e.p + '</span></p></div>';
  }
  function vzCells(filled, on) {
    return CELLS.map(function (c, k) {
      return '<div class="tk-vz-cell' + (k === on ? ' on' : '') + '">' + vzCell(k, filled[k] != null ? HOME_EX[filled[k]] : null, k === on) + '</div>';
    }).join('');
  }
  function vzStartFill() { var f = {}; f[HOME_EX[0].s] = 0; return f; }
  var VIZ_EXAMPLE = (function () {
    var e = HOME_EX[VZ_START], f = vzStartFill(); f[e.s] = VZ_START;
    return '<div class="tk-vz-wrap"><img class="tk-vz-3d" src="' + OBJ_3D + '" alt="" width="427" height="340" loading="lazy" decoding="async" aria-hidden="true"><div class="viz tk-vz-ex" data-i="' + VZ_START + '" role="img" aria-label="예시. 만들면서 뭐가 제일 힘들었어라는 질문에 시간이 너무 없었어라고 막 답하면, 그 말이 어떤 제약과 결정 칸에 작업 기간이 짧다는 점이 가장 큰 제약이었다라는 문장으로 다듬어져 들어갑니다.">' +
      '<span class="tk-vz-l tk-vz-tag">EXAMPLE · 말 → 문장 · AI 연결 모드</span>' +
      '<div class="tk-vz-col tk-vz-shot"><img src="' + SAMPLE_IMG + '" alt="" width="720" height="497" loading="lazy" decoding="async">' +
        '<div class="tk-vz-call"><span class="tk-vz-react">' + (e.react || ' ') + '</span><p class="tk-vz-q">' + e.q + '</p><p class="tk-vz-a">' + e.a + '</p></div></div>' +
      '<svg class="tk-vz-arrow" viewBox="0 0 96 24" aria-hidden="true"><path d="M2 12H88" fill="none" stroke="var(--ink)" stroke-width="1.2"/><path d="M80 5l8 7-8 7" fill="none" stroke="var(--ink)" stroke-width="1.2"/></svg>' +
      '<div class="tk-vz-col tk-vz-doc">' + vzCells(f, e.s) + '</div>' +
      '<p class="tk-vz-cap">막 한 말도 자소서와 포트폴리오에 옮길 문장으로 다듬어 적어 줍니다. 말에 없는 내용은 보태지 않습니다.</p>' +
    '</div></div>';
  })();
  var VIZ_RULES = (function () {
    var rows = SIGNALS.map(function (s) { return [s.tag, s.words, s.order]; }).concat([['DEFAULT', '신호 없음', DEFAULT_ORDER]]);
    return '<div class="viz tk-vz-rules" role="img" aria-label="첫 답에 들어 있는 말에 따라 다음 질문 순서가 바뀝니다. 팀 작업이면 역할부터, 수업 과제면 힘든 점부터, 혼자 만든 거면 고른 이유부터 묻습니다.">' +
      '<div class="tk-vz-rh"><span class="tk-vz-l">첫 답에서 찾는 말</span><span class="tk-vz-l">다음에 묻는 순서</span></div>' +
      rows.map(function (r) {
        return '<div class="tk-vz-row" data-fill><span class="tk-vz-sig"><span class="tk-vz-l">' + r[0] + '</span>' + r[1] + '</span>' +
          '<svg class="tk-vz-line" viewBox="0 0 40 10" preserveAspectRatio="none" aria-hidden="true"><path data-draw d="M0 5H40" stroke="var(--ink)" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>' +
          '<ol class="tk-vz-ord">' + r[2].map(function (k, j) { return '<li' + (j ? '' : ' class="first"') + '>' + SHORT[k] + '</li>'; }).join('') + '</ol></div>';
      }).join('') +
      '<p class="tk-vz-foot">모인 답은 문제, 결정, 결과, 배운 것 네 칸에 나뉘어 들어갑니다. 키가 없으면 말한 그대로 들어가고, AI를 연결하면 사진을 보고 되묻고 문장을 다듬습니다.</p></div>';
  })();

  /* ---------- 모니터 미리보기 (실제 앱의 "사진에 짚기" 화면을 따라 그린 축소판) ---------- */
  var CUR = '<svg class="tkp-cur" viewBox="0 0 20 24" aria-hidden="true"><path d="M2 1.5v18.2l4.9-4.6 3.1 7 3.3-1.5-3.1-6.8 6.6-.3z" fill="#17161A" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  var HOME =
    '<div class="home talk">' +
      '<div class="pv-cam">' +
        '<i class="tkp-amb" aria-hidden="true"></i>' +
        '<div class="tkp-top"><i class="tkp-mk"></i><b>Talkfolio</b><span class="tkp-nav">목록</span>' +
          '<span class="tkp-seg"><span>대화형</span><span class="on">사진에 짚기</span></span>' +
          '<span class="tkp-sp"></span><span class="tkp-pill">규칙 기반</span></div>' +
        /* 첫 화면: 실제 앱의 올리기 화면 (사진 칸 + "뭘 자랑할 거야?" 카드) */
        '<div class="tkp-up">' +
          '<div class="tkp-drop"><b>더 있으면 더 던져 줘</b><span>사진, 캡처, PDF 다 돼</span></div>' +
          '<figure class="tkp-thumb"><img src="' + SAMPLE_IMG + '" alt="" width="720" height="497" decoding="async"><i class="tkp-x"></i></figure>' +
          '<div class="tkp-form">' +
            '<b class="tkp-fh">뭘 자랑할 거야?</b>' +
            '<span class="tkp-lb">제목</span>' +
            '<div class="tkp-in"><span class="tkp-title">블루투스 스피커 Dongle 패키지</span></div>' +
            '<span class="tkp-lb">어떤 작업이야?</span>' +
            '<div class="tkp-opts"><span class="tkp-opt on"><b>완성작</b><small>끝까지 만든 것</small></span><span class="tkp-opt"><b>중단작</b><small>엎은 것도 자랑거리야</small></span></div>' +
            '<div class="tkp-acts"><span class="tkp-go">자랑 시작' + CUR + '</span><span class="tkp-cancel">취소</span></div>' +
          '</div>' +
        '</div>' +
        /* 둘째 화면: 사진에 짚기 (사진 + 되묻는 카드 + 포트폴리오 네 칸) */
        '<div class="tkp-iv">' +
          '<div class="tkp-stage">' +
            '<figure class="tkp-photo"><img src="' + SAMPLE_IMG + '" alt="" width="720" height="497" decoding="async"></figure>' +
            '<div class="tkp-call">' +
              '<div class="tkp-who"><i class="tkp-mk"></i><span class="tkp-react">오 새 작업이다</span></div>' +
              '<p class="tkp-q"><span class="tkp-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="tkp-qt">우와, 이거 뭐야?</span></p>' +
              '<div class="tkp-ta"><span class="tkp-ph">자랑하듯 막 말해</span><span class="tkp-type">블루투스 스피커 패키지야</span></div>' +
              '<div class="tkp-btns"><span class="tkp-next">다음' + CUR + '</span><span class="tkp-skip">건너뛰기</span></div>' +
              '<div class="tkp-chips"><span class="tkp-cue">눌러서 말해 보기</span>' + HOME_EX.map(function (e, i) {
                return '<span class="tkp-chip' + (i ? '' : ' on') + '" data-ex="' + i + '">' + e.chip + '</span>';
              }).join('') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="tkp-slots">' + CELLS.map(function (c, i) {
            var e = HOME_EX.filter(function (x) { return x.s === i; })[0];
            return '<div class="tkp-slot s' + i + '"><b>' + c + '</b>' + (e ? '<p>' + e.a + '</p>' : '<p class="tkp-hint">하나만 꼽자면</p>') + '</div>';
          }).join('') + '</div>' +
        '</div>' +
      '</div>' +
      '<span class="home-strip">04 · 토크폴리오 · CLICK TO ENTER</span>' +
    '</div>';

  /* 모니터 화면 위 손놀림: 화면에 마우스를 올리면 지금 예시 답이 한 글자씩 쳐지고, 질문 칩을 누르면 다른 예시로 바뀌어 다시 쳐진다.
     화면 전체는 shell의 투명 버튼(#screenHit)이 덮고 있어서, 칩은 좌표로 찾고(elementsFromPoint, 3D 기울기에도 맞다)
     칩 위 클릭만 capture 단계에서 가로채 세계로 들어가지 않게 한다. 칩 밖을 누르면 원래대로 들어간다. */
  (function () {
    var timer = 0, cur = 0;
    function home() {
      var hm = document.querySelector('.slide[data-key="talk"] .home.talk');
      return hm && hm.classList.contains('is-active') ? hm : null;
    }
    function chipAt(x, y) {
      if (!document.elementsFromPoint) return null;
      var els = document.elementsFromPoint(x, y);
      for (var i = 0; i < els.length; i++) if (els[i].classList && els[i].classList.contains('tkp-chip') && els[i].closest('.home.talk.is-active')) return els[i];
      return null;
    }
    function say(hm, i) {
      var e = HOME_EX[i], q = hm.querySelector('.tkp-qt'), r = hm.querySelector('.tkp-react'), t = hm.querySelector('.tkp-type');
      clearInterval(timer); cur = i;
      hm.classList.add('tk-live'); hm.classList.remove('tk-done');
      q.textContent = e.q; r.textContent = e.react; r.hidden = !e.react;
      [].forEach.call(hm.querySelectorAll('.tkp-chip'), function (c, k) { c.classList.toggle('on', k === i); });
      [].forEach.call(hm.querySelectorAll('.tkp-slot'), function (s, k) { s.classList.toggle('hot', k === e.s); });
      if (W.reduce) { t.textContent = e.a; hm.classList.add('tk-done'); return; }
      var n = 0; t.textContent = '';
      timer = setInterval(function () {
        t.textContent = e.a.slice(0, ++n);
        if (n >= e.a.length) {
          clearInterval(timer);
          hm.classList.add('tk-done');
          var p = hm.querySelector('.tkp-slot.s' + e.s + ' p'); if (p) p.textContent = e.a;
        }
      }, 70);
    }
    function bind() {
      var screen = document.getElementById('screen');
      if (!screen) return;
      screen.addEventListener('pointerenter', function (e) {
        var hm = home(); if (hm && e.pointerType === 'mouse' && !hm.classList.contains('tk-live')) say(hm, cur);
      });
      screen.addEventListener('pointerleave', function () {
        var hm = document.querySelector('.home.talk.tk-live');
        clearInterval(timer);
        if (hm) hm.classList.remove('tk-live', 'tk-done', 'tk-over');
      });
      screen.addEventListener('pointermove', function (e) {
        var hm = home(); if (!hm) return;
        var c = chipAt(e.clientX, e.clientY);
        hm.classList.toggle('tk-over', !!c);
        [].forEach.call(hm.querySelectorAll('.tkp-chip'), function (k) { k.classList.toggle('hov', k === c); });
      });
      document.addEventListener('click', function (e) {
        var hm = home(); if (!hm || !screen.contains(e.target)) return;
        var c = chipAt(e.clientX, e.clientY); if (!c) return;
        e.stopPropagation(); e.preventDefault();
        say(hm, +c.getAttribute('data-ex'));
      }, true);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind); else bind();
  })();

  /* 케이스 예시 그림(VIZ_EXAMPLE)도 손에 반응한다: 마우스를 올리거나 누를 때마다 다음 예시 질문으로 넘어가
     답이 한 글자씩 쳐지고, 오른쪽 칸에 그 말과 다듬어진 문장이 함께 들어간다. 세 예시를 다 돌면 처음 모습으로 돌아간다. */
  (function () {
    var timer = 0, finish = null;
    function play(ex) {
      if (finish) finish();   /* 치던 답은 마저 채우고 넘어간다 */
      var i = ((+ex.getAttribute('data-i') || 0) + 1) % HOME_EX.length, e = HOME_EX[i];
      var doc = ex.querySelector('.tk-vz-doc'), q = ex.querySelector('.tk-vz-q'), a = ex.querySelector('.tk-vz-a'), r = ex.querySelector('.tk-vz-react');
      if (!ex._f) { ex._f = vzStartFill(); ex._f[HOME_EX[VZ_START].s] = VZ_START; }
      if (i === VZ_START) ex._f = vzStartFill();   /* 한 바퀴 돌면 처음 모습으로 */
      ex.setAttribute('data-i', i);
      clearInterval(timer);
      doc.innerHTML = vzCells(ex._f, e.s);
      q.textContent = e.q; r.textContent = e.react || ' ';
      ex.classList.remove('tk-vz-pop'); void ex.offsetWidth; ex.classList.add('tk-vz-pop', 'tk-vz-typing');
      function done() {
        clearInterval(timer); finish = null;
        a.textContent = e.a; ex.classList.remove('tk-vz-typing');
        ex._f[e.s] = i; doc.innerHTML = vzCells(ex._f, e.s);   /* 막 한 말과 다듬어진 문장이 함께 들어간다 */
      }
      if (W.reduce) return done();
      var n = 0; a.textContent = ''; finish = done;
      timer = setInterval(function () { a.textContent = e.a.slice(0, ++n); if (n >= e.a.length) done(); }, 70);
    }
    function hit(e) { return e.target && e.target.closest ? e.target.closest('.case-talk .tk-vz-ex') : null; }
    document.addEventListener('pointerenter', function (e) {
      var ex = e.pointerType === 'mouse' && e.target && e.target.classList && e.target.classList.contains('tk-vz-ex') ? e.target : null;
      if (ex) play(ex);
    }, true);
    /* 치는 중에 누르면 그 답을 바로 채우고, 다 쳐진 뒤 누르면 다음 예시로 */
    document.addEventListener('click', function (e) { var ex = hit(e); if (ex) { if (finish && ex.classList.contains('tk-vz-typing')) finish(); else play(ex); } });
  })();

  /* TOOLS 무대(V33 2.2)의 토크폴리오 행 캐릭터: 주황 그라데이션 말풍선이 앱 얼굴과 함께 튀어나와
     "…" 뒤에 실제 앱의 첫 질문을 하고, 머무는 동안 앱의 다음 질문들로 바뀐다.
     W.talkParts.peek(el) → 그만두는 함수. el 안에 붙는다(위치는 .tk-peek을 부른 쪽이 정해도 된다). */
  W.talkParts = {
    peek: function (el) {
      var t = W.h('span', { class: 'tk-peek-t' }, HOME_EX[0].q);
      var node = W.h('div', { class: 'tk-peek', 'aria-hidden': 'true' }, [
        W.h('i', { class: 'tk-peek-mk' }),
        W.h('span', { class: 'tk-peek-b' }, [W.h('span', { class: 'tk-peek-dots' }, [W.h('i'), W.h('i'), W.h('i')]), t])
      ]);
      el.appendChild(node);
      var ids = [], k = 0;
      function later(f, ms) { ids.push(setTimeout(f, ms)); }
      if (W.reduce) node.classList.add('on', 'said');
      else {
        requestAnimationFrame(function () { node.classList.add('on'); });
        later(function () { node.classList.add('said'); }, 650);
        (function next() {
          later(function () {
            node.classList.remove('said');
            later(function () { k = (k + 1) % HOME_EX.length; t.textContent = HOME_EX[k].q; node.classList.add('said'); }, 450);
            next();
          }, 2800);
        })();
      }
      return function () { ids.forEach(clearTimeout); node.classList.remove('on'); setTimeout(function () { node.remove(); }, W.reduce ? 0 : 250); };
    }
  };

  W.worlds.talk = {
    no: '04',
    title: '토크폴리오',
    line: '작업 사진을 올리고 자랑하듯 말하면, 친구처럼 되물어서 포트폴리오 문장으로 정리해 줍니다. 창업 준비 중인 쉐어폴리오에 붙일 시제품이고, 쉐어폴리오 학생 설문에는 74명이 답했습니다.',
    live: false,
    name: '토크폴리오 <small>창업 준비 중인 쉐어폴리오의 앱 · 실제 앱</small>',
    wall: WALL,
    home: HOME,
    preview: {
      still: 3,
      steps: [
        { dur: 2600, cap: '작업 사진 한 장을 올리면' },
        { dur: 1900, cap: '친구처럼 되묻고' },
        { dur: 2100, cap: '편하게 답하면' },
        { dur: 2600, cap: '포트폴리오 네 칸이 하나씩 채워집니다' }
      ]
    },

    case: {
      headline: '자랑하듯 말하면 포트폴리오 문장이 됩니다',
      lede: '작업 사진을 올리고 자랑하듯 편하게 말하면, AI가 친구처럼 되물어 포트폴리오에 쓸 문장으로 정리해 줍니다. 창업 준비 중인 쉐어폴리오에 붙일 시제품입니다.',
      meta: [
        ['ROLE', '대표 · 기획 · 디자인 · 개발'],
        ['PERIOD', '모두의창업 진행 중'],
        ['STACK', 'Web · LLM 모드 + 규칙 모드']
      ],
      what: '작업을 자랑하듯 편하게 말하면 AI가 되물어서 포트폴리오에 쓸 문장으로 정리해 주는 앱 프로토타입입니다. 제가 대표로 기획과 개발을 맡은 창업 아이템 쉐어폴리오의 한 기능으로 만들고 있습니다.',
      chapters: [
        {
          id: 'what', label: '무엇을 하나', crit: ['AI-NATIVE', 'BUILD'],
          body: '<p>작업 사진을 올리고 이야기를 편하게 하면 앱이 친구처럼 반말로 되묻고, 답은 문제, 결정, 결과, 배운 것 네 칸에 나뉘어 쌓입니다. 좋은 점은 말을 다듬어 준다는 데 있습니다. “시간이 너무 없었어”처럼 막 말해도 AI를 연결하면 “작업 기간이 짧다는 점이 가장 큰 제약이었다.”처럼 자소서와 포트폴리오에 그대로 옮길 문장으로 바꿔 적어 줍니다.</p>' +
            '<p>답에 없는 내용은 보태지 않고, 없는 성과를 부추기는 질문도 하지 않도록 규칙으로 막아 두었습니다.</p>' +
            '<p>AI 키가 없을 때는 규칙 기반 질문으로 끝까지 동작합니다. 위 컴퓨터 속 토크폴리오 화면에 들어가면 이 실제 앱을 그 모드로, 제 제품디자인 작업 사진 한 장을 샘플로 바로 써 볼 수 있습니다.</p>',
          viz: VIZ_EXAMPLE
        },
        {
          id: 'rules', label: '키가 없을 때의 질문 규칙', crit: ['BUILD'],
          body: '<p>첫 답에 팀, 과제, 혼자 같은 말이 들어 있으면 그에 맞춰 다음 질문 순서를 바꿉니다. 팀 작업이면 어디까지 맡았는지부터, 수업 과제면 무엇이 힘들었는지부터, 혼자 만든 거면 왜 그 방법을 골랐는지부터 묻습니다.</p>',
          viz: VIZ_RULES
        },
        {
          id: 'founder', label: '쉐어폴리오', crit: ['PUBLISH', 'VALIDATE'],
          body: '<p>토크폴리오는 창업 아이템 쉐어폴리오에 붙일 앱입니다. 쉐어폴리오는 합격한 선배의 실제 포트폴리오를 선배의 해설과 함께 보여 주는 서비스이고, 랜딩 sharefolio.kr을 운영하고 있습니다. 학생 설문 74명, 현직자 19명 인터뷰, 모두의창업 1라운드 진출까지의 이야기는 <a class="tk-fd-link" href="#founder">Founder</a>에 따로 적었습니다.</p>'
        }
      ],
      metrics: [
        { value: 74, suffix: '명', label: '설문 응답' },
        { value: 19, suffix: '명', label: '현직자 인터뷰' }
      ],
      bpv: {
        build: ['대표로 기획 · 디자인 · 개발', '빌드 없는 웹앱, 키 없으면 규칙 모드'],
        publish: ['sharefolio.kr, hongsemin.com 운영', '모두의창업 진행 중'],
        validate: ['학생 설문 74명', '현직자 19명 인터뷰'],
        ai: ['LLM 모드는 사진을 보고 되묻고 문장을 다듬음', '키가 없으면 규칙 모드로 계속 동작']
      },
      links: [
        { href: 'https://sharefolio.kr', label: 'sharefolio.kr ↗' },
        { href: 'https://hongsemin.com', label: 'hongsemin.com ↗' }
      ],
      note: '체험 화면은 실제 Talkfolio 앱의 사본을 키 없는 규칙 모드로 띄운 것입니다. 답은 이 브라우저에만 저장됩니다.'
    },

    mount: function (root) {
      var T = W.timers(), coach = null, sfWin = null, hooks = {}, mkWin = W.win, reduce = W.reduce;
      var st = { screen: '', filled: 0, answered: 0, sample: false, rects: {}, heard: false };
      var scale = 1;

      var d = W.desk(root, { os: 'mac', wallpaper: WALL });
      d.el.classList.add('tk-desk');
      /* 바탕화면 3D 아치는 뺐다: 두 창이 바탕화면을 거의 다 덮어 창에 안 닿는 자리가 아래 띠뿐이고, 거기선 떠도는 아이콘처럼 보였다. 아치는 실제 기록(케이스) 예시 그림에 남아 있다 */
      if (d.bar) d.bar.insertBefore(h('span', { class: 'tk-menu', 'aria-hidden': 'true' }, [h('b', {}, 'Talkfolio'), h('span', {}, '파일'), h('span', {}, '편집'), h('span', {}, '보기'), h('span', {}, '창')]), d.bar.children[1] || null);

      /* ---------- 실제 앱 창 (브라우저) ---------- */
      var frame = h('iframe', { class: 'tk-frame', src: APP_SRC, title: 'Talkfolio 실제 앱 (규칙 기반 모드)' });
      var px = {};   /* 코치마크용 대리 요소: 앱 안 버튼 위치를 따라간다 */
      var wrap = h('div', { class: 'tk-frame-w' }, [frame].concat(['start', 'answer', 'slots', 'result'].map(function (k) {
        return (px[k] = h('span', { class: 'tk-px', 'data-px': k, 'aria-hidden': 'true' }));
      })));
      var appBody = h('div', { class: 'tk-br' }, [
        h('div', { class: 'tk-url' }, [
          h('span', { class: 'tk-url-f' }, [h('span', { class: 'tk-url-l', html: LOCK }), h('span', { class: 'tk-url-t' }, 'talkfolio · 실제 앱')]),
          h('span', { class: 'tk-mode-c' }, [h('i'), h('b', {}, '체험 모드'), ' · AI 키 없이 규칙으로 답해요']),
          h('a', { class: 'tk-url-go', href: APP_SRC, target: '_blank', rel: 'noopener', 'data-cursor': 'OPEN ↗' }, '새 탭 ↗')
        ]),
        wrap
      ]);
      var app = mkWin(d, { id: 'app', title: 'Talkfolio', icon: MARK, theme: 'light', x: '2.4%', y: '16px', w: '70%', h: 'calc(100% - 128px)', cls: 'tk-win tk-app', body: appBody, mobileOrder: 2 });

      /* 앱을 APP_W 폭으로 그리고 창에 맞춰 줄인다. 좁은 화면(compact)에서는 앱 자체의 모바일 배치를 쓴다 */
      function fit() {
        var w = wrap.clientWidth, hh = wrap.clientHeight;
        if (!w || !hh) return;
        if (d.el.classList.contains('compact')) scale = 1;
        else {
          scale = Math.min(1, w / APP_W, hh / APP_H);
          if (scale < MIN_SCALE) scale = Math.min(1, w / APP_W);
        }
        if (scale === 1) { frame.style.width = frame.style.height = frame.style.transform = ''; }
        else { frame.style.width = (w / scale) + 'px'; frame.style.height = (hh / scale) + 'px'; frame.style.transform = 'scale(' + scale + ')'; }
        place();
      }
      var ro = window.ResizeObserver ? new ResizeObserver(fit) : null;
      if (ro) ro.observe(wrap); else T.i(fit, 500);
      fit();

      function place() {
        Object.keys(px).forEach(function (k) {
          var r = st.rects[k], s = px[k].style;
          var vis = r && (r[1] + r[3] > 0) && (r[1] < wrap.clientHeight / scale);
          /* 아직 위치를 모르면 앱 위쪽 가장자리를 가리킨다. 앱 전체를 가리키면 말풍선이 앱 화면 위에 얹힌다 */
          if (!vis) { s.left = '0'; s.top = '0'; s.width = '100%'; s.height = '2px'; px[k].classList.remove('on'); return; }
          /* 자랑 시작은 좌우로 조금 넓혀 가리킨다. 왼쪽에 붙는 말풍선이 카드 가장자리를 덮지 않게 */
          var gx = k === 'start' ? 18 : 0;
          /* 네 칸 줄은 첫 칸(방금 답이 들어간 칸)만 가리킨다. 줄 가운데를 가리키면 말풍선이 앱의 다음 버튼을 덮는다 */
          var rw = k === 'slots' ? r[2] / 4 : r[2];
          s.left = (r[0] - gx) * scale + 'px'; s.top = Math.max(0, r[1] * scale) + 'px';
          s.width = (rw + gx * 2) * scale + 'px'; s.height = Math.min(r[3] * scale, wrap.clientHeight - Math.max(0, r[1] * scale)) + 'px';
          px[k].classList.add('on');
        });
      }

      /* ---------- 시작 안내 창 ---------- */
      var stepEls = [], cellN, note;
      var guideBody = h('div', { class: 'tk-gd' }, [
        h('span', { class: 'tk-lab' }, 'TRY THE REAL APP'),
        h('h3', { class: 'tk-gd-h' }, '샘플 작업으로 바로 해 봅니다'),
        h('p', { class: 'tk-gd-p' }, '왼쪽은 실제 Talkfolio 앱입니다. 제가 만든 블루투스 스피커 Dongle의 패키지 렌더를 샘플로 올려 두었어요.'),
        h('figure', { class: 'tk-gd-fig' }, [
          h('img', { src: SAMPLE_IMG, alt: '샘플 작업. 블루투스 스피커 Dongle 패키지 렌더', width: 720, height: 497, decoding: 'async' }),
          h('figcaption', { class: 'tk-lab' }, 'SAMPLE · DONGLE PACKAGE')
        ]),
        h('ol', { class: 'tk-gd-steps' }, [
          ['자랑 시작 누르기'],
          ['질문에 한 줄씩 답하기'],
          ['네 칸이 차면 정리 보기']
        ].map(function (s, i) {
          var li = h('li', { class: 'tk-gd-s' + (i ? '' : ' now') }, [h('span', { class: 'tk-gd-n' }, '0' + (i + 1)), h('b', {}, s[0]), i === 1 ? (cellN = h('span', { class: 'tk-gd-c' }, '0 / 4')) : null]);
          stepEls.push(li); return li;
        })),
        h('div', { class: 'tk-gd-acts' }, [
          h('button', { type: 'button', class: 'tk-go', onclick: restart }, '샘플로 처음부터'),
          h('a', { class: 'tk-gd-link', href: '#founder', onclick: toFounder }, '쉐어폴리오 창업 이야기 ↓')
        ]),
        note = h('p', { class: 'tk-gd-note' }, 'AI 키 없이 규칙으로 답하는 체험 모드입니다. 답은 이 브라우저에만 저장됩니다. 내 사진을 올려도 됩니다.')
      ]);
      mkWin(d, { id: 'guide', title: '시작하기', icon: GUIDE, theme: 'light', x: '74%', y: '16px', w: '23.6%', h: 'calc(100% - 128px)', cls: 'tk-win tk-guide', body: guideBody, mobileOrder: 1 });

      function send(cmd, what) { try { frame.contentWindow.postMessage({ src: 'talk-site', cmd: cmd, what: what }, '*'); } catch (e) {} }
      /* 코치 단계가 가리킬 앱 안 요소를 한 번 보이게 스크롤한다. 앱이 아직 안 떴으면 첫 소식이 올 때 보낸다 */
      var want = null;
      function reveal(what) { want = what; if (st.heard) { send('reveal', what); want = null; } }
      function restart() {
        send('sample');
        if (d.el.classList.contains('compact')) T.t(function () { app.el.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }, 60);
      }
      function toFounder(e) {
        var target = document.getElementById('founder') || document.getElementById('case-talk');
        if (!W.stage || !target) return;            /* 없으면 기본 링크 동작 */
        e.preventDefault();
        W.stage.exit();
        setTimeout(function () { W.stage.scrollToEl(target); }, 700);
      }

      /* ---------- 독 ---------- */
      var dock = h('nav', { class: 'tk-dock', 'aria-label': '독' }, [
        h('button', { type: 'button', class: 'tk-dk on', 'data-dock': 'app', 'aria-label': 'Talkfolio 창 앞으로', onclick: function () { app.focus(); } }, [h('span', { class: 'tk-dk-i', html: MARK }), h('span', { class: 'tk-dk-l' }, 'Talkfolio')]),
        h('span', { class: 'tk-dk-sep', 'aria-hidden': 'true' }),
        h('button', { type: 'button', class: 'tk-dk', 'data-dock': 'sharefolio', 'aria-label': 'sharefolio.kr 열기', onclick: openSf }, [h('span', { class: 'tk-dk-i tk-dk-sf' }, 'sf'), h('span', { class: 'tk-dk-l' }, 'sharefolio.kr')])
      ]);
      d.area.appendChild(dock);

      function openSf() {
        var btn = dock.querySelector('[data-dock=sharefolio]');
        if (sfWin && sfWin.el.isConnected) { sfWin.focus(); return; }
        var b = h('div', { class: 'tk-br' }, [
          h('div', { class: 'tk-url' }, [h('span', { class: 'tk-url-f' }, [h('span', { class: 'tk-url-l', html: LOCK }), 'sharefolio.kr']),
            h('a', { class: 'tk-url-go', href: 'https://sharefolio.kr', target: '_blank', rel: 'noopener', 'data-cursor': 'OPEN ↗' }, '새 탭 ↗')]),
          h('div', { class: 'tk-frame-w tk-sf-w' }, [h('iframe', { class: 'tk-frame', src: 'https://sharefolio.kr', title: 'sharefolio.kr 실제 사이트', loading: 'lazy', referrerpolicy: 'no-referrer' })]),
          h('p', { class: 'tk-sf-cap' }, [
            '합격한 선배의 실제 포트폴리오를 선배 해설과 함께 보여 주는 서비스입니다. 토크폴리오는 여기에 붙일 앱입니다. ',
            h('a', { href: '#founder', onclick: toFounder }, '창업 이야기 ↓')
          ])
        ]);
        sfWin = mkWin(d, { id: 'sharefolio', title: 'sharefolio.kr', theme: 'light', x: '18%', y: '7%', w: '58%', h: '80%', cls: 'tk-win tk-sf', body: b, mobileOrder: 3,
          onclose: function () { btn.classList.remove('on'); } });
        sfWin.focus(); btn.classList.add('on');
        if (d.el.classList.contains('compact')) T.t(function () { sfWin.el.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }, 60);
      }

      /* ---------- 앱이 보내는 상태 ---------- */
      function fire(name) { var f = hooks[name]; if (f) { hooks[name] = null; f(); } }
      function setStep(n) { stepEls.forEach(function (li, i) { li.classList.toggle('done', i < n); li.classList.toggle('now', i === n); }); }
      function onMsg(e) {
        if (e.source !== frame.contentWindow || !e.data || e.data.src !== 'talkfolio') return;
        var m = e.data, prevA = st.answered, prevS = st.screen;
        var first = !st.heard;
        st.heard = true; st.screen = m.screen; st.filled = m.filled | 0; st.answered = m.answered | 0; st.sample = !!m.sample; st.rects = m.rects || {};
        cellN.textContent = st.filled + ' / 4';
        setStep(st.screen === 'result' ? 3 : st.screen === 'interview' ? (st.filled >= 4 ? 2 : 1) : 0);
        if (st.screen === 'interview' || st.screen === 'result') fire('started');
        if (st.answered > prevA && prevS) { fire('answered'); }
        place();
        if (first && want) reveal(want);
        if (!started && (st.rects.start || st.screen !== 'upload')) { started = 1; T.t(function () { started = false; startCoach(); }, 300); }
      }
      window.addEventListener('message', onMsg);
      frame.addEventListener('load', function () { send('ping'); });

      /* ---------- 튜토리얼 ----------
       * 앱이 버튼 위치를 알려 온 뒤에 시작한다(늦게 뜨면 5초 뒤 그냥 시작). 말풍선은 버튼 옆, 앱의 빈 쪽에 둔다:
       * 넓은 화면은 카드 왼쪽(사진 칸), 좁은 화면은 버튼 아래. 위로 두면 작업 종류 고르기 칸을 덮는다 */
      var started = false, wantCoach = false;
      function startCoach() {
        if (started) return;
        if (!introDone) { wantCoach = true; return; }   /* 안내 칩이 접힌 뒤에 코치 말풍선이 뜬다: 둘이 겹치지 않게 */
        started = true;
        var narrow = d.el.classList.contains('compact');
        function wait(name, now, what) {
          return function (next) {
            if (what) reveal(what);
            if (now && now()) { var id0 = setTimeout(next, 0); return function () { clearTimeout(id0); }; }
            hooks[name] = next;
            return function () { if (hooks[name] === next) hooks[name] = null; };
          };
        }
        function timer(ms, what) { return function (next) { if (what) reveal(what); var id = setTimeout(next, ms); return function () { clearTimeout(id); }; }; }
        coach = W.coach(root, [
          { target: px.start, text: '샘플 작업이 올라가 있어요. 자랑 시작을 눌러 보세요', placement: narrow ? 'bottom' : 'left',
            until: wait('started', function () { return st.screen === 'interview' || st.screen === 'result'; }, 'start') },
          { target: px.answer, text: '친구처럼 되묻는 질문이에요. 한 줄만 편하게 답하고 다음을 눌러 보세요', placement: 'left',
            until: wait('answered', function () { return st.screen === 'result'; }, 'answer') },
          { target: px.slots, text: '방금 한 말이 포트폴리오 네 칸 중 한 칸에 들어갔어요. 네 칸이 차면 정리된 문장이 나옵니다', placement: 'top', until: timer(3600, 'slots') },
          { target: '[data-dock=sharefolio]', text: '이 앱을 붙일 서비스, 쉐어폴리오의 실제 랜딩입니다', placement: 'top', until: 'click' }
        ], { key: 'talk', done: '앱 안에서 끝까지 답하면 정리된 결과를 볼 수 있어요' });
      }

      /* ---------- 들어올 때 한 줄 안내 ----------
       * 공용 코치 칩(.coach-intro)은 화면 아래 고정이라 독과 겹친다. 같은 모양을 여기서 띄우되
       * 독 위 16px을 따라가고(좁은 화면은 독이 스크롤로 움직인다), 3초 뒤 접힌다. 코치는 그다음. */
      var introDone = false, introRaf = 0, chip = null;
      function endIntro() {
        cancelAnimationFrame(introRaf);
        if (chip) chip.remove();
        chip = null; introDone = true;
        if (wantCoach) startCoach();
      }
      (function showIntro() {
        try { if (sessionStorage.getItem('semin.coach.talk')) { introDone = true; return; } } catch (e) {}
        chip = h('div', { class: 'coach-intro tk-intro', role: 'status' }, [h('i', { 'aria-hidden': 'true' }), '실제 Talkfolio 앱입니다. 작업 사진 한 장을 올리면 친구처럼 되묻고 포트폴리오 문장으로 정리합니다']);
        (root.closest('.world') || document.body).appendChild(chip);
        var lastB = '';
        (function follow() {
          var r = dock.getBoundingClientRect(), vh = innerHeight;
          var b = r.height && r.top < vh && r.bottom > 0 ? Math.round(vh - r.top + 16) + 'px' : '';
          if (b !== lastB) { chip.style.bottom = b; lastB = b; }
          introRaf = requestAnimationFrame(follow);
        })();
        T.t(function () { chip.classList.add('out'); T.t(endIntro, reduce ? 0 : 420); }, 3000);
      })();
      T.t(startCoach, 5000);

      return function () {
        T.clear(); hooks = {}; cancelAnimationFrame(introRaf); if (chip) chip.remove();
        window.removeEventListener('message', onMsg);
        if (ro) ro.disconnect();
        if (coach && coach.stop) coach.stop();
        if (d.destroy) d.destroy();
      };
    }
  };
  W.order.push('talk');
})();
