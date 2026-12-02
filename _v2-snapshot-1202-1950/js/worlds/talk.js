/* 토크폴리오: 자랑하듯 말하면 되물어서 포트폴리오 문장으로 정리
 * 질문·신호 규칙은 실제 Talkfolio 앱(키 없을 때 쓰는 규칙 모드)에서 가져왔다.
 * 가상 데스크톱(macOS 느낌) 위에 앱 창 + 문서 창 + 독의 sharefolio.kr. */
'use strict';
(function () {
  var h = W.h;
  var CELLS = [
    { key: 'problem', no: '01', en: 'PROBLEM', label: '무슨 문제였나' },
    { key: 'decision', no: '02', en: 'DECISION', label: '어떤 제약과 결정' },
    { key: 'outcome', no: '03', en: 'OUTCOME', label: '무엇이 바뀌었나' },
    { key: 'learning', no: '04', en: 'LEARNING', label: '배운 것, 다시 한다면' }
  ];
  var CELL = {}; CELLS.forEach(function (c) { CELL[c.key] = c; });
  var L1_WHY = { id: 'why0', q: '이건 어쩌다 만들게 된 거야?', hint: '골라도 되고 직접 써도 돼', quick: ['수업 과제였어', '공모전에 냈어', '그냥 만들고 싶어서', '팀 프로젝트였어'], cell: 'problem' };
  var L2 = {
    role: { q: '이거 네가 어디까지 한 거야?', hint: '혼자 다 했으면 "혼자 다 했어" 한마디면 돼', quick: ['혼자 다 했어', '팀이었는데 나는 디자인'], cell: 'problem', short: '역할' },
    constraint: { q: '만들면서 뭐가 제일 힘들었어?', hint: '돈, 시간, 재료, 교수님 말. 투덜대도 돼', quick: ['시간이 너무 없었어', '재료가 말을 안 들었어'], cell: 'decision', short: '힘든 점' },
    why: { q: '왜 하필 이 방법으로 만들었어?', hint: '다르게 할 수도 있었는데 왜 이걸 골랐는지', cell: 'decision', short: '고른 이유' },
    iterate: { q: '중간에 갈아엎은 적 있어?', hint: '시안을 버렸거나 다시 만든 적이 있으면', quick: ['시안 3개 버렸어', '없었어'], cell: 'decision', short: '갈아엎기' },
    change: { q: '다 만들고 제일 뿌듯했던 데는 어디야?', hint: '숫자가 기억나면 같이. 몇 개, 며칠, 몇 명', cell: 'outcome', short: '뿌듯한 데' },
    again: { q: '다시 한다면 뭘 바꿀래?', hint: '하나만 꼽자면', cell: 'learning', short: '다시 한다면' }
  };
  var DEFAULT_ORDER = ['role', 'constraint', 'why', 'change', 'again'];
  var SIGNALS = [
    { re: /팀|조별|같이|둘이|셋이|협업|조원/, tag: 'TEAM', words: '팀 · 조별 · 같이', order: ['role', 'constraint', 'why', 'change', 'again'] },
    { re: /과제|수업|교수|학교|강의|공모/, tag: 'CLASS', words: '과제 · 수업 · 공모', order: ['constraint', 'why', 'role', 'change', 'again'] },
    { re: /혼자|개인|취미|하고\s?싶어|재미|그냥/, tag: 'SOLO', words: '혼자 · 취미 · 그냥', order: ['why', 'iterate', 'constraint', 'change', 'again'] }
  ];
  var SAMPLES = [
    { n: '의자', say: '나무로 만든 의자야' },
    { n: '앱 화면', say: '동아리 출석 앱 화면을 디자인했어' },
    { n: '영상', say: '학과 홍보 영상을 찍고 편집했어' }
  ];
  var TOTAL_Q = 7; // 첫 질문 + 계기 + 신호별 5개

  function react(a) {
    if (/\d/.test(a)) return '오, 숫자까지 기억하네.';
    if (/팀|같이/.test(a)) return '팀플이었구나.';
    if (/버렸|엎|다시/.test(a)) return '그거 아까웠겠다.';
    if (/힘들|없었|모자|안 들/.test(a)) return '그거 진짜 고생했겠다.';
    var w = (a.match(/[가-힣A-Za-z]{2,}/g) || []).filter(function (x) { return !/^(그냥|진짜|너무|그거|이거|했어|있어)$/.test(x); })[0];
    return w ? '"' + w + '" 얘기 좋다.' : '응응.';
  }
  function clean(a) { return a.replace(/[.!~?\s]+$/, '').trim(); }
  /* 말한 내용은 그대로 두고 끝말만 문장체로 바꾼다. 없는 말을 보태지 않는다. */
  function toSentence(a) {
    var s = clean(a); if (!s) return '';
    var c = s.charCodeAt(s.length - 2), jong = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : -1, last = s.slice(-1);
    if (last === '래' && jong === 8) s = s.slice(0, -1) + ' 것이다';                     // 바꿀래, 쓸래
    else if (last === '어' && (jong === 20 || jong === 18)) s = s.slice(0, -1) + '다';   // 했어, 있어, 없어
    else if (/이야$/.test(s) || (last === '야' && jong === 0)) s = s.slice(0, -1) + '다'; // 의자야, 과제이야
    return s + '.';
  }
  W.talkSentence = toSentence; // 검사용 노출

  /* ---------- 아이콘 ---------- */
  var MARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#0C0C0D"/><path d="M6.5 8.5h11M6.5 12.2h7" stroke="#EEECE7" stroke-width="1.9" stroke-linecap="round"/><circle cx="17" cy="16.4" r="2.3" fill="#FF4D00"/></svg>';
  var DOCI = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="2.5" width="16" height="19" rx="2" fill="#FAFAF7" stroke="#0C0C0D" stroke-width="1.2"/><path d="M7.5 8h9M7.5 11.5h9M7.5 15h5.5" stroke="#0C0C0D" stroke-width="1.2" stroke-linecap="round"/></svg>';
  var SEND = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 15.5V4.5M5 9.5l5-5 5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var LOCK = '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2.5" y="5.5" width="7" height="5" rx="1" fill="none" stroke="currentColor"/><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" fill="none" stroke="currentColor"/></svg>';

  /* ---------- 케이스 viz (BRIEF 사실과 체험판 규칙에서만) ---------- */
  var VIZ_EXAMPLE =
    '<div class="viz tk-vz-ex" role="img" aria-label="예시. 질문 만들면서 뭐가 제일 힘들었어에 시간이 너무 없었어라고 답하면, 문서의 어떤 제약과 결정 칸에 시간이 너무 없었다라는 문장으로 들어갑니다.">' +
      '<span class="tk-vz-l tk-vz-tag">EXAMPLE · 체험판 규칙 모드</span>' +
      '<div class="tk-vz-col"><span class="tk-vz-l">대화</span>' +
        '<p class="tk-vz-q">만들면서 뭐가 제일 힘들었어?</p><p class="tk-vz-a">시간이 너무 없었어</p></div>' +
      '<svg class="tk-vz-arrow" viewBox="0 0 96 24" aria-hidden="true"><path data-draw d="M2 12H88" fill="none" stroke="var(--ink)" stroke-width="1.2"/><path data-draw d="M80 5l8 7-8 7" fill="none" stroke="var(--ink)" stroke-width="1.2"/></svg>' +
      '<div class="tk-vz-col tk-vz-doc"><span class="tk-vz-l">문서 · 02 어떤 제약과 결정</span>' +
        '<p class="tk-vz-s">시간이 너무 없었다.</p><i class="tk-vz-sk"></i><i class="tk-vz-sk s"></i></div>' +
    '</div>';
  var VIZ_RULES = (function () {
    var rows = SIGNALS.map(function (s) { return [s.tag, s.words, s.order]; }).concat([['DEFAULT', '신호 없음', DEFAULT_ORDER]]);
    return '<div class="viz tk-vz-rules" role="img" aria-label="첫 답에 들어 있는 말에 따라 다음 질문 순서가 바뀝니다. 팀 작업이면 역할부터, 수업 과제면 힘든 점부터, 혼자 만든 거면 고른 이유부터 묻습니다.">' +
      '<div class="tk-vz-rh"><span class="tk-vz-l">첫 답에서 찾는 말</span><span class="tk-vz-l">다음에 묻는 순서</span></div>' +
      rows.map(function (r) {
        return '<div class="tk-vz-row" data-fill><span class="tk-vz-sig"><span class="tk-vz-l">' + r[0] + '</span>' + r[1] + '</span>' +
          '<svg class="tk-vz-line" viewBox="0 0 40 10" preserveAspectRatio="none" aria-hidden="true"><path data-draw d="M0 5H40" stroke="var(--ink)" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>' +
          '<ol class="tk-vz-ord">' + r[2].map(function (k, j) { return '<li' + (j ? '' : ' class="first"') + '>' + L2[k].short + '</li>'; }).join('') + '</ol></div>';
      }).join('') +
      '<p class="tk-vz-foot">답이 너무 짧으면 한 번 더 말해 달라고 하고, 모인 답은 문제 · 결정 · 결과 · 배운 것 네 칸에 나뉘어 들어갑니다.</p></div>';
  })();
  var VIZ_DEMAND =
    '<div class="viz tk-vz-bars" role="img" aria-label="학생 설문 응답 74명, 현직자 연락 19명">' +
      '<div class="tk-vz-bar"><span class="tk-vz-l">학생 설문 응답</span>' +
        '<svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6H100" stroke="var(--line)" stroke-width="12"/><path data-draw d="M0 6H100" stroke="var(--ink)" stroke-width="12"/></svg>' +
        '<b><span data-count="74">74</span>명</b></div>' +
      '<div class="tk-vz-bar"><span class="tk-vz-l">현직자 연락</span>' +
        '<svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6H100" stroke="var(--line)" stroke-width="12"/><path data-draw d="M0 6H25.7" stroke="var(--signal)" stroke-width="12"/></svg>' +
        '<b><span data-count="19">19</span>명</b></div>' +
    '</div>';

  W.worlds.talk = {
    no: '04',
    title: '토크폴리오',
    line: '작업을 자랑하듯 말하면 AI가 되물어서 포트폴리오에 쓸 문장으로 정리합니다.',
    status: 'PROTOTYPE · WEB · LLM MODE + RULE MODE',
    live: false,
    name: '토크폴리오 <small>창업 아이템 쉐어폴리오의 한 기능</small>',
    home:
      '<div class="home talk">' +
        '<div class="tkh-menu"><b>Talkfolio</b><span>파일</span><span>편집</span><span class="clock"></span></div>' +
        '<div class="tkh-area">' +
          '<div class="tkh-win tkh-app"><div class="tkh-bar"><i class="tkh-mk"></i>Talkfolio</div>' +
            '<div class="tkh-log"><p class="tkh-ai">우와, 이거 뭐야?</p><p class="tkh-me">동아리 출석 앱 화면을 디자인했어</p>' +
            '<p class="tkh-ai">이건 어쩌다 만들게 된 거야?</p></div>' +
            '<div class="tkh-in"><span>RULE MODE · 키 없음</span></div></div>' +
          '<div class="tkh-win tkh-doc"><div class="tkh-bar">포트폴리오 문장</div>' +
            '<span class="tkh-lab">DRAFT 01 · 01 무슨 문제였나</span><p class="tkh-line">동아리 출석 앱 화면을 디자인했다.</p>' +
            '<span class="tkh-lab">02 어떤 제약과 결정</span><i class="tkh-sk"></i><i class="tkh-sk s"></i>' +
            '<span class="tkh-lab">03 무엇이 바뀌었나</span><i class="tkh-sk"></i><i class="tkh-sk s"></i></div>' +
          '<div class="tkh-dock"><i class="d1"></i><i class="d2"></i><i class="d3"></i></div>' +
        '</div>' +
        '<span class="home-strip">04 · 토크폴리오 · CLICK TO ENTER</span>' +
      '</div>',

    case: {
      headline: '자랑하듯 말하면 포트폴리오 문장이 됩니다',
      meta: [
        ['ROLE', '대표 · 기획 · 개발'],
        ['PERIOD', '모두의창업 진행 중'],
        ['STACK', 'Web · LLM 모드 + 규칙 모드'],
        ['STATUS', 'PROTOTYPE']
      ],
      what: '작업을 자랑하듯 편하게 말하면 AI가 되물어서 포트폴리오에 쓸 문장으로 정리해 주는 앱 프로토타입입니다. 제가 대표로 기획과 개발을 맡은 창업 아이템 쉐어폴리오의 한 기능으로 만들고 있습니다.',
      chapters: [
        {
          id: 'what', label: '무엇을 하나', crit: ['AI-NATIVE'],
          body: '<p>작업 이야기를 편하게 하면 AI가 되물어 가며 포트폴리오 문장으로 정리합니다. AI 키가 없을 때는 규칙 기반 질문으로 동작하고, 이 사이트의 체험판이 그 모드입니다.</p>' +
            '<p>질문은 친구가 묻듯 반말로 하고, 답은 문제, 결정, 결과, 배운 것 네 칸에 나뉘어 옆 문서에 바로 쌓입니다. 말한 내용은 그대로 두고 끝말만 문장체로 바꾸기 때문에 없는 성과가 끼어들지 않습니다.</p>',
          viz: VIZ_EXAMPLE
        },
        {
          id: 'rules', label: '키가 없을 때의 질문 규칙', crit: ['BUILD'],
          body: '<p>첫 답에 팀, 과제, 혼자 같은 말이 들어 있으면 그에 맞춰 다음 질문 순서를 바꿉니다. 팀 작업이면 어디까지 맡았는지부터, 수업 과제면 무엇이 힘들었는지부터, 혼자 만든 거면 왜 그 방법을 골랐는지부터 묻습니다.</p>',
          viz: VIZ_RULES
        },
        {
          id: 'sharefolio', label: '쉐어폴리오', crit: ['PUBLISH'],
          body: '<p>쉐어폴리오는 합격한 선배의 실제 포트폴리오를 선배의 해설과 함께 보여 주는 서비스입니다. 랜딩 페이지 sharefolio.kr와 대표 소개 hongsemin.com을 운영하고 있고, 모두의창업 프로그램을 진행하고 있습니다.</p>' +
            '<p>토크폴리오는 포트폴리오를 보는 쪽에서 만드는 쪽으로 넘어가는 다리로 붙일 기능입니다. 선배 포트폴리오를 보고 난 다음, 내 작업은 어떻게 써야 할지에서 막히는 지점을 대화로 풀려고 합니다.</p>',
          fig: { src: 'img/sharefolio.png', alt: 'sharefolio.kr 랜딩 첫 화면. 그 회사에 붙은 선배는 포트폴리오를 이렇게 짰다는 제목과 선배 해설 말풍선이 보인다', cap: 'FIG. 04.1 sharefolio.kr 랜딩', w: 1280, h: 800, frame: 'browser' }
        },
        {
          id: 'demand', label: '수요 확인', crit: ['VALIDATE'],
          body: '<p>학생 설문 74명의 답을 받았고, 현직자 19명에게 연락했습니다.</p>',
          viz: VIZ_DEMAND
        }
      ],
      metrics: [
        { value: 74, suffix: '명', label: '설문 응답' },
        { value: 19, suffix: '명', label: '현직자 연락' },
        { text: 'RULE + LLM', label: '키 없이도 동작하는 두 모드' }
      ],
      bpv: {
        build: ['대표로 기획 · 디자인 · 개발', '빌드 없는 웹앱, 키 없으면 규칙 모드'],
        publish: ['sharefolio.kr, hongsemin.com 운영', '모두의창업 진행 중'],
        validate: ['학생 설문 74명', '현직자 19명 연락'],
        ai: ['LLM 모드와 키 없는 규칙 모드 두 갈래']
      },
      links: [
        { href: 'https://sharefolio.kr', label: 'sharefolio.kr ↗' },
        { href: 'https://hongsemin.com', label: 'hongsemin.com ↗' }
      ],
      note: '이 체험판은 토크폴리오의 키 없는 규칙 모드와 같은 질문 규칙을 씁니다. 답은 브라우저 밖으로 나가지 않습니다.'
    },

    mount: function (root) {
      var T = W.timers(), qa = [], queue = [], cur = null, nudged = false, done = false, asked = 0, hooks = {};
      var reduce = W.reduce, mkWin = W.win, toast = W.toast;
            var log, input, samples, sugg, qn, cellEls = {}, summary, copyBtn, meter, sfWin = null, coach = null, typing = Promise.resolve(), alive = true;

      var d = W.desk(root, { os: 'mac', wallpaper: 'linear-gradient(160deg,#E9E6DF,#CFC9BE)' });
      d.el.classList.add('tk-desk');
      if (d.bar) d.bar.insertBefore(h('span', { class: 'tk-menu', 'aria-hidden': 'true' }, [h('b', {}, 'Talkfolio'), h('span', {}, '파일'), h('span', {}, '편집'), h('span', {}, '보기'), h('span', {}, '창')]), d.bar.children[1] || null);

      /* 앱 창 */
      var appBody = h('div', { class: 'tk-app-in' }, [
        h('header', { class: 'tk-head' }, [
          h('span', { class: 'tk-av', html: MARK }),
          h('div', { class: 'tk-head-t' }, [h('b', {}, '새 작업 인터뷰'), h('span', {}, '자랑하면 정리는 내가 할게')]),
          qn = h('span', { class: 'tk-qn' }, 'Q 01 / 0' + TOTAL_Q)
        ]),
        log = h('div', { class: 'tk-log', 'aria-live': 'polite' }),
        samples = h('div', { class: 'tk-samples' }, SAMPLES.map(function (s, i) {
          return h('button', { type: 'button', class: 'tk-sample', onclick: function () { answer(s.say); } },
            [h('span', { class: 'tk-sample-n' }, 'SAMPLE 0' + (i + 1) + ' · ' + s.n), h('span', { class: 'tk-sample-s' }, s.say)]);
        })),
        sugg = h('div', { class: 'tk-sugg' }),
        h('div', { class: 'tk-mode' }, [h('span', { class: 'tk-mode-c' }, [h('i'), 'RULE MODE · 키 없음']), h('span', { class: 'tk-mode-r' }, '답은 브라우저 밖으로 나가지 않습니다')]),
        h('form', { class: 'tk-compose', onsubmit: function (e) { e.preventDefault(); answer(input.value); } }, [
          input = h('input', { placeholder: '편하게 말해 줘', 'aria-label': '토크폴리오에 답하기', autocomplete: 'off', enterkeyhint: 'send' }),
          h('button', { type: 'submit', class: 'tk-send', 'aria-label': '보내기', html: SEND })
        ])
      ]);
      var app = mkWin(d, { id: 'app', title: 'Talkfolio', icon: MARK, theme: 'light', x: '6%', y: '6%', w: '56%', h: '84%', cls: 'tk-win tk-app', body: appBody, mobileOrder: 1 });

      /* 문서 창 */
      var docBody = h('div', { class: 'tk-doc-in' }, [
        h('div', { class: 'tk-doc-top' }, [h('span', { class: 'tk-lab' }, 'DRAFT 01'), meter = h('span', { class: 'tk-meter', 'aria-label': '채운 칸 0 / 4' }, CELLS.map(function () { return h('i'); }))]),
        h('h3', { class: 'tk-doc-h' }, '포트폴리오 문장'),
        h('div', { class: 'tk-cells' }, CELLS.map(function (c) {
          return cellEls[c.key] = h('section', { class: 'tk-cell', 'data-cell': c.key }, [
            h('div', { class: 'tk-cell-h' }, [h('span', { class: 'tk-lab' }, c.no + ' · ' + c.en), h('span', { class: 'tk-cell-k' }, c.label), h('span', { class: 'tk-now' }, '지금 질문')]),
            h('p', { class: 'tk-cell-p' }),
            h('i', { class: 'tk-sk' }), h('i', { class: 'tk-sk s' })
          ]);
        })),
        summary = h('section', { class: 'tk-sum' }, [
          h('div', { class: 'tk-cell-h' }, [h('span', { class: 'tk-lab' }, 'SUMMARY'), h('span', { class: 'tk-cell-k' }, '포트폴리오 한 장 뼈대')]),
          h('div', { class: 'tk-sum-rows' }, [0, 1, 2, 3].map(function (i) { return h('div', { class: 'tk-sum-sk' }, [h('i'), h('i', { class: i % 2 ? 's' : '' })]); })),
          h('p', { class: 'tk-sum-note' }, '끝까지 답하면 한 장 뼈대가 채워집니다.')
        ]),
        h('div', { class: 'tk-doc-foot' }, [
          h('span', { class: 'tk-doc-n' }, '말한 내용만 씁니다. 부풀리지 않습니다.'),
          copyBtn = h('button', { type: 'button', class: 'tk-copy', disabled: true, onclick: copy }, '복사')
        ])
      ]);
      var doc = mkWin(d, { id: 'doc', title: '포트폴리오 문장 · Draft', icon: DOCI, theme: 'light', x: '64%', y: '10%', w: '32%', h: '76%', cls: 'tk-win tk-doc', body: docBody, mobileOrder: 2 });

      /* 독 */
      var dock = h('nav', { class: 'tk-dock', 'aria-label': '독' }, [
        h('button', { type: 'button', class: 'tk-dk on', 'data-dock': 'app', 'aria-label': 'Talkfolio 창 앞으로', onclick: function () { app.focus(); } }, [h('span', { class: 'tk-dk-i', html: MARK }), h('span', { class: 'tk-dk-l' }, 'Talkfolio')]),
        h('button', { type: 'button', class: 'tk-dk on', 'data-dock': 'doc', 'aria-label': '문서 창 앞으로', onclick: function () { doc.focus(); } }, [h('span', { class: 'tk-dk-i', html: DOCI }), h('span', { class: 'tk-dk-l' }, 'Draft')]),
        h('span', { class: 'tk-dk-sep', 'aria-hidden': 'true' }),
        h('button', { type: 'button', class: 'tk-dk', 'data-dock': 'sharefolio', 'aria-label': 'sharefolio.kr 열기', onclick: openSf }, [h('span', { class: 'tk-dk-i tk-dk-sf' }, 'sf'), h('span', { class: 'tk-dk-l' }, 'sharefolio.kr')])
      ]);
      d.area.appendChild(dock);

      function openSf() {
        var btn = dock.querySelector('[data-dock=sharefolio]');
        if (sfWin && sfWin.el.isConnected) { sfWin.focus(); return; }
        var b = h('div', { class: 'tk-sf-in' }, [
          h('div', { class: 'tk-url' }, [h('span', { class: 'tk-url-f' }, [h('span', { class: 'tk-url-l', html: LOCK }), 'sharefolio.kr']),
            h('a', { class: 'tk-url-go', href: 'https://sharefolio.kr', target: '_blank', rel: 'noopener' }, '새 탭에서 열기 ↗')]),
          h('div', { class: 'tk-sf-shot' }, [h('img', { src: 'img/sharefolio.png', alt: 'sharefolio.kr 랜딩 첫 화면. 합격한 선배의 포트폴리오를 선배 해설과 함께 보여 준다는 소개가 보인다', width: 1280, height: 800, decoding: 'async' })]),
          h('div', { class: 'tk-sf-cap' }, [
            h('p', {}, '쉐어폴리오는 합격한 선배의 실제 포트폴리오를 선배 해설과 함께 보여 주는 서비스입니다. 토크폴리오는 여기에 붙일 기능입니다.'),
            h('a', { class: 'tk-sf-btn', href: 'https://sharefolio.kr', target: '_blank', rel: 'noopener' }, 'sharefolio.kr ↗')
          ])
        ]);
        sfWin = mkWin(d, { id: 'sharefolio', title: 'sharefolio.kr', theme: 'light', x: '24%', y: '8%', w: '50%', h: '78%', cls: 'tk-win tk-sf', body: b,
          onclose: function () { btn.classList.remove('on'); } });
        sfWin.focus(); btn.classList.add('on');
        if (d.el.classList.contains('compact')) T.t(function () { sfWin.el.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }, 60);
      }

      /* ---------- 대화 ---------- */
      function msg(who, nodes) {
        var m = h('div', { class: 'tk-msg ' + who }, who === 'ai' ? [h('span', { class: 'tk-av s', html: MARK }), h('div', { class: 'tk-bub' }, nodes)] : [h('div', { class: 'tk-bub' }, nodes)]);
        log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
      }
      function sys(text) { var m = h('div', { class: 'tk-sys' }, [h('i'), text]); log.appendChild(m); log.scrollTop = log.scrollHeight; }
      function setActive(key) { CELLS.forEach(function (c) { cellEls[c.key].classList.toggle('now', c.key === key); }); }
      function ask(q, pre, isNudge) {
        cur = q; sugg.innerHTML = '';
        if (!isNudge) { asked++; qn.textContent = 'Q ' + String(asked).padStart(2, '0') + ' / 0' + TOTAL_Q; }
        setActive(q.cell);
        var t = msg('ai', [h('span', { class: 'tk-typing', 'aria-label': '입력 중' }, [h('i'), h('i'), h('i')])]);
        T.t(function () {
          t.remove();
          var c = CELL[q.cell];
          msg('ai', [pre ? h('span', { class: 'tk-pre' }, pre) : null, h('span', { class: 'tk-q' }, q.q), h('span', { class: 'tk-hint' }, q.hint),
            h('span', { class: 'tk-to' }, [h('i'), '→ ' + c.no + ' ' + c.label])]);
          (q.quick || []).forEach(function (s) { sugg.appendChild(h('button', { type: 'button', class: 'tk-chip', onclick: function () { answer(s); } }, s)); });
        }, reduce ? 150 : 650);
      }
      function wait(ms) { return new Promise(function (r) { T.t(r, ms); }); }
      function typeInto(p, text) {
        typing = typing.then(function () {
          if (!alive) return;
          var span = h('span', { class: 'tk-new' }); if (p.textContent) p.appendChild(document.createTextNode(' ')); p.appendChild(span);
          if (reduce) { span.textContent = text; return; }
          var i = 0;
          return new Promise(function (res) {
            (function step() { if (!alive) return; i += 2; span.textContent = text.slice(0, i); if (i < text.length) T.t(step, 22); else res(); })();
          }).then(function () { return wait(500); }).then(function () { span.classList.remove('tk-new'); });
        });
        return typing;
      }
      function fill(key, text) {
        var el = cellEls[key], s = toSentence(text); if (!s) return;
        el.classList.add('fill');
        var n = CELLS.filter(function (c) { return cellEls[c.key].classList.contains('fill'); }).length;
        [].forEach.call(meter.children, function (m, i) { m.classList.toggle('on', i < n); });
        meter.setAttribute('aria-label', '채운 칸 ' + n + ' / 4');
        if (!d.el.classList.contains('compact')) el.scrollIntoView({ block: 'nearest' });
        typeInto(el.querySelector('.tk-cell-p'), s).then(function () { if (hooks.cell) { var f = hooks.cell; hooks.cell = null; f(); } });
      }
      function fire(name) { var f = hooks[name]; if (f) { hooks[name] = null; f(); } }
      function answer(a) {
        a = (a || '').trim(); if (!a || done || !cur) return;
        input.value = ''; samples.hidden = true; msg('me', [a]); W.sound.pop();
        fire('answer');
        if (a.replace(/\s/g, '').length < 6 && !nudged && !(cur.quick || []).some(function (x) { return x === a; }) && cur.id !== 'what') {
          nudged = true; ask(cur, '조금만 더 말해 줄래? 짧아도 괜찮아.', true); return;
        }
        nudged = false; qa.push({ q: cur, a: a });
        if (!(cur.id === 'iterate' && /^없/.test(a))) fill(cur.cell, a);
        if (cur.id === 'what') { ask(L1_WHY, react(a) + ' 우와, 이거 궁금하다.'); return; }
        if (cur.id === 'why0') {
          var sig = SIGNALS.filter(function (s) { return s.re.test(a); })[0];
          queue = (sig ? sig.order : DEFAULT_ORDER).slice();
          sys(sig ? 'RULE · ' + sig.tag + ' 신호 → ' + L2[queue[0]].short + '부터 묻습니다' : 'RULE · 신호 없음 → 기본 순서로 묻습니다');
        }
        var nx = queue.shift();
        if (nx) ask(Object.assign({ id: nx }, L2[nx]), react(a));
        else finish();
      }
      function rowsOf() {
        var get = function (id) { var r = qa.filter(function (x) { return x.q.id === id; })[0]; return r ? clean(r.a) : ''; };
        return [['만든 것', get('what')], ['계기', get('why0')], ['역할', get('role')], ['제약', get('constraint')], ['선택', get('why')],
          ['갈아엎은 것', /^없/.test(get('iterate')) ? '' : get('iterate')], ['결과', get('change')], ['다음엔', get('again')]]
          .filter(function (r) { return r[1]; });
      }
      function finish() {
        done = true; cur = null; sugg.innerHTML = ''; setActive(null);
        qn.textContent = 'DONE · ' + asked + ' / ' + asked;
        msg('ai', [h('span', { class: 'tk-q' }, '고마워. 말한 내용으로 오른쪽 문서를 채워 뒀어.'), h('span', { class: 'tk-hint' }, '복사해서 바로 써도 돼. LLM 모드에서는 AI가 직접 되묻고 문장을 다듬어.')]);
        typing.then(function () {
          if (!alive) return;
          var rows = summary.querySelector('.tk-sum-rows'); rows.innerHTML = '';
          rowsOf().forEach(function (r, i) {
            var row = h('div', { class: 'tk-sum-r' }, [h('span', { class: 'tk-lab' }, r[0]), h('span', {}, toSentence(r[1]))]);
            if (!reduce) row.style.animationDelay = (i * 70) + 'ms';
            rows.appendChild(row);
          });
          summary.classList.add('fill'); summary.querySelector('.tk-sum-note').textContent = '대화에서 나온 말만으로 만든 뼈대입니다.';
          copyBtn.disabled = false;
          if (!d.el.classList.contains('compact')) summary.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
          W.sound.ding();
        });
        sugg.appendChild(h('button', { type: 'button', class: 'tk-chip', onclick: reset }, '다른 작업으로 다시 하기'));
      }
      function docText() {
        var out = ['포트폴리오 문장'];
        CELLS.forEach(function (c) { var t = cellEls[c.key].querySelector('.tk-cell-p').textContent.trim(); if (t) out.push('', c.label, t); });
        var rs = rowsOf(); if (rs.length) { out.push('', '한 장 뼈대'); rs.forEach(function (r) { out.push(r[0] + ': ' + toSentence(r[1])); }); }
        return out.join('\n');
      }
      function copy() {
        var text = docText(), sel = function () {
          var r = document.createRange(); r.selectNodeContents(docBody.querySelector('.tk-cells'));
          var s = getSelection(); s.removeAllRanges(); s.addRange(r); toast(root, '문장을 선택해 뒀어요. Ctrl+C로 복사하세요');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(root, '문서를 클립보드에 복사했어요'); copyBtn.textContent = '복사됨'; }, sel);
        else sel();
      }
      function reset() {
        qa = []; queue = []; done = false; nudged = false; asked = 0; log.innerHTML = ''; samples.hidden = false;
        typing = Promise.resolve(); copyBtn.disabled = true; copyBtn.textContent = '복사';
        CELLS.forEach(function (c) { var el = cellEls[c.key]; el.classList.remove('fill', 'now'); el.querySelector('.tk-cell-p').textContent = ''; });
        [].forEach.call(meter.children, function (m) { m.classList.remove('on'); });
        summary.classList.remove('fill');
        summary.querySelector('.tk-sum-rows').innerHTML = '';
        [0, 1, 2, 3].forEach(function (i) { summary.querySelector('.tk-sum-rows').appendChild(h('div', { class: 'tk-sum-sk' }, [h('i'), h('i', { class: i % 2 ? 's' : '' })])); });
        summary.querySelector('.tk-sum-note').textContent = '끝까지 답하면 한 장 뼈대가 채워집니다.';
        start();
      }
      function start() {
        cur = { id: 'what', cell: 'problem' }; asked = 1; qn.textContent = 'Q 01 / 0' + TOTAL_Q; setActive('problem');
        msg('ai', [h('span', { class: 'tk-pre' }, '안녕, 나는 토크폴리오야. 최근에 만든 작업 하나만 자랑해 줘.'),
          h('span', { class: 'tk-q' }, '우와, 이거 뭐야?'), h('span', { class: 'tk-hint' }, '아래 예시를 골라도 되고 직접 써도 돼'),
          h('span', { class: 'tk-to' }, [h('i'), '→ 01 무슨 문제였나'])]);
      }
      start();

      /* ---------- 튜토리얼 ---------- */
      T.t(function () {
        var until = function (name) { return function (next) { hooks[name] = next; return function () { if (hooks[name] === next) hooks[name] = null; }; }; };
        coach = W.coach(root, [
          { target: '[data-win=app] .tk-sample', text: '자랑할 작업 하나를 골라 보세요', placement: 'top', until: until('answer') },
          { target: '[data-win=app] .tk-compose', text: '질문에 편하게 답해 보세요. 아래 칩을 눌러도 됩니다', placement: 'top', until: until('answer') },
          { target: '[data-win=doc]', text: '답할수록 오른쪽 문서에 문장이 쌓여요', placement: 'left',
            until: function (next) { var id = setTimeout(next, 2600); return function () { clearTimeout(id); }; } },
          { target: '[data-dock=sharefolio]', text: '이 기능을 붙일 서비스 쉐어폴리오의 랜딩입니다', placement: 'top', until: 'click' }
        ], { key: 'talk', intro: '체험판 · 작업을 자랑하듯 말하면 질문을 받고 포트폴리오 문장이 쌓입니다', done: '끝까지 답하면 문장을 복사할 수 있어요' });
      }, 600);

      return function () {
        alive = false; T.clear(); hooks = {};
        if (coach && coach.stop) coach.stop();
        if (d.destroy) d.destroy();
      };
    }
  };
  W.order.push('talk');
})();
