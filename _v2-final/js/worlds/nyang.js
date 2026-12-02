/* 냥교수: 앞에 띄운 탭을 보고 딴짓이면 말을 걸고, 핑계를 듣고, 시간이 다 되면 탭을 닫는다 */
'use strict';
(function () {
  var h = W.h, CAT = function (k) { return 'assets/cat-' + k + '.png'; };
  var FACES = ['watch', 'hmm', 'think', 'angry', 'sulk', 'happy', 'sleep'];

  /* ---------- 파비콘 글리프 (16px 회색 사각 + 모양) ---------- */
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
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4L3 11l7 2 2 7z" fill="#fff"/></svg>'
  };

  var TAB_DEFS = {
    doc: { title: '통계 과제 - 문서', url: 'docs.example.com/stats-hw3', kind: 'work', fav: 'doc' },
    search: { title: 'R lm() 사용법 - 검색', url: 'search.example.com/?q=R+lm+회귀분석', kind: 'work', fav: 'search' },
    shorts: { title: '쇼츠 · 고양이 모음', url: 'shorts.example.com/cats', kind: 'play', fav: 'video', what: '쇼츠로 고양이 영상 넘기는 거', noun: '쇼츠 영상', min: 3 },
    insta: { title: '릴스', url: 'insta.example.com/reels', kind: 'play', fav: 'reel', what: '릴스 내리는 거', noun: '릴스', min: 2 },
    toon: { title: '웹툰 · 신작', url: 'toon.example.com/new', kind: 'play', fav: 'toon', what: '웹툰 정주행하는 거', noun: '웹툰', min: 5 },
    shop: { title: '겨울 패딩 특가', url: 'shop.example.com/sale', kind: 'play', fav: 'shop', what: '패딩 장바구니 담는 거', noun: '쇼핑몰', min: 4 }
  };
  var MODES = {
    strict: { label: '엄격', judgeAt: 1, wait: 10, mul: 0.5 },
    normal: { label: '보통', judgeAt: 2, wait: 20, mul: 1 },
    gentle: { label: '온순', judgeAt: 4, wait: 30, mul: 1.5 }
  };
  var ART_BOX = '<svg viewBox="0 0 90 160" preserveAspectRatio="xMidYMid slice"><rect width="90" height="160" fill="#3A3833"/><rect y="104" width="90" height="56" fill="#6B5743"/>' +
    '<path d="M30 70l4-13 7 9h8l7-9 4 13c3 4 4 9 4 13H26c0-4 1-9 4-13z" fill="#D8CEC1"/><circle cx="39" cy="76" r="2" fill="#2A2724"/><circle cx="51" cy="76" r="2" fill="#2A2724"/><path d="M43 80h4l-2 2z" fill="#C98F8F"/>' +
    '<path d="M18 84h54v40H18z" fill="#B08A5B"/><path d="M18 84l-8 10h26l8-10zM72 84l8 10H54l-8-10z" fill="#9C774B"/><rect x="18" y="98" width="54" height="2" fill="#9C774B"/></svg>';
  var ART_DANCE = '<svg viewBox="0 0 90 160" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="nyDg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3D4A5C"/><stop offset="1" stop-color="#151A24"/></linearGradient></defs><rect width="90" height="160" fill="url(#nyDg)"/>' +
    '<circle cx="45" cy="50" r="8" fill="#23232A"/><path d="M35 62h20l6 34H29z" fill="#23232A"/><path d="M35 64L20 50M55 64l15-12M37 96l-6 34M53 96l8 34" stroke="#23232A" stroke-width="6" stroke-linecap="round"/>' +
    '<ellipse cx="45" cy="134" rx="26" ry="4" fill="#0E1118"/></svg>';
  var WORKY = /자료|참고|레퍼|과제|공부|강의|찾|검색|예시|설명|코드|에러|오류|문서|교수|수업|정리|복습|발표/;
  var LAZY = /그냥|심심|재밌|잠깐만|딱\s*하나|머리\s*식|힐링|궁금해서/;
  var EXAMPLES = ['과제에 넣을 고양이 행동 자료 찾는 중', '그냥 머리 좀 식히려고'];

  function page(id, goal) {
    if (id === 'doc') return h('div', { class: 'pg-doc' }, [
      h('div', { class: 'pg-doc-tool', 'aria-hidden': 'true' }, ['파일', '수정', '보기', '삽입', '서식'].map(function (s) { return h('span', {}, s); })),
      h('div', { class: 'pg-doc-paper', html:
        '<h3>3주차 과제: 회귀분석</h3><p class="memo">오늘 할 일 · ' + W.esc(goal) + '</p>' +
        '<p>1. mtcars 데이터에서 mpg를 wt로 설명하는 모형을 세우고 결과를 해석하시오.</p>' +
        '<pre>fit &lt;- lm(mpg ~ wt, data = mtcars)\nsummary(fit)\n# 여기서부터 해석 쓰기</pre><p class="caret">|</p>' })
    ]);
    if (id === 'search') return h('div', { class: 'pg-search', html:
      '<div class="q">R lm() 회귀분석</div>' +
      '<article><cite>stats.example.com › r › lm</cite><h4>R lm() 함수로 단순회귀 하기</h4><p>lm(y ~ x)는 최소제곱법으로 직선을 적합합니다. summary()로 계수와 결정계수를 볼 수 있습니다.</p></article>' +
      '<article><cite>docs.example.com › r-manual › lm</cite><h4>lm: Fitting Linear Models</h4><p>lm is used to fit linear models, including multivariate ones.</p></article>' +
      '<article><cite>qna.example.com › 질문</cite><h4>summary(fit) 결과 해석하는 법</h4><p>Estimate 열은 기울기와 절편, Pr(&gt;|t|) 열은 유의확률입니다.</p></article>' });
    if (id === 'shorts' || id === 'insta') {
      var s = id === 'shorts'
        ? { cls: 'v1', who: '@cat_daily', cap: '상자에 들어가는 고양이 #shorts', art: ART_BOX }
        : { cls: 'v2', who: '@dance.challenge', cap: '요즘 유행하는 챌린지', art: ART_DANCE };
      return h('div', { class: 'pg-short' }, h('div', { class: 'reel ' + s.cls }, [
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

  /* ---------- 케이스 viz ----------
     넓은 화면은 가로 SVG(.vz-wide), 760px 아래는 같은 내용을 세로 HTML 노드(.vz-tall)로 쌓아 글자를 11px 이상으로 둔다. */
  var LOCK_S = '<svg viewBox="0 0 14 16" aria-hidden="true"><rect x="1.5" y="7.5" width="11" height="7" fill="none" stroke="currentColor"/><path d="M4 7.5V5a3 3 0 0 1 6 0v2.5" fill="none" stroke="currentColor"/></svg>';
  var VIZ_PIPE =
    '<div class="viz ny-pipe" role="img" aria-label="앞에 띄운 창을 먼저 민감한 창인지 거른 뒤 claude -p가 판정하고, 판정 뒤 화면은 지웁니다. 딴짓이면 말을 걸고, 그래도 계속되면 탭을 닫거나 창을 내립니다.">' +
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
    '<text class="vz-t" x="250" y="93">민감 창 거르기</text>' +
    '<text class="vz-t" x="442" y="93">claude -p 판정</text>' +
    '<text class="vz-t" x="620" y="93">말 걸기</text>' +
    '<text class="vz-t" x="790" y="93">Ctrl+W / 최소화</text>' +
    '<rect x="524" y="140" width="84" height="20" fill="var(--ink)"/><text class="vz-t vz-inv" x="566" y="154">화면 삭제</text></g>' +
    '</svg>' +
    '<ol class="vz-tall ny-vt" aria-hidden="true">' +
    '<li><span>앞 창</span></li>' +
    '<li><span>민감 창 거르기</span><small>' + LOCK_S + '비밀번호 · 은행 · 결제 제외</small></li>' +
    '<li class="hot"><span>claude -p 판정</span><em>판정 뒤 화면 삭제</em></li>' +
    '<li><span>말 걸기</span></li>' +
    '<li><span>Ctrl+W / 최소화</span></li></ol>' +
    '</div>';

  var VIZ_EXCUSE =
    '<div class="viz ny-why" role="img" aria-label="핑계를 받으면 지금 화면, 최근 30분 창 기록, 오늘 메모 세 가지를 함께 보고, 그 일에 필요한 만큼만 시간을 줍니다.">' +
    '<svg class="vz-wide" viewBox="0 0 860 220" aria-hidden="true">' +
    '<g fill="none" stroke="var(--ink)" stroke-width="1"><rect x="4" y="16" width="200" height="44"/><rect x="4" y="88" width="200" height="44"/><rect x="4" y="160" width="200" height="44"/>' +
    '<rect x="372" y="78" width="168" height="64" stroke="var(--signal)" stroke-width="1.5"/><rect x="636" y="88" width="220" height="44"/></g>' +
    '<g fill="none" stroke="var(--ink)" stroke-width="1"><path data-draw d="M204 38C290 38 290 104 366 104"/><path data-draw d="M204 110H366"/><path data-draw d="M204 182C290 182 290 116 366 116"/><path data-draw d="M540 110H630"/><path d="M624 105l6 5-6 5"/></g>' +
    '<text class="vz-t" x="18" y="43">지금 화면</text><text class="vz-t" x="18" y="115">최근 30분 창 기록</text><text class="vz-t" x="18" y="187">오늘 메모</text>' +
    '<text class="vz-t" x="388" y="108">핑계 + 근거 판정</text><text class="vz-t vz-m" x="388" y="128">CLAUDE -P</text>' +
    '<text class="vz-t" x="650" y="115">필요한 만큼만 허용</text>' +
    '</svg>' +
    '<ol class="vz-tall ny-vt" aria-hidden="true">' +
    '<li class="multi"><span>지금 화면</span><span>최근 30분 창 기록</span><span>오늘 메모</span></li>' +
    '<li class="hot"><span>핑계 + 근거 판정</span><em>CLAUDE -P</em></li>' +
    '<li><span>필요한 만큼만 허용</span></li></ol>' +
    '</div>';

  var dots12 = '', dots12h = '';
  for (var di = 0; di < 12; di++) {
    dots12 += '<rect data-fill x="' + (300 + di * 22) + '" y="306" width="12" height="12" fill="var(--signal)"/>';
    dots12h += '<i data-fill></i>';
  }
  var VIZ_LOOP =
    '<div class="viz ny-loop" role="img" aria-label="5분마다 Claude가 새로 쌓인 로그를 읽고 잘못 잡은 경우를 찾아 고치는 루프. 독립 리뷰 세션이 찾은 12건도 반영했습니다.">' +
    '<svg class="vz-wide" viewBox="0 0 860 340" aria-hidden="true">' +
    '<path id="nyLoopPath" data-draw d="M430 30a120 120 0 1 1 0 240a120 120 0 1 1 0-240" fill="none" stroke="var(--ink)" stroke-width="1"/>' +
    '<circle data-orbit data-orbit-path="nyLoopPath" r="6" fill="var(--signal)" cx="515" cy="65"/>' +
    '<g fill="var(--case-bg,var(--paper))" stroke="var(--ink)" stroke-width="1"><rect x="370" y="14" width="120" height="32"/><rect x="520" y="134" width="132" height="32"/><rect x="370" y="254" width="120" height="32"/><rect x="208" y="134" width="132" height="32"/></g>' +
    '<g text-anchor="middle"><text class="vz-t" x="430" y="35">로그 쌓임</text><text class="vz-t" x="586" y="155">Claude가 읽음</text><text class="vz-t" x="430" y="275">오판 찾기</text><text class="vz-t" x="274" y="155">고침</text>' +
    '<text class="vz-t vz-m" x="430" y="155">EVERY 5 MIN</text></g>' +
    dots12 +
    '<text class="vz-t" x="568" y="317">리뷰 세션 지적 12건 · 반영</text>' +
    '</svg>' +
    '<div class="vz-tall" aria-hidden="true">' +
    '<ol class="ny-vt loop"><li><span>로그 쌓임</span></li><li><span>Claude가 읽음</span></li><li><span>오판 찾기</span></li><li><span>고침</span></li></ol>' +
    '<p class="ny-vt-back">EVERY 5 MIN · 다시 처음으로</p>' +
    '<p class="ny-vt-dots"><span>' + dots12h + '</span>리뷰 세션 지적 12건 · 반영</p></div>' +
    '</div>';

  /* 실제 앱의 '딱 걸렸다옹' 팝업을 케이스 안에서 살아 있는 컴포넌트로 다시 그린다. 남은 시간이 실제로 1초씩 준다. */
  var CATCH_SEC = 20;
  var CATCH_LIVE =
    '<div class="viz ny-catch" role="group" aria-label="냥교수가 딴짓을 잡았을 때 띄우는 팝업. 남은 시간이 1초씩 줄고, 버튼을 누르면 고양이가 답합니다.">' +
    '<div class="ny-pop ny-px">' +
    '<div class="ny-rib">딱 걸렸다옹</div>' +
    '<div class="ny-pop-top"><img class="ny-pop-cat" src="' + CAT('angry') + '" alt="화난 표정의 도트 고양이" width="396" height="204" draggable="false">' +
    '<p class="ny-pop-say ny-px" aria-live="polite">스읍, 학생. 쇼츠로 고양이 영상 넘기는 거 다 보인다옹. 통계 과제 하러 가자옹.</p></div>' +
    '<div class="ny-countrow"><span class="ny-pop-n">' + CATCH_SEC + '</span><div class="ny-count" aria-hidden="true">' + new Array(CATCH_SEC + 1).join('<i class="on"></i>') + '</div>' +
    '<span class="ny-left" role="timer">' + CATCH_SEC + '초 뒤 탭 닫기</span></div>' +
    '<div class="ny-btns"><button type="button" class="ny-b" data-act="back">돌아갈게</button><button type="button" class="ny-b" data-act="rest">5분만 쉴게</button>' +
    '<button type="button" class="ny-b main" data-enter="nyang">핑계 대 보기 ↗</button></div>' +
    '</div>' +
    '<p class="ny-pop-cap">LIVE · 실제 앱 팝업을 같은 도트 문법으로 다시 그렸습니다. 남은 시간은 진짜로 줄어듭니다.</p>' +
    '</div>';

  function wireCatch() {
    [].forEach.call(document.querySelectorAll('.case-nyang .ny-catch'), function (box) {
      if (box.dataset.wired) return; box.dataset.wired = '1';
      var cat = box.querySelector('.ny-pop-cat'), say = box.querySelector('.ny-pop-say'), num = box.querySelector('.ny-pop-n'),
        left = box.querySelector('.ny-left'), segs = box.querySelectorAll('.ny-count i'), pop = box.querySelector('.ny-pop');
      var LINE = say.textContent, n = CATCH_SEC, hold = 0, seen = !('IntersectionObserver' in window);
      function draw() {
        num.textContent = n;
        [].forEach.call(segs, function (s, i) { s.className = i < n ? 'on' : ''; });
        left.textContent = n > 0 ? n + '초 뒤 탭 닫기' : 'Ctrl+W · 탭 닫음';
      }
      function react(face, text) { hold = 3000; cat.src = CAT(face); say.textContent = text; pop.classList.add('done'); }
      function reset() { n = CATCH_SEC; cat.src = CAT('angry'); say.textContent = LINE; pop.classList.remove('done'); draw(); }
      // ponytail: 페이지가 떠 있는 동안 1초 타이머 하나가 계속 돈다. 화면 밖이거나 탭이 숨으면 아무것도 안 한다.
      setInterval(function () {
        if (!seen || document.hidden) return;
        if (hold > 0) { hold -= 1000; if (hold <= 0) reset(); return; }
        n--; draw();
        if (n <= 0) react('sulk', '탭 닫았다옹. 할 일 하자옹.');
      }, 1000);
      if (!seen) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }).observe(box);
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-act]'); if (!b) return;
        var back = b.dataset.act === 'back';
        react(back ? 'happy' : 'sleep', back ? '착하다옹. 츄르 하나 주고 싶다옹.' : '5분만이다옹. 그동안은 안 본다옹.');
        left.textContent = back ? '문서로 돌아감' : '5분 쉬는 중';
      });
      draw();
    });
  }
  document.addEventListener('cases:ready', wireCatch);

  var VIZ_SHEET =
    '<div class="viz ny-sheet" role="group" aria-label="직접 그린 도트 고양이 표정 7종. 표정을 고르면 왼쪽 큰 칸에 보입니다.">' +
    '<figure class="ny-sheet-big"><img src="assets/cat-watch.png" alt="감시하는 표정" width="132" height="68"><figcaption class="vz-t">WATCH</figcaption></figure>' +
    '<div class="ny-sheet-grid">' + FACES.map(function (f, i) {
      return '<button type="button" class="ny-sw' + (i ? '' : ' on') + '" data-face="' + f + '"><img src="' + CAT(f) + '" alt="" width="132" height="68"><span class="vz-t">' + f.toUpperCase() + '</span></button>';
    }).join('') + '</div></div>';

  function wireSheet() {
    [].forEach.call(document.querySelectorAll('.ny-sheet'), function (sh) {
      if (sh.dataset.wired) return; sh.dataset.wired = '1';
      var big = sh.querySelector('.ny-sheet-big img'), cap = sh.querySelector('.ny-sheet-big figcaption');
      function show(e) {
        var b = e.target.closest && e.target.closest('.ny-sw'); if (!b) return;
        [].forEach.call(sh.querySelectorAll('.ny-sw'), function (x) { x.classList.toggle('on', x === b); });
        big.src = CAT(b.dataset.face); big.alt = b.dataset.face + ' 표정'; cap.textContent = b.dataset.face.toUpperCase();
      }
      sh.addEventListener('pointerover', show); sh.addEventListener('focusin', show); sh.addEventListener('click', show);
    });
  }
  document.addEventListener('cases:ready', wireSheet);

  W.worlds.nyang = {
    no: '02',
    title: '냥교수',
    line: '앞에 띄운 창을 Claude가 보고, 할 일과 관계없으면 바탕화면의 고양이가 말을 겁니다.',
    status: 'LIVE · WINDOWS · v0.11 · SINCE 2026.11',
    live: true,
    name: '냥교수 <small>딴짓을 보면 말을 거는 데스크톱 고양이</small>',
    // 썸네일 한 바퀴(8초, .home.is-active일 때만 CSS로 돈다): 쇼츠 탭 → "흠…" → claude -p 판정 칩 → 딱 걸렸다옹 카운트다운
    // → 탭이 접히고 문서로 돌아감. 첫 장면과 끝 장면은 mount 직후 배치(문서 탭, 감시 중 고양이)와 같다.
    home: '<div class="home nyang">' +
      '<div class="hn-win"><div class="hn-tabs"><i class="t-doc"></i><i></i><i class="t-sh"></i><i></i><i></i></div><div class="hn-addr"><i></i></div>' +
      '<div class="hn-page"><div class="hn-doc"><div class="hn-paper"><b></b><u></u><i></i><i></i><s></s><i></i></div></div>' +
      '<div class="hn-short"><div class="hn-reel">' + ART_BOX + '</div></div><div class="hn-scan"></div></div></div>' +
      '<div class="hn-pet"><div class="hn-says">' +
      '<div class="hn-say s0">오늘도 감시한다옹.</div><div class="hn-say s1">흠…</div>' +
      '<div class="hn-say s2"><span class="hn-rib">딱 걸렸다옹</span><p>쇼츠 다 보인다옹. 과제 하러 가자옹.</p>' +
      '<div class="hn-cd"><span class="hn-bar"><i></i></span><span class="hn-num"><span><em>3</em><em>2</em><em>1</em><em>0</em></span></span>초</div></div>' +
      '<div class="hn-say s3">탭 닫았다옹. 할 일 하자옹.</div></div>' +
      '<div class="hn-cat"><span class="hn-chip">claude -p · 판정 중</span>' +
      ['watch', 'hmm', 'think', 'angry'].map(function (f) { return '<img class="f-' + f + '" src="' + CAT(f) + '" alt="">'; }).join('') + '</div></div>' +
      '<span class="home-strip">02 · 냥교수 · CLICK TO ENTER</span></div>',

    case: {
      headline: '딴짓인지는 Claude가 화면을 보고 판단합니다',
      meta: [
        ['ROLE', '기획 · 도트 그림 · 개발 단독'],
        ['PERIOD', '2026.11.12–'],
        ['STACK', 'Python · pywebview · Claude CLI'],
        ['STATUS', 'LIVE v0.11']
      ],
      what: '바탕화면 구석의 도트 고양이입니다. 앞에 띄운 창을 구독 중인 Claude CLI(claude -p)가 읽고, 오늘 할 일과 관계없으면 고양이가 말을 겁니다. 그래도 계속 보고 있으면 탭을 닫거나 창을 내립니다.',
      chapters: [
        {
          id: 'what', label: '무엇을 하나', crit: ['AI-NATIVE'],
          body: '<p>앞에 띄운 창을 Claude CLI(claude -p)가 읽고, 지금 할 일과 관계가 없으면 고양이가 말을 겁니다. 시간이 지나도 그대로면 탭을 닫거나(Ctrl+W) 창을 내립니다.</p><p>같은 영상 사이트라도 강의인지 쇼츠인지는 화면을 봐야 알 수 있어서, 판정을 규칙 목록 대신 모델에게 맡겼습니다.</p>',
          viz: CATCH_LIVE + VIZ_PIPE
        },
        {
          id: 'excuse', label: '핑계를 듣는 법', crit: ['BUILD'],
          body: '<p>핑계를 쓰면 무조건 봐주지도, 무조건 거절하지도 않습니다. 지금 화면과 최근 30분 동안의 창 기록, 오늘 적어 둔 메모를 함께 보고 그 일에 필요한 만큼만 시간을 줍니다.</p><p>체험판에서도 같은 순서를 따라갑니다. 핑계를 보내면 근거 카드가 차례로 켜지고, 그다음에 허용 시간이 나옵니다.</p>',
          viz: VIZ_EXCUSE
        },
        {
          id: 'privacy', label: '찍지 않는 것', crit: ['BUILD'],
          body: '<p>화면을 AI에게 보여 주는 프로그램이라 무엇을 보여 주지 않을지부터 정했습니다. 비밀번호, 은행, 결제 창은 아예 찍지 않고, 판정이 끝난 화면은 바로 지웁니다.</p>'
        },
        {
          id: 'loop', label: '스스로 고치는 루프', crit: ['AI-NATIVE', 'VALIDATE'],
          body: '<p>5분마다 Claude가 새로 쌓인 로그를 읽고 잘못 잡은 경우를 찾아냅니다. 코드를 따로 검토한 독립 리뷰 세션이 찾은 12건도 반영했습니다.</p><p>공부할 때 매일 켜 두는 도구라서, 쓰다가 생긴 불만이 다음 버전이 됩니다.</p>',
          viz: VIZ_LOOP
        },
        {
          id: 'craft', label: '작은 것들', crit: ['BUILD'],
          body: '<p>자리를 비우면 알아채고, 25분 집중할 때마다 츄르를 줍니다. 엄격, 보통, 온순 모드가 있고, 고양이 도트 표정은 직접 그렸습니다.</p>',
          viz: VIZ_SHEET
        }
      ],
      metrics: [
        { value: 242, label: '커밋' },
        { text: 'v0.11', label: '현재 버전' },
        { value: 12, label: '독립 리뷰 반영' },
        { value: 5, suffix: '분', label: '개선 루프 주기' }
      ],
      bpv: {
        build: ['Python, pywebview로 혼자 개발', '도트 고양이 표정 7종 직접 그림', '2026.11.12 시작, 커밋 242개, v0.11'],
        publish: ['Windows 바탕화면 앱으로 매일 켜 둠', 'API 키 대신 구독 Claude CLI로 판정'],
        validate: ['공부할 때 매일 직접 씀', '독립 리뷰 세션이 찾은 12건 반영'],
        ai: ['판정 자체를 Claude가 함', '5분마다 Claude가 로그를 읽어 오판을 찾는 개선 루프']
      },
      note: '이 체험판은 미리 정한 규칙으로 판정을 흉내 냅니다. 진짜 냥교수는 Claude가 실제 화면을 보고 판단합니다. 시간은 1초가 1분입니다.'
    },

    mount: function (root) {
      var T = W.timers();
      var reduce = W.reduce;
      var goal = '통계 과제 R 회귀분석 코드 짜기';
      var tabs = ['doc', 'search', 'shorts', 'insta', 'toon'], closed = [], active = 'doc', tabEl = {};
      var st = { focus: 0, streak: 0, churu: 0, offFor: 0, excused: {}, catching: null, judging: null, away: false, mode: 'normal' };
      var hist = [], lastMove = Date.now(), hooks = {}, excuse = null, coach = null;
      function fire(k) { var f = hooks[k]; hooks[k] = null; if (f) f(); }

      var d = W.desk(root, {
        os: 'win',
        wallpaper: 'linear-gradient(160deg,#D9DEE4,#AEB7C1)',
        task: [{ id: 'chrome', label: 'Chrome', icon: ICON.chrome }]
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
      var browser = W.win(d, { id: 'browser', title: 'Chrome', icon: ICON.chrome, theme: 'light', x: '3%', y: '4%', w: '70%', h: '84%', cls: 'ny-browser', body: browserBody });

      /* ----- 고양이와 패널 ----- */
      var catImg = h('img', { class: 'ny-catimg', src: CAT('watch'), alt: '냥교수 고양이', width: 132, height: 68, draggable: 'false' });
      var say = h('div', { class: 'ny-say', 'aria-live': 'polite' });
      var chip = h('span', { class: 'ny-chip', hidden: true });
      var modeBtns = {}, segEl = h('div', { class: 'ny-mode', role: 'radiogroup', 'aria-label': '감시 모드' },
        Object.keys(MODES).map(function (k) {
          return modeBtns[k] = h('button', { type: 'button', role: 'radio', 'aria-checked': String(k === st.mode), class: k === st.mode ? 'on' : '', onclick: function () { setMode(k); } }, MODES[k].label);
        }));
      var goalIn = h('input', { class: 'ny-goal', value: goal, 'aria-label': '오늘 할 일', oninput: function () { goal = goalIn.value.trim() || '할 일'; } });
      var focusOut = h('span'), churuOut = h('span'), stateOut = h('span', { class: 'ny-state' });
      var cells = [], cellsEl = h('div', { class: 'ny-cells', 'aria-hidden': 'true' });
      for (var ci = 0; ci < 25; ci++) cellsEl.appendChild(cells[ci] = h('i'));
      var panel = h('div', { class: 'ny-panel ny-px' }, [
        h('div', { class: 'ny-ph' }, [h('b', {}, '냥교수'), h('small', {}, 'v0.11'), stateOut]),
        segEl,
        h('label', { class: 'ny-lab' }, ['오늘 할 일', goalIn]),
        h('div', { class: 'ny-row' }, [focusOut, churuOut]),
        cellsEl
      ]);
      var pet = h('div', { class: 'ny-pet' }, [panel, say, h('div', { class: 'ny-catwrap' }, [chip, h('button', { class: 'ny-cat', type: 'button', 'aria-label': '고양이 쓰다듬기', onclick: pet_ }, catImg)])]);
      d.area.appendChild(pet);
      var ff = h('span', { class: 'ny-ff' }, '×60 빨리 감기 · 1초 = 1분');
      d.area.appendChild(ff);

      /* ----- 말풍선 ----- */
      function speak(text) {
        say.className = 'ny-say ny-px'; say.innerHTML = ''; say.appendChild(h('p', {}, text));
        if (!reduce) say.animate([{ transform: 'translateY(4px)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'steps(3)' });
      }
      function face(k, s) { catImg.src = CAT(k); if (s) speak(s); }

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
        active = id; markTabs();
        var dd = TAB_DEFS[id];
        addrEl.textContent = dd.url; pageEl.innerHTML = ''; pageEl.appendChild(page(id, goal)); pageEl.scrollTop = 0;
        st.offFor = 0; W.sound.blip();
        if (dd.kind === 'work' && !st.catching) face('watch', W.pick(['좋다옹, 그거다옹.', '집중 잘하고 있다옹.', '그 탭이면 봐준다옹.']));
      }
      function newTab() {
        var spare = ['shop', 'toon', 'insta', 'shorts'].filter(function (k) { return tabs.indexOf(k) < 0; })[0];
        if (!spare) { W.sound.blip(); return; }
        closed = closed.filter(function (k) { return k !== spare; });
        tabs.push(spare); tabsEl.appendChild(makeTab(spare)); open(spare); refreshInfobar();
      }
      function closeTab(id, byUser) {
        var el = tabEl[id]; if (!el || tabs.indexOf(id) < 0) return;
        tabs = tabs.filter(function (t) { return t !== id; }); closed.push(id);
        if (active === id) open(tabs.filter(function (t) { return TAB_DEFS[t].kind === 'work'; })[0] || tabs[0] || restoreFirst());
        el.style.maxWidth = el.offsetWidth + 'px'; el.offsetWidth;
        el.classList.add('closing');
        T.t(function () { el.remove(); delete tabEl[id]; }, reduce ? 0 : 260);
        if (!byUser) { lastAuto = id; refreshInfobar(); }
      }
      function restoreFirst() { tabs.push('doc'); closed = closed.filter(function (k) { return k !== 'doc'; }); tabsEl.appendChild(makeTab('doc')); return 'doc'; }
      var lastAuto = null;
      function refreshInfobar() {
        if (!lastAuto || tabs.indexOf(lastAuto) >= 0) { infobar.hidden = true; return; }
        infobar.hidden = false; infobar.innerHTML = '';
        infobar.appendChild(h('span', { class: 'nb-info-t' }, ['냥교수가 탭을 닫았습니다 · ', h('em', {}, TAB_DEFS[lastAuto].title)]));
        infobar.appendChild(h('button', { type: 'button', class: 'nb-restore', onclick: restore }, ['되살리기', h('kbd', {}, 'Ctrl+Shift+T')]));
      }
      function restore() {
        var id = lastAuto; if (!id) return;
        closed = closed.filter(function (k) { return k !== id; }); lastAuto = null;
        tabs.push(id); tabsEl.appendChild(makeTab(id)); open(id); refreshInfobar();
        face('hmm', '되살렸다옹? 지켜보고 있다옹.');
      }

      /* ----- 상태 표시 ----- */
      function renderPanel() {
        focusOut.textContent = '집중 ' + st.focus + '분';
        churuOut.textContent = '츄르 ' + st.churu;
        var n = st.streak % 25;
        cells.forEach(function (c, i) { c.className = i < n ? 'f' : ''; });
        stateOut.textContent = st.away ? '자리 비움' : st.catching ? '딴짓 발견' : st.judging ? '판정 중' : '감시 중';
        stateOut.className = 'ny-state' + (st.catching ? ' hot' : st.away ? ' idle' : '');
      }
      function setMode(k) {
        if (k === st.mode) return;
        st.mode = k;
        Object.keys(modeBtns).forEach(function (m) { modeBtns[m].classList.toggle('on', m === k); modeBtns[m].setAttribute('aria-checked', String(m === k)); });
        var m = MODES[k];
        if (!st.catching) face(k === 'strict' ? 'angry' : k === 'gentle' ? 'happy' : 'watch',
          k === 'strict' ? '엄격 모드다옹. 딴짓 ' + m.judgeAt + '분이면 바로 잡고 ' + m.wait + '초 뒤에 닫는다옹.'
            : k === 'gentle' ? '온순 모드다옹. ' + m.judgeAt + '분까지는 지켜보고 ' + m.wait + '초 기다린다옹.'
              : '보통 모드다옹. ' + m.judgeAt + '분 지켜보고 ' + m.wait + '초 기다린다옹.');
        W.sound.pop(); fire('mode');
      }
      function pet_() {
        if (st.catching || st.judging) return;
        if (st.away) { wake(); return; }
        W.sound.meow(); face('happy', W.pick(['골골골…', '거기 좋다옹.', '쓰다듬어도 감시는 계속한다옹.']));
        T.t(function () { if (!st.catching && !st.judging) face('watch'); }, 1600);
      }
      function showChip(text, kind) { chip.hidden = false; chip.textContent = text; chip.className = 'ny-chip ' + (kind || ''); }

      /* ----- 판정 ----- */
      function startJudge(id) {
        st.judging = id; renderPanel();
        face('think', 'Claude한테 지금 화면을 보여 주는 중이다옹.');
        showChip('claude -p · 판정 중…', 'busy');
        scan.classList.remove('go'); scan.offsetWidth; scan.classList.add('go');
        T.t(function () {
          st.judging = null;
          if (active !== id) { chip.hidden = true; renderPanel(); return; }
          showChip('딴짓', 'bad');
          T.t(function () { if (!st.judging) chip.hidden = true; }, 2600);
          startCatch(id);
        }, 1200);
      }

      function verdictFor(text, dd) {
        var words = goal.split(/\s+/).filter(function (w) { return w.length > 1; });
        var memo = words.some(function (w) { return text.indexOf(w) >= 0; });
        var related = WORKY.test(text) || memo;
        var recent = hist.slice(-30), work = recent.filter(function (k) { return TAB_DEFS[k] && TAB_DEFS[k].kind === 'work'; }).length;
        var mostlyWork = recent.length ? work / recent.length >= 0.5 : true;
        var ev = [
          { k: '지금 화면', v: dd.title + ' · 할 일과 관련 없음', ok: false },
          { k: '최근 30분 창 기록', v: recent.length ? '공부 탭 ' + work + '분 / 전체 ' + recent.length + '분' : '기록이 아직 없음', ok: mostlyWork },
          { k: '오늘 메모', v: memo ? '"' + goal + '"와 이어짐' : '"' + goal + '"에 없는 일', ok: memo }
        ];
        if (!text.trim()) return { ok: false, ev: ev, say: '아무 말도 안 쓰면 핑계도 아니다옹.' };
        if (LAZY.test(text) && !related) return { ok: false, ev: ev, say: '그건 핑계다옹. 화면엔 ' + dd.noun + '만 보인다옹.' };
        if (related) {
          var base = /\d+\s*분/.test(text) ? Math.min(10, +text.match(/(\d+)\s*분/)[1]) : dd.min;
          var n = Math.max(1, Math.round(base * MODES[st.mode].mul * (mostlyWork ? 1 : 0.5)));
          return { ok: true, n: n, ev: ev, say: '기록을 보니 말이 된다옹. ' + n + '분만 봐준다옹.' };
        }
        return { ok: false, ev: ev, say: '과제랑 무슨 상관인지 모르겠다옹. 한 번 더 말해 보라옹.' };
      }

      function startCatch(id) {
        var dd = TAB_DEFS[id], m = MODES[st.mode], left = m.wait, total = m.wait, tries = 0, paused = false;
        st.catching = id; st.streak = 0; renderPanel();
        W.sound.alarm(); catImg.src = CAT('angry');
        var line = W.pick(['스읍, 학생. ' + dd.what + ' 다 보인다옹.', '어허, ' + dd.what + ' 딱 걸렸다옹.', '학생, ' + dd.what + ' 지금 할 때냐옹?']) + ' "' + goal + '" 하러 가자옹.';
        var segs = [], segBar = h('div', { class: 'ny-count', 'aria-hidden': 'true' });
        for (var i = 0; i < 20; i++) segBar.appendChild(segs[i] = h('i', { class: 'on' }));
        var leftOut = h('span', { class: 'ny-left', role: 'timer' });
        say.className = 'ny-say ny-px catch'; say.innerHTML = '';
        say.appendChild(h('div', { class: 'ny-rib' }, '딱 걸렸다옹'));
        say.appendChild(h('p', {}, line));
        say.appendChild(h('div', { class: 'ny-countrow' }, [segBar, leftOut]));
        say.appendChild(h('div', { class: 'ny-btns' }, [
          h('button', { type: 'button', class: 'ny-b main', onclick: openExcuse }, '핑계 대기'),
          h('button', { type: 'button', class: 'ny-b', onclick: function () { finish('back'); } }, '돌아갈게'),
          h('button', { type: 'button', class: 'ny-b', onclick: function () { finish('rest'); } }, '5분만 쉴게')
        ]));
        fire('caught');
        if (!reduce) say.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'none' }], { duration: 240, easing: 'steps(4)' });
        function draw() {
          var on = Math.ceil(left / total * 20);
          segs.forEach(function (s, i) { s.className = i < on ? 'on' : ''; });
          leftOut.textContent = paused ? '핑계 듣는 중' : left > 0 ? left + '초 뒤 탭 닫기' : '시간 끝';
        }
        draw();
        var tick = T.i(function () {
          if (paused) return;
          left--; draw();
          if (left <= 0) finish('timeout');
        }, 1000);

        function openExcuse() {
          if (excuse) { excuse.focus(); return; }
          paused = true; draw();
          var ta = h('textarea', { class: 'ny-ta', rows: 3, 'aria-label': '한 줄 핑계', placeholder: '일이면 어떤 일인지, 쉬는 거면 몇 분인지 써라옹' });
          var evEl = h('div', { class: 'ny-ev' });
          var verdict = h('p', { class: 'ny-verdict', 'aria-live': 'polite' });
          var send = h('button', { type: 'button', class: 'ny-b main ny-send', onclick: submit }, '보내기');
          var body = h('div', { class: 'ny-ex' }, [
            h('div', { class: 'ny-ex-now' }, [h('span', {}, '지금 화면'), h('code', {}, dd.url)]),
            h('label', { class: 'ny-lab' }, '한 줄 핑계'),
            ta,
            h('div', { class: 'ny-ex-eg' }, [h('span', {}, '예시')].concat(EXAMPLES.map(function (e) {
              return h('button', { type: 'button', class: 'ny-eg', onclick: function () { ta.value = e; ta.focus(); } }, e);
            }))),
            evEl, verdict,
            h('div', { class: 'ny-btns' }, [h('button', { type: 'button', class: 'ny-b', onclick: closeExcuse }, '닫기'), send])
          ]);
          excuse = W.win(d, { id: 'excuse', title: '냥교수 · 핑계', theme: 'light', x: '45%', y: '22%', w: '320px', h: 'auto', cls: 'ny-excuse', body: body });
          if (d.el.classList.contains('compact')) { d.area.insertBefore(excuse.el, pet); }
          excuse.focus();
          if (excuse.el.scrollIntoView && d.el.classList.contains('compact')) excuse.el.scrollIntoView({ block: 'nearest' });
          setTimeout(function () { try { ta.focus({ preventScroll: true }); } catch (e) {} }, 60);
          ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } });
          pet.classList.add('ny-exopen'); fire('excuse');

          function submit() {
            if (send.disabled) return;
            send.disabled = true; tries++;
            var r = verdictFor(ta.value, dd);
            evEl.innerHTML = ''; verdict.textContent = '';
            var cards = r.ev.map(function (e) {
              var c = h('div', { class: 'ny-card' }, [h('b', {}, e.k), h('span', {}, e.v)]);
              evEl.appendChild(c); return { el: c, ok: e.ok };
            });
            showChip('claude -p · 근거 보는 중…', 'busy'); catImg.src = CAT('think');
            var compact = d.el.classList.contains('compact');
            cards.forEach(function (c, i) { T.t(function () { c.el.classList.add('lit', c.ok ? 'ok' : 'no'); W.sound.blip(); }, 350 + i * 420); });
            T.t(function () {
              verdict.textContent = r.say;
              if (compact) verdict.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
              verdict.className = 'ny-verdict ' + (r.ok ? 'ok' : 'no');
              showChip(r.ok ? '허용 ' + r.n + '분' : '거절', r.ok ? 'good' : 'bad');
              T.t(function () { if (!st.judging) chip.hidden = true; }, 2400);
              if (r.ok) { st.excused[id] = r.n; W.sound.ding(); catImg.src = CAT('happy'); T.t(function () { finish('excused'); }, 1500); }
              else if (tries >= 2) { catImg.src = CAT('sulk'); T.t(function () { finish('timeout'); }, 1500); }
              else {
                catImg.src = CAT('hmm'); send.disabled = false; ta.focus();
                if (!reduce) excuse.el.animate([{ transform: excuse.el.style.transform + ' translateX(-4px)' }, { transform: excuse.el.style.transform + ' translateX(4px)' }, { transform: excuse.el.style.transform || 'none' }], { duration: 200, easing: 'steps(3)' });
              }
            }, 350 + cards.length * 420 + 200);
          }
        }
        function closeExcuse() {
          if (!excuse) return;
          excuse.close(); excuse = null; pet.classList.remove('ny-exopen'); paused = false; if (st.catching) draw();
        }
        function finish(how) {
          if (st.catching !== id) return;
          clearInterval(tick); st.catching = null;
          if (excuse) { excuse.close(); excuse = null; pet.classList.remove('ny-exopen'); }
          if (how === 'timeout') {
            closeTab(id, false); W.sound.pop();
            W.toast(root, 'Ctrl+W · ' + dd.title + ' 탭을 닫았습니다');
            face('angry', '탭 닫았다옹. 할 일 하자옹.');
            fire('excuse');
          }
          if (how === 'back') { face('happy', '착하다옹. 츄르 하나 주고 싶다옹.'); open(tabs.indexOf('doc') >= 0 ? 'doc' : tabs[0]); }
          if (how === 'rest') { st.excused[id] = 5; face('sleep', '5분만이다옹. 그동안은 안 본다옹.'); }
          if (how === 'excused') face('happy', st.excused[id] + '분 지나면 다시 본다옹.');
          renderPanel(); fire('submit');
        }
      }

      /* ----- 자리 비움 ----- */
      function moved() { lastMove = Date.now(); if (st.away) wake(); }
      function wake() { st.away = false; face('watch', '돌아왔다옹. 다시 센다옹.'); renderPanel(); }
      root.addEventListener('pointermove', moved); root.addEventListener('keydown', moved);

      /* ----- 1초 = 1분 ----- */
      T.i(function () {
        if (st.catching || st.judging) return;
        if (!st.away && Date.now() - lastMove > 45000) {
          st.away = true; face('sleep', '자리 비웠다옹? 비운 동안은 안 센다옹.'); renderPanel(); return;
        }
        if (st.away) return;
        hist.push(active); if (hist.length > 30) hist.shift();
        var dd = TAB_DEFS[active];
        if (dd.kind === 'work') {
          st.focus++; st.streak++;
          if (st.streak % 25 === 0) { st.churu++; W.sound.ding(); face('happy', '25분 집중했다옹. 츄르 하나 줬다옹.'); }
        } else if (st.excused[active] > 0) {
          st.excused[active]--;
          if (!st.excused[active]) { face('hmm', '봐준 시간 끝났다옹.'); st.offFor = 0; }
        } else {
          st.offFor++;
          if (st.offFor === 1 && MODES[st.mode].judgeAt > 1) face('hmm', '흠, 이건 무슨 탭이냐옹.');
          if (st.offFor >= MODES[st.mode].judgeAt) startJudge(active);
        }
        renderPanel();
      }, 1000);

      open('doc'); speak('오늘도 감시한다옹. 할 일부터 하자옹.'); renderPanel();

      /* ----- 튜토리얼 ----- */
      T.t(function () {
        coach = W.coach(root, [
          { target: '[data-tab=shorts]', text: '공부와 상관없는 탭을 열어 보세요', placement: 'bottom',
            until: function (next) { if (st.catching) { setTimeout(next, 0); return; } hooks.caught = next; return function () { hooks.caught = null; }; } },
          { target: '.ny-pet', text: '냥교수가 화면을 보고 딴짓으로 판단했어요. 핑계를 대 보세요', placement: 'left',
            until: function (next) { if (excuse) { setTimeout(next, 0); return; } hooks.excuse = next; return function () { hooks.excuse = null; }; } },
          { target: '[data-win=excuse] .ny-send', text: '핑계를 보내면 근거를 보고 필요한 만큼만 시간을 줍니다', placement: 'bottom',
            until: function (next) { hooks.submit = next; return function () { hooks.submit = null; }; } },
          { target: '.ny-mode', text: '엄격하게 바꾸면 더 빨리 탭을 닫아요', placement: 'left',
            until: function (next) { hooks.mode = next; return function () { hooks.mode = null; }; } }
        ], { key: 'nyang', intro: '체험판 · 딴짓 탭을 열면 고양이가 화면을 보고 말을 겁니다', done: '이제 탭을 마음대로 열어 보세요' });
      }, 600);

      return function () {
        T.clear();
        if (coach && coach.stop) coach.stop();
        root.removeEventListener('pointermove', moved); root.removeEventListener('keydown', moved);
        d.destroy();
      };
    }
  };
  W.order.push('nyang');
})();
