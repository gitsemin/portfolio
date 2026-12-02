/* 토크폴리오: 자랑하듯 말하면 되물어서 포트폴리오 문장으로 정리
 * 질문·신호 규칙은 실제 Talkfolio 앱(키 없을 때 쓰는 규칙 모드)에서 가져왔다. */
'use strict';
(function () {
  var h = W.h;
  var CELLS = [
    { key: 'problem', label: '무슨 문제였나' }, { key: 'decision', label: '어떤 제약과 결정' },
    { key: 'outcome', label: '무엇이 바뀌었나' }, { key: 'learning', label: '배운 것, 다시 한다면' }
  ];
  var L1_WHY = { id: 'why0', q: '이건 어쩌다 만들게 된 거야?', hint: '골라도 되고 직접 써도 돼', quick: ['수업 과제였어', '공모전에 냈어', '그냥 만들고 싶어서', '팀 프로젝트였어'], cell: 'problem' };
  var L2 = {
    role: { q: '이거 네가 어디까지 한 거야?', hint: '혼자 다 했으면 "혼자 다 했어" 한마디면 돼', quick: ['혼자 다 했어', '팀이었는데 나는 디자인'], cell: 'problem' },
    constraint: { q: '만들면서 뭐가 제일 힘들었어?', hint: '돈, 시간, 재료, 교수님 말. 투덜대도 돼', quick: ['시간이 너무 없었어', '재료가 말을 안 들었어'], cell: 'decision' },
    why: { q: '왜 하필 이 방법으로 만들었어?', hint: '다르게 할 수도 있었는데 왜 이걸 골랐는지', cell: 'decision' },
    iterate: { q: '중간에 갈아엎은 적 있어?', hint: '시안을 버렸거나 다시 만든 적이 있으면', quick: ['시안 3개 버렸어', '없었어'], cell: 'decision' },
    change: { q: '다 만들고 제일 뿌듯했던 데는 어디야?', hint: '숫자가 기억나면 같이. 몇 개, 며칠, 몇 명', cell: 'outcome' },
    again: { q: '다시 한다면 뭘 바꿀래?', hint: '하나만 꼽자면', cell: 'learning' }
  };
  var SIGNALS = [
    { re: /팀|조별|같이|둘이|셋이|협업|조원/, order: ['role', 'constraint', 'why', 'change', 'again'] },
    { re: /과제|수업|교수|학교|강의|공모/, order: ['constraint', 'why', 'role', 'change', 'again'] },
    { re: /혼자|개인|취미|하고\s?싶어|재미|그냥/, order: ['why', 'iterate', 'constraint', 'change', 'again'] }
  ];
  var SAMPLES = [
    { i: '🪑', n: '의자', say: '나무로 만든 의자야' },
    { i: '📱', n: '앱 화면', say: '동아리 출석 앱 화면을 디자인했어' },
    { i: '🎬', n: '영상', say: '학과 홍보 영상을 찍고 편집했어' }
  ];

  function react(a) {
    if (/\d/.test(a)) return '오 숫자까지 기억하네!';
    if (/팀|같이/.test(a)) return '오 팀플이었구나';
    if (/버렸|엎|다시/.test(a)) return '와 그거 아까웠겠다';
    if (/힘들|없었|모자|안 들/.test(a)) return '아 그거 진짜 고생했겠다';
    var w = (a.match(/[가-힣A-Za-z]{2,}/g) || []).filter(function (x) { return !/^(그냥|진짜|너무|그거|이거|했어|있어)$/.test(x); })[0];
    return w ? '"' + w + '" 얘기 좋다' : '응응';
  }
  function clean(a) { return a.replace(/[.!~]+$/, '').trim(); }

  W.worlds.talk = {
    title: '토크폴리오',
    line: '자랑하듯 말하면 AI가 되물어서 포트폴리오 문장으로 정리해 줘요',
    name: '토크폴리오 <small>창업 아이템 쉐어폴리오의 AI 인터뷰</small>',
    home: '<div class="home talk"><span class="tag">💬 Talkfolio</span><span class="clock"></span>' +
      '<span class="deco" style="left:14%;top:24%">✨</span><span class="deco" style="right:14%;top:58%">📁</span>' +
      '<div style="font-size:calc(var(--mw)*.16);line-height:1;animation:hop 2.4s ease-in-out infinite">🗣️</div><div class="t">토크폴리오가 사는 화면</div>' +
      '<div class="l">"우와 이거 뭐야?" 자랑만 하면 정리는 알아서</div><span class="tap">눌러서 들어가기</span></div>',
    info: W.infoCard({
      title: '토크폴리오 · 쉐어폴리오',
      what: '포트폴리오를 안 만드는 이유는 귀찮아서예요. 그래서 면접관 대신 자랑을 들어 주는 친구처럼 묻고, 정리는 뒤에서 해 줘요. 창업 아이템 쉐어폴리오(합격 선배 포트폴리오 공유)의 한 기능이에요.',
      build: ['대표로 기획·디자인·개발을 모두 맡음', '빌드 없는 웹앱. AI 키가 없어도 규칙 기반 질문으로 동작(이 체험판이 그 모드)', '빈 칭찬과 없는 성과 부추기기를 금지하는 질문 규칙을 직접 설계'],
      publish: ['랜딩 sharefolio.kr와 대표 소개 hongsemin.com을 직접 도메인에 배포해 운영', '모두의창업 프로그램 진행 중'],
      validate: ['디자인 전공 학생 설문 74명으로 수요 확인', '현직자 19명에게 연락해 인터뷰', '설문 답을 보고 "면접관"에서 "자랑 들어 주는 친구"로 페르소나를 바꿈'],
      ai: ['사진을 보고 질문을 고르는 LLM 모드 + 키 없는 규칙 모드 두 갈래', '사업계획서·발표 덱·랜딩까지 Claude Code와 함께 만듦'],
      stack: ['Vanilla JS', 'LLM API(선택)', '정적 배포', '설문·인터뷰'],
      note: '이 체험판은 실제 Talkfolio의 키 없는 규칙 모드와 같은 질문 규칙을 써요. 답은 브라우저 밖으로 나가지 않아요.'
    }),

    mount: function (root) {
      var T = W.timers(), qa = [], queue = [], cur = null, nudged = false, done = false;
      var log, input, pick, sugg, cellEls = {}, resume;
      root.appendChild(h('div', { class: 'tk' }, [
        h('section', { class: 'tk-chat' }, [
          h('div', { class: 'jb-head' }, [h('span', { style: 'font-size:24px' }, '🗣️'), '토크폴리오', h('small', {}, '자랑하면 정리해 줄게')]),
          log = h('div', { class: 'jb-log' }),
          pick = h('div', { class: 'tk-pick' }, SAMPLES.map(function (s) { return h('button', { onclick: function () { answer(s.say); } }, [h('i', {}, s.i), s.n]); })),
          sugg = h('div', { class: 'jb-sugg' }),
          h('form', { class: 'jb-in', onsubmit: function (e) { e.preventDefault(); answer(input.value); } }, [
            input = h('input', { placeholder: '편하게 말해 줘', 'aria-label': '답하기', autocomplete: 'off' }),
            h('button', { type: 'submit', style: 'background:#ff8fb1' }, '보내기')
          ])
        ]),
        h('section', { class: 'tk-out' }, [
          h('div', { class: 'jb-head' }, ['📁 자동으로 정리되는 중', h('small', {}, '말한 것만 씀. 부풀리지 않음')]),
          h('div', { class: 'cells' }, CELLS.map(function (c) { return cellEls[c.key] = h('div', { class: 'cell' }, [h('h6', {}, c.label), h('p', { style: 'color:#c4b6ac' }, '아직 비어 있어')]); })),
          resume = h('div', { class: 'resume', hidden: true })
        ])
      ]));

      function msg(who, text) {
        var m = h('div', { class: 'msg' + (who === 'me' ? ' me' : '') }, [h('div', { class: 'av' }, who === 'me' ? '🙂' : '🗣️'), h('div', { class: 'tx', html: text })]);
        log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
      }
      function ask(q, pre) {
        cur = q; sugg.innerHTML = '';
        var typing = msg('bot', '<span class="typing"><i></i><i></i><i></i></span>');
        T.t(function () {
          typing.remove();
          msg('bot', (pre ? pre + '\n' : '') + '<b>' + q.q + '</b>\n<span style="opacity:.6">' + q.hint + '</span>');
          (q.quick || []).forEach(function (s) { sugg.appendChild(h('button', { class: 'chipbtn', onclick: function () { answer(s); } }, s)); });
        }, 600);
      }
      function fill(key, text) {
        var el = cellEls[key], p = el.querySelector('p');
        if (!el.classList.contains('fill')) { p.textContent = ''; p.style.color = ''; el.classList.add('fill'); }
        p.textContent = (p.textContent ? p.textContent + ' ' : '') + text.replace(/[.!~]*$/, '.');
        el.animate([{ background: '#ffe6ee' }, { background: '#fff6f9' }], { duration: 700 });
      }
      function answer(a) {
        a = (a || '').trim(); if (!a || done || !cur) return;
        input.value = ''; pick.hidden = true; msg('me', W.esc(a)); W.sound.pop();
        if (a.replace(/\s/g, '').length < 6 && !nudged && !(cur.quick || []).some(function (x) { return x === a; }) && cur.id !== 'what') {
          nudged = true; ask(cur, '조금만 더 말해 줄래? 짧아도 괜찮아.'); return;
        }
        nudged = false; qa.push({ q: cur, a: a }); fill(cur.cell, a);
        if (cur.id === 'what') { ask(L1_WHY, react(a) + '! 우와, 이거 뭐야? 궁금하다'); return; }
        if (cur.id === 'why0') {
          var sig = SIGNALS.filter(function (s) { return s.re.test(a); })[0];
          queue = (sig ? sig.order : ['role', 'constraint', 'why', 'change', 'again']).slice();
        }
        var next = queue.shift();
        if (next) ask(Object.assign({ id: next }, L2[next]), react(a));
        else finish();
      }
      function finish() {
        done = true; cur = null; sugg.innerHTML = '';
        var get = function (id) { var r = qa.filter(function (x) { return x.q.id === id; })[0]; return r ? clean(r.a) : ''; };
        var rows = [['만든 것', get('what')], ['역할', get('role')], ['제약', get('constraint')], ['선택', get('why')],
          ['갈아엎은 것', /없/.test(get('iterate')) ? '' : get('iterate')], ['결과', get('change')], ['다음엔', get('again')]]
          .filter(function (r) { return r[1]; });
        resume.hidden = false; resume.innerHTML = '<h6>✍️ 포트폴리오 한 장 뼈대</h6>' +
          rows.map(function (r) { return '<div><b style="color:#ffcfe0">' + r[0] + '</b> · ' + W.esc(r[1]) + '</div>'; }).join('') +
          '<div style="margin-top:8px;font-size:12.5px;opacity:.7">말한 내용만으로 만들었어요. 진짜 앱은 사진을 보고 질문하고, 문장도 LLM이 다듬어요.</div>';
        msg('bot', '고마워! 네가 말한 걸로 오른쪽에 정리해 뒀어 📁\n자랑은 네가 하고, 정리는 내가 할게.');
        sugg.appendChild(h('button', { class: 'chipbtn', onclick: function () { reset(); } }, '다른 작업으로 다시 하기'));
        W.sound.ding();
      }
      function reset() {
        qa = []; queue = []; done = false; nudged = false; log.innerHTML = ''; resume.hidden = true; pick.hidden = false;
        CELLS.forEach(function (c) { var el = cellEls[c.key]; el.classList.remove('fill'); var p = el.querySelector('p'); p.textContent = '아직 비어 있어'; p.style.color = '#c4b6ac'; });
        start();
      }
      function start() {
        cur = { id: 'what', cell: 'problem' };
        msg('bot', '안녕! 나는 토크폴리오야 ✨\n최근에 만든 거 자랑 좀 해 줘. 정리는 내가 할게.\n<b>우와, 이거 뭐야?</b>\n<span style="opacity:.6">아래 예시를 골라도 되고 직접 써도 돼</span>');
      }
      start();
      return function () { T.clear(); };
    }
  };
  W.order.push('talk');
})();
