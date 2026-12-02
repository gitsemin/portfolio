/* 01 제비서 · 제비: 디스코드에 말로 쓴 일정 → 구글 캘린더, 밤 브리핑, 바탕화면 새 위젯과 운세 쪽지 */
'use strict';
(function () {
  var h = W.h;

  /* ================= 말 → 일정 (v1 파서 그대로) ================= */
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

  /* ================= 데이터 ================= */
  var MUTTER = [
    '물 한 잔 마시고 하세요.', '목 한 번 돌리고 가요.', '할 일 하나만 끝내도 오늘은 성공이에요.',
    '다음 일정까지 시간 넉넉해요.', '마감 있는 것부터 하나 치워요.', '저 여기 있어요.'
  ];
  var FORTUNE = [
    ['재물', '지갑 열기 전에 세 번 생각하면 푼돈이 굳는 날입니다.'],
    ['애정', '오래된 인연에게 먼저 툭 던진 한마디가 웃음을 가져다줍니다.'],
    ['일·공부', '개미의 뚝심으로 밀어붙이면 막힌 곳이 뻥 뚫리니예.'],
    ['건강', '오래 앉아 있으면 허리가 뻐근하니 스트레칭을 자주 하이소.'],
    ['일·공부', '미뤄 둔 메일 하나를 먼저 치우면 하루가 가벼워집니다.'],
    ['애정', '고마운 사람에게 짧은 문자 하나가 생각보다 크게 닿습니다.']
  ];
  var WORDS = ['너무 앞서가지 말고 오늘 하루는 내 발걸음 속도에 맞추이소.', '급한 것 하나, 중요한 것 하나만 챙겨도 충분한 날입니다.', '어제 못 한 일은 어제에 두고, 오늘 할 일부터 보이소.'];
  var COLORS = ['주황색', '남색', '연두색', '회색', '하늘색'];
  var SUGG = ['내일 3시 팀 회의', '금요일까지 디생 과제 제출', '12월 10일 오후 7시 저녁 약속'];

  var IC = {
    discord: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="3" width="14" height="10" rx="3" fill="#5865F2"/><circle cx="5.8" cy="8" r="1.2" fill="#fff"/><circle cx="10.2" cy="8" r="1.2" fill="#fff"/></svg>',
    cal: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="12" rx="2" fill="#fff" stroke="#1A73E8"/><rect x="1.5" y="2.5" width="13" height="3.5" rx="1.5" fill="#1A73E8"/><rect x="4" y="8" width="3" height="2.5" fill="#1A73E8"/></svg>',
    pin: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 1.5 14.5 6l-2 .5-3 3 .5 3.5-1 1-3-3-3.5 3.5-.5-.5L5.5 9.5l-3-3 1-1L7 6l3-3z" fill="currentColor"/></svg>',
    at: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 4.5 16.8l-.9-1.6A7.2 7.2 0 1 1 19.2 12v1.2a1.8 1.8 0 0 1-3.6 0V7.5h-1.8v.8A4.5 4.5 0 1 0 15 15.6a3.6 3.6 0 0 0 6-2.4V12a9 9 0 0 0-9-9Zm0 11.7a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4Z" fill="currentColor"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#B5BAC1"/><path d="M12 7v10M7 12h10" stroke="#383A40" stroke-width="2"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5l2.5 8.5L3 20.5Zm2.5-8.5H13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    chev: function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (d < 0 ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6') + '" fill="none" stroke="currentColor" stroke-width="2"/></svg>'; }
  };

  /* ================= 케이스 스터디 시각화 (DESIGN 2.6) =================
     넓은 화면용(vz-wide)과 좁은 화면용 세로 배치(vz-tall)를 같이 넣고 CSS로 하나만 보인다. */
  function node(x, y, w, label, sub, hh) {
    hh = hh || 56;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1"/>' +
      '<text class="vz-t" x="' + (x + 12) + '" y="' + (y + hh / 2 - 5) + '">' + label + '</text>' +
      '<text class="vz-s" x="' + (x + 12) + '" y="' + (y + hh / 2 + 14) + '">' + sub + '</text>';
  }
  function viz(cls, label, wide, wideBox, tall, tallBox) {
    return '<div class="viz ' + cls + '" role="img" aria-label="' + label + '">' +
      '<svg class="vz-wide" aria-hidden="true" viewBox="' + wideBox + '" width="100%">' + wide + '</svg>' +
      '<svg class="vz-tall" aria-hidden="true" viewBox="' + tallBox + '" width="100%">' + tall + '</svg></div>';
  }
  var LN = ' fill="none" stroke="var(--ink)" stroke-width="1"';
  var VIZ_FLOW = viz('jb-viz-flow', '디스코드 메시지가 Cloudflare Workers를 거쳐 구글 캘린더에 들어가고, 캘린더에서 밤 브리핑과 바탕화면 위젯으로 이어지는 흐름',
    '<path id="jb-flow-path" d="M150 112 H214 M364 112 H428 M578 112 H600 V48 H612"' + LN + ' data-draw/>' +
    '<path d="M600 112 V180 H612"' + LN + ' data-draw/>' +
    '<path d="M206 108 l8 4 -8 4 M420 108 l8 4 -8 4 M604 44 l8 4 -8 4 M604 176 l8 4 -8 4"' + LN + '/>' +
    node(0, 84, 150, 'DISCORD', '말로 쓴 메시지') + node(214, 84, 150, 'WORKERS', '날짜·시간 읽기') +
    node(428, 84, 150, 'GOOGLE CALENDAR', '일정 / 할 일') + node(612, 20, 148, 'NIGHT BRIEF', '밤마다 다음 날') +
    node(612, 152, 148, 'DESKTOP WIDGET', '할 일 · 마감 · 쪽지') +
    '<circle r="4" fill="var(--signal)" data-orbit data-orbit-path="jb-flow-path" cx="150" cy="112"/>', '0 0 760 236',
    '<path id="jb-flow-path-m" d="M170 48 V74 M170 122 V148 M170 196 V212 H80 V228"' + LN + ' data-draw/>' +
    '<path d="M170 212 H260 V228"' + LN + ' data-draw/>' +
    '<path d="M166 66 l4 8 4 -8 M166 140 l4 8 4 -8 M76 220 l4 8 4 -8 M256 220 l4 8 4 -8"' + LN + '/>' +
    node(70, 0, 200, 'DISCORD', '말로 쓴 메시지', 48) + node(70, 74, 200, 'WORKERS', '날짜·시간 읽기', 48) +
    node(70, 148, 200, 'GOOGLE CALENDAR', '일정 / 할 일', 48) + node(0, 228, 160, 'NIGHT BRIEF', '밤마다 다음 날', 48) +
    node(180, 228, 160, 'DESKTOP WIDGET', '할 일 · 마감 · 쪽지', 48) +
    '<circle r="4" fill="var(--signal)" data-orbit data-orbit-path="jb-flow-path-m" cx="170" cy="48"/>', '0 0 340 277');
  var VIZ_ALERT = viz('jb-viz-alert', '디스코드 연결이 끊기면 제비서가 구글 캘린더에 경고 일정을 만드는 구조',
    node(0, 46, 170, 'DISCORD', '연결 끊김') +
    '<path d="M170 74 H300"' + LN + ' stroke-dasharray="4 5"/>' +
    '<path d="M228 66 l16 16 M244 66 l-16 16" stroke="var(--signal)" stroke-width="2"/>' +
    node(300, 46, 160, 'BOT', '제비서가 끊김 감지') +
    '<path d="M460 74 H560"' + LN + ' data-draw/><path d="M552 70 l8 4 -8 4"' + LN + '/>' +
    '<rect x="560" y="30" width="200" height="88" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1"/>' +
    '<rect x="572" y="62" width="176" height="40" fill="none" stroke="var(--signal)" stroke-width="1"/>' +
    '<rect x="572" y="62" width="3" height="40" fill="var(--signal)"/>' +
    '<text class="vz-t" x="572" y="52">GOOGLE CALENDAR</text><text class="vz-s" x="584" y="87">경고 일정 생성</text>', '0 0 760 150',
    node(70, 0, 200, 'DISCORD', '연결 끊김', 48) +
    '<path d="M170 48 V96"' + LN + ' stroke-dasharray="4 5"/>' +
    '<path d="M162 64 l16 16 M178 64 l-16 16" stroke="var(--signal)" stroke-width="2"/>' +
    node(70, 96, 200, 'BOT', '제비서가 끊김 감지', 48) +
    '<path d="M170 144 V170"' + LN + ' data-draw/><path d="M166 162 l4 8 4 -8"' + LN + '/>' +
    '<rect x="40" y="170" width="260" height="96" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1"/>' +
    '<rect x="52" y="206" width="236" height="44" fill="none" stroke="var(--signal)" stroke-width="1"/>' +
    '<rect x="52" y="206" width="3" height="44" fill="var(--signal)"/>' +
    '<text class="vz-t" x="52" y="194">GOOGLE CALENDAR</text><text class="vz-s" x="64" y="233">경고 일정 생성</text>', '0 0 340 267');
  var VIZ_TESTS = (function () {
    var s = '', n = 235, cols = 20, c = 12, g = 5;
    for (var k = 0; k < n; k++) s += '<rect data-fill x="' + (k % cols) * (c + g) + '" y="' + (Math.floor(k / cols) * (c + g) + 26) + '" width="' + c + '" height="' + c + '" fill="var(--ink)"/>';
    var head = '<text class="vz-t" x="0" y="12">TEST FILES · 235 · ALL PASSING</text>';
    return viz('jb-viz-tests', '테스트 파일 235개에 들어 있는 자동 테스트 2,486개가 모두 통과하고, 단독 저장소 커밋은 4,291개',
      head + s +
      '<line x1="380" y1="0" x2="380" y2="232" stroke="var(--line)" stroke-width="1"/>' +
      '<text class="vz-t" x="412" y="12">AUTOMATED TESTS</text>' +
      '<text class="vz-n" x="412" y="88" data-count="2486">2,486</text>' +
      '<line x1="412" y1="118" x2="760" y2="118" stroke="var(--line)" stroke-width="1"/>' +
      '<text class="vz-t" x="412" y="146">COMMITS · SOLO REPO</text>' +
      '<text class="vz-n" x="412" y="222" data-count="4291">4,291</text>', '0 0 760 232',
      head + s + '<text class="vz-t" x="0" y="258">2,486 TESTS · 4,291 COMMITS</text>', '0 0 340 264');
  })();

  /* ================= 썸네일 (가상 데스크톱 축소판) ================= */
  var HOME =
    '<div class="home jebi">' +
      '<div class="jh-area">' +
        '<div class="jh-win jh-dc"><div class="jh-bar"><i></i>제비서 · Discord</div>' +
          '<div class="jh-dc-body">' +
            '<div class="jh-pin">밤 브리핑 미리 받기</div>' +
            '<div class="jh-msg"><span class="jh-av me">나</span><div><b>나</b><p>내일 3시 팀 회의</p></div></div>' +
            '<div class="jh-msg"><img class="jh-av" src="assets/jebi.png" alt=""><div><b>제비서 <em>APP</em></b>' +
              '<div class="jh-embed"><p>캘린더에 넣었습니다</p><p class="s">팀 회의 · 내일 오후 3:00</p></div></div></div>' +
            '<div class="jh-input">@제비서에게 메시지 보내기</div>' +
          '</div></div>' +
        '<div class="jh-win jh-cal"><div class="jh-bar light"><i></i>Google Calendar</div>' +
          '<div class="jh-cal-body"><div class="jh-grid"></div>' +
            '<span class="jh-ev" style="left:30%;top:22%;height:16%"></span>' +
            '<span class="jh-ev" style="left:44%;top:46%;height:14%"></span>' +
            '<span class="jh-ev hot" style="left:58%;top:30%;height:16%"></span>' +
          '</div></div>' +
        '<div class="jh-widget"><img src="assets/jebi.png" alt=""><b>오늘</b><p><i></i>레퍼런스 정리</p><p><i></i>디생 과제 제출</p><p class="d">마감 D-1</p><span>운세 쪽지</span></div>' +
      '</div>' +
      '<div class="jh-task"><span class="jh-ti"></span><span class="jh-ti"></span><span class="clock"></span></div>' +
      '<span class="home-strip">01 · 제비서 · CLICK TO ENTER</span>' +
    '</div>';

  /* ================= 세계 ================= */
  W.worlds.jebi = {
    no: '01',
    title: '제비서 · 제비',
    line: '디스코드에 말로 쓰면 구글 캘린더에 들어가고, 밤마다 다음 날 브리핑이 옵니다.',
    status: 'LIVE · DISCORD + WINDOWS · DAILY SINCE 2026.09',
    live: true,
    name: '제비서 <small>개인 비서 봇 + 바탕화면 새 위젯</small>',
    home: HOME,
    case: {
      headline: '말로 넣은 일정이 캘린더에 들어가고, 내일 일정은 밤에 미리 옵니다',
      meta: [
        ['ROLE', '기획 · 디자인 · 개발 단독'],
        ['PERIOD', '매일 사용 2026.09–'],
        ['STACK', 'TypeScript · Cloudflare Workers · Google Calendar · Discord · Vitest'],
        ['STATUS', 'LIVE']
      ],
      what: '디스코드에 말로 쓰면 구글 캘린더에 일정이 들어가고, 밤마다 다음 날 브리핑이 오는 개인 비서 봇입니다. Windows 바탕화면에는 제비 위젯이 앉아서 할 일과 마감, 운세 쪽지를 보여 줍니다.',
      chapters: [
        { id: 'what', label: '무엇을 하나', crit: ['BUILD'],
          body: '<p>디스코드에서 제비서에게 "내일 3시 팀 회의"처럼 말로 쓰면 구글 캘린더에 일정이나 할 일로 들어갑니다. 밤마다 다음 날 일정을 정리한 브리핑이 오고, 바탕화면 구석의 제비 위젯은 오늘 할 일과 다가오는 마감, 그날의 운세 쪽지를 보여 줍니다.</p>',
          fig: { src: 'img/jebi-fortune.png', alt: '실제 바탕화면 위젯에서 연 운세 쪽지 패널. 재물, 애정, 일·공부, 건강 항목과 행운의 색, 행운의 숫자, 오늘의 한마디가 적혀 있다', cap: 'FIG. 01.1 실제 바탕화면 위젯의 운세 쪽지', w: 290, h: 462 } },
        { id: 'move', label: '옮길 때의 판단', crit: ['BUILD'],
          body: '<p>처음에는 슬랙에서 돌던 봇이었습니다. 디스코드로 옮길 때 기능을 하나씩 다시 만들기 전에 운영 입구 전체를 자동 테스트로 먼저 묶었습니다.</p><p>지금 동작을 테스트가 붙잡고 있는 상태에서 입구만 바꿨기 때문에, 매일 쓰는 도구를 멈추지 않고 옮길 수 있었습니다.</p>',
          viz: VIZ_FLOW },
        { id: 'alert', label: '끊겼을 때', crit: ['PUBLISH'],
          body: '<p>비서가 조용하면 일이 없는 건지 고장 난 건지 알 수 없습니다. 그래서 디스코드 연결이 끊기면 제비서가 구글 캘린더에 경고 일정을 직접 만들게 했습니다. 알림 채널이 죽어도 매일 보는 캘린더에서 알 수 있습니다.</p>',
          viz: VIZ_ALERT },
        { id: 'numbers', label: '숫자', crit: ['VALIDATE'],
          body: '<p>2026년 9월부터 매일 이걸로 일정을 관리합니다. 단독 저장소 커밋은 4,291개이고, 235개 파일에 있는 자동 테스트 2,486개가 모두 통과하는 상태를 유지합니다.</p>',
          viz: VIZ_TESTS },
        { id: 'ai', label: 'AI와 일한 방식', crit: ['AI-NATIVE'],
          body: '<p>설계 문서와 인수인계 문서를 먼저 쓰고, Claude Code 세션이 그 문서를 읽고 이어서 작업합니다.</p><p>큰 변경은 리더 세션과 담당 세션으로 나누어 git worktree로 갈라 동시에 진행하고, 테스트와 실제 화면 스크린샷으로 확인한 뒤 합칩니다.</p>' }
      ],
      metrics: [
        { value: 4291, label: '단독 저장소 커밋' },
        { value: 2486, label: '자동 테스트 통과 (235개 파일)' },
        { text: '2026.09–', label: '매일 사용' }
      ],
      bpv: {
        build: ['TypeScript로 혼자 설계·개발', '자동 테스트 2,486개(235개 파일), 커밋 4,291개'],
        publish: ['Cloudflare Workers', '바탕화면 위젯은 Windows에서 상주', '디스코드가 끊기면 캘린더에 경고 일정'],
        validate: ['2026년 9월부터 매일 직접 사용'],
        ai: ['슬랙에서 디스코드로 옮길 때 운영 입구 전체를 테스트로 묶음', '리더 세션과 담당 세션을 worktree로 나눠 개발']
      },
      note: '이 체험판은 브라우저 안에서만 돌아갑니다. 진짜 제비서는 디스코드와 구글 캘린더에 붙어 있습니다.'
    },

    mount: function (root) {
      var T = W.timers(), now = new Date(), events = [], latest = null, onAdd = [], coach = null, offs = [];
      var d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      function day(n) { var d = new Date(d0); d.setDate(d.getDate() + n); return d; }
      function add(e) { events.push(e); return e; }
      add({ date: day(0), hour: 14, min: 0, title: '디자인 크리틱' });
      add({ date: day(0), hour: null, title: '레퍼런스 정리', todo: true });
      add({ date: day(1), hour: 10, min: 30, title: '스터디 모임' });
      add({ date: day(1), hour: null, title: '디생 과제 제출', todo: true });
      add({ date: day(3), hour: null, title: '포트폴리오 사이트 점검', todo: true });
      add({ date: day(2), hour: 19, min: 0, title: '저녁 약속' });

      /* ---------- 데스크톱 ---------- */
      var d = W.desk(root, {
        os: 'win',
        wallpaper: 'linear-gradient(160deg,#5C6670,#2F353B)',
        task: [{ id: 'discord', label: 'Discord', icon: IC.discord }, { id: 'cal', label: 'Calendar', icon: IC.cal }]
      });
      d.el.classList.add('jb-desk');

      /* ---------- 창 1: 디스코드 DM ---------- */
      var log, input, typingRow, briefBtn;
      var dc = h('div', { class: 'jb-dc' }, [
        h('div', { class: 'jb-dc-head' }, [
          h('span', { class: 'jb-at', html: IC.at }), h('b', {}, '제비서'), h('span', { class: 'jb-app' }, 'APP'),
          h('span', { class: 'jb-dc-sub' }, '개인 비서 · DM')
        ]),
        h('div', { class: 'jb-pinbar' }, [
          h('span', { class: 'jb-pin-ic', html: IC.pin }),
          h('span', { class: 'jb-pin-t' }, '매일 밤 다음 날 브리핑을 보내 드립니다'),
          briefBtn = h('button', { type: 'button', class: 'chipbtn jb-brief', onclick: function () { briefing(); } }, '밤 브리핑 미리 받기')
        ]),
        log = h('div', { class: 'jb-log', role: 'log', 'aria-live': 'polite' }),
        h('div', { class: 'jb-sugg' }, [h('span', { class: 'jb-sugg-l' }, '예시')].concat(SUGG.map(function (s) {
          return h('button', { type: 'button', class: 'chipbtn jb-chip', onclick: function () { send(s); } }, s);
        }))),
        h('form', { class: 'jb-in', onsubmit: function (e) { e.preventDefault(); send(input.value); } }, [
          h('span', { class: 'jb-plus', html: IC.plus }),
          input = h('input', { placeholder: '@제비서에게 메시지 보내기', 'aria-label': '제비서에게 메시지 보내기', autocomplete: 'off', enterkeyhint: 'send' }),
          h('button', { type: 'submit', class: 'jb-send', 'aria-label': '보내기', html: IC.send })
        ]),
        typingRow = h('div', { class: 'jb-typing', 'aria-hidden': 'true' })
      ]);
      W.win(d, { id: 'discord', title: '제비서 · Discord', icon: IC.discord, theme: 'dark', x: '3%', y: '5%', w: '46%', h: '82%', cls: 'jb-discord', body: dc });

      /* ---------- 창 2: 구글 캘린더 주간 보기 ---------- */
      var weekStart = new Date(d0); weekStart.setDate(d0.getDate() - d0.getDay());
      var monthLbl, headRow, allRow, cols, scroller, nowLine;
      var HOUR0 = 7, HOUR1 = 24, ROW = 40;
      var gc = h('div', { class: 'jb-gc' }, [
        h('div', { class: 'gc-tool' }, [
          h('button', { type: 'button', class: 'gc-today', onclick: function () { setWeek(d0); } }, '오늘'),
          h('button', { type: 'button', class: 'gc-arw', 'aria-label': '이전 주', html: IC.chev(-1), onclick: function () { shiftWeek(-1); } }),
          h('button', { type: 'button', class: 'gc-arw', 'aria-label': '다음 주', html: IC.chev(1), onclick: function () { shiftWeek(1); } }),
          monthLbl = h('span', { class: 'gc-month' }),
          h('span', { class: 'gc-view' }, '주')
        ]),
        headRow = h('div', { class: 'gc-head' }),
        allRow = h('div', { class: 'gc-all' }),
        scroller = h('div', { class: 'gc-scroll' }, [
          h('div', { class: 'gc-body', style: 'height:' + (HOUR1 - HOUR0) * ROW + 'px' }, [
            h('div', { class: 'gc-times' }, range(HOUR0 + 1, HOUR1).map(function (hr) {
              return h('span', { style: 'top:' + (hr - HOUR0) * ROW + 'px' }, (hr < 12 ? '오전 ' : '오후 ') + (hr % 12 || 12) + '시');
            })),
            cols = h('div', { class: 'gc-cols' })
          ])
        ])
      ]);
      W.win(d, { id: 'cal', title: 'Google Calendar', icon: IC.cal, theme: 'light', x: '51%', y: '5%', w: '46%', h: '62%', cls: 'jb-cal', body: gc });

      function range(a, b) { var r = []; for (var i = a; i < b; i++) r.push(i); return r; }
      /* 넓으면 일~토 주간 보기, 좁으면(모바일) 구글 캘린더 앱처럼 3일 보기 */
      var nDays = 7;
      function viewDays() { return d.el.classList.contains('compact') ? 3 : 7; }
      function shiftWeek(dir) { weekStart.setDate(weekStart.getDate() + dir * nDays); renderCal(); }
      function setWeek(dt) {
        nDays = viewDays();
        weekStart = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() - (nDays === 7 ? dt.getDay() : 0));
        renderCal();
      }
      function inWeek(e) { var diff = Math.round((e.date - weekStart) / 864e5); return diff >= 0 && diff < nDays ? diff : -1; }
      function scrollToHour(hr, smooth) { scroller.scrollTo({ top: Math.max(0, (hr - HOUR0) * ROW - 12), behavior: smooth && !W.reduce ? 'smooth' : 'auto' }); }

      function renderCal() {
        gc.style.setProperty('--gc-n', nDays);
        var end = new Date(weekStart); end.setDate(end.getDate() + nDays - 1);
        monthLbl.textContent = weekStart.getFullYear() + '년 ' + (weekStart.getMonth() + 1) + '월' +
          (end.getMonth() !== weekStart.getMonth() ? ' – ' + (end.getMonth() + 1) + '월' : '');
        headRow.innerHTML = ''; allRow.innerHTML = ''; cols.innerHTML = '';
        headRow.appendChild(h('span', { class: 'gc-gmt' }, 'GMT+09'));
        allRow.appendChild(h('span', { class: 'gc-all-l' }, '할 일'));
        var colEls = [], allEls = [];
        for (var i = 0; i < nDays; i++) {
          var dt = new Date(weekStart); dt.setDate(dt.getDate() + i);
          var isToday = W.sameDay(dt, now);
          headRow.appendChild(h('div', { class: 'gc-day' + (isToday ? ' today' : '') }, [h('small', {}, W.DAY[dt.getDay()]), h('b', {}, String(dt.getDate()))]));
          allEls.push(allRow.appendChild(h('div', { class: 'gc-all-c' })));
          colEls.push(cols.appendChild(h('div', { class: 'gc-col' + (isToday ? ' today' : '') })));
        }
        events.forEach(function (e) {
          var i = inWeek(e); if (i < 0) return;
          var isNew = e === latest && e.fresh;
          if (e.todo) {
            allEls[i].appendChild(h('div', { class: 'gc-task' + (e.done ? ' done' : '') + (isNew ? ' is-new' : '') + (e === latest ? ' is-latest' : ''), title: e.title }, [h('i'), e.title]));
          } else {
            var top = Math.max(0, (e.hour + e.min / 60 - HOUR0) * ROW);
            colEls[i].appendChild(h('div', { class: 'gc-ev' + (isNew ? ' is-new' : '') + (e === latest ? ' is-latest' : ''), style: 'top:' + top + 'px;height:' + (ROW - 2) + 'px' }, [
              h('b', {}, e.title), h('span', {}, W.fmtTime(e.hour, e.min))
            ]));
          }
          e.fresh = false;
        });
        var ti = inWeek({ date: d0 }), mins = now.getHours() * 60 + now.getMinutes();
        if (ti >= 0 && now.getHours() >= HOUR0) colEls[ti].appendChild(nowLine = h('div', { class: 'gc-now', style: 'top:' + (mins / 60 - HOUR0) * ROW + 'px' }));
      }

      /* ---------- 바탕화면 위젯 + 제비 ---------- */
      var wTodo, wDue, mutter, fortunePanel = null, fortuneBtn;
      var widget = h('div', { class: 'jb-widget', 'data-mobile-order': '3' }, [
        h('button', { type: 'button', class: 'jb-bird', 'aria-label': '제비 쓰다듬기', onclick: function () { say(W.pick(MUTTER)); W.sound.chirp(); } },
          h('img', { src: 'assets/jebi.png', alt: '' })),
        mutter = h('div', { class: 'jb-mutter', 'aria-live': 'polite' }),
        h('div', { class: 'jb-w-head' }, [h('b', {}, '오늘'), h('span', {}, W.fmtDate(now))]),
        wTodo = h('ul', { class: 'jb-w-todo' }),
        wDue = h('div', { class: 'jb-w-due' }),
        fortuneBtn = h('button', { type: 'button', class: 'jb-fortune-btn', onclick: function () { toggleFortune(); } }, '운세 쪽지')
      ]);
      d.area.appendChild(widget);

      function renderWidget() {
        var todos = events.filter(function (e) { return e.todo; }).sort(function (a, b) { return a.date - b.date; });
        wTodo.innerHTML = '';
        todos.slice(0, 3).forEach(function (e) {
          var id = 'jbt' + events.indexOf(e);
          wTodo.appendChild(h('li', { class: e.done ? 'done' : '' }, [
            h('input', { type: 'checkbox', id: id, checked: e.done || false, onchange: function () { e.done = this.checked; renderWidget(); renderCal(); } }),
            h('label', { for: id }, e.title)
          ]));
        });
        var open = todos.filter(function (e) { return !e.done && e.date >= d0; });
        var due = open.filter(function (e) { return e.date > d0; })[0] || open[0];
        wDue.innerHTML = '';
        if (due) {
          var n = Math.round((due.date - d0) / 864e5);
          wDue.appendChild(h('span', { class: 'dd' }, n === 0 ? 'D-DAY' : 'D-' + n));
          wDue.appendChild(document.createTextNode('마감 · ' + due.title));
        } else wDue.textContent = '다가오는 마감이 없습니다';
      }
      function say(s) {
        mutter.textContent = s; mutter.classList.remove('on'); void mutter.offsetWidth; mutter.classList.add('on');
        T.t(function () { mutter.classList.remove('on'); }, 3200);
      }
      function toggleFortune() {
        if (fortunePanel) { fortunePanel.remove(); fortunePanel = null; widget.classList.remove('open'); return; }
        var picks = FORTUNE.slice().sort(function () { return Math.random() - .5; }).slice(0, 4);
        fortunePanel = h('div', { class: 'jb-fortune', role: 'dialog', 'aria-label': '오늘의 운세 쪽지' }, [
          h('span', { class: 'jb-tape', 'aria-hidden': 'true' }),
          h('div', { class: 'jb-f-head' }, [h('span', { class: 'jb-f-seal' }, '운'), h('b', {}, '오늘의 운세 쪽지'),
            h('button', { type: 'button', class: 'jb-f-x', 'aria-label': '쪽지 닫기', onclick: toggleFortune }, '×')]),
          h('dl', {}, picks.map(function (p) { return [h('dt', {}, p[0]), h('dd', {}, p[1])]; }).reduce(function (a, b) { return a.concat(b); }, [])),
          h('div', { class: 'jb-f-lucky' }, [h('span', {}, [h('i', { class: 'dot' }), '행운의 색 ' + W.pick(COLORS)]), h('span', {}, '행운의 숫자 ' + (1 + Math.floor(Math.random() * 9)))]),
          h('div', { class: 'jb-f-word' }, [h('small', {}, '오늘의 한마디'), h('p', {}, W.pick(WORDS))])
        ]);
        widget.appendChild(fortunePanel); widget.classList.add('open');
        if (d.el.classList.contains('compact')) T.t(function () { fortunePanel && fortunePanel.scrollIntoView({ block: 'nearest', behavior: W.reduce ? 'auto' : 'smooth' }); }, 80);
        say('오늘 쪽지 뽑았어요.');
      }

      /* ---------- 디스코드 메시지 ---------- */
      function stamp() { var t = new Date(); return '오늘 ' + W.fmtTime(t.getHours(), t.getMinutes()); }
      var lastWho = null;
      function msg(who, content) {
        var me = who === 'me', grouped = lastWho === who;
        lastWho = who;
        var m = h('div', { class: 'jb-m' + (grouped ? ' grouped' : '') }, [
          grouped ? null : (me ? h('span', { class: 'jb-av me', 'aria-hidden': 'true' }, '나') : h('img', { class: 'jb-av', src: 'assets/jebi.png', alt: '' })),
          h('div', { class: 'jb-m-c' }, [
            grouped ? null : h('div', { class: 'jb-m-h' }, [h('b', {}, me ? '나' : '제비서'), me ? null : h('span', { class: 'jb-app' }, 'APP'), h('time', {}, stamp())]),
            content
          ])
        ]);
        log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
      }
      function text(s) { return h('p', { class: 'jb-m-t' }, s); }
      function embed(color, title, rows, foot) {
        return h('div', { class: 'jb-embed', style: 'border-left-color:' + color }, [
          h('b', { class: 'jb-e-t' }, title),
          rows.length ? h('div', { class: 'jb-e-rows' }, rows.map(function (r) { return h('div', { class: 'jb-e-row' }, [h('span', {}, r[0]), h('p', {}, r[1])]); })) : null,
          foot ? h('small', { class: 'jb-e-f' }, foot) : null
        ]);
      }
      function typing(on) { typingRow.innerHTML = on ? '<i></i><i></i><i></i><span><b>제비서</b> 님이 입력하고 있어요</span>' : ''; }

      function briefing() {
        var tm = day(1);
        var list = events.filter(function (e) { return W.sameDay(e.date, tm); })
          .sort(function (a, b) { return (a.hour == null ? -1 : a.hour * 60 + a.min) - (b.hour == null ? -1 : b.hour * 60 + b.min); });
        reply(function () {
          msg('bot', embed('#5865F2', '내일 브리핑 · ' + W.fmtDate(tm),
            list.length ? list.map(function (e) { return [e.todo ? '할 일' : W.fmtTime(e.hour, e.min), e.title]; }) : [['', '내일은 비어 있습니다.']],
            '매일 밤 이 시간에 보내는 브리핑을 미리 받았습니다'));
        });
      }
      function reply(fn) { typing(true); T.t(function () { typing(false); fn(); }, 700); }

      function send(raw) {
        var s = (raw || '').trim(); if (!s) return;
        input.value = ''; msg('me', text(s)); W.sound.pop();
        if (/브리핑|내일\s*일정\s*(알려|뭐|보여)|뭐\s*있/.test(s)) return briefing();
        reply(function () {
          if (/운세|쪽지/.test(s)) { msg('bot', text('바탕화면 위젯에 오늘의 운세 쪽지를 펼쳐 두었습니다.')); if (!fortunePanel) toggleFortune(); return; }
          if (/(취소|지워|삭제)/.test(s)) {
            var mine = events.filter(function (e) { return e.mine; }).pop();
            if (!mine) { msg('bot', text('지울 일정이 없습니다. 방금 넣은 일정만 지울 수 있어요.')); return; }
            events = events.filter(function (e) { return e !== mine; }); renderCal(); renderWidget();
            msg('bot', embed('#949BA4', '일정을 지웠습니다', [['제목', mine.title]])); return;
          }
          var p = parse(s, new Date());
          if (!p) {
            msg('bot', text('언제인지 알아듣지 못했습니다. "내일 3시", "금요일까지", "12월 10일 저녁 7시"처럼 날짜나 시간을 같이 써 주세요.'));
            return;
          }
          p.mine = true; p.fresh = true; latest = p; add(p);
          setWeek(p.date); renderWidget();
          if (!p.todo) scrollToHour(Math.max(HOUR0, p.hour - 1), true);
          msg('bot', embed('#1A73E8', p.todo ? '할 일로 넣었습니다' : '캘린더에 넣었습니다', [
            ['제목', p.title], [p.todo ? '마감' : '날짜', W.fmtDate(p.date) + (p.todo ? '까지' : ' ' + W.fmtTime(p.hour, p.min))]
          ], '틀렸으면 "취소"라고 보내 주세요'));
          W.sound.ding();
          onAdd.slice().forEach(function (f) { f(p); });
        });
      }

      /* ---------- 시작 상태 ---------- */
      setWeek(d0); renderWidget();
      scrollToHour(9);
      msg('bot', text('안녕하세요, 제비서입니다. 일정이나 할 일을 편하게 써 주시면 구글 캘린더에 넣어 드립니다.'));
      log.lastChild.querySelector('.jb-m-c').appendChild(text('아래 예시를 눌러도 되고, "모레 2시 치과"처럼 직접 써도 됩니다.'));

      /* 튜토리얼 (DESIGN 4.1) */
      function waitAdd(next) { var f = function () { T.t(next, 60); }; onAdd.push(f); return function () { onAdd.splice(onAdd.indexOf(f), 1); }; }
      T.t(function () {
        coach = W.coach(root, [
          { target: '[data-win=discord] .jb-chip', text: '예시 문장을 눌러 제비서에게 보내 보세요', placement: 'top', until: waitAdd },
          { target: '[data-win=cal] .is-latest', text: '방금 말한 일정이 캘린더에 들어갔어요. 직접 써서 보내도 됩니다', placement: 'left',
            until: function (next) { var id = T.t(next, 2600), off = waitAdd(next); return function () { clearTimeout(id); off(); }; } },
          { target: '[data-win=discord] .jb-brief', text: '밤마다 오는 다음 날 브리핑을 미리 받아 보세요', placement: 'bottom', until: 'click' },
          { target: '.jb-widget .jb-fortune-btn', text: '바탕화면 구석의 제비 위젯도 같은 캘린더를 봅니다. 쪽지를 열어 보세요', placement: 'left', until: 'click' }
        ], { key: 'jebi', intro: '체험판 · 디스코드에 말로 쓴 일정이 캘린더에 들어가는 과정을 따라가 봅니다', done: '이제 자유롭게 일정을 넣어 보세요' });
      }, 600);

      var idle = T.i(function () { if (!fortunePanel && Math.random() < .4) say(W.pick(MUTTER)); }, 16000);
      var onResize = function () {
        d.el.classList.toggle('jb-narrow', d.el.clientWidth < 1100);
        if (viewDays() !== nDays) setWeek(d0);
      };
      onResize(); window.addEventListener('resize', onResize); offs.push(function () { window.removeEventListener('resize', onResize); });

      return function () {
        T.clear(); clearInterval(idle);
        if (coach && coach.stop) coach.stop();
        offs.forEach(function (f) { f(); });
        if (d.destroy) d.destroy();
        onAdd = [];
      };
    }
  };
  W.order.push('jebi');
})();
