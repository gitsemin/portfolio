/* 토크폴리오 / 쉐어폴리오
 * 체험: 가상 데스크톱(macOS 느낌) 위 브라우저 창에 실제 Talkfolio 앱 사본(demo/talkfolio)을 iframe으로 띄운다.
 * 샘플 사진 시작은 같은 출처(http)일 때만 앱의 전역(ingest, state, createProject)을 불러서 한다.
 * file://에서는 iframe 안을 건드릴 수 없으므로 앱 안 업로드 칸을 쓰라고 안내한다. */
'use strict';
(function () {
  var h = W.h;
  var APP_SRC = 'demo/talkfolio/index.html';
  var SAMPLE = { src: 'img/nyang-gallery.png', file: 'nyang-expressions.png', title: '데스크톱 고양이 도트 표정' };

  /* 케이스 viz용 데이터. 실제 앱(demo/talkfolio/app.js)의 규칙 모드 순서와 같다. */
  var SHORT = { role: '역할', constraint: '힘든 점', why: '고른 이유', iterate: '갈아엎기', change: '뿌듯한 데', again: '다시 한다면' };
  var SIGNALS = [
    { tag: 'TEAM', words: '팀 · 조별 · 같이', order: ['role', 'constraint', 'why', 'iterate', 'change', 'again'] },
    { tag: 'CLASS', words: '과제 · 수업 · 공모', order: ['constraint', 'why', 'role', 'iterate', 'change', 'again'] },
    { tag: 'SOLO', words: '혼자 · 취미 · 그냥', order: ['why', 'iterate', 'constraint', 'change', 'again', 'role'] }
  ];
  var DEFAULT_ORDER = ['role', 'constraint', 'why', 'iterate', 'change', 'again'];

  /* ---------- 아이콘 ---------- */
  var MARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#0C0C0D"/><path d="M6.5 8.5h11M6.5 12.2h7" stroke="#EEECE7" stroke-width="1.9" stroke-linecap="round"/><circle cx="17" cy="16.4" r="2.3" fill="#FF4D00"/></svg>';
  var LOCK = '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2.5" y="5.5" width="7" height="5" rx="1" fill="none" stroke="currentColor"/><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" fill="none" stroke="currentColor"/></svg>';
  var GUIDE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#FAFAF7" stroke="#0C0C0D" stroke-width="1.2"/><path d="M8 12.5l2.6 2.6L16 9.5" fill="none" stroke="#FF4D00" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- 케이스 viz (BRIEF 사실 목록 안에서만) ---------- */
  var VIZ_FOUNDER =
    '<div class="viz tk-vz-fd" role="img" aria-label="문제, 솔루션, 검증, 진행 네 단계. 디자인 취준생은 합격 포트폴리오를 볼 길이 없고 정리는 귀찮다. 쉐어폴리오는 선배 포트폴리오와 해설을, 토크폴리오는 말로 정리를 맡는다. 학생 설문 74명, 현직자 19명 연락, sharefolio.kr 운영. 모두의창업 진행 중, KU AI 창업경진대회 비즈니스모델 1라운드 통과. 대표로 기획, 디자인, 개발을 모두 맡는다.">' +
      '<ol class="tk-fd-steps">' +
        '<li class="tk-fd-s" data-fill><span class="tk-vz-l"><em>01</em> PROBLEM · 문제</span>' +
          '<p class="tk-fd-h">합격 포트폴리오는 볼 길이 없고, 정리는 귀찮다</p>' +
          '<p class="tk-fd-p">디자인 취준생은 붙은 사람이 실제로 어떻게 짰는지 보기 어렵고, 자기 작업 정리는 자꾸 미룹니다.</p></li>' +
        '<li class="tk-fd-s" data-fill><span class="tk-vz-l"><em>02</em> SOLUTION · 솔루션</span>' +
          '<p class="tk-fd-h">선배 포트폴리오 + 해설, 그리고 Talkfolio</p>' +
          '<p class="tk-fd-p">쉐어폴리오에서 합격 선배의 포트폴리오를 해설과 함께 보고, 토크폴리오에서 내 작업을 말로 정리합니다.</p></li>' +
        '<li class="tk-fd-s" data-fill><span class="tk-vz-l"><em>03</em> VALIDATION · 검증</span>' +
          '<div class="tk-fd-n"><b><span data-count="74">74</span><small>명</small></b><span>학생 설문 응답</span></div>' +
          '<div class="tk-fd-n"><b><span data-count="19">19</span><small>명</small></b><span>현직자 연락</span></div>' +
          '<p class="tk-fd-p">랜딩 sharefolio.kr 운영</p></li>' +
        '<li class="tk-fd-s now" data-fill><span class="tk-vz-l"><em>04</em> PROGRESS · 진행</span>' +
          '<p class="tk-fd-h">KU AI 창업경진대회 비즈니스모델 1라운드 통과</p>' +
          '<p class="tk-fd-p">모두의창업 프로그램 진행 중</p></li>' +
      '</ol>' +
      '<div class="tk-fd-role"><span class="tk-vz-l">ROLE</span><span>대표. 기획과 디자인, 개발을 모두 직접 맡고 있습니다.</span></div>' +
    '</div>';

  var VIZ_LIVE =
    '<a class="viz tk-live" href="https://sharefolio.kr" target="_blank" rel="noopener" data-cursor="OPEN ↗" aria-label="sharefolio.kr 새 탭에서 열기. 합격한 선배의 포트폴리오를 선배 해설과 함께 보여 주는 랜딩입니다">' +
      '<span class="tk-live-bar" aria-hidden="true"><i></i><i></i><i></i><span class="tk-live-url">sharefolio.kr</span><span class="tk-live-tag"><i></i>LIVE ↗</span></span>' +
      '<span class="tk-live-scr"><img src="img/sharefolio.png" alt="" width="1280" height="800" loading="lazy" decoding="async"></span>' +
    '</a>';

  var VIZ_EXAMPLE =
    '<div class="viz tk-vz-ex" role="img" aria-label="예시. 질문 만들면서 뭐가 제일 힘들었어에 시간이 너무 없었어라고 답하면, 그 말이 그대로 어떤 제약과 결정 칸에 들어갑니다.">' +
      '<span class="tk-vz-l tk-vz-tag">EXAMPLE · 규칙 모드</span>' +
      '<div class="tk-vz-col"><span class="tk-vz-l">대화</span>' +
        '<p class="tk-vz-q">만들면서 뭐가 제일 힘들었어?</p><p class="tk-vz-a">시간이 너무 없었어</p></div>' +
      '<svg class="tk-vz-arrow" viewBox="0 0 96 24" aria-hidden="true"><path data-draw d="M2 12H88" fill="none" stroke="var(--ink)" stroke-width="1.2"/><path data-draw d="M80 5l8 7-8 7" fill="none" stroke="var(--ink)" stroke-width="1.2"/></svg>' +
      '<div class="tk-vz-col tk-vz-doc"><span class="tk-vz-l">02 어떤 제약과 결정</span>' +
        '<p class="tk-vz-s">시간이 너무 없었어</p><i class="tk-vz-sk"></i><i class="tk-vz-sk s"></i></div>' +
    '</div>';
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

  /* 넓은 화면에서는 케이스의 sharefolio 판에 실제 사이트를 띄운다. PNG는 그 밑에 깔린 대체 화면 */
  document.addEventListener('cases:ready', function () {
    var a = document.querySelector('.case-talk .tk-live');
    if (!a || !window.matchMedia || !matchMedia('(min-width:1024px)').matches) return;
    var scr = a.querySelector('.tk-live-scr');
    var fr = h('iframe', { src: 'https://sharefolio.kr', title: 'sharefolio.kr 실제 화면', loading: 'lazy', tabindex: '-1', 'aria-hidden': 'true', referrerpolicy: 'no-referrer' });
    fr.addEventListener('load', function () { a.classList.add('tk-on'); });
    scr.appendChild(fr);
    function fit() { fr.style.transform = 'scale(' + (scr.clientWidth / 1280) + ')'; }
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(scr);
  });

  W.worlds.talk = {
    no: '04',
    title: '토크폴리오',
    line: '작업을 자랑하듯 말하면 AI가 되물어서 포트폴리오에 쓸 문장으로 정리합니다.',
    status: 'PROTOTYPE · WEB · LLM MODE + RULE MODE',
    live: false,
    name: '토크폴리오 <small>창업 준비 중인 쉐어폴리오의 앱</small>',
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
      headline: '디자인 취준생의 포트폴리오 고민을 사업으로 풀고 있습니다',
      meta: [
        ['ROLE', '대표 · 기획 · 디자인 · 개발'],
        ['PERIOD', '모두의창업 진행 중'],
        ['STACK', 'Web · LLM 모드 + 규칙 모드'],
        ['STATUS', 'BM 1라운드 통과 · sharefolio.kr 운영']
      ],
      what: '쉐어폴리오는 합격한 선배의 실제 포트폴리오를 선배 해설과 함께 보여 주는 서비스이고, 토크폴리오는 작업을 자랑하듯 말하면 AI가 되물어서 포트폴리오 문장으로 정리해 주는 앱입니다. 제가 대표로 창업을 준비하면서 기획, 디자인, 개발을 직접 하고 있습니다.',
      chapters: [
        {
          id: 'founder', label: 'Founder', crit: ['PUBLISH', 'VALIDATE'],
          body: '<p>디자인 취업을 준비하는 학생은 합격한 사람의 포트폴리오를 실제로 볼 길이 거의 없습니다. 자기 작업을 포트폴리오로 정리하는 일은 귀찮아서 미루게 되고요. 이 두 가지를 사업으로 풀려고 쉐어폴리오를 시작했습니다.</p>' +
            '<p>쉐어폴리오는 합격 선배의 포트폴리오를 선배의 해설과 함께 보여 주고, 토크폴리오는 그다음 단계에서 내 작업을 말로 정리하게 돕습니다. 학생 설문으로 74명의 답을 받았고 현직자 19명에게 연락했습니다. 랜딩 페이지 sharefolio.kr은 지금 운영하고 있습니다.</p>' +
            '<p>모두의창업 프로그램을 진행하고 있고, KU AI 창업경진대회에서 비즈니스모델 1라운드를 통과했습니다. 대표로서 기획과 디자인, 개발을 모두 직접 맡고 있습니다.</p>',
          viz: VIZ_FOUNDER
        },
        {
          id: 'sharefolio', label: 'sharefolio.kr', crit: ['PUBLISH'],
          body: '<p>합격한 선배의 실제 포트폴리오를 선배 해설과 함께 보여 주는 랜딩입니다. 아래 화면을 누르면 실제 사이트가 새 탭에서 열립니다.</p>',
          viz: VIZ_LIVE
        },
        {
          id: 'what', label: 'Talkfolio 앱', crit: ['AI-NATIVE', 'BUILD'],
          body: '<p>작업 사진을 올리고 이야기를 편하게 하면 앱이 친구처럼 반말로 되묻고, 답은 문제, 결정, 결과, 배운 것 네 칸에 나뉘어 쌓입니다. 없는 성과를 부추기는 질문은 하지 않도록 규칙으로 막아 두었습니다.</p>' +
            '<p>AI 키가 없어도 규칙 기반 질문으로 끝까지 동작합니다. 위 컴퓨터 속 토크폴리오 화면에 들어가면 이 실제 앱을 그 모드로 바로 써 볼 수 있습니다.</p>',
          viz: VIZ_EXAMPLE
        },
        {
          id: 'rules', label: '키가 없을 때의 질문 규칙', crit: ['BUILD'],
          body: '<p>첫 답에 팀, 과제, 혼자 같은 말이 들어 있으면 그에 맞춰 다음 질문 순서를 바꿉니다. 팀 작업이면 어디까지 맡았는지부터, 수업 과제면 무엇이 힘들었는지부터, 혼자 만든 거면 왜 그 방법을 골랐는지부터 묻습니다.</p>',
          viz: VIZ_RULES
        }
      ],
      metrics: [
        { value: 74, suffix: '명', label: '학생 설문 응답' },
        { value: 19, suffix: '명', label: '현직자 연락' },
        { text: '1R 통과', label: 'KU AI 창업경진대회 BM' }
      ],
      bpv: {
        build: ['대표로 기획 · 디자인 · 개발', '빌드 없는 웹앱, 키 없으면 규칙 모드'],
        publish: ['랜딩 sharefolio.kr 운영', '모두의창업 진행 중'],
        validate: ['학생 설문 74명, 현직자 19명 연락', 'KU AI 창업경진대회 비즈니스모델 1라운드 통과'],
        ai: ['LLM 모드는 사진을 보고 되묻고 문장을 다듬음', '키가 없으면 규칙 모드로 계속 동작']
      },
      links: [
        { href: 'https://sharefolio.kr', label: 'sharefolio.kr ↗' },
        { href: 'https://hongsemin.com', label: 'hongsemin.com ↗' }
      ],
      note: '체험 화면은 실제 Talkfolio 앱의 사본을 키 없는 규칙 모드로 띄운 것입니다. 답은 이 브라우저에만 저장됩니다.'
    },

    mount: function (root) {
      var T = W.timers(), coach = null, sfWin = null, hooks = {}, started = false, filled = 0;
      var reduce = W.reduce, mkWin = W.win;

      var d = W.desk(root, { os: 'mac', wallpaper: 'linear-gradient(160deg,#E9E6DF,#CFC9BE)' });
      d.el.classList.add('tk-desk');
      if (d.bar) d.bar.insertBefore(h('span', { class: 'tk-menu', 'aria-hidden': 'true' }, [h('b', {}, 'Talkfolio'), h('span', {}, '파일'), h('span', {}, '편집'), h('span', {}, '보기'), h('span', {}, '창')]), d.bar.children[1] || null);

      /* 실제 앱 창 (브라우저) */
      var frame = h('iframe', { class: 'tk-frame', src: APP_SRC, title: 'Talkfolio 실제 앱', loading: 'lazy' });
      var appBody = h('div', { class: 'tk-br' }, [
        h('div', { class: 'tk-url' }, [
          h('span', { class: 'tk-url-f' }, [h('span', { class: 'tk-url-l', html: LOCK }), h('span', { class: 'tk-url-t' }, 'talkfolio · 실제 앱 사본')]),
          h('span', { class: 'tk-mode-c' }, [h('i'), 'RULE MODE · 키 없음']),
          h('a', { class: 'tk-url-go', href: APP_SRC, target: '_blank', rel: 'noopener' }, '새 탭 ↗')
        ]),
        h('div', { class: 'tk-frame-w' }, [frame])
      ]);
      var app = mkWin(d, { id: 'app', title: 'Talkfolio', icon: MARK, theme: 'light', x: '3%', y: '5%', w: '64%', h: '84%', cls: 'tk-win tk-app', body: appBody, mobileOrder: 2 });

      /* 시작 안내 창 */
      var goBtn, stepEls = [], cellN, note;
      var guideBody = h('div', { class: 'tk-gd' }, [
        h('span', { class: 'tk-lab' }, 'TRY THE REAL APP'),
        h('h3', { class: 'tk-gd-h' }, '작업 사진 한 장이면 시작합니다'),
        h('p', { class: 'tk-gd-p' }, '실제 Talkfolio 앱입니다. 사진이 없으면 세민이 직접 그린 도트 고양이 표정 시트로 해 보세요.'),
        h('figure', { class: 'tk-gd-fig' }, [h('img', { src: SAMPLE.src, alt: '샘플 사진. 도트로 그린 고양이 표정 7종과 큰 고양이', width: 1000, height: 700, decoding: 'async' }), h('figcaption', { class: 'tk-lab' }, 'SAMPLE · ' + SAMPLE.title)]),
        goBtn = h('button', { type: 'button', class: 'tk-go', onclick: startSample }, '샘플 사진으로 시작'),
        h('ol', { class: 'tk-gd-steps' }, [
          ['사진 올리기', '샘플을 쓰거나 앱의 업로드 칸에 내 사진을 올립니다'],
          ['질문에 답하기', '반말로 되묻는 질문에 편하게 답합니다'],
          ['정리 보기', '네 칸이 차면 포트폴리오 문장으로 묶입니다']
        ].map(function (s, i) {
          var li = h('li', { class: 'tk-gd-s' + (i ? '' : ' now') }, [h('span', { class: 'tk-gd-n' }, '0' + (i + 1)), h('span', {}, [h('b', {}, s[0]), h('span', {}, s[1])]), i === 1 ? (cellN = h('span', { class: 'tk-gd-c' }, '0 / 4')) : null]);
          stepEls.push(li); return li;
        })),
        note = h('p', { class: 'tk-gd-note' }, '키 없는 규칙 모드입니다. 답은 이 브라우저에만 저장됩니다.')
      ]);
      mkWin(d, { id: 'guide', title: '시작하기', icon: GUIDE, theme: 'light', x: '69.5%', y: '5%', w: '27.5%', h: '84%', cls: 'tk-win tk-guide', body: guideBody, mobileOrder: 1 });

      /* 독 */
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
            h('a', { class: 'tk-url-go', href: 'https://sharefolio.kr', target: '_blank', rel: 'noopener' }, '새 탭 ↗')]),
          h('div', { class: 'tk-frame-w tk-sf-w' }, [h('iframe', { class: 'tk-frame', src: 'https://sharefolio.kr', title: 'sharefolio.kr 실제 사이트', loading: 'lazy', referrerpolicy: 'no-referrer' })]),
          h('p', { class: 'tk-sf-cap' }, '합격한 선배의 실제 포트폴리오를 선배 해설과 함께 보여 주는 서비스입니다. 토크폴리오는 여기에 붙일 앱입니다.')
        ]);
        sfWin = mkWin(d, { id: 'sharefolio', title: 'sharefolio.kr', theme: 'light', x: '20%', y: '7%', w: '56%', h: '80%', cls: 'tk-win tk-sf', body: b, mobileOrder: 3,
          onclose: function () { btn.classList.remove('on'); } });
        sfWin.focus(); btn.classList.add('on');
        if (d.el.classList.contains('compact')) T.t(function () { sfWin.el.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }, 60);
      }

      /* ---------- 앱 상태 읽기 (같은 출처일 때만) ---------- */
      function appWin() {
        try { var w = frame.contentWindow; return w && w.state && w.render && w.ingest && w.createProject ? w : null; } catch (e) { return null; }
      }
      function fire(name) { var f = hooks[name]; if (f) { hooks[name] = null; f(); } }
      function setStep(n) { stepEls.forEach(function (li, i) { li.classList.toggle('done', i < n); li.classList.toggle('now', i === n); }); }
      function sync() {
        var w = appWin(); if (!w) return;
        var s = w.state, p = w.currentProject && w.currentProject();
        var n = p && w.filledCount ? w.filledCount(p) : 0;
        if (s.screen === 'interview' || s.screen === 'result') { if (!started) { started = true; fire('started'); } }
        if (n !== filled) { filled = n; cellN.textContent = n + ' / 4'; if (n > 0) fire('answered'); }
        setStep(s.screen === 'result' ? 3 : started ? (n >= 4 ? 2 : 1) : 0);
      }
      T.i(sync, 500);

      function startSample() {
        var w = appWin();
        if (!w) {
          /* file://로 열었거나 앱이 아직 안 열렸을 때 */
          note.textContent = '이 방식으로 연 페이지에서는 샘플을 넣을 수 없어요. 앱 화면의 업로드 칸에 사진을 올리거나, 위 새 탭 링크로 열어 보세요.';
          note.classList.add('warn'); return;
        }
        goBtn.disabled = true; goBtn.textContent = '샘플 불러오는 중';
        fetch(SAMPLE.src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
          .then(function (b) { return w.ingest([new w.File([b], SAMPLE.file, { type: b.type || 'image/png' })]); })
          .then(function (recs) {
            w.state.modal = null; w.state.lightbox = null;
            w.state.draft = { title: SAMPLE.title, kind: 'done', files: recs };
            w.createProject();
            goBtn.textContent = '샘플로 시작했어요'; sync();
          })
          .catch(function () {
            goBtn.disabled = false; goBtn.textContent = '샘플 사진으로 시작';
            note.textContent = '샘플을 못 불러왔어요. 앱의 업로드 칸에 사진을 직접 올려 주세요.'; note.classList.add('warn');
          });
      }

      /* ---------- 튜토리얼: iframe 안은 코치가 못 가리키므로 창 단위로 가리킨다 ---------- */
      T.t(function () {
        var until = function (name, ms) {
          return function (next) {
            hooks[name] = next; var id = ms ? setTimeout(next, ms) : 0;
            return function () { if (hooks[name] === next) hooks[name] = null; clearTimeout(id); };
          };
        };
        var same = !!appWin();
        coach = W.coach(root, [
          { target: '[data-win=guide] .tk-go', text: '샘플 사진으로 바로 시작해 보세요. 내 사진을 올려도 됩니다', placement: 'left', until: until('started') },
          { target: '[data-win=app]', text: '앱이 반말로 되묻기 시작해요. 질문에 답할 때마다 네 칸이 하나씩 찹니다', placement: 'right', until: until('answered', same ? 0 : 6000) },
          { target: '[data-dock=sharefolio]', text: '이 앱을 붙일 서비스, 쉐어폴리오의 실제 랜딩입니다', placement: 'top', until: 'click' }
        ], { key: 'talk', intro: '실제 Talkfolio 앱입니다. 작업 사진 한 장을 올리면 친구처럼 되묻고 포트폴리오 문장으로 정리합니다', done: '앱 안에서 끝까지 답하면 정리된 결과를 볼 수 있어요' });
      }, 600);

      return function () {
        T.clear(); hooks = {};
        if (coach && coach.stop) coach.stop();
        if (d.destroy) d.destroy();
      };
    }
  };
  W.order.push('talk');
})();
