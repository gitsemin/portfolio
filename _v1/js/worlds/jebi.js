/* 제비서: 말로 일정 넣기 + 밤 브리핑 + 운세 쪽지 + 바탕화면 새 */
'use strict';
(function () {
  var h = W.h;

  W.infoCard = function (o) {
    function list(a) { return '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
    return '<button class="x" data-close aria-label="닫기">×</button>' +
      '<h3>' + o.title + '</h3><p class="what">' + o.what + '</p><div class="bpv">' +
      '<section class="b"><h4>BUILD<span>어떻게 만들었나</span></h4>' + list(o.build) + '</section>' +
      '<section class="p"><h4>PUBLISH<span>어디서 돌아가나</span></h4>' + list(o.publish) + '</section>' +
      '<section class="v"><h4>VALIDATE<span>누가 얼마나 쓰나</span></h4>' + list(o.validate) + '</section>' +
      '<section class="a"><h4>AI-NATIVE<span>AI랑 어떻게 일했나</span></h4>' + list(o.ai) + '</section>' +
      '</div><div class="chips2">' + o.stack.map(function (s) { return '<span>' + s + '</span>'; }).join('') + '</div>' +
      '<p class="demo-note">' + o.note + '</p>';
  };

  /* ---------- 말 → 일정 ---------- */
  function parse(text, now) {
    var t = ' ' + text.trim() + ' ', date = null, hour = null, min = 0, hit = false;
    var base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    function cut(re) { t = t.replace(re, ' '); }

    var rel = { '오늘': 0, '내일': 1, '모레': 2, '글피': 3 };
    var m = t.match(/(오늘|내일|모레|글피)/);
    if (m) { date = new Date(base); date.setDate(date.getDate() + rel[m[1]]); cut(m[0]); hit = true; }
    m = t.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/);
    if (m) {
      date = new Date(now.getFullYear(), +m[1] - 1, +m[2]);
      if (date < base) date.setFullYear(date.getFullYear() + 1);
      cut(m[0]); hit = true;
    } else {
      m = t.match(/(다음\s*주|이번\s*주)?\s*([월화수목금토일])요일/);
      if (m) {
        var want = W.DAY.indexOf(m[2]), d = new Date(base), diff = (want - d.getDay() + 7) % 7;
        if (m[1] && /다음/.test(m[1])) diff = (((8 - d.getDay()) % 7) || 7) + (want + 6) % 7;   // 다음 주 월요일부터 센다
        else if (diff === 0 && !m[1]) diff = 7;
        d.setDate(d.getDate() + diff); date = d; cut(m[0]); hit = true;
      } else {
        m = t.match(/\s(\d{1,2})\s*일(?![요정])/);
        if (m) { date = new Date(now.getFullYear(), now.getMonth(), +m[1]); if (date < base) date.setMonth(date.getMonth() + 1); cut(m[0]); hit = true; }
      }
    }
    m = t.match(/(오전|오후|아침|저녁|밤|낮)?\s*(\d{1,2})\s*시\s*(반|(\d{1,2})\s*분)?/) || t.match(/(오전|오후)?\s*(\d{1,2}):(\d{2})/);
    if (m) {
      hour = +m[2]; min = m[3] === '반' ? 30 : +(m[4] || (m[3] && /^\d+$/.test(m[3]) ? m[3] : 0)) || 0;
      var ap = m[1];
      if ((ap === '오후' || ap === '저녁' || ap === '밤' || ap === '낮') && hour < 12) hour += 12;
      if (!ap && hour >= 1 && hour <= 7) hour += 12;          // "3시 회의" = 오후 3시
      if (ap === '오전' && hour === 12) hour = 0;
      cut(m[0]); hit = true;
    }
    var todo = /(할\s*일|해야|까지|마감|제출)/.test(text);
    var title = t.replace(/(에|에는|엔|부터|까지는?)\s/g, ' ')
      .replace(/(일정\s*)?(좀\s*)?(잡아\s*줘|넣어\s*줘|추가해\s*줘|등록해\s*줘|추가|등록|넣어|잡아|해야\s*해|해야\s*돼|할\s*일)/g, ' ')
      .replace(/[.!~?]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!hit) return null;
    if (!date) { date = new Date(base); if (hour != null && hour * 60 + min < now.getHours() * 60 + now.getMinutes()) date.setDate(date.getDate() + 1); }
    return { date: date, hour: hour, min: min, title: title || (todo ? '할 일' : '일정'), todo: todo && hour == null };
  }
  W.parseSchedule = parse;   // 검사용

  var MUTTER = [
    '오늘도 화이팅이에요 짹', '물 한 잔 마시고 하세요', '빼빼로 하나 드실래요?',
    '목 스트레칭 한 번 해요', '할 일 하나만 끝내도 오늘은 성공이에요', '저 여기 있어요 짹짹'
  ];
  var FORTUNE = [
    ['재물', '지갑 열기 전에 세 번 생각하면 푼돈이 굳는 날입니다.'],
    ['애정', '오래된 인연에게 먼저 툭 던진 한마디가 웃음을 가져다줍니다.'],
    ['일·공부', '개미의 뚝심으로 밀어붙이면 막힌 곳이 뻥 뚫리니예.'],
    ['건강', '오래 앉아 있으면 허리가 뻐근하니 스트레칭을 자주 하이소.'],
    ['일·공부', '미뤄 둔 메일 하나를 먼저 치우면 하루가 가벼워집니다.'],
    ['애정', '고마운 사람에게 짧은 문자 하나. 생각보다 크게 닿습니다.']
  ];

  W.worlds.jebi = {
    title: '제비서와 제비',
    line: '말로 일정을 넣으면 캘린더에 들어가고, 밤마다 다음 날을 알려 줘요',
    name: '제비서 <small>개인 비서 봇 + 바탕화면 새</small>',
    home: '<div class="home jebi"><span class="tag">📅 제비서</span><span class="clock"></span>' +
      '<span class="deco" style="left:10%;top:22%">☁️</span><span class="deco" style="right:12%;top:30%">☁️</span>' +
      '<img class="hero-img" src="assets/jebi.png" alt=""><div class="t">제비가 사는 화면</div>' +
      '<div class="l">"내일 3시 팀 회의" 한마디면 캘린더에 쏙</div><span class="tap">눌러서 들어가기</span></div>',
    info: W.infoCard({
      title: '제비서 · 제비',
      what: '디스코드로 말을 걸면 구글 캘린더에 일정과 할 일을 넣고, 밤마다 다음 날을 브리핑해 주는 제 개인 비서예요. 바탕화면 구석에는 제비가 앉아 할 일과 운세를 보여 줘요.',
      build: ['혼자 기획·디자인·개발. 새 그림과 소품까지 직접 그림', '커밋 4,291개, 자동 테스트 2,486개(235개 파일) 통과', '슬랙에서 디스코드로 옮길 때 운영 입구 전체를 시험으로 묶어 안전하게 떼어 냄'],
      publish: ['Cloudflare Workers + Cron에 배포, 24시간 동작', '위젯은 Windows 바탕화면 앱으로 매일 켜 둠'],
      validate: ['2026년 9월부터 하루도 빠짐없이 제가 씀', '쓰다가 불편한 게 생기면 요청 번호를 붙여 바로 고침(#160까지)', '디스코드가 끊기면 캘린더에 경고 일정을 만들어 놓치지 않게 함'],
      ai: ['Claude Code가 설계 문서와 인수인계 문서를 읽고 이어서 작업', '서브에이전트 여럿에 실패 테스트를 나눠 맡겨 동시에 고침', '디자인 시안을 여러 벌 렌더해 비교한 뒤 고름'],
      stack: ['TypeScript', 'Cloudflare Workers', 'Google Calendar API', 'Discord', 'Vitest'],
      note: '이 체험판은 브라우저 안에서만 돌아가요. 진짜 제비서는 구글 캘린더에 들어가요.'
    }),

    mount: function (root) {
      var T = W.timers(), now = new Date(), events = [];
      function add(e, isNew) { e.id = Math.random(); e.isNew = isNew; events.push(e); renderCal(); return e; }
      var d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()), d1 = new Date(d0); d1.setDate(d1.getDate() + 1);
      add({ date: d0, hour: 14, min: 0, title: '디자인 크리틱' });
      add({ date: d0, hour: null, title: '디생 레퍼런스 3개 찾기', todo: true });
      add({ date: d1, hour: 10, min: 30, title: '스터디카페 정산 확인' });

      var log, input, cal, bubble;
      var ui = h('div', { class: 'jb' }, [
        h('section', { class: 'jb-chat' }, [
          h('div', { class: 'jb-head' }, [h('img', { src: 'assets/jebi.png', alt: '' }), '제비서', h('small', {}, '# 비서방')]),
          log = h('div', { class: 'jb-log' }),
          h('div', { class: 'jb-sugg' }, ['내일 오후 3시 팀 회의', '금요일까지 과제 제출', '다음주 월요일 7시 반 저녁 약속', '내일 브리핑', '오늘 운세'].map(function (s) {
            return h('button', { class: 'chipbtn', onclick: function () { send(s); } }, s);
          })),
          h('form', { class: 'jb-in', onsubmit: function (e) { e.preventDefault(); send(input.value); } }, [
            input = h('input', { placeholder: '예) 모레 2시 치과', 'aria-label': '제비서에게 말하기', autocomplete: 'off' }),
            h('button', { type: 'submit' }, '보내기')
          ])
        ]),
        h('section', { class: 'jb-cal' }, [
          h('div', { class: 'jb-head' }, ['📅 내 캘린더', h('small', {}, '구글 캘린더 연동(체험판은 가짜)')]),
          cal = h('div', { class: 'days' })
        ])
      ]);
      var bird = h('div', { class: 'jb-bird' }, [
        bubble = h('div', { class: 'bubble' }, '안녕하세요! 일정 말해 주시면 넣어 드릴게요 짹'),
        h('img', { src: 'assets/jebi.png', alt: '제비', onclick: function () { say(W.pick(MUTTER)); W.sound.chirp(); } })
      ]);
      root.appendChild(ui); root.appendChild(bird);

      function say(s) { bubble.textContent = s; bubble.animate([{ transform: 'scale(.8)' }, { transform: 'scale(1)' }], { duration: 250, easing: 'cubic-bezier(.3,1.6,.6,1)' }); }
      function msg(who, html) {
        var m = h('div', { class: 'msg' + (who === 'me' ? ' me' : '') }, [
          h('div', { class: 'av' }, who === 'me' ? '🙂' : h('img', { src: 'assets/jebi.png', alt: '' })),
          h('div', { class: 'tx', html: html })
        ]);
        log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
      }
      function renderCal() {
        if (!cal) return;
        cal.innerHTML = '';
        var days = {};
        events.slice().sort(function (a, b) { return a.date - b.date || (a.hour == null ? -1 : b.hour == null ? 1 : a.hour * 60 + a.min - b.hour * 60 - b.min); })
          .forEach(function (e) { var k = e.date.toDateString(); (days[k] = days[k] || []).push(e); });
        Object.keys(days).forEach(function (k) {
          var d = new Date(k), box = h('div', { class: 'day' }, [h('h5', {}, [W.fmtDate(d), W.sameDay(d, now) ? h('span', { class: 'today' }, '오늘') : null])]);
          days[k].forEach(function (e) {
            box.appendChild(h('div', { class: 'ev' + (e.todo ? ' todo' : '') + (e.isNew ? ' new' : '') }, [
              h('time', {}, e.todo ? '할 일' : W.fmtTime(e.hour, e.min)), e.title,
              h('button', { class: 'del', 'aria-label': '지우기', onclick: function () { events = events.filter(function (x) { return x !== e; }); renderCal(); } }, '×')
            ]));
            e.isNew = false;
          });
          cal.appendChild(box);
        });
        if (!events.length) cal.appendChild(h('div', { class: 'empty' }, '일정이 없어요. 왼쪽에서 말로 넣어 보세요.'));
      }

      function briefing(day) {
        var list = events.filter(function (e) { return W.sameDay(e.date, day); });
        if (!list.length) return '🌙 <b>' + W.fmtDate(day) + '</b>은 비어 있어요. 푹 쉬세요 짹';
        return '🌙 <b>' + W.fmtDate(day) + ' 브리핑</b>\n' + list.map(function (e) {
          return (e.todo ? '☐ ' : '· ' + W.fmtTime(e.hour, e.min) + '  ') + W.esc(e.title);
        }).join('\n') + '\n\n' + (list.length >= 3 ? '좀 바쁜 날이에요. 아침을 꼭 드세요!' : '여유 있는 날이에요. 하나씩 해치워요!');
      }

      function fortune() {
        var picks = FORTUNE.slice().sort(function () { return Math.random() - .5; }).slice(0, 3);
        var colors = ['주황색', '민트색', '연보라', '하늘색', '살구색'];
        var box = h('div', { class: 'fortune', onclick: function (e) { if (e.target === box) box.remove(); } }, [
          h('div', { class: 'card' }, [h('h4', {}, '🥠 오늘의 운세 쪽지')].concat(
            picks.map(function (p) { return h('p', { html: '<b>' + p[0] + '</b>  ' + p[1] }); }),
            [h('div', { class: 'lucky' }, [h('span', {}, '행운의 색 ' + W.pick(colors)), h('span', {}, '행운의 숫자 ' + (1 + Math.floor(Math.random() * 9)))]),
              h('button', { class: 'chipbtn', onclick: function () { box.remove(); } }, '고마워 제비야')]))
        ]);
        root.appendChild(box);
      }

      function send(text) {
        text = (text || '').trim(); if (!text) return;
        input.value = ''; msg('me', W.esc(text)); W.sound.pop();
        var typing = msg('bot', '<span class="typing"><i></i><i></i><i></i></span>');
        T.t(function () {
          typing.remove();
          if (/운세/.test(text)) { msg('bot', '오늘의 운세 쪽지를 뽑았어요! 🥠'); fortune(); say('좋은 일 생길 거예요 짹'); return; }
          if (/브리핑|일정\s*(알려|뭐|보여)|뭐\s*있/.test(text)) {
            var day = /오늘/.test(text) ? new Date(now) : new Date(d1);
            msg('bot', briefing(day)); return;
          }
          if (/(취소|지워|삭제)/.test(text) && events.length) {
            var last = events.filter(function (e) { return e.mine; }).pop() || events[events.length - 1];
            events = events.filter(function (e) { return e !== last; }); renderCal();
            msg('bot', '🗑️ <b>' + W.esc(last.title) + '</b> 지웠어요.'); return;
          }
          var p = parse(text, now);
          if (!p) {
            msg('bot', '음… 언제인지 못 알아들었어요 😢\n"내일 3시", "금요일까지", "12월 24일 저녁 7시"처럼 말해 주세요!');
            say('날짜나 시간을 같이 말해 주세요 짹'); return;
          }
          p.mine = true; add(p, true);
          msg('bot', (p.todo ? '✅ 할 일로 넣었어요\n<b>' : '📅 캘린더에 넣었어요\n<b>') + W.esc(p.title) + '</b>\n' +
            W.fmtDate(p.date) + (p.todo ? ' 까지' : ' ' + W.fmtTime(p.hour, p.min)) + '\n<span style="opacity:.6">틀렸으면 "취소"라고 해 주세요</span>');
          say(p.todo ? '까먹지 않게 제가 챙길게요 짹' : W.fmtTime(p.hour, p.min) + '에 알려 드릴게요 짹');
          W.sound.ding();
        }, 650);
      }

      msg('bot', '안녕하세요, 제비서예요 🐦\n일정이나 할 일을 편하게 말해 주세요. 아래 예시를 눌러도 돼요.\n"내일 브리핑"이라고 하면 밤마다 보내는 브리핑을 미리 보여 드려요.');
      T.i(function () { if (Math.random() < .5) say(W.pick(MUTTER)); }, 14000);
      setTimeout(function () { if (innerWidth > 860) input.focus(); }, 50);
      return function () { T.clear(); };
    }
  };
  W.order.push('jebi');
})();
