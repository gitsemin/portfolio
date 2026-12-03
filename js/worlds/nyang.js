/* 냥교수: 앞에 띄운 탭을 Claude가 보고, 딴짓이면 작업표시줄 위 도트 고양이가 말을 걸고, 핑계를 듣고, 탭을 닫는다.
   그림과 UI는 실제 앱(D:\claude code\focus-guard\ui)에서 옮겨 왔다.
   - 고양이: ui/pixelcat.js 격자(40x22, 30x16)를 그대로 PNG로 구운 assets/nyang/cat-*.png, classic-*.png
   - 팝업: ui/catch.html + common.css(코코아 선, 종이, 코랄 탭, 갈무리11/둥근모꼴)를 같은 문법으로 다시 그림
   - 대사: focus_guard.py의 LINES 표 문장을 체험판 값으로 채움 */
'use strict';
(function () {
  var h = W.h;
  var A = 'assets/nyang/';
  function SPR(m, classic) { return A + (classic ? 'classic-' : 'cat-') + m + '.png'; }

  /* 표정 9개 + 깜빡임 (ui/pixelcat.js 순서) */
  var MOODS = [
    ['watch', '지켜봄', '기본 얼굴. 5.4초마다 한 번 깜빡입니다'],
    ['calm', '조는 얼굴', '할 일을 하고 있을 때'],
    ['think', '판정 중', 'Claude가 화면을 보는 동안'],
    ['hmm', '갸웃', '애매하거나 핑계가 모자랄 때'],
    ['stern', '굳은 얼굴', '딴짓을 잡는 순간'],
    ['happy', '기쁨', '핑계를 받아 주거나 츄르를 줄 때'],
    ['sleep', '쉬는 중', '자리를 비웠거나 쉬는 시간'],
    ['sulk', '삐침', '지금은 잡을 때 쓰지 않음'],
    ['angry', '화남', '지금은 잡을 때 쓰지 않음'],
    ['blink', '깜빡임', '표정이 아니라 프레임 하나']
  ];
  var PAL = { O: '#66505c', F: '#e8e1d7', S: '#d6cdc2', T: '#b9ada2', P: '#e88a9c', E: '#4a3f48', G: '#c8902f', R: '#d65a63', r: '#9c3442', B: '#7cc4ea', Q: '#ee8a35', V: '#e2584a' };

  /* 탭을 닫는 앞발과 '!' : 고양이와 같은 팔레트로 찍은 도트. 오른쪽(고양이 쪽)에서 팔이 뻗어 나온다 */
  function pix(rows, col) {
    var w = rows[0].length, out = '<svg viewBox="0 0 ' + w + ' ' + rows.length + '" shape-rendering="crispEdges" aria-hidden="true">';
    rows.forEach(function (r, y) { for (var x = 0; x < w; x++) { var c = col[r[x]]; if (c) out += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + c + '"/>'; } });
    return out + '</svg>';
  }
  var PAW = pix([
    '..OO.OO.OO..............',
    '.OPPOPPOPPO.............',
    '.OPPOPPOPPOOOOOOOOOOOOOO',
    'OFFFFFFFFFFFFFFFFFFFFFFF',
    'OFFPPPPFFFFTFFTFFFFTFFTF',
    'OFFPPPPFFFFFFFFFFFFFFFFF',
    'OFFFPPFFFFFTFFTFFFFTFFTF',
    '.OFFFFFFFFFFFFFFFFFFFFFF',
    '..OOOOOOOOOOOOOOOOOOOOOO'
  ], { O: PAL.O, F: PAL.F, P: PAL.P, T: PAL.T });
  var BANG = pix(['.OOO.', 'ORRRO', 'ORRRO', 'ORRRO', '.ORO.', '..O..', '.OOO.', 'ORRRO', '.OOO.'], { O: PAL.O, R: PAL.V });

  /* ---------- 파비콘 글리프 ---------- */
  var FAV = {
    doc: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="2" fill="#5F6368"/><path d="M4 5h8M4 8h8M4 11h5" stroke="#fff" stroke-width="1.4"/></svg>',
    search: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="2" fill="#5F6368"/><circle cx="7" cy="7" r="2.8" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M9 9l3 3" stroke="#fff" stroke-width="1.4"/></svg>',
    video: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="2" fill="#5F6368"/><path d="M6 4.5v7l5.5-3.5z" fill="#fff"/></svg>',
    reel: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="2" fill="#5F6368"/><rect x="4" y="4" width="8" height="8" rx="2.4" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="8" cy="8" r="1.4" fill="#fff"/></svg>',
    toon: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="2" fill="#5F6368"/><path d="M4 4h3.5v3.5H4zM8.5 4H12v3.5H8.5zM4 8.5h8V12H4z" fill="#fff"/></svg>',
    shop: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="2" fill="#5F6368"/><path d="M4.5 6.5h7l-.6 5.5H5.1z" fill="#fff"/><path d="M6.4 6.5V5.4a1.6 1.6 0 0 1 3.2 0v1.1" fill="none" stroke="#fff" stroke-width="1.2"/></svg>'
  };
  var ICON = {
    back: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8H3.5M7.5 4L3.5 8l4 4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
    fwd: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
    reload: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M12.5 8A4.5 4.5 0 1 1 11 4.6M12.5 2.5v3h-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
    lock: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1" fill="currentColor"/><path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
    chrome: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="#5F6368"/><circle cx="8" cy="8" r="2.6" fill="#fff"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="#fff"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="#fff"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4L3 11l7 2 2 7z" fill="#fff"/></svg>',
    cursor: '<svg viewBox="0 0 12 18" aria-hidden="true"><path d="M1 1v14l3.6-3.4 2.4 5.4 2.2-1-2.4-5.3H12z" fill="#0C0C0D" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>'
  };

  var TAB_DEFS = {
    doc: { title: '통계 과제 - 문서', url: 'docs.example.com/stats-hw3', kind: 'work', fav: 'doc' },
    search: { title: 'R lm() 사용법 - 검색', url: 'search.example.com/?q=R+lm+회귀분석', kind: 'work', fav: 'search' },
    shorts: { title: '쇼츠 · 고양이 모음', url: 'shorts.example.com/cats', kind: 'play', fav: 'video', what: '쇼츠', why: '고양이 영상 쇼츠, 오늘 할 일과 이어지는 내용 없음', min: 3 },
    insta: { title: '릴스', url: 'insta.example.com/reels', kind: 'play', fav: 'reel', what: '릴스', why: '짧은 영상 피드, 오늘 할 일과 무관', min: 2 },
    toon: { title: '웹툰 · 신작', url: 'toon.example.com/new', kind: 'play', fav: 'toon', what: '웹툰', why: '웹툰 목록 화면, 오늘 할 일과 무관', min: 5 },
    shop: { title: '겨울 패딩 특가', url: 'shop.example.com/sale', kind: 'play', fav: 'shop', what: '쇼핑몰', why: '쇼핑몰 상품 목록, 오늘 할 일과 무관', min: 4 }
  };
  /* 동작-명세 1.2: 온순은 말풍선까지, 보통은 팝업 뒤 시간이 끝나면 닫고, 엄격은 판정 순간 바로 닫고 팝업은 그 뒤에 */
  var MODES = {
    strict: { label: '엄격', judgeAt: 1, wait: 15, away: 5, mul: 0.5 },
    normal: { label: '보통', judgeAt: 2, wait: 20, away: 10, mul: 1 },
    gentle: { label: '온순', judgeAt: 3, wait: 0, away: 10, mul: 1.5 }
  };
  var ART_BOX = '<svg viewBox="0 0 90 160" preserveAspectRatio="xMidYMid slice"><rect width="90" height="160" fill="#3A3833"/><rect y="104" width="90" height="56" fill="#6B5743"/>' +
    '<path d="M30 70l4-13 7 9h8l7-9 4 13c3 4 4 9 4 13H26c0-4 1-9 4-13z" fill="#D8CEC1"/><circle cx="39" cy="76" r="2" fill="#2A2724"/><circle cx="51" cy="76" r="2" fill="#2A2724"/><path d="M43 80h4l-2 2z" fill="#C98F8F"/>' +
    '<path d="M18 84h54v40H18z" fill="#B08A5B"/><path d="M18 84l-8 10h26l8-10zM72 84l8 10H54l-8-10z" fill="#9C774B"/><rect x="18" y="98" width="54" height="2" fill="#9C774B"/></svg>';
  var ART_DANCE = '<svg viewBox="0 0 90 160" preserveAspectRatio="xMidYMid slice"><rect width="90" height="160" fill="#26303D"/>' +
    '<circle cx="45" cy="50" r="8" fill="#151A24"/><path d="M35 62h20l6 34H29z" fill="#151A24"/><path d="M35 64L20 50M55 64l15-12M37 96l-6 34M53 96l8 34" stroke="#151A24" stroke-width="6" stroke-linecap="round"/>' +
    '<ellipse cx="45" cy="134" rx="26" ry="4" fill="#0E1118"/></svg>';
  var WORKY = /자료|참고|레퍼|과제|공부|강의|찾|검색|예시|설명|코드|에러|오류|문서|교수|수업|정리|복습|발표/;
  var LAZY = /그냥|심심|재밌|잠깐만|딱\s*하나|머리\s*식|힐링|궁금해서/;
  var EXAMPLES = ['과제에 넣을 고양이 행동 자료 찾는 중', '그냥 머리 좀 식히려고'];

  /* ---------- 실제 앱의 대사 (focus_guard.py LINES, 체험판 값으로 채움) ---------- */
  function L(k, v) {
    var t = {
      catch_distraction: '지금 {what} 화면이다옹. {focus}하고는 상관없지 않냐옹? {n}분 더 이어지면 팝업이 뜬다옹.',
      catch_loose: '학생~ 지금 {what} 화면이다옹.',
      catch_second: '{what} {n}분째다옹.',
      popup_body: '{what} {n}분째다옹. {focus}하고 상관없지 않냐옹? 일이면 한 줄 쓰고, 아니면 돌아가라옹.',
      put_tab: '{what} 탭은 바로 닫았다옹. 지금은 {focus} 시간이다옹.',
      enforce_tab: '탭 닫았다옹. 지금은 {focus} 시간이다옹.',
      excuse_reject: '그걸로는 지금 화면이 무슨 일인지 모르겠다옹. 어떤 일이랑 이어지는지 한 줄 더 써라옹.',
      wrong_ok: '잘못 봤다옹. 이 창은 오늘 안 잡는다옹.',
      restored: '되살렸다옹. 일이었으면 한 줄 남겨라옹.',
      more: '{n}분 쉬는 시간이다옹. {n}분 뒤에 다시 본다옹.',
      away_work: '학생~ {n}분째 조용하다옹. 돌아오면 {focus} 이어서 하면 된다옹.',
      away_back: '{n}분 자리 비웠다옹.'
    }[k];
    return t.replace(/\{(\w+)\}/g, function (_, x) { return v[x] != null ? v[x] : ''; });
  }

  /* ---------- 브라우저 페이지 ---------- */
  function page(id, goal) {
    if (id === 'doc') return h('div', { class: 'pg-doc' }, [
      h('div', { class: 'pg-doc-tool', 'aria-hidden': 'true' }, ['파일', '수정', '보기', '삽입', '서식'].map(function (s) { return h('span', {}, s); })),
      h('div', { class: 'pg-doc-paper', html:
        '<h3>3주차 과제: 회귀분석</h3><p class="memo">오늘 할 일 · ' + W.esc(goal) + '</p>' +
        '<p>1. mtcars 데이터에서 mpg를 wt로 설명하는 모형을 세우고 결과를 해석하시오.</p>' +
        '<pre>fit &lt;- lm(mpg ~ wt, data = mtcars)\nsummary(fit)\n# TODO: interpret</pre><p class="caret">|</p>' })
    ]);
    if (id === 'search') return h('div', { class: 'pg-search', html:
      '<div class="q">R lm() 회귀분석</div>' +
      '<article><cite>stats.example.com › r › lm</cite><h4>R lm() 함수로 단순회귀 하기</h4><p>lm(y ~ x)는 최소제곱법으로 직선을 적합합니다. summary()로 계수와 결정계수를 볼 수 있습니다.</p></article>' +
      '<article><cite>docs.example.com › r-manual › lm</cite><h4>lm: Fitting Linear Models</h4><p>lm is used to fit linear models, including multivariate ones.</p></article>' +
      '<article><cite>qna.example.com › 질문</cite><h4>summary(fit) 결과 해석하는 법</h4><p>Estimate 열은 기울기와 절편, Pr(&gt;|t|) 열은 유의확률입니다.</p></article>' });
    if (id === 'shorts' || id === 'insta') {
      var s = id === 'shorts'
        ? { who: '@cat_daily', cap: '상자에 들어가는 고양이 #shorts', art: ART_BOX }
        : { who: '@dance.challenge', cap: '요즘 유행하는 챌린지', art: ART_DANCE };
      return h('div', { class: 'pg-short' }, h('div', { class: 'reel' }, [
        h('div', { class: 'reel-art', 'aria-hidden': 'true', html: s.art }),
        h('div', { class: 'reel-side', html: ICON.heart + '<span>좋아요</span>' + ICON.chat + '<span>댓글</span>' + ICON.share + '<span>공유</span>' }),
        h('div', { class: 'reel-cap' }, [h('b', {}, s.who), h('span', {}, s.cap)]),
        h('div', { class: 'reel-prog' }, h('i'))
      ]));
    }
    var items = id === 'toon'
      ? ['회귀하는 기사', '옆집 마법사', '용의 계약', '방과 후 유령', '3반 학생회', '첫사랑 일기']
      : ['숏 패딩', '롱 패딩', '목도리', '니트 장갑', '방한 부츠', '비니'];
    return h('div', { class: 'pg-grid' }, [
      h('div', { class: 'pg-grid-head' }, id === 'toon' ? '이번 주 신작' : '겨울 특가'),
      h('div', { class: 'pg-grid-list' }, items.map(function (t, i) {
        return h('div', { class: 'gi' }, [h('div', { class: 'gi-img', style: '--k:' + i }), h('span', {}, t), h('small', {}, id === 'toon' ? '신작' : '특가')]);
      }))
    ]);
  }

  /* ---------- 고양이 스프라이트: 표정 바꿀 때 pop, watch일 때 5.4초마다 깜빡임 (cat.css pxblink 주기) ---------- */
  function sprite(img, T, classic) {
    var mood = 'watch', blinkT = 0, dead = false;
    function loop() {
      if (dead) return;
      blinkT = T.t(function () {
        if (mood === 'watch' && !W.reduce) { img.src = SPR('blink', classic); T.t(function () { if (mood === 'watch') img.src = SPR('watch', classic); }, 160); }
        loop();
      }, 5400);
    }
    loop();
    return {
      set: function (m) {
        if (m === mood) return;
        mood = m; img.src = SPR(m, classic);
        if (!W.reduce && img.animate) img.animate([{ transform: 'scale(.86,.8)' }, { transform: 'scale(1.04,1.06)', offset: .6 }, { transform: 'none' }], { duration: 450, easing: 'steps(4)' });
      },
      get: function () { return mood; },
      stop: function () { dead = true; clearTimeout(blinkT); }
    };
  }

  /* ---------- '딱 걸렸다옹' 팝업 카드: ui/catch.html 구조 그대로 ---------- */
  function cardHTML(o) {
    return '<div class="fg fg-desk"><div class="fg-card">' +
      '<div class="fg-tab">' + W.esc(o.tab || '딱 걸렸다옹') + '</div>' +
      '<div class="fg-scene"><div class="fg-catbox"' + (o.eyes ? ' role="button" tabindex="0" aria-label="냥교수 찌르기"' : '') + '><img class="fg-cat" src="' + SPR(o.mood || 'stern') + '" alt="" width="40" height="22" draggable="false">' +
      (o.eyes ? '<canvas class="fg-eyes" width="40" height="22" aria-hidden="true"></canvas>' : '') + '</div>' +
      '<div class="fg-say" aria-live="polite">' + W.esc(o.say || '') + (o.why ? '<small>' + W.esc(o.why) + '</small>' : '') + '</div></div>' +
      '<div class="fg-timer"><div class="fg-clock">' + (o.sec || 20) + '</div><div class="fg-bar"><i></i><span></span></div></div>' +
      '<div class="fg-field"><label class="fg-flab" for="' + o.uid + '">한 줄 설명 <small>일이면 무슨 일인지 써라옹</small></label>' +
      '<textarea id="' + o.uid + '" class="fg-box" maxlength="200" rows="2" placeholder="' + W.esc(o.ph || '일이면 어떤 일인지, 잠깐이면 몇 분인지') + '"></textarea>' +
      '<div class="fg-eg"><span>예시</span>' + EXAMPLES.map(function (e) { return '<button type="button" class="fg-egb">' + W.esc(e) + '</button>'; }).join('') + '</div>' +
      '<div class="fg-ev" hidden></div>' +
      '<div class="fg-sendrow"><button type="button" class="fg-btn sm ghost fg-send">보내기</button></div></div>' +
      '<div class="fg-btns"><button type="button" class="fg-btn ghost fg-wrong">틀렸어</button>' +
      '<button type="button" class="fg-btn ghost fg-restore" hidden>되살리기</button>' +
      '<button type="button" class="fg-btn ghost fg-back">' + W.esc(o.back || '돌아갈게') + '</button>' +
      '<button type="button" class="fg-btn primary fg-more">5분만 쉴게</button></div>' +
      '</div></div>';
  }

  /* 핑계 판정 흉내: 지금 화면 + 최근 30분 창 기록 + 오늘 메모 (체험판 규칙) */
  function verdictFor(text, c) {
    var words = c.goal.split(/\s+/).filter(function (w) { return w.length > 1; });
    var memo = words.some(function (w) { return text.indexOf(w) >= 0; });
    var related = WORKY.test(text) || memo;
    var ev = [
      { k: '지금 화면', v: c.dd.title + ' · 할 일과 관련 없어 보임', ok: false },
      { k: '최근 30분 창 기록', v: c.recent, ok: c.mostlyWork },
      { k: '오늘 메모', v: memo ? '"' + c.goal + '"와 이어짐' : '"' + c.goal + '"에 없는 일', ok: memo }
    ];
    if (LAZY.test(text) && !related) return { ok: false, ev: ev };
    if (related) {
      var base = /\d+\s*분/.test(text) ? Math.min(10, +text.match(/(\d+)\s*분/)[1]) : c.dd.min;
      return { ok: true, ev: ev, n: Math.max(1, Math.round(base * c.mul * (c.mostlyWork ? 1 : 0.5))) };
    }
    return { ok: false, ev: ev };
  }

  /* 카드 하나를 움직인다. 케이스 스터디와 체험판이 같은 코드를 쓴다.
     o: { T, sec, put(엄격: 이미 닫음), ctx():판정 재료, on: {timeout, back, more, wrong, restore, accept(n), submit, typing} } */
  function catchCtl(root, o) {
    var T = o.T, q = function (s) { return root.querySelector(s); };
    var cat = sprite(q('.fg-cat'), T), sayEl = q('.fg-say'), tab = q('.fg-tab'), clock = q('.fg-clock'), fill = q('.fg-bar i'), ttext = q('.fg-bar span'),
      timer = q('.fg-timer'), box = q('.fg-box'), send = q('.fg-send'), evEl = q('.fg-ev'), field = q('.fg-field'), btns = q('.fg-btns'),
      bWrong = q('.fg-wrong'), bBack = q('.fg-back'), bMore = q('.fg-more'), bRestore = q('.fg-restore');
    var total = o.sec, left = o.sec, busy = false, done = false, tries = 0, tick = 0;
    cat.set(o.put ? 'hmm' : 'stern');
    if (o.put) { tab.textContent = '닫아 뒀다옹'; bBack.textContent = '알았어'; bRestore.hidden = false; bMore.hidden = true; }
    function say(text, sub) {
      sayEl.textContent = text;
      if (sub) sayEl.appendChild(h('small', {}, sub));
      if (!W.reduce && sayEl.animate) sayEl.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    function draw() {
      var typing = !!box.value.trim();
      clock.textContent = left;
      fill.style.width = Math.max(0, left / total * 100) + '%';
      timer.classList.toggle('calm', typing || busy || !!o.put);
      ttext.textContent = busy ? '기록이랑 맞춰 보는 중이다옹' : typing ? '쓰는 동안 기다린다옹' : o.put ? left + '초 뒤 이 팝업은 닫힌다옹' : left + '초 뒤 이 탭을 닫는다옹';
    }
    /* V33 3.2: 문장이 짧아져도 팝업 크기는 그대로. 끝나는 순간의 높이를 잡아 두고, 비는 자리에는 결과 도장을 찍는다 */
    var card = q('.fg-card');
    function finish(text, mood, tabText, sub, stamp) {
      done = true; clearInterval(tick);
      card.style.minHeight = getComputedStyle(card).height;  // 변형(기울기·축소) 전 레이아웃 높이 그대로
      cat.set(mood); say(text, sub);
      if (tabText) tab.textContent = tabText;
      [timer, field, btns].forEach(function (x) { x.hidden = true; });
      root.classList.add('is-done');
      var st = h('div', { class: 'fg-stamp', 'aria-hidden': 'true' }, [h('b', {}, stamp || tabText || '끝'), o.again ? h('small', {}, o.again) : null]);
      card.appendChild(st);
    }
    function disable(on) { [send, bBack, bMore, bWrong, bRestore, box].forEach(function (x) { x.disabled = on; }); }
    tick = T.i(function () {
      if (done || busy) return;
      if (box.value.trim()) { draw(); return; }  // 쓰는 동안은 시간이 멈춘다 (실제 앱은 90초까지)
      left--; draw();
      if (left <= 0) {
        if (o.put) { finish('알았다옹.', 'watch', '', '', '확인'); o.on.timeout(); return; }
        finish(o.on.timeout() || '탭 닫았다옹.', 'watch', '닫아 뒀다옹', '', 'Ctrl+W');
      }
    }, 1000);
    function submit() {
      if (busy || done) return;
      var text = box.value.trim();
      if (!text) { say('빈칸이다옹. 무슨 일인지 한 줄 써라옹.'); box.focus(); return; }
      busy = true; tries++; disable(true); cat.set('think'); draw();
      var r = verdictFor(text, o.ctx());
      evEl.hidden = false; evEl.innerHTML = '';
      var cards = r.ev.map(function (e) { var c = h('div', { class: 'fg-evc' }, [h('b', {}, e.k), h('span', {}, e.v)]); evEl.appendChild(c); return { el: c, ok: e.ok }; });
      if (o.on.submit) o.on.submit();
      cards.forEach(function (c, i) { T.t(function () { c.el.classList.add('lit', c.ok ? 'ok' : 'no'); W.sound.blip(); }, 300 + i * 380); });
      T.t(function () {
        busy = false;
        if (r.ok) {
          finish('알았다옹. ' + r.n + '분 봐준다옹.', 'happy', '알았다옹', '오늘 메모와 최근 기록을 보고 정했다옹', r.n + '분 봐줌');
          W.sound.ding(); o.on.accept(r.n); return;
        }
        disable(false); box.value = ''; if (o.on.reject) o.on.reject();
        if (tries >= 2) {
          say(L('excuse_reject', {}), '설명은 여기까지 받는다옹');
          cat.set('hmm'); field.hidden = true; total = left = Math.min(left, 5); draw(); return;
        }
        cat.set('hmm'); say(L('excuse_reject', {}), '한 번 더 쓸 수 있다옹');
        left = Math.max(left, 15); total = Math.max(total, left); draw();
        try { box.focus({ preventScroll: true }); } catch (e) {}
      }, 300 + cards.length * 380 + 260);
    }
    send.addEventListener('click', submit);
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); } });
    box.addEventListener('input', function () { draw(); if (o.on.typing) o.on.typing(); });
    [].forEach.call(root.querySelectorAll('.fg-egb'), function (b) { b.addEventListener('click', function () { box.value = b.textContent; draw(); try { box.focus({ preventScroll: true }); } catch (e) {} }); });
    bWrong.addEventListener('click', function () { if (done || busy) return; finish(L('wrong_ok', {}), 'hmm', '알았다옹', '', '오늘 안 잡음'); o.on.wrong(); });
    bBack.addEventListener('click', function () { if (done || busy) return; finish(o.put ? '알았다옹.' : '좋다옹. 돌아가자옹.', 'happy', o.put ? '' : '알았다옹', '', '복귀'); o.on.back(); });
    bMore.addEventListener('click', function () { if (done || busy) return; finish(L('more', { n: 5 }), 'sleep', '쉬는 시간', '', '5분 휴식'); o.on.more(); });
    bRestore.addEventListener('click', function () { if (done || busy) return; finish(L('restored', {}), 'hmm', '되살렸다옹', '', '되살림'); o.on.restore(); });
    draw();
    return { cat: cat, say: say, isDone: function () { return done; }, stop: function () { done = true; clearInterval(tick); cat.stop(); } };
  }

  /* ================= 케이스 스터디 viz ================= */
  var LOCK_S = '<svg viewBox="0 0 14 16" aria-hidden="true"><rect x="1.5" y="7.5" width="11" height="7" fill="none" stroke="currentColor"/><path d="M4 7.5V5a3 3 0 0 1 6 0v2.5" fill="none" stroke="currentColor"/></svg>';
  var VIZ_PIPE =
    '<div class="viz ny-pipe" role="img" aria-label="앞에 띄운 창이 민감한 창인지 먼저 거른 뒤 Claude가 딴짓인지 판단하고, 판단이 끝난 화면은 지웁니다. 딴짓이면 말을 걸고, 그래도 계속되면 탭을 닫거나 창을 내립니다.">' +
    '<svg class="vz-wide" viewBox="0 0 860 200" aria-hidden="true">' +
    '<g fill="none" stroke="var(--ink)" stroke-width="1">' +
    '<rect x="4" y="60" width="128" height="56"/><rect x="176" y="60" width="148" height="56"/><rect x="368" y="60" width="148" height="56" stroke="var(--signal)" stroke-width="1.5"/>' +
    '<rect x="560" y="60" width="120" height="56"/><rect x="724" y="60" width="132" height="56"/></g>' +
    '<g stroke="var(--ink)" stroke-width="1" fill="none">' +
    '<path data-draw d="M132 88H170"/><path data-draw d="M324 88H362"/><path data-draw d="M516 88H554"/><path data-draw d="M680 88H718"/>' +
    '<path d="M164 83l6 5-6 5M356 83l6 5-6 5M548 83l6 5-6 5M712 83l6 5-6 5"/>' +
    '<path data-draw d="M442 116V150H520" stroke="var(--line-strong)" stroke-dasharray="3 3"/></g>' +
    '<g class="vz-lock" fill="none" stroke="var(--ink)" stroke-width="1"><rect x="186" y="34" width="14" height="11"/><path d="M189 34v-4a4 4 0 0 1 8 0v4"/></g>' +
    '<text class="vz-t" x="206" y="44">비밀번호 · 은행 · 결제 제외</text>' +
    '<g text-anchor="middle"><text class="vz-t" x="68" y="93">앞 창</text>' +
    '<text class="vz-t" x="250" y="93">민감한 창 빼기</text>' +
    '<text class="vz-t" x="442" y="93">Claude가 판단</text>' +
    '<text class="vz-t" x="620" y="93">말 걸기</text>' +
    '<text class="vz-t" x="790" y="84">탭 닫기</text><text class="vz-t" x="790" y="104">창 내리기</text>' +
    '<rect x="524" y="140" width="84" height="20" fill="var(--ink)"/><text class="vz-t vz-inv" x="566" y="154">화면 삭제</text></g>' +
    '</svg>' +
    '<ol class="vz-tall ny-vt" aria-hidden="true">' +
    '<li><span>앞 창</span></li>' +
    '<li><span>민감한 창 빼기</span><small>' + LOCK_S + '비밀번호 · 은행 · 결제 제외</small></li>' +
    '<li class="hot"><span>Claude가 판단</span><em>판단 뒤 화면 삭제</em></li>' +
    '<li><span>말 걸기</span></li>' +
    '<li><span>탭 닫기 / 창 내리기</span></li></ol>' +
    '</div>';

  var VIZ_EXCUSE =
    '<div class="viz ny-why" role="img" aria-label="핑계를 받으면 지금 화면, 최근 30분 창 기록, 오늘 메모를 함께 보고, 그 일에 필요한 만큼만 시간을 줍니다.">' +
    '<svg class="vz-wide" viewBox="0 0 860 220" aria-hidden="true">' +
    '<g fill="none" stroke="var(--ink)" stroke-width="1"><rect x="4" y="16" width="200" height="44"/><rect x="4" y="88" width="200" height="44"/><rect x="4" y="160" width="200" height="44"/>' +
    '<rect x="372" y="78" width="168" height="64" stroke="var(--signal)" stroke-width="1.5"/><rect x="636" y="88" width="220" height="44"/></g>' +
    '<g fill="none" stroke="var(--ink)" stroke-width="1"><path data-draw d="M204 38C290 38 290 104 366 104"/><path data-draw d="M204 110H366"/><path data-draw d="M204 182C290 182 290 116 366 116"/><path data-draw d="M540 110H630"/><path d="M624 105l6 5-6 5"/></g>' +
    '<text class="vz-t" x="18" y="43">지금 화면</text><text class="vz-t" x="18" y="115">최근 30분 창 기록</text><text class="vz-t" x="18" y="187">오늘 메모</text>' +
    '<text class="vz-t" x="388" y="108">Claude가 근거 판정</text><text class="vz-t vz-m" x="388" y="128">CLAUDE</text>' +
    '<text class="vz-t" x="650" y="115">필요한 만큼만 허용</text>' +
    '</svg>' +
    '<ol class="vz-tall ny-vt" aria-hidden="true">' +
    '<li class="multi"><span>지금 화면</span><span>최근 30분 창 기록</span><span>오늘 메모</span></li>' +
    '<li class="hot"><span>Claude가 근거 판정</span><em>CLAUDE</em></li>' +
    '<li><span>필요한 만큼만 허용</span></li></ol>' +
    '</div>';

  var dots12 = '', dots12h = '';
  for (var di = 0; di < 12; di++) {
    dots12 += '<rect data-fill x="' + (300 + di * 22) + '" y="306" width="12" height="12" fill="var(--signal)"/>';
    dots12h += '<i data-fill></i>';
  }
  var VIZ_LOOP =
    '<div class="viz ny-loop" role="img" aria-label="Claude가 5분마다 새로 쌓인 로그를 읽고 잘못 잡은 경우를 찾아 고치는 루프. v0.10.70에서는 독립 리뷰 한 번이 찾은 12건을 고쳤습니다.">' +
    '<svg class="vz-wide" viewBox="0 0 860 340" aria-hidden="true">' +
    '<path id="nyLoopPath" data-draw d="M430 30a120 120 0 1 1 0 240a120 120 0 1 1 0-240" fill="none" stroke="var(--ink)" stroke-width="1"/>' +
    '<circle data-orbit data-orbit-path="nyLoopPath" r="6" fill="var(--signal)" cx="515" cy="65"/>' +
    '<g fill="var(--case-bg,var(--paper))" stroke="var(--ink)" stroke-width="1"><rect x="370" y="14" width="120" height="32"/><rect x="520" y="134" width="132" height="32"/><rect x="370" y="254" width="120" height="32"/><rect x="208" y="134" width="132" height="32"/></g>' +
    '<g text-anchor="middle"><text class="vz-t" x="430" y="35">로그 쌓임</text><text class="vz-t" x="586" y="155">Claude가 읽음</text><text class="vz-t" x="430" y="275">오판 찾기</text><text class="vz-t" x="274" y="155">고침</text>' +
    '<text class="vz-t vz-m" x="430" y="155">EVERY 5 MIN</text></g>' +
    dots12 +
    '<text class="vz-t" x="568" y="317">v0.10.70 독립 리뷰 한 번 · 고침 12건</text>' +
    '</svg>' +
    '<div class="vz-tall" aria-hidden="true">' +
    '<ol class="ny-vt loop"><li><span>로그 쌓임</span></li><li><span>Claude가 읽음</span></li><li><span>오판 찾기</span></li><li><span>고침</span></li></ol>' +
    '<p class="ny-vt-back">5분마다 다시 처음으로</p>' +
    '<p class="ny-vt-dots"><span>' + dots12h + '</span>v0.10.70 독립 리뷰 한 번 · 고침 12건</p></div>' +
    '</div>';

  /* 케이스 팝업 고양이를 살린다: 눈동자가 커서를 따라가고, 찌르면 놀라서 운다옹.
     PNG를 읽지 않고(file://에서 캔버스가 오염된다) 표정별 눈 픽셀을 적어 두고 그 위에 덧그린다. 좌표는 assets/nyang/cat-*.png 40x22 격자. */
  var EYE_BOX = [[4, 10, 6, 4], [14, 10, 4, 4]];  // 왼눈, 외알안경 안쪽 [x, y, w, h]
  var EYES = {
    watch: { p: [6, 12, 7, 12, 15, 12, 16, 12], s: [] },
    stern: { p: [6, 12, 7, 12, 15, 12, 16, 12], s: [5, 10, 6, 10, 7, 11, 16, 10, 17, 10, 15, 11] },
    angry: { p: [6, 12, 7, 12, 15, 12, 16, 12], s: [5, 10, 6, 10, 6, 11, 7, 11, 16, 10, 17, 10, 15, 11, 16, 11] },
    calm: { p: [6, 12, 7, 12, 15, 12, 16, 12], s: [5, 11, 8, 11, 14, 11, 17, 11] },
    think: { p: [7, 11, 8, 11, 7, 12, 8, 12, 16, 11, 17, 11, 16, 12, 17, 12], s: [] },
    hmm: { p: [15, 11, 16, 11, 15, 12, 16, 12], s: [5, 12, 6, 12, 7, 12, 8, 12] }
  };
  function catAlive(card, ctl, T) {
    var box = card.querySelector('.fg-catbox'), img = box.querySelector('.fg-cat'), cv = box.querySelector('.fg-eyes'), cx = cv.getContext('2d'),
      ta = card.querySelector('.fg-box'), look = [0, 0], hideT = 0, pokes = 0, pokeT = 0, typed = false, raf = 0, last = null;
    function mood() { var m = /(?:cat|classic)-(\w+)\.png/.exec(img.src); return m ? m[1] : ''; }
    function draw() {
      cx.clearRect(0, 0, 40, 22);
      var e = EYES[mood()]; if (!e || W.reduce) return;
      var px = function (a, dx, dy, c) { cx.fillStyle = c; for (var i = 0; i < a.length; i += 2) cx.fillRect(a[i] + dx, a[i + 1] + dy, 1, 1); };
      // 눈 칸 안에 머무는 만큼만 움직인다
      var dx = look[0], dy = look[1];
      for (var i = 0; i < e.p.length; i += 2) {
        var b = EYE_BOX[e.p[i] < 12 ? 0 : 1];
        dx = Math.max(b[0] - e.p[i], Math.min(b[0] + b[2] - 1 - e.p[i], dx));
        dy = Math.max(b[1] - e.p[i + 1], Math.min(b[1] + b[3] - 1 - e.p[i + 1], dy));
      }
      cx.fillStyle = '#e8e1d7'; EYE_BOX.forEach(function (b) { cx.fillRect(b[0], b[1], b[2], b[3]); });
      px(e.s, 0, 0, '#4a3f48'); px(e.p, dx, dy, '#4a3f48');
    }
    // 표정이 바뀌면 PNG가 눌렸다 튀는 동안(450ms) 덧그림을 숨겼다가 새 표정으로 다시 그린다
    img.addEventListener('load', function () { cv.style.visibility = 'hidden'; clearTimeout(hideT); hideT = T.t(function () { cv.style.visibility = ''; draw(); }, W.reduce ? 0 : 460); });
    function aim(x, y) {
      var r = img.getBoundingClientRect(); if (!r.width) return;
      var ex = r.left + r.width * .3, ey = r.top + r.height * .55, dx = x - ex, dy = y - ey, n = [Math.abs(dx) < 40 ? 0 : dx < 0 ? -1 : 1, Math.abs(dy) < 30 ? 0 : dy < 0 ? -1 : 1];
      if (n[0] !== look[0] || n[1] !== look[1]) { look = n; draw(); }
    }
    function onMove(e) { if (!card.isConnected) { document.removeEventListener('pointermove', onMove); return; } last = e; if (!raf) raf = requestAnimationFrame(function () { raf = 0; aim(last.clientX, last.clientY); }); }
    document.addEventListener('pointermove', onMove, { passive: true });
    function poke(e) {
      if (e) e.preventDefault();
      W.sound.meow();
      if (!W.reduce && box.animate) box.animate([{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-6deg)', offset: .35 }, { transform: 'translateY(2px)', offset: .7 }, { transform: 'none' }], { duration: 420, easing: 'steps(5)' });
      var yelp = h('span', { class: 'fg-yelp', 'aria-hidden': 'true' }, W.pick(['냥!', '냐앗!', '먀!'])); box.appendChild(yelp); T.t(function () { yelp.remove(); }, 800);
      if (ctl.isDone()) return;
      var now = Date.now(); pokes = now - pokeT < 2500 ? pokes + 1 : 1; pokeT = now;
      var was = ctl.cat.get(); if (was === 'think') return;  // 판정 중에는 표정을 뺏지 않는다
      ctl.cat.set('angry');
      if (pokes === 3) ctl.say('찌르지 말고 한 줄 써라옹.', '아래 칸에 아무 말이나 쓰고 Enter');
      else if (pokes >= 5) ctl.say('…계속 찌르면 탭 닫는다옹.');
      T.t(function () { if (!ctl.isDone() && ctl.cat.get() === 'angry') ctl.cat.set(was === 'angry' ? 'stern' : was); }, 700);
    }
    box.addEventListener('click', poke);
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') poke(e); });
    // 쓰기 시작하면 칸을 내려다보고, 처음 한 번은 말풍선으로 답한다
    ta.addEventListener('input', function () {
      var r = ta.getBoundingClientRect(); aim(r.left + Math.min(r.width, 12 + ta.value.length * 7), r.top + r.height / 2);
      if (!typed && ta.value.trim() && !ctl.isDone()) { typed = true; ctl.cat.set('think'); ctl.say('뭐라고 쓰는지 보고 있다옹…', 'Enter를 누르면 기록이랑 맞춰 본다옹'); }
    });
    draw();
  }

  /* 1장: 실제 팝업을 케이스 안에서 살아 있게. 남은 시간은 진짜로 줄고, 끝나면 3.5초 뒤 처음으로 돌아간다. */
  var VIZ_CATCH =
    '<div class="viz ny-catch" role="group" aria-label="냥교수가 딴짓을 잡았을 때 띄우는 팝업을 실제 앱과 같은 모양으로 다시 그린 것. 남은 시간이 1초씩 줄고, 한 줄 설명을 보내거나 버튼을 누르면 고양이가 답합니다.">' +
    '<p class="ny-hint" aria-hidden="true"><i></i>고양이를 톡 찔러 보세요 · 칸에 한 줄 쓰고 Enter</p>' +
    '<div class="ny-catch-host" data-base-w="460"></div>' +
    '<p class="ny-cap"><span class="ny-live">LIVE</span>실제 앱의 팝업을 같은 모양으로 다시 그렸습니다. 고양이 눈이 커서를 따라오고, 찌르면 웁니다. 칸에 아무 말이나 쓰고 Enter를 눌러 보세요.</p>' +
    '</div>';

  function wireCatch() {
    [].forEach.call(document.querySelectorAll('.case-nyang .ny-catch'), function (box) {
      if (box.dataset.wired) return; box.dataset.wired = '1';
      var host = box.querySelector('.ny-catch-host'), T = W.timers(), ctl = null, seen = !('IntersectionObserver' in window), n = 0;
      // 처음 한 번 만지면 안내 알약은 물러난다
      var hint = box.querySelector('.ny-hint'), gone = function () { hint.classList.add('off'); box.removeEventListener('pointerdown', gone); box.removeEventListener('keydown', gone); };
      box.addEventListener('pointerdown', gone); box.addEventListener('keydown', gone);
      function start() {
        if (ctl) ctl.stop();
        T.clear();
        host.innerHTML = cardHTML({ uid: 'nyCaseBox' + (n++), say: L('popup_body', { what: '쇼츠', n: 3, focus: '통계 과제' }), why: '판정 이유: ' + TAB_DEFS.shorts.why, sec: 20, eyes: true, ph: '아무 말이나 쳐 보세요 · Enter로 보내기' });
        var again = function () { T.t(start, 3500); return '탭 닫았다옹. 지금은 통계 과제 시간이다옹.'; };
        ctl = catchCtl(host.firstChild, {
          T: T, sec: 20, again: '잠시 뒤 처음부터 다시',
          ctx: function () { return { goal: '통계 과제', dd: TAB_DEFS.shorts, recent: '공부 탭 22분 / 전체 30분', mostlyWork: true, mul: 1 }; },
          on: { timeout: again, back: again, more: again, wrong: again, restore: again, accept: function () { T.t(start, 4500); } }
        });
        catAlive(host.firstChild, ctl, T);
      }
      // ponytail: 화면 밖이면 처음부터 다시 시작하는 대신 그냥 멈춘다(타이머가 아예 안 돈다)
      var running = false;
      function vis(on) { if (on && !running) { running = true; start(); } else if (!on && running) { running = false; if (ctl) ctl.stop(); T.clear(); } }
      if (seen) vis(true); else new IntersectionObserver(function (es) { vis(es[0].isIntersecting); }, { rootMargin: '80px' }).observe(box);
    });
  }

  /* 도트로 가기까지: 11.13 첫 픽셀 시안(docs/시안/2026-11-13_픽셀시안.html)의 도트 생성 코드를 그대로 옮겨 캔버스에 찍는다 */
  function draftPixels(pal, mood) {
    var Wd = 40, Hd = 26, g = [], x, y;
    for (y = 0; y < Hd; y++) { g.push([]); for (x = 0; x < Wd; x++) g[y].push(null); }
    function tri(ax, ay, bx, by, px, py) { return (bx - ax) * (py - ay) - (by - ay) * (px - ax); }
    function inTri(a, b, c, cx, cy) { var d1 = tri(a[0], a[1], b[0], b[1], cx, cy), d2 = tri(b[0], b[1], c[0], c[1], cx, cy), d3 = tri(c[0], c[1], a[0], a[1], cx, cy); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); }
    function inShape(x, y) {
      var cx = x + .5, cy = y + .5;
      if (cy > 24.6) return false;
      var head = Math.pow((cx - 12) / 9.6, 2) + Math.pow((cy - 13.6) / 9.2, 2) <= 1;
      var body = Math.pow((cx - 23) / 12.2, 2) + Math.pow((cy - 18.2) / 7.4, 2) <= 1 || (cx > 3 && cx < 33 && cy > 18 && cy <= 24.6);
      var ears = inTri([3.5, 9], [5.5, 1.5], [10.5, 6], cx, cy) || inTri([13.5, 6], [18.5, 1.5], [20.5, 9], cx, cy);
      var tail = Math.pow((cx - 35.5) / 4, 2) + Math.pow((cy - 22.2) / 2.4, 2) <= 1 && cx > 32;
      return head || body || ears || tail;
    }
    function set(x, y, c) { if (y >= 0 && y < Hd && x >= 0 && x < Wd) g[y][x] = c; }
    function each(f) { for (var yy = 0; yy < Hd; yy++) for (var xx = 0; xx < Wd; xx++) f(xx, yy); }
    each(function (x, y) { if (inShape(x, y)) g[y][x] = 'F'; });
    each(function (x, y) { if (g[y][x] && Math.pow((x + .5 - 8) / 6.5, 2) + Math.pow((y + .5 - 24) / 5, 2) <= 1) g[y][x] = 'C'; });
    if (pal.S) {
      [[10, 6], [10, 7], [12, 5], [12, 6], [12, 7], [14, 6], [14, 7]].forEach(function (p) { set(p[0], p[1], 'S'); });
      [[24, 11], [25, 12], [27, 11], [28, 12], [30, 12], [31, 13], [34, 21], [36, 21]].forEach(function (p) { set(p[0], p[1], 'S'); });
    }
    if (pal.tux) each(function (x, y) { if (g[y][x] === 'F' && x > 4 && x < 21 && y > 12 && Math.pow((x + .5 - 12) / 6.5, 2) + Math.pow((y + .5 - 18.5) / 4.6, 2) <= 1) g[y][x] = 'C'; });
    function out(x, y) { return x < 0 || y < 0 || x >= Wd || y >= Hd || !g[y][x] || g[y][x] === 'K'; }
    var ink = [];
    each(function (x, y) { if (g[y][x] && (out(x - 1, y) || out(x + 1, y) || out(x, y - 1) || out(x, y + 1))) ink.push([x, y]); });
    ink.forEach(function (p) { g[p[1]][p[0]] = 'K'; });
    [[6, 5], [6, 6], [7, 6], [17, 5], [17, 6], [16, 6]].forEach(function (p) { set(p[0], p[1], 'P'); });
    function E(p) { set(p[0], p[1], 'K'); }
    if (mood === 'happy') [[7, 14], [8, 13], [9, 13], [10, 14], [14, 14], [15, 13], [16, 13], [17, 14]].forEach(E);
    else if (mood === 'sulk') { [[7, 13], [8, 14], [9, 14], [10, 14], [14, 14], [15, 14], [16, 14], [17, 13]].forEach(E); set(20, 9, 'B'); set(20, 10, 'B'); set(19, 10, 'B'); }
    else [[8, 14], [9, 14], [15, 14], [16, 14]].forEach(E);
    [[8.5, 14], [15.5, 14]].forEach(function (e) {
      for (var yy = 9; yy < 20; yy++) for (var xx = 3; xx < 22; xx++) {
        var d = Math.sqrt(Math.pow(xx + .5 - (e[0] + .5), 2) + Math.pow((yy + .5 - (e[1] + .5)) * 1.15, 2));
        if (d > 3.0 && d <= 3.95 && g[yy][xx] && g[yy][xx] !== 'K') g[yy][xx] = 'G';
      }
    });
    [[12, 13], [13, 13]].forEach(function (p) { set(p[0], p[1], 'G'); });
    if (mood === 'sulk') [[11, 18], [12, 17], [13, 18]].forEach(E);
    else [[10, 17], [11, 18], [12, 17], [13, 18], [14, 17]].forEach(E);
    [[0, 15], [1, 15], [0, 17], [1, 17], [20, 15], [21, 15], [20, 17], [21, 17]].forEach(E);
    for (var dy = -1; dy <= 1; dy++) for (var dx = 1; dx <= 3 - Math.abs(dy); dx++) { set(12 - dx, 21 + dy, 'R'); set(12 + dx, 21 + dy, 'R'); }
    [[9, 20], [9, 22], [15, 20], [15, 22]].forEach(function (p) { set(p[0], p[1], 'R'); });
    set(12, 21, 'D');
    return g;
  }
  function drawDraft(cv, pal, mood, scale) {
    var g = draftPixels(pal, mood), c = cv.getContext('2d');
    cv.width = 40 * scale; cv.height = 26 * scale;
    var col = { K: '#2e2622', G: '#3a3230', F: pal.F, C: pal.C, S: pal.S || pal.F, P: pal.P, R: '#c4545e', D: '#8e3540', B: '#7fc4ea' };
    for (var y = 0; y < 26; y++) for (var x = 0; x < 40; x++) { var k = g[y][x]; if (!k) continue; c.fillStyle = col[k]; c.fillRect(x * scale, y * scale, scale, scale); }
  }
  var DRAFT_PALS = [
    { name: 'A · 은회색 교수', F: '#d8cdbf', S: '#a8988a', C: '#fffaf2', P: '#e9b8b4', pick: true },
    { name: 'B · 치즈 교수', F: '#ffc27d', S: '#e9914a', C: '#fff3e2', P: '#f7a99a' },
    { name: 'C · 턱시도 교수', F: '#4a4550', S: null, C: '#f6f1ea', P: '#c98f96', tux: true }
  ];

  var VIZ_EVO =
    '<div class="viz ny-evo" role="group" aria-label="도트 고양이가 바뀐 과정. 11월 13일 코드로 찍은 첫 픽셀 시안에서 털 색 세 가지 중 A 은회색을 골랐고, 같은 날 30×16 격자로, 11월 16일 40×22 격자로 다시 그렸습니다.">' +
    '<div class="ny-evo-step ny-evo-draft"><p class="ny-evo-h"><b>01</b><span>11.13 07:42 · 첫 픽셀 시안</span><em>40×26 · 코드로 찍음</em></p>' +
    '<div class="ny-evo-pals">' + DRAFT_PALS.map(function (p, i) {
      return '<figure class="ny-pal' + (p.pick ? ' pick' : '') + '"><div class="ny-pal-cv"><canvas data-pal="' + i + '" data-mood="watch" width="160" height="104" aria-hidden="true"></canvas>' +
        '<canvas data-pal="' + i + '" data-mood="happy" width="80" height="52" aria-hidden="true"></canvas><canvas data-pal="' + i + '" data-mood="sulk" width="80" height="52" aria-hidden="true"></canvas></div>' +
        '<figcaption>' + p.name + (p.pick ? '<i>골랐음</i>' : '') + '</figcaption></figure>';
    }).join('') + '</div>' +
    '<blockquote class="ny-q"><p>“A 은회색”</p><cite>11.13 07:58 · 세민</cite></blockquote></div>' +
    '<div class="ny-evo-step"><p class="ny-evo-h"><b>02</b><span>11.13 08:21 · 식빵 자세</span><em>30×16</em></p>' +
    '<div class="ny-evo-cat"><img src="' + SPR('watch', true) + '" alt="30×16 격자로 그린 예전 냥교수" width="30" height="16"></div></div>' +
    '<div class="ny-evo-step now"><p class="ny-evo-h"><b>03</b><span>11.16 · 지금 그림</span><em>40×22 · 12색</em></p>' +
    '<div class="ny-evo-cat"><img src="' + SPR('watch') + '" alt="40×22 격자로 다시 그린 지금 냥교수" width="40" height="22"></div></div>' +
    '</div>';

  var VIZ_FACES =
    '<div class="viz ny-faces" role="group" aria-label="도트 고양이 표정 9개와 깜빡임 프레임. 표정을 고르면 크게 보이고, 예전 30×16 그림과 표정마다 바뀌는 픽셀만 따로 볼 수 있습니다.">' +
    '<div class="ny-stage"><div class="ny-stage-cv"><img class="ny-big" src="' + SPR('watch') + '" alt="watch 표정" width="40" height="22"><img class="ny-big-layer" src="" alt="" hidden></div>' +
    '<div class="ny-stage-tools" role="group" aria-label="보기"><button type="button" class="ny-tg" data-tg="classic" aria-pressed="false">30×16 예전</button><button type="button" class="ny-tg" data-tg="layer" aria-pressed="false">바뀌는 픽셀만</button></div>' +
    '<p class="ny-stage-lab"><b>WATCH</b><span>지켜봄</span><em>기본 얼굴. 5.4초마다 한 번 깜빡입니다</em></p></div>' +
    '<div class="ny-grid">' + MOODS.map(function (m, i) {
      return '<button type="button" class="ny-sw' + (i ? '' : ' on') + '" data-face="' + m[0] + '" aria-pressed="' + (i ? 'false' : 'true') + '"><img src="' + SPR(m[0]) + '" alt="" width="40" height="22"><span><b>' + m[0].toUpperCase() + '</b>' + m[1] + '</span></button>';
    }).join('') + '</div>' +
    '<div class="ny-palrow"><span class="ny-palh">PALETTE · 12</span>' + Object.keys(PAL).map(function (k) {
      return '<span class="ny-chipc" title="' + k + ' ' + PAL[k] + '"><i style="background:' + PAL[k] + '"></i>' + PAL[k].slice(1).toUpperCase() + '</span>';
    }).join('') + '</div>' +
    '</div>';

  function wireFaces() {
    [].forEach.call(document.querySelectorAll('.case-nyang .ny-faces'), function (fc) {
      if (fc.dataset.wired) return; fc.dataset.wired = '1';
      var big = fc.querySelector('.ny-big'), lay = fc.querySelector('.ny-big-layer'), lab = fc.querySelector('.ny-stage-lab');
      var cur = 'watch', classic = false, layer = false, T = W.timers();
      function paint() {
        var m = MOODS.filter(function (x) { return x[0] === cur; })[0];
        var showLayer = layer && !classic && cur !== 'watch';
        big.src = showLayer ? SPR('watch') : SPR(cur, classic); big.alt = cur + ' 표정' + (classic ? ' (예전 30×16)' : '');
        big.width = classic ? 30 : 40; big.height = classic ? 16 : 22;
        fc.classList.toggle('is-classic', classic);
        fc.classList.toggle('is-layer', showLayer);
        lay.hidden = !showLayer; if (showLayer) lay.src = A + 'layer-' + cur + '.png';
        lab.innerHTML = '<b>' + cur.toUpperCase() + '</b><span>' + m[1] + '</span><em>' + (showLayer ? 'watch 그림 위에 이 픽셀만 얹으면 ' + m[1] + ' 얼굴이 됩니다' : m[2]) + '</em>';
      }
      function pick(b) {
        [].forEach.call(fc.querySelectorAll('.ny-sw'), function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        cur = b.dataset.face; paint();
      }
      fc.addEventListener('click', function (e) {
        var b = e.target.closest('.ny-sw'); if (b) return pick(b);
        var t = e.target.closest('.ny-tg'); if (!t) return;
        var on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', String(on));
        if (t.dataset.tg === 'classic') classic = on; else layer = on;
        paint();
      });
      // 큰 칸의 watch는 실제 앱처럼 5.4초마다 깜빡인다 (보일 때만)
      var vis = false;
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(fc); else vis = true;
      // ponytail: 페이지가 열려 있는 동안 5.4초 타이머 하나가 돈다. 안 보이면 아무것도 안 한다.
      if (!W.reduce) T.i(function () {
        if (!vis || document.hidden || cur !== 'watch' || layer) return;
        big.src = SPR('blink', classic); setTimeout(function () { if (cur === 'watch') big.src = SPR('watch', classic); }, 160);
      }, 5400);
      paint();
    });
    [].forEach.call(document.querySelectorAll('.case-nyang .ny-evo canvas[data-pal]'), function (cv) {
      if (cv.dataset.done) return; cv.dataset.done = '1';
      drawDraft(cv, DRAFT_PALS[+cv.dataset.pal], cv.dataset.mood, cv.dataset.mood === 'watch' ? 4 : 2);
    });
  }

  /* 세민이 Claude에게 친 말(원문 그대로, 오타 포함)과 그 말로 바뀐 것. 출처 docs/사이트/냥교수-비하인드.md 1절 */
  var LOG = [
    ['11.12 20:03', '내 컴 화면 읽어서 딴짓 읽는프로그램을 만들자 / 근데 창만 보는게 아니라 그 내용까지 봤으면해', '창 제목을 먼저 보고, 모자라면 화면을 찍어 Claude가 봅니다', ''],
    ['11.12 22:14', '뭐라 하고끝이 아니라 고양이 컨셉으로 해서 꺼버리겠다옹 해주고 내가 거기 변명할수잇는칸 만들어줘 (정확히는 해명)', '고양이 말투와 해명 칸. 해명을 기록과 대조해 판정', 'v0.3.0 · 4ea3ed3'],
    ['11.12 22:34', '너가 계속 로그 수집하면서 실시간 고쳐. 예약작업 걸어서 5분마다 로그 확인하고 기능을 업글하든 해줘', '5분마다 로그를 읽고 고치는 개선 루프', ''],
    ['11.12 23:45', '내 창 이름도 읽어야하고 여차하면 화면도 읽게해줘 / 다만 위험한 페이지는 알아서 빠지게', '제목 먼저, 필요하면 화면. 민감한 화면은 찍지 않음', '628f484'],
    ['11.13 07:31', '고양이교수를 컨셉으로 해서 날 학생으로 보고, 약간 교수님이 고양이 몸에 들어간 느낌으로 하자', '냥감독에서 냥교수로. 부르는 말은 학생, 안경과 나비넥타이', 'v0.6.0 · a326fd3'],
    ['11.13 07:38', '픽셀로 그려주고 폰트랑 ui도 귀여운느낌을 조금 버리고 픽셀스타일로도 가고싶어 / 시안 보여줘. 도트찍는건 코드로 찍으셈', '코드로 찍은 픽셀 시안, 도트 폰트와 도트 UI', 'v0.6.6 · 13505fa'],
    ['11.19 09:32', '난 엄격모드에 즉각성을 좀 원하는거라 그걸위주로 업뎃해줬음해.', '엄격 모드는 창을 바꾸는 순간 바로 반응', 'v0.10.51–0.10.54'],
    ['11.28 03:10', '보통 잡으면안되는데 잡는거보단 좀 잡아야하는데 안잡는게 많았어 특히 엄격모드다보니', '엄격 모드에서 애매한 탭은 20초 안에 답이 없으면 닫음', 'v0.10.71 · 6821061']
  ];
  var VIZ_LOG =
    '<div class="viz ny-log" role="group" aria-label="세민이 Claude에게 직접 친 말 원문과, 그 말 때문에 바뀐 기능">' +
    '<p class="ny-log-h"><span>세민이 친 말 · 원문 그대로</span><span>그래서 바뀐 것</span></p>' +
    '<ol>' + LOG.map(function (r) {
      return '<li><time>' + r[0] + '</time><blockquote>“' + W.esc(r[1]) + '”</blockquote><p><span class="ny-arr" aria-hidden="true">→</span>' + W.esc(r[2]) + (r[3] ? '<code>' + r[3] + '</code>' : '') + '</p></li>';
    }).join('') + '</ol></div>';

  document.addEventListener('cases:ready', wireCatch);
  document.addEventListener('cases:ready', wireFaces);

  /* ================= 홈 미리보기 (모니터 화면) =================
     SHELL의 재생기가 .home.nyang에 data-step을 0..3으로 바꾼다. 장면은 전부 CSS(nyang.css)가 그린다. */
  var HOME =
    '<div class="home nyang"><div class="pv-cam">' +
    '<div class="pv-win">' +
    '<div class="pv-tabs"><span class="pv-tab t-doc"><i></i>통계 과제 - 문서</span><span class="pv-tab t-sh"><i></i>쇼츠 · 고양이 모음</span><span class="pv-tab t-x"><i></i>R lm() 사용법</span></div>' +
    '<div class="pv-addr"><span class="pv-url u-doc">docs.example.com/stats-hw3</span><span class="pv-url u-sh">shorts.example.com/cats</span></div>' +
    '<div class="pv-page">' +
    '<div class="pv-doc"><div class="pv-paper"><b>3주차 과제: 회귀분석</b><u>오늘 할 일 · 통계 과제</u><i></i><i></i><s></s><i></i></div></div>' +
    '<div class="pv-short"><div class="pv-reel">' + ART_BOX + '</div></div>' +
    '<div class="pv-scan"></div><span class="pv-ctrlw">Ctrl+W</span><i class="pv-flash"></i>' +
    '</div></div>' +
    '<span class="pv-cur">' + ICON.cursor + '</span><span class="pv-paw">' + PAW + '</span>' +
    '<div class="pv-pop"><div class="pv-pop-tab">딱 걸렸다옹</div>' +
    '<div class="pv-pop-scene"><img src="' + SPR('stern') + '" alt=""><p>지금 쇼츠 화면이다옹. 통계 과제하고 상관없지 않냐옹?</p></div>' +
    '<div class="pv-pop-timer"><span class="pv-pop-n"><span><em>3</em><em>2</em><em>1</em><em>0</em></span></span><span class="pv-pop-bar"><i></i><b>곧 이 탭을 닫는다옹</b></span></div>' +
    '<div class="pv-pop-btns"><span>돌아갈게</span><span class="pri">5분만 쉴게</span></div></div>' +
    '<div class="pv-pet">' +
    '<div class="pv-say b0">오늘도 감시한다옹.</div><div class="pv-say b2">Claude한테 화면 보여 주는 중이다옹.</div><div class="pv-say b3">탭 닫았다옹. 지금은 통계 과제 시간이다옹.</div>' +
    '<span class="pv-chip c1">Claude가 판단 중</span><span class="pv-chip c2">딴짓</span>' +
    '<div class="pv-cat"><span class="pv-bang">' + BANG + '</span>' + ['watch', 'hmm', 'think', 'stern', 'blink'].map(function (f) { return '<img class="f-' + f + '" src="' + SPR(f) + '" alt="">'; }).join('') + '</div>' +
    '</div>' +
    '<div class="pv-bar"><i></i><i></i><i></i><span class="clock"></span></div>' +
    '</div></div>';

  /* ================= 셸이 부르는 캐릭터 훅 (V33 2.2) =================
     W.nyangParts.peek(el, {size, say, mood}) — el 맨 아래 가장자리에서 도트 고양이가 계단식으로 빼꼼 올라와 깜빡이고,
     잠시 뒤 작은 도트 말풍선을 띄운다. el은 셸이 자리(글자 영역 안)를 정해 둔 상자. 같은 el에 다시 부르면 다시 올라온다.
     돌려주는 것: { el, hide(), destroy() }. hide는 내려간 뒤 지운다. 커서가 오면 고양이가 그쪽을 본다. */
  function peek(host, o) {
    o = o || {};
    var size = Math.max(40, Math.round((o.size || 160) / 40) * 40);
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var old = host.querySelector(':scope > .ny-peek'); if (old) old.remove();
    var img = h('img', { src: SPR(o.mood || 'watch'), alt: '', width: 40, height: 22, draggable: 'false' });
    var say = h('span', { class: 'ny-peek-say' }, o.say == null ? '흠, 보고 있다옹.' : o.say);
    var box = h('span', { class: 'ny-peek', 'aria-hidden': 'true', style: '--ny-pk:' + size + 'px' }, [o.say === '' ? null : say, h('span', { class: 'ny-peek-clip' }, img)]);
    host.appendChild(box);
    var T = W.timers(), dead = false;
    function blink() { img.src = SPR('blink'); T.t(function () { if (!dead) img.src = SPR(o.mood || 'watch'); }, 150); }
    function look(e) {
      var r = img.getBoundingClientRect(); if (!r.width) return;
      img.style.transform = e.clientX > r.left + r.width * .7 ? 'scaleX(-1)' : '';
    }
    if (W.reduce) box.classList.add('up', 'talk');
    else {
      requestAnimationFrame(function () { box.classList.add('up'); });
      T.t(blink, 700); T.t(function () { box.classList.add('talk'); }, 900);
      T.i(blink, 2600);
      document.addEventListener('pointermove', look, { passive: true });
    }
    function destroy() { dead = true; T.clear(); document.removeEventListener('pointermove', look); box.remove(); }
    return {
      el: box,
      hide: function () { if (dead) return; box.classList.remove('up', 'talk'); T.clear(); T.t(destroy, W.reduce ? 0 : 420); },
      destroy: destroy
    };
  }
  W.nyangParts = { peek: peek, sprite: SPR, paw: PAW };

  W.worlds.nyang = {
    no: '02',
    title: '냥교수',
    line: '공부 중에 딴짓 창을 열면 바탕화면의 고양이가 알아채고 말을 겁니다. 공부할 때마다 제 컴퓨터에 켜 두고 매일 씁니다.',
    live: true,
    name: '냥교수 <small>딴짓을 보면 말을 거는 데스크톱 고양이</small>',
    wall: 'linear-gradient(160deg,#D9DEE4,#AEB7C1)',
    home: HOME,
    preview: {
      still: 2,
      steps: [
        { dur: 1900, cap: '공부하다 쇼츠 탭을 열면', focus: '.pv-tabs', zoom: 1.25 },
        { dur: 1900, cap: '고양이가 Claude에게 화면을 보여 주고', focus: '.pv-pet', zoom: 1.5 },
        { dur: 2300, cap: '딴짓이면 "딱 걸렸다옹" 하고 말을 겁니다', focus: '.pv-pop', zoom: 1.55 },
        { dur: 2000, cap: '그래도 계속 보면 탭을 닫습니다', focus: '.pv-say.b3', zoom: 1.2 }
      ]
    },

    case: {
      meta: [
        ['ROLE', '기획 · 도트 디자인 · 개발 단독'],
        ['PERIOD', '2026.11.12–'],
        ['STACK', 'Windows 앱 · Claude']
      ],
      what: '작업표시줄 위에 사는 도트 고양이입니다. 공부 중에 딴짓 창을 열면 고양이가 알아채고 말을 겁니다. 그래도 계속 보고 있으면 탭을 닫거나 창을 내립니다.',
      chapters: [
        {
          id: 'what', label: '무엇을 하나', crit: ['AI-NATIVE'],
          body: '<p>고양이는 처음부터 화내지 않습니다. 처음엔 표정으로, 다음엔 말풍선으로, 그래도 안 되면 팝업을 띄웁니다. 시간이 지나도 그대로면 탭을 닫거나 창을 내립니다.</p>',
          viz: VIZ_CATCH
        },
        {
          id: 'judge', label: '판단은 Claude가', crit: ['AI-NATIVE'],
          body: '<p>같은 영상 사이트라도 강의인지 쇼츠인지는 화면을 봐야 알 수 있어서, 딴짓인지 아닌지는 정해 둔 목록 대신 AI(Claude)가 화면을 보고 판단하게 했습니다. 화면을 AI에게 보여 주는 프로그램이라 무엇을 보여 주지 않을지도 먼저 정했습니다. 창 제목을 먼저 보고 모자랄 때만 화면을 찍고, 비밀번호와 은행과 결제 창은 아예 찍지 않으며, 판정이 끝난 화면은 바로 지웁니다.</p>',
          viz: VIZ_PIPE
        },
        {
          id: 'excuse', label: '핑계를 듣는 법', crit: ['BUILD'],
          body: '<p>“내가 진짜로 써야하는걸수도 잇으니까” 해명 칸을 만들어 달라는 말이 첫날 밤에 나왔습니다. 핑계를 쓰면 무조건 봐주지도, 무조건 거절하지도 않습니다. 지금 화면과 최근 30분 동안의 창 기록, 오늘 적어 둔 메모를 함께 보고 그 일에 필요한 만큼만 시간을 줍니다.</p><p>“일로 쳐줘”라고 써도 판정은 계속합니다. 잘못 잡았을 때는 [틀렸어] 한 번으로 끝나고, 닫힌 탭은 되살릴 수 있습니다.</p>',
          viz: VIZ_EXCUSE
        },
        {
          id: 'pixels', label: '도트로 가기까지', crit: ['BUILD'],
          body: '<p>처음 고양이는 둥근 SVG 그림이었습니다. 이틀째 아침에 교수님이 고양이 몸에 들어간 컨셉을 정했고, 몇 분 뒤 “픽셀로 그려주고 … 도트찍는건 코드로 찍으셈”이라고 방향을 틀었습니다. 도트는 손으로 찍지 않고 Claude가 격자를 코드로 찍게 한 다음, 시안을 보고 고르는 식으로 다듬었습니다.</p><p>첫 시안의 털 색 세 가지 중 은회색을 골랐고, 같은 날 식빵 자세의 30×16 격자로, 사흘 뒤 픽셀을 더 늘린 40×22 격자로 다시 그렸습니다. 아래 첫 시안은 그때 코드를 그대로 옮겨 이 페이지에서 다시 찍은 것입니다.</p>',
          viz: VIZ_EVO
        },
        {
          id: 'faces', label: '표정 9개와 깜빡임', crit: ['BUILD'],
          body: '<p>표정은 9개이고 깜빡임 프레임이 하나 더 있습니다. watch 그림 한 장을 바탕에 두고, 표정마다 달라지는 픽셀만 층으로 얹어서 바꿉니다. 판정하는 동안은 think, 잡는 순간은 stern, 할 일을 하고 있으면 calm처럼 상태마다 얼굴이 정해져 있어서 말풍선을 읽지 않아도 지금 무슨 일인지 보입니다.</p><p>첫날 밤 화내는 말투가 거슬린다는 말에 화난 얼굴을 삐친 얼굴로 바꿨고, 지금은 잡는 순간에 굳은 얼굴(stern)을 씁니다. 잡을 때 sulk와 angry를 쓰지 않는 규칙은 자동 검사가 지킵니다. 아래 그림은 실제 앱의 격자 데이터에서 그대로 구운 것입니다.</p>',
          viz: VIZ_FACES
        },
        {
          id: 'decisions', label: '쓰면서 정한 것', crit: ['AI-NATIVE'],
          body: '<p>쓰는 사람이 저 하나라서, 쓰다가 생긴 불만이 그날 바로 다음 버전이 됐습니다. 아래는 제가 Claude에게 친 말을 원문 그대로(오타 포함) 옮기고, 그 말로 바뀐 것을 옆에 붙인 기록입니다.</p><p>방향은 처음부터 끝까지 같았습니다. 덜 잡는 것보다 더 잡는 쪽이 낫고, 대신 억울하면 해명할 길을 둡니다.</p>',
          viz: VIZ_LOG
        },
        {
          id: 'loop', label: '스스로 고치는 루프', crit: ['AI-NATIVE', 'VALIDATE'],
          body: '<p>만들기 시작한 날 밤부터 예약 작업을 걸어, Claude가 5분마다 새로 쌓인 로그를 읽고 잘못 잡은 경우를 찾아 고치게 했습니다. 고칠 때마다 버전을 올리고 무엇을 왜 바꿨는지 실험 기록에 남겼습니다.</p><p>코드를 따로 검토하는 독립 리뷰도 돌렸습니다. v0.10.70에서는 리뷰 한 번이 찾은 문제 12건을 한꺼번에 고쳤습니다.</p>',
          viz: VIZ_LOOP
        },
        {
          id: 'tech', label: '기술 메모', crit: ['BUILD'],
          body: '<p>Python으로 만든 Windows 앱이고, 고양이 창과 팝업은 pywebview로 띄운 작은 웹 화면입니다. 판정은 API 키 대신 구독 중인 Claude CLI를 <code>claude -p</code>로 불러서 합니다. 위 팝업은 실제 앱의 <code>ui/catch.html</code>을 같은 CSS 문법과 폰트로 다시 그린 것입니다.</p><p>2026.11.12에 시작해 지금 v0.11이고, 혼자 쌓은 커밋은 242개입니다.</p>'
        }
      ],
      metrics: [
        { text: 'v0.11', label: '현재 버전' },
        { value: 9, label: '도트 표정' },
        { value: 12, label: '리뷰 한 번의 고침' }
      ],
      bpv: {
        build: ['Python, pywebview로 혼자 개발', '도트 표정 9종과 깜빡임 직접 제작', '2026.11.12 시작, 커밋 242개, v0.11'],
        publish: ['Windows 작업표시줄 위에 매일 켜 둠', 'API 키 대신 구독 Claude CLI로 판정'],
        validate: ['공부할 때 매일 직접 씀', 'v0.10.70: 독립 리뷰 한 번에서 나온 고침 12건 반영'],
        ai: ['판정 자체를 Claude가 함', '5분마다 Claude가 로그를 읽어 오판을 찾는 개선 루프']
      },
      note: '이 체험판은 미리 정한 규칙으로 판정을 흉내 냅니다. 진짜 냥교수는 Claude가 실제 화면을 보고 판단합니다. 시간은 1초가 1분입니다.'
    },

    mount: function (root) {
      var T = W.timers();
      var reduce = W.reduce;
      var goal = '통계 과제';
      var tabs = ['doc', 'search', 'shorts', 'insta', 'toon'], active = 'doc', tabEl = {};
      var st = { focus: 0, streak: 0, churu: 0, caught: 0, offFor: 0, excused: {}, okToday: {}, catching: null, judging: null, away: 0, idle: 0, mode: 'normal', petN: 0, petT: 0 };
      var hist = [], hooks = {}, coach = null, pop = null, popCtl = null, lastAuto = null, popT = 0;
      function fire(k) { var f = hooks[k]; hooks[k] = null; if (f) f(); }

      var d = W.desk(root, {
        os: 'win',
        wallpaper: 'linear-gradient(160deg,#D9DEE4,#AEB7C1)',
        task: [{ id: 'chrome', label: 'Chrome', icon: ICON.chrome }, { id: 'nyang', label: '냥교수', icon: '<img src="' + SPR('watch') + '" alt="" style="width:20px;height:11px;image-rendering:pixelated">' }]
      });

      /* ----- 브라우저 창 ----- */
      var tabsEl = h('div', { class: 'nb-tabs', role: 'tablist', 'aria-label': '브라우저 탭' });
      var plusBtn = h('button', { class: 'nb-plus', type: 'button', 'aria-label': '새 탭', onclick: newTab }, '+');
      var addrEl = h('span', { class: 'nb-url' });
      var pageEl = h('div', { class: 'nb-page' });
      var scan = h('div', { class: 'nb-scan', 'aria-hidden': 'true' });
      var infobar = h('div', { class: 'nb-info', hidden: true });
      var browserBody = h('div', { class: 'nb' }, [
        h('div', { class: 'nb-strip' }, [tabsEl, plusBtn]),
        h('div', { class: 'nb-bar' }, [
          h('span', { class: 'nb-nav', html: ICON.back + ICON.fwd + ICON.reload, 'aria-hidden': 'true' }),
          h('div', { class: 'nb-omni' }, [h('span', { class: 'nb-lock', html: ICON.lock, 'aria-hidden': 'true' }), addrEl])
        ]),
        infobar,
        h('div', { class: 'nb-view' }, [pageEl, scan])
      ]);
      W.win(d, { id: 'browser', title: 'Chrome', icon: ICON.chrome, theme: 'light', x: '2.5%', y: '4%', w: '68%', h: '88%', cls: 'ny-browser', body: browserBody, mobileOrder: 1 });

      /* ----- 작업표시줄 위 고양이 (badge.html의 칩·말풍선·메뉴) ----- */
      var catImg = h('img', { class: 'ny-catimg', src: SPR('watch'), alt: '', width: 40, height: 22, draggable: 'false' });
      var cat = sprite(catImg, T);
      var sayP = h('p'), saySub = h('small', { hidden: true });
      var sayX = h('button', { type: 'button', class: 'ny-bx', 'aria-label': '말풍선 닫기', onclick: function () { bubble.hidden = true; } }, '×');
      var bubble = h('div', { class: 'ny-bubble fg', 'aria-live': 'polite' }, [sayP, saySub, sayX]);
      var chip = h('span', { class: 'ny-chip fg' }, '감시 중');
      var modeBtns = {}, segEl = h('div', { class: 'ny-mode', role: 'radiogroup', 'aria-label': '감시 강도' },
        Object.keys(MODES).map(function (k) {
          return modeBtns[k] = h('button', { type: 'button', role: 'radio', 'aria-checked': String(k === st.mode), class: 'fg-chipb', onclick: function () { setMode(k); } }, MODES[k].label);
        }));
      var goalIn = h('input', { class: 'ny-goal', value: goal, maxlength: 24, 'aria-label': '지금 할 일', oninput: function () { goal = goalIn.value.trim() || '할 일'; } });
      var sFocus = h('strong'), sChuru = h('strong'), sCaught = h('strong');
      function stat(el, lab) { return h('div', { class: 'ny-stat' }, [el, h('span', {}, lab)]); }
      var cells = [], cellsEl = h('div', { class: 'ny-cells', 'aria-hidden': 'true' });
      for (var ci = 0; ci < 25; ci++) cellsEl.appendChild(cells[ci] = h('i'));
      var panel = h('div', { class: 'ny-panel fg' }, [
        h('div', { class: 'ny-title' }, [h('img', { src: SPR('watch'), alt: '', width: 40, height: 22 }), h('b', {}, '냥교수'), h('span', { class: 'ny-ver' }, 'v0.11 · 감시 중')]),
        h('div', { class: 'ny-mhead' }, [h('small', {}, '지금 할 일'), goalIn]),
        h('div', { class: 'ny-stats' }, [stat(sFocus, '집중'), stat(sChuru, '츄르'), stat(sCaught, '잡힘')]),
        h('div', { class: 'ny-lbl ny-l25' }, ['츄르까지 ', h('span', { class: 'ny-left25' })]),
        cellsEl,
        h('div', { class: 'ny-lbl' }, '감시 강도'),
        segEl
      ]);
      var catBtn = h('button', { class: 'ny-cat', type: 'button', 'aria-label': '냥교수 쓰다듬기', onclick: petCat }, catImg);
      var pet = h('div', { class: 'ny-pet' }, [panel, h('div', { class: 'ny-catcol' }, [bubble, chip, catBtn])]);
      d.area.appendChild(pet);
      d.area.appendChild(h('span', { class: 'ny-ff' }, '×60 빨리 감기 · 1초 = 1분'));

      function speak(text, sub) {
        bubble.hidden = false; sayP.textContent = text;
        saySub.hidden = !sub; saySub.textContent = sub || '';
        if (!reduce && bubble.animate) bubble.animate([{ transform: 'translateY(6px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'steps(3)' });
      }
      function face(m, s, sub) { cat.set(m); if (s) speak(s, sub); }
      function setChip(text, kind) { chip.textContent = text; chip.className = 'ny-chip fg ' + (kind || ''); }
      /* 잡는 순간: 고양이 머리 위 '!' 와 브라우저 가장자리가 한 번 붉게 번쩍 */
      var bang = h('span', { class: 'ny-bang', html: BANG, 'aria-hidden': 'true' });
      catBtn.appendChild(bang);
      function alarm() {
        if (reduce) return;
        bang.classList.remove('on'); void bang.offsetWidth; bang.classList.add('on');
        var bw = root.querySelector('.ny-browser');
        if (bw) { bw.classList.remove('ny-alarm'); void bw.offsetWidth; bw.classList.add('ny-alarm'); }
      }

      /* ----- 탭 ----- */
      function makeTab(id) {
        var dd = TAB_DEFS[id];
        var x = h('button', { class: 'nb-x', type: 'button', 'aria-label': dd.title + ' 탭 닫기', onclick: function (e) { e.stopPropagation(); closeTab(id, true); } },
          h('span', { 'aria-hidden': 'true' }, '×'));
        var t = h('div', { class: 'nb-tab', role: 'tab', tabindex: '0', 'data-tab': id, onclick: function () { open(id); },
          onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(id); } } },
          [h('span', { class: 'nb-fav', html: FAV[dd.fav] }), h('span', { class: 'nb-tt' }, dd.title), x]);
        tabEl[id] = t; return t;
      }
      tabs.forEach(function (id) { tabsEl.appendChild(makeTab(id)); });
      function markTabs() { tabs.forEach(function (id) { tabEl[id].classList.toggle('on', id === active); tabEl[id].setAttribute('aria-selected', String(id === active)); }); }
      function open(id) {
        if (st.away) wake();
        if (st.catching && !pop) { clearTimeout(popT); st.catching = null; }  // 말풍선 단계에서 탭을 옮기면 팝업 없이 끝
        active = id; markTabs();
        var dd = TAB_DEFS[id];
        addrEl.textContent = dd.url; pageEl.innerHTML = ''; pageEl.appendChild(page(id, goal)); pageEl.scrollTop = 0;
        st.offFor = 0; W.sound.blip();
        if (st.catching || st.judging) return;
        if (dd.kind === 'work') { face('watch', W.pick(['좋다옹, 그거다옹.', '그 탭이면 봐준다옹.', goal + ' 하는 거 보인다옹.'])); setChip('감시 중'); }
        else if (st.okToday[id]) { face('watch', '이 창은 오늘 안 잡기로 했다옹.'); }
        else if (st.excused[id] > 0) { face('watch', st.excused[id] + '분 봐주는 중이다옹.'); }
        else { face('hmm', '흠… 이건 무슨 탭이냐옹.'); setChip('보는 중'); }
      }
      function newTab() {
        var spare = ['shop', 'toon', 'insta', 'shorts'].filter(function (k) { return tabs.indexOf(k) < 0; })[0];
        if (!spare) { W.sound.blip(); return; }
        tabs.push(spare); tabsEl.appendChild(makeTab(spare)); open(spare); refreshInfobar();
      }
      /* 냥교수가 닫을 때는 도트 앞발이 창 오른쪽 가장자리(고양이 쪽)에서 들어와 탭을 친다. 친 다음에 닫힌다.
         앞발은 브라우저 창 안에서만 보인다(창이 잘라 준다) */
      function swat(el, then) {
        if (reduce || d.el.classList.contains('compact')) { then(); return; }
        var a = browserBody.getBoundingClientRect(), r = el.getBoundingClientRect();
        var paw = h('span', { class: 'ny-paw', html: PAW });
        var x = Math.round(r.left - a.left + r.width * .28);
        paw.style.left = x + 'px';
        paw.style.top = Math.round(r.top - a.top + r.height * .55) + 'px';
        var far = Math.round(a.width - x + 8);
        browserBody.appendChild(paw);
        paw.animate([{ transform: 'translate(' + far + 'px,-50%)' }, { transform: 'translate(0,-50%)', offset: .4 }, { transform: 'translate(-8px,-46%) rotate(-5deg)', offset: .5 }, { transform: 'translate(0,-50%)', offset: .62 }, { transform: 'translate(' + far + 'px,-50%)' }],
          { duration: 1100, easing: 'steps(16,end)' }).onfinish = function () { paw.remove(); };
        T.t(function () { el.classList.add('swatted'); W.sound.pop(); }, 440);
        T.t(then, 640);
      }
      function closeTab(id, byUser) {
        var el = tabEl[id]; if (!el || tabs.indexOf(id) < 0) return;
        if (!byUser && !el.dataset.swat) { el.dataset.swat = '1'; lastAuto = id; swat(el, function () { closeTab(id, false); }); return; }
        tabs = tabs.filter(function (t) { return t !== id; });
        if (active === id) open(tabs.filter(function (t) { return TAB_DEFS[t].kind === 'work'; })[0] || tabs[0] || restoreDoc());
        el.style.maxWidth = el.offsetWidth + 'px'; void el.offsetWidth;
        el.classList.add('closing');
        T.t(function () { el.remove(); delete tabEl[id]; }, reduce ? 0 : 260);
        if (!byUser) { lastAuto = id; refreshInfobar(); }
      }
      function restoreDoc() { tabs.push('doc'); tabsEl.appendChild(makeTab('doc')); return 'doc'; }
      function refreshInfobar() {
        if (!lastAuto || tabs.indexOf(lastAuto) >= 0) { infobar.hidden = true; return; }
        infobar.hidden = false; infobar.innerHTML = '';
        infobar.appendChild(h('span', { class: 'nb-info-t' }, ['냥교수가 탭을 닫았습니다 · ', h('em', {}, TAB_DEFS[lastAuto].title)]));
        infobar.appendChild(h('button', { type: 'button', class: 'nb-restore', onclick: function () { restore(true); } }, ['되살리기', h('kbd', {}, 'Ctrl+Shift+T')]));
      }
      function restore(talk) {
        var id = lastAuto; if (!id || tabs.indexOf(id) >= 0) return;
        lastAuto = null; tabs.push(id); tabsEl.appendChild(makeTab(id));
        st.excused[id] = Math.max(st.excused[id] || 0, 2);
        open(id); refreshInfobar();
        if (talk) face('hmm', L('restored', {}));
      }

      /* ----- 상태 표시 ----- */
      function renderPanel() {
        sFocus.textContent = st.focus + '분'; sChuru.textContent = st.churu + '개'; sCaught.textContent = st.caught + '번';
        var n = st.streak % 25;
        cells.forEach(function (c, i) { c.className = i < n ? 'f' : ''; });
        panel.querySelector('.ny-left25').textContent = (25 - n) + '분';
      }
      function setMode(k) {
        if (k === st.mode) return;
        st.mode = k;
        Object.keys(modeBtns).forEach(function (m) { modeBtns[m].setAttribute('aria-checked', String(m === k)); });
        if (!st.catching) face(k === 'strict' ? 'stern' : k === 'gentle' ? 'happy' : 'watch',
          k === 'strict' ? '엄격 모드다옹. 딴짓이 확실하면 보는 순간 닫는다옹.'
            : k === 'gentle' ? '온순 모드다옹. 말풍선으로만 말한다옹.'
              : '보통 모드다옹. 말풍선 다음에 팝업, 시간이 끝나면 닫는다옹.');
        W.sound.pop(); fire('mode');
      }
      function petCat() {
        if (st.catching || st.judging) return;
        if (st.away) { wake(); return; }
        var now = Date.now(); st.petN = now - st.petT < 2500 ? st.petN + 1 : 1; st.petT = now;
        if (st.petN >= 5) { face('sulk', '…그만 쓰다듬고 ' + goal + ' 하라옹.'); return; }
        W.sound.meow(); face('happy', W.pick(['골골골…', '거기 좋다옹.', '쓰다듬어도 감시는 계속한다옹.']));
        T.t(function () { if (!st.catching && !st.judging && cat.get() === 'happy') face('watch'); }, 1600);
      }

      /* ----- 커서 반응: 고양이가 커서 쪽으로 고개를 들고 몸을 튼다. 고양이 위에서 좌우로 문지르면 쓰다듬기 ----- */
      var lookE = null, lookRaf = 0, rub = { x: null, dir: 0, n: 0, t: 0 };
      function look() {
        lookRaf = 0; var e = lookE, r = catBtn.getBoundingClientRect(); if (!e || !r.width) return;
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        var flip = dx > r.width * .4 ? -1 : 1;  // 그림은 왼쪽을 본다
        var up = Math.max(0, Math.min(1, -dy / 420)), near = Math.max(0, 1 - Math.hypot(dx, dy) / 900);
        catBtn.style.setProperty('--ny-flip', flip);
        catBtn.style.setProperty('--ny-lean', (up * 6 * (.4 + near)).toFixed(1) + 'deg');
      }
      function onLook(e) { if (e.pointerType === 'touch') return; lookE = e; if (!lookRaf) lookRaf = requestAnimationFrame(look); }
      function heart() {
        if (reduce) return;
        var hEl = h('span', { class: 'ny-heart', 'aria-hidden': 'true' }, '♥');
        hEl.style.left = (30 + Math.random() * 40) + '%';
        catBtn.appendChild(hEl); T.t(function () { hEl.remove(); }, 900);
      }
      function onRub(e) {
        if (e.pointerType === 'touch') return;
        if (rub.x === null) { rub.x = e.clientX; return; }
        var mv = e.clientX - rub.x; if (Math.abs(mv) < 6) return;
        rub.x = e.clientX; var dir = mv > 0 ? 1 : -1;
        if (dir !== rub.dir) {
          var now = Date.now(); if (now - rub.t > 700) rub.n = 0;
          rub.dir = dir; rub.t = now; rub.n++;
          if (rub.n % 2 === 0) heart();
          if (rub.n >= 4) { rub.n = 0; petCat(); catBtn.classList.remove('ny-purr'); void catBtn.offsetWidth; catBtn.classList.add('ny-purr'); }
        }
      }
      root.addEventListener('pointermove', onLook);
      catBtn.addEventListener('pointermove', onRub);
      catBtn.addEventListener('pointerleave', function () { rub.x = null; rub.n = 0; });

      /* ----- 판정: 표정 → 말풍선 → 팝업 ----- */
      function judge(id) {
        st.judging = id;
        face('think', 'Claude한테 지금 화면을 보여 주는 중이다옹.');
        setChip('Claude가 판단 중', 'busy');
        scan.classList.remove('go'); void scan.offsetWidth; scan.classList.add('go');
        T.t(function () {
          st.judging = null;
          if (active !== id) { setChip('감시 중'); return; }
          st.caught++; renderPanel();
          var dd = TAB_DEFS[id], m = st.mode;
          setChip('딴짓', 'bad'); alarm();
          if (m === 'gentle') { face('hmm', L('catch_loose', { what: dd.what }), '온순 모드라 말풍선까지만 한다옹'); st.excused[id] = 5; fire('caught'); return; }
          if (m === 'strict') {
            closeTab(id, false); W.toast(root, 'Ctrl+W · ' + dd.title + ' 탭을 바로 닫았습니다');
            face('stern', L('put_tab', { what: dd.what, focus: goal }));
            openPopup(id, true); return;
          }
          face('stern', L('catch_distraction', { what: dd.what, focus: goal, n: 1 }));
          st.catching = id;
          popT = T.t(function () { if (active === id && st.catching === id) openPopup(id, false); else st.catching = null; }, 1600);
        }, 1300);
      }

      function closePopup() {
        if (popCtl) { popCtl.stop(); popCtl = null; }
        if (pop) { pop.close(); pop = null; }
        st.catching = null; pet.classList.remove('ny-popopen');
      }
      function openPopup(id, put) {
        closePopup();
        var dd = TAB_DEFS[id], m = MODES[st.mode];
        st.catching = id; st.streak = 0; renderPanel();
        W.sound.meow();  // v0.10.49: 경고음 대신 부드러운 냐앙만
        var body = h('div', { html: cardHTML({ uid: 'nyBox' + Date.now(), say: put ? L('put_tab', { what: dd.what, focus: goal }) : L('popup_body', { what: dd.what, n: Math.max(st.offFor, 1), focus: goal }), why: '판정 이유: ' + dd.why, sec: m.wait || 20 }) });
        pop = W.win(d, { id: 'catch', title: '냥교수', theme: 'light', x: '34%', y: '9%', w: '456px', h: 'auto', cls: 'ny-catchwin', body: body, mobileOrder: 2 });
        if (d.el.classList.contains('compact')) { d.area.insertBefore(pop.el, pet); W.revealIn(pop.el); }
        else { var ah = d.area.clientHeight, ph = pop.el.offsetHeight; pop.el.style.top = Math.max(6, Math.min(Math.round(ah * .15), ah - ph - 8)) + 'px'; }
        pet.classList.add('ny-popopen');
        function end(after) { T.t(function () { if (pop && popCtl && popCtl.isDone()) { closePopup(); if (after) after(); } }, 2600); }
        popCtl = catchCtl(body.firstChild, {
          T: T, sec: m.wait || 15, put: put,
          ctx: function () {
            var recent = hist.slice(-30), work = recent.filter(function (k) { return TAB_DEFS[k] && TAB_DEFS[k].kind === 'work'; }).length;
            return { goal: goal, dd: dd, recent: recent.length ? '공부 탭 ' + work + '분 / 전체 ' + recent.length + '분' : '기록이 아직 없음', mostlyWork: recent.length ? work / recent.length >= .5 : true, mul: m.mul };
          },
          on: {
            timeout: function () {
              end(); if (put) return;
              closeTab(id, false); W.toast(root, 'Ctrl+W · ' + dd.title + ' 탭을 닫았습니다');
              face('watch', L('enforce_tab', { focus: goal })); setChip('감시 중'); fire('submit');
              return L('enforce_tab', { focus: goal });
            },
            back: function () { end(); if (!put) open(tabs.indexOf('doc') >= 0 ? 'doc' : tabs[0]); face('happy', '좋다옹. ' + goal + ' 하러 가자옹.'); setChip('감시 중'); fire('submit'); },
            more: function () { end(); st.excused[id] = 5; face('sleep', L('more', { n: 5 })); setChip('쉬는 시간 5분'); fire('submit'); },
            wrong: function () { end(); st.okToday[id] = true; if (put) restore(false); face('hmm', L('wrong_ok', {})); setChip('감시 중'); fire('submit'); },
            restore: function () { end(); restore(false); face('hmm', L('restored', {})); setChip('감시 중'); fire('submit'); },
            accept: function (n) { end(); st.excused[id] = n; if (put) restore(false); face('happy', '알았다옹. ' + n + '분 봐준다옹.', '그 뒤에 다시 본다옹'); setChip('봐주는 중 ' + n + '분', 'good'); },
            submit: function () { setChip('Claude가 근거 보는 중', 'busy'); fire('submit'); },
            reject: function () { setChip('딴짓', 'bad'); },
            typing: function () {}
          }
        });
        fire('caught');
        if (!reduce) pop.el.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'none' }], { duration: 240, easing: 'steps(4)' });
      }

      /* ----- 자리 비움 (v0.10.69: 엄격 5분, 보통 10분, 돌아오면 몇 분 비웠는지 말한다) ----- */
      function moved() { st.idle = 0; if (st.away) wake(); }
      function wake() {
        var n = st.away; st.away = 0;
        face('watch', L('away_back', { n: n })); setChip('감시 중');
      }
      var MOVE = ['pointermove', 'pointerdown', 'keydown', 'wheel'];
      MOVE.forEach(function (k) { root.addEventListener(k, moved, true); });

      /* ----- 1초 = 1분 ----- */
      T.i(function () {
        if (st.catching || st.judging) return;
        st.idle++;
        if (!st.away && st.idle >= MODES[st.mode].away) {
          st.away = st.idle; face('sleep', L('away_work', { n: st.idle, focus: goal })); setChip('자리 비움 ' + st.idle + '분', 'idle'); return;
        }
        if (st.away) { st.away++; setChip('자리 비움 ' + st.away + '분', 'idle'); return; }
        hist.push(active); if (hist.length > 30) hist.shift();
        var dd = TAB_DEFS[active];
        if (dd.kind === 'work') {
          st.focus++; st.streak++;
          if (st.streak % 25 === 0) { st.churu++; W.sound.ding(); face('happy', '25분 집중했다옹. 츄르 하나다옹.'); }
          else if (st.streak > 3 && cat.get() === 'watch' && !st.petN) face('calm');
        } else if (st.okToday[active]) {
          /* 틀렸어를 누른 창은 오늘 안 잡는다 */
        } else if (st.excused[active] > 0) {
          st.excused[active]--;
          if (!st.excused[active]) { face('hmm', '봐준 시간 끝났다옹.'); setChip('감시 중'); st.offFor = 0; }
        } else {
          st.offFor++;
          if (st.offFor >= MODES[st.mode].judgeAt) judge(active);
        }
        if (st.petN && Date.now() - st.petT > 3000) st.petN = 0;
        renderPanel();
      }, 1000);

      open('doc'); speak('오늘도 감시한다옹. ' + goal + '부터 하자옹.'); renderPanel();

      /* ----- 튜토리얼 ----- */
      T.t(function () {
        coach = W.coach(root, [
          { target: '[data-tab=shorts]', text: '공부와 상관없는 쇼츠 탭을 눌러 보세요. 2초쯤 지나면 고양이가 화면을 봅니다', placement: 'bottom',
            until: function (next) { if (pop) { setTimeout(next, 0); return; } hooks.caught = next; return function () { hooks.caught = null; }; } },
          { target: '[data-win=catch] .fg-field', text: 'Claude가 딴짓으로 판정했어요. 일이라면 한 줄 설명을 써서 보내 보세요. 예시를 눌러도 됩니다', placement: 'left',
            until: function (next) { var wd = root.closest('.world'); if (wd) wd.classList.add('ny-s2'); hooks.submit = next; return function () { hooks.submit = null; if (wd) wd.classList.remove('ny-s2'); }; } },  // v3.5: 390에서 팁을 아래로 (nyang.css .ny-s2)
          { target: '.ny-mode', text: '엄격으로 바꾸면 판정하는 순간 바로 탭을 닫아요', placement: 'bottom',  // v3.4: 'left'면 열린 팝업의 말풍선을 가린다
            until: function (next) { hooks.mode = next; return function () { hooks.mode = null; }; } }
        ], { key: 'nyang', intro: innerWidth < 768 ? '체험판 · 딴짓 탭을 열면 고양이가 말을 겁니다' : '체험판 · 딴짓 탭을 열면 작업표시줄 위 고양이가 화면을 보고 말을 겁니다', done: '이제 탭을 마음대로 열어 보세요. 고양이를 눌러도 됩니다' });
      }, 600);

      return function () {
        clearTimeout(popT);
        if (popCtl) popCtl.stop();
        cat.stop();
        T.clear();
        if (coach && coach.stop) coach.stop();
        MOVE.forEach(function (k) { root.removeEventListener(k, moved, true); });
        root.removeEventListener('pointermove', onLook); cancelAnimationFrame(lookRaf);
        d.destroy();
      };
    }
  };
  W.order.push('nyang');
})();
