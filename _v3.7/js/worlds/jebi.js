/* 01 제비서 · 제비: 디스코드에 말로 쓴 일정 → 구글 캘린더, 그리고 바탕화면에 사는 새.
   새는 그림 파일이 아니라 위젯 저장소의 캔버스 코드다. js/worlds/jebi-bird.js(저장소 소스를 묶은 사본)가 W.jebiBird를 준다.
   글감은 docs/사이트/제비-비하인드.md(세민 원문, 실제 대화는 가린 것만). */
'use strict';
(function () {
  var h = W.h;

  /* ================= 새 묶음 불러오기 =================
     index.html에 jebi-bird.js 태그가 없어도 돌게, 없으면 이 파일 옆에서 직접 불러온다(file://에서도 된다). */
  var waiting = [];
  function whenBird(fn) { if (W.jebiBird) fn(W.jebiBird); else waiting.push(fn); }
  (function load() {
    if (W.jebiBird) return;
    var me = document.currentScript && document.currentScript.src;
    var src = me ? me.replace(/jebi\.js(\?.*)?$/, 'jebi-bird.js') : 'js/worlds/jebi-bird.js';
    if (document.querySelector('script[src$="jebi-bird.js"]')) return poll();
    var s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = poll;
    document.head.appendChild(s);
    function poll() {
      if (W.jebiBird) { var q = waiting; waiting = []; q.forEach(function (f) { try { f(W.jebiBird); } catch (e) { console.error(e); } }); }
      else setTimeout(poll, 60);
    }
  })();

  /* ================= 말 → 일정 (v1 파서 그대로) ================= */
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

  /* ================= 실제 대사 (제비-비하인드.md 6장, 위젯 로그 원문) ================= */
  var AI_MUTTER = [
    '입체 도안을 묵묵히 빚어가는 솜씨가 참 야무지디예',
    '반듯한 도안을 묵묵히 매만지는 모양새가 참 보기 좋더라꼬예',
    '다 함께 모일 시간이니까 자료들 단디 챙겨두이소',
    '밤이 깊어갈수록 날개가 나긋나긋하게 늘어지는구마예'
  ];
  /* 운세 쪽지: 2026.12.02 실제 쪽지에서 옮긴 줄만 넣는다(사주 근거 줄은 뺐다). 모양은 fortune-slip.ts가 그린다 */
  var FORTUNE_TEXT = '총운 ★★★★★ 대길\n행님, 오늘은 묘술 육합이라 마음이 척척 맞는데 일터에서는 살짝 눈치 볼 일이 생기니 슬기롭게 넘겨 보시데이.\n\n건강 몸이 움츠러드는 날, 따뜻하게 지내이소.';
  /* 제비 일기 (swallow-diary.json 발췌) */
  var DIARY = [
    ['2026', '10월 5일', '할 일을 다섯 개나 끝냈데이. 행님 어깨가 한 뼘 넓어 보였심더'],
    ['2026', '10월 28일', '발표 자료 이름이 진짜최종에서 또 바뀌는 꼴이 어찌나 우습던지 콧등이 간질거렸어예. … 내 눈에는 그저 코미디 같았십니더.'],
    ['2026', '11월 10일', '끝낸 일 칸에 이불빨기가 올라 있는 걸 보고 나는 괜히 웃음이 났심더. 큰일들 사이에 이불이 슬쩍 끼어 있는 게 귀엽더라꼬예.'],
    ['2026', '11월 11일', '안 내기로 한 일까지 끝낸 일 칸에 올라와 있는 걸 보고 … 하는 것만큼 접는 것도 일이라는 걸 그 칸이 슬쩍 알려 주는 것 같았어예. … 날개를 한 번 퍼덕이며 속으로 박수를 쳤심더.'],
    ['2026', '11월 13일', '일정 칸 맨 위에 오후 다섯 시 마감이라는 붉은 글씨가 떡하니 앉아 있었거든예. 그런데 행님은 그 앞에서 허둥대기는커녕 … 차분히 열어 두고 계셨네예. 나는 그 모습이 뜻밖에 든든해서 날개를 접고 얌전히 구경했어예.']
  ];
  /* 날짜 바꿔 보기: 소품 조건은 저장소 accessory/items/*.ts의 when 그대로 돈다. 여기는 날짜와 날씨만 준다 */
  var SCENES = [
    { id: 'today', label: '오늘', scene: {}, note: '오늘 날짜와 맑은 날씨' },
    { id: 'halloween', label: '핼러윈', scene: { month: 10, date: 31 }, note: '10월 29~31일 호박 모자' },
    { id: 'pepero', label: '빼빼로데이', scene: { month: 11, date: 11 }, note: '11월 11일 빼빼로 (작으면 담배로 읽혀서 내년에 고침)' },
    { id: 'suneung', label: '수능날', scene: { month: 11, date: 19 }, note: '2026.11.19 합격 도장 찍힌 찹쌀떡' },
    { id: 'dongji', label: '동지', scene: { month: 12, date: 22 }, note: '12월 22일 팥죽' },
    { id: 'xmas', label: '크리스마스', scene: { month: 12, date: 24 }, note: '12월 23~25일 산타 모자' },
    { id: 'rain', label: '비', scene: { weather: 'rain' }, note: '비 오는 날 우산' },
    { id: 'snow', label: '눈', scene: { weather: 'snow' }, note: '머리에 눈이 쌓이고 목도리, 첫눈을 물려다 놓침' },
    { id: 'hot', label: '더위', scene: { temp: 32 }, note: '체감 30도 넘으면 부채와 땀방울' }
  ];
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
  function ico(d) { return '<svg class="ico" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
  var ACT_IC = {
    feed: ico('<path d="M4 8.2C4 5.6 6.2 3.8 9 3.8s5 1.8 5 4.4"/><path d="M3.6 8.2h10.8"/><path d="M4.6 8.2c.3 3.6 2 6 4.4 6s4.1-2.4 4.4-6"/><path d="M9 3.8V2.2"/>'),
    pet: ico('<path d="M6 9.5V4.2a1.2 1.2 0 0 1 2.4 0V8"/><path d="M8.4 7.6V3.4a1.2 1.2 0 0 1 2.4 0V8"/><path d="M10.8 7.8V4.4a1.2 1.2 0 0 1 2.4 0v5.4c0 3-2 5-4.6 5-2 0-3.2-1-4.3-2.6L2.6 9.6a1.1 1.1 0 0 1 1.7-1.4L6 9.6"/>'),
    dance: ico('<path d="M7 13.6V4.4l7-1.6v9"/><circle cx="5.2" cy="13.6" r="1.8"/><circle cx="12.2" cy="11.8" r="1.8"/>'),
    fortune: ico('<path d="M4 2.8h10v12.4l-2-1.2-2 1.2-2-1.2-2 1.2-2-1.2z"/><path d="M6.6 6.4h4.8M6.6 9.2h3.2"/>'),
    diary: ico('<path d="M3.4 3.4c1.8-.9 3.8-.9 5.6.4v11c-1.8-1.3-3.8-1.3-5.6-.4z"/><path d="M14.6 3.4c-1.8-.9-3.8-.9-5.6.4v11c1.8-1.3 3.8-1.3 5.6-.4z"/>')
  };

  /* ================= 일기장 (diary-book.ts의 양장 일기장 모양) ================= */
  function diaryBook(onClose) {
    var i = DIARY.length - 1, md, yr, entry, no, prev, next;
    function show() {
      var e = DIARY[i]; yr.textContent = e[0]; md.textContent = e[1]; entry.textContent = e[2]; no.textContent = (i + 1) + ' / ' + DIARY.length;
      prev.disabled = i === 0; next.disabled = i === DIARY.length - 1;
    }
    var el = h('div', { class: 'jebi-diary', role: 'group', 'aria-label': '제비 일기' }, h('div', { class: 'cover' }, [
      h('div', { class: 'spine', 'aria-hidden': 'true' }),
      h('div', { class: 'pg' }, [
        h('span', { class: 'ribbon', 'aria-hidden': 'true' }),
        onClose ? h('button', { type: 'button', class: 'x', 'aria-label': '일기장 닫기', onclick: onClose }, '×') : null,
        h('div', { class: 'date' }, [md = h('div', { class: 'md' }), yr = h('div', { class: 'yr' })]),
        h('div', { class: 'sep' }),
        entry = h('div', { class: 'entry' }),
        h('div', { class: 'foot' }, [
          prev = h('button', { type: 'button', class: 'nav', onclick: function () { i--; show(); } }, '← 앞'),
          no = h('span', { class: 'no' }),
          next = h('button', { type: 'button', class: 'nav', onclick: function () { i++; show(); } }, '뒤 →')
        ])
      ]),
      h('div', { class: 'edge', 'aria-hidden': 'true' })
    ]));
    show();
    return el;
  }
  function slipEl(onClose) {
    var wrap = h('div', { class: 'jb-slipwrap' });
    whenBird(function (B) {
      var s = B.fortuneSlip('오늘의 운세 쪽지', FORTUNE_TEXT);
      if (onClose) s.appendChild(h('button', { type: 'button', class: 'x', 'aria-label': '쪽지 닫기', onclick: onClose }, '×'));
      wrap.appendChild(s);
      wrap.appendChild(h('p', { class: 'jb-slip-src' }, '2026.12.02 실제 쪽지에서 옮긴 줄만, 사주 근거 줄은 뺐습니다'));
    });
    return wrap;
  }

  /* ================= 새 무대: 캔버스 + 놀기 단추 =================
     host 안에 캔버스를 깔고 W.jebiBird 새 한 마리를 산다. 반환하는 api로 밥·춤·쓰다듬기·날짜를 바꾼다. */
  function makeStage(T, host, o) {
    o = o || {};
    var cv = h('canvas', { class: 'jb-cv', role: 'img', 'aria-label': o.label || '제비. 누르면 반응하고, 누른 채 문지르면 쓰다듬어집니다' });
    var live = h('p', { class: 'sr-only', 'aria-live': 'polite' });
    host.appendChild(cv); host.appendChild(live);
    var bird = null, dead = false, listeners = [], queued = [], lastX = 0.5, lib = null, k0 = 1;
    function emit(n) { listeners.slice().forEach(function (f) { f(n); }); }
    function start(B) {
      if (dead || bird) return;
      if (!cv.clientHeight) { T.t(function () { start(B); }, 120); return; }
      lib = B; k0 = o.scale ? o.scale(cv) : Math.max(1, Math.min(2.6, cv.clientHeight / 130));
      bird = B.create(cv, {
        scale: k0,
        t: o.t, facing: o.facing, walk: o.walk, rare: o.rare, chatter: o.chatter, blush: o.blush, floorFrac: o.floorFrac, look: true,
        onSay: function (t) { live.textContent = t; }, onEvent: emit
      });
      if (o.scene) bird.setScene(o.scene);
      queued.forEach(function (f) { f(bird); }); queued = [];
      if (o.ready) o.ready(bird);
    }
    whenBird(start);
    function use(f) { if (bird) f(bird); else queued.push(f); }
    /* 칸 크기가 크게 바뀌면(케이스 펼치기·창 크기) 새 크기를 다시 정한다: 위젯 코드는 크기를 만들 때만 받으므로 새로 산다 */
    var ro = window.ResizeObserver ? new ResizeObserver(function () {
      if (!bird) return;
      if (o.scale && cv.clientHeight && Math.abs(o.scale(cv) - k0) > k0 * 0.15) { bird.destroy(); bird = null; start(lib); return; }
      bird.resize();
    }) : null;
    if (ro) ro.observe(cv);
    host._jb = function () { return bird; };   // 검사용: 새 상태와 위치
    /* 빈 곳을 누르면 그 자리에 간식이 떨어지고 새가 가서 먹는다(FB21). 새 몸통 누르기·문지르기는 위젯 코드가 받는다 */
    if (o.clickFeed) {
      var down = null;
      cv.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; });
      cv.addEventListener('click', function (e) {
        if (!bird || !down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 || bird.hit(e) || bird.held() || bird.justDropped()) return;
        var r = cv.getBoundingClientRect(), m = Math.min(0.32, Math.max(0.12, 60 / bird.pos().w));
        bird.feed(Math.min(1 - m, Math.max(m, (e.clientX - r.left) / r.width))); emit('feed');
      });
    }
    /* 놀이 창: 빈 곳을 누르면 그 자리로 간다. 220px 안이면 걸어서, 더 멀면 날아서(V33 3.1). 누른 자리에 물결 하나 */
    if (o.clickMove) {
      var dn = null, hov = null;
      /* 바탕화면 물건(폴더·시계·카드·쪽지)은 캔버스 아래에 깔린다: 새가 그 앞을 지나간다. 누르기·호버는 아래 물건에 넘긴다 */
      var under = function (e) {
        var l = document.elementsFromPoint(e.clientX, e.clientY);
        for (var i = 0; i < l.length; i++) if (l[i] !== cv && host.contains(l[i])) return l[i].closest('button,input,label');
        return null;
      };
      cv.addEventListener('pointermove', function (e) {
        var u = bird && !bird.hit(e) ? under(e) : null, hv = u && u.closest('.jb-ico,.jb-memo-slip,li');
        if (hv !== hov) { if (hov) hov.classList.remove('hov'); hov = hv; if (hov) hov.classList.add('hov'); }
      });
      cv.addEventListener('pointerleave', function () { if (hov) hov.classList.remove('hov'); hov = null; });
      cv.addEventListener('pointerdown', function (e) { dn = { x: e.clientX, y: e.clientY }; });
      cv.addEventListener('click', function (e) {
        if (!bird || !dn || Math.hypot(e.clientX - dn.x, e.clientY - dn.y) > 6 || bird.hit(e) || bird.held() || bird.justDropped()) return;   // 새를 놓은 뒤 따라오는 click은 빈 곳 누르기가 아니다(53-9)
        var u = under(e); if (u) { u.click(); return; }
        var r = cv.getBoundingClientRect(), p = bird.pos(), k = p.s, m = Math.min(p.w * 0.3, 60);
        var x = Math.max(m, Math.min(p.w - m, (e.clientX - r.left) / k));
        var ping = h('i', { class: 'jb-ping', 'aria-hidden': 'true', style: 'left:' + (e.clientX - r.left) + 'px;top:' + (e.clientY - r.top) + 'px' });
        host.appendChild(ping); T.t(function () { ping.remove(); }, 800);
        var far = Math.abs(x - p.x) * k >= 220;
        if (far ? bird.visit(x, p.floor, true) : bird.walkTo(x)) emit(far ? 'fly' : 'walk');
      });
    }
    return {
      cv: cv, use: use, on: function (f) { listeners.push(f); },
      /* 간식은 매번 다른 자리에 떨어지고(양 끝은 새 몸 너비만큼 비워 옆에 선 새가 캔버스 밖으로 안 나가게), 새는 위젯 코드 그대로 날아가 먹는다 */
      feed: function () {
        use(function (b) { var m = Math.min(0.32, Math.max(0.15, 85 / b.pos().w)), x; do { x = m + Math.random() * (1 - 2 * m); } while (Math.abs(x - lastX) < 0.1); lastX = x; b.feed(x); });
        emit('feed');
      },
      dance: function (ms) { use(function (b) { b.dance(ms || 9000); }); emit('dance'); },
      pet: function () { use(function (b) { b.pet(2600); }); emit('pet'); },
      poke: function () { use(function (b) { b.poke(); }); emit('poke'); },
      say: function (t, k, ms) { use(function (b) { b.say(t, k, ms); }); },
      scene: function (s) { use(function (b) { b.setScene(s); }); },
      destroy: function () { dead = true; if (ro) ro.disconnect(); if (bird) bird.destroy(); }
    };
  }

  function actBtn(kind, label, fn) {
    return h('button', { type: 'button', class: 'jb-act jb-act-' + kind, onclick: fn, html: ACT_IC[kind] + '<span>' + label + '</span>' });
  }
  function sceneRow(onPick, cls) {
    var note = h('span', { class: 'jb-sc-note' }, SCENES[0].note);
    var row = h('div', { class: 'jb-scenes ' + (cls || ''), role: 'group', 'aria-label': '날짜 바꿔 보기' }, [h('span', { class: 'jb-sc-l' }, '날짜 바꿔 보기')].concat(SCENES.map(function (s, i) {
      return h('button', { type: 'button', class: 'jb-sc' + (i ? '' : ' on'), 'aria-pressed': i ? 'false' : 'true', 'data-sc': s.id, onclick: function () {
        [].forEach.call(row.querySelectorAll('.jb-sc'), function (b) { b.classList.toggle('on', b === this); b.setAttribute('aria-pressed', b === this ? 'true' : 'false'); }, this);
        note.textContent = s.note; onPick(s);
      } }, s.label);
    })).concat([note]));
    return row;
  }

  /* ================= 케이스 스터디 조각 ================= */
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
  var VIZ_FLOW = viz('jb-viz-flow', '디스코드에 쓴 말을 제비서가 알아듣고 구글 캘린더에 넣으면, 캘린더에서 밤 브리핑과 바탕화면 위젯으로 이어지는 흐름',
    '<path id="jb-flow-path" d="M150 112 H214 M364 112 H428 M578 112 H600 V48 H612"' + LN + ' data-draw/>' +
    '<path d="M600 112 V180 H612"' + LN + ' data-draw/>' +
    '<path d="M206 108 l8 4 -8 4 M420 108 l8 4 -8 4 M604 44 l8 4 -8 4 M604 176 l8 4 -8 4"' + LN + '/>' +
    node(0, 84, 150, '디스코드', '말로 쓴 메시지') + node(214, 84, 150, '제비서', '날짜·시간 알아듣기') +
    node(428, 84, 150, '구글 캘린더', '일정 / 할 일') + node(612, 20, 148, '밤 브리핑', '밤마다 다음 날') +
    node(612, 152, 148, '바탕화면 새', '할 일 · 마감 · 쪽지') +
    '<circle r="4" fill="var(--signal)" data-orbit data-orbit-path="jb-flow-path" cx="150" cy="112"/>', '0 0 760 236',
    '<path id="jb-flow-path-m" d="M170 48 V74 M170 122 V148 M170 196 V212 H80 V228"' + LN + ' data-draw/>' +
    '<path d="M170 212 H260 V228"' + LN + ' data-draw/>' +
    '<path d="M166 66 l4 8 4 -8 M166 140 l4 8 4 -8 M76 220 l4 8 4 -8 M256 220 l4 8 4 -8"' + LN + '/>' +
    node(70, 0, 200, '디스코드', '말로 쓴 메시지', 48) + node(70, 74, 200, '제비서', '날짜·시간 알아듣기', 48) +
    node(70, 148, 200, '구글 캘린더', '일정 / 할 일', 48) + node(0, 228, 160, '밤 브리핑', '밤마다 다음 날', 48) +
    node(180, 228, 160, '바탕화면 새', '할 일 · 마감 · 쪽지', 48) +
    '<circle r="4" fill="var(--signal)" data-orbit data-orbit-path="jb-flow-path-m" cx="170" cy="48"/>', '0 0 340 277');

  /* 놀이 창(V33 3.1): 밝은 바탕화면이 담긴 맥 플로팅 창. 창 밖 장난감 둘(링, 돔)은 3d-final 세트 */
  function toy(n, w, hh) { return '<img class="jb-toy jb-toy-' + n + '" src="assets/3d-final/' + n + '.webp" alt="" aria-hidden="true" width="' + w + '" height="' + hh + '" loading="lazy" decoding="async">'; }
  var VIZ_LAB = '<figure class="jb-lab jb-mac">' +
    '<div class="jb-mac-stage"><div class="jb-mac-anchor">' + toy('ring', 392, 411) + toy('dome', 363, 244) +
    '<div class="jb-macwin">' +
      '<div class="jb-mac-bar"><span class="jb-tl">' +
        '<button type="button" class="jb-r" aria-label="창 닫기 (제비가 말립니다)"></button>' +
        '<button type="button" class="jb-y" aria-label="창 내리기"></button>' +
        '<button type="button" class="jb-g" aria-label="창 크게 보기" aria-pressed="false"></button></span>' +
        '<span class="jb-mac-t">제비 · 바탕화면</span></div>' +
      '<div class="jb-lab-stage jb-mac-desk" data-jb-live="lab"></div>' +
    '</div></div></div>' +
    '<div class="jb-swatch" aria-label="새의 색"><span style="--c:#3b322b">선 #3B322B</span><span style="--c:#f8f5ef">몸 #F8F5EF</span><span style="--c:#f5b273">부리·발 #F5B273</span></div>' +
    '<figcaption><span>실제 위젯의 그림·동작 코드로 그린 새입니다. 새를 집어 들어 옮기거나 던져 보고, 머리는 문질러 보세요. 빈 곳을 누르면 그리로 갑니다</span></figcaption></figure>';

  /* 동작 디렉션: 제비-비하인드.md 1-부록 '표정·모션'·'캐릭터' 원문(날짜는 기록 기준), 고친 기록은 1장 (b) */
  var DIRECT = [
    { mv: 'dance', label: '노래 틀기', date: '2026.09.10', q: '비트타는게 약간 위아래로 까딱까딱 느낌이었음 좋겠어 좀 쫀득하게 까딱.',
      fix: '다음 날(09.11) 완성본을 보고 "박자 너무 잘탄다 너무 귀여워!!"' },
    { mv: 'fly', label: '날기', date: '2026.09.11', q: '날때 발이 약간 진행방향 반대쪽으로 떨어지며 펴지게. 투명 발목이 있다고 생각해야함.',
      fix: '따로 한 번 더: "아래로 내려가면서 날 때 날갯짓을 안 하니 부자연스럽다"' },
    { mv: 'loaf', label: '식빵 자세', date: '2026.09.10', q: '식빵될때 머리는 너무 눌리지 않았으면 한다 다만 아래로 내리는 방식으로 부피 줄이기. 몸은 찌부돼도 됨.',
      fix: '09.09 "마우스 비켜주는 배려" → 09.10 이 규칙 → 09.11 움직임 전체를 고칠 때도 식빵은 그대로 → 11.01 잘 때는 60~70%만' },
    { mv: 'feed', label: '간식 먹기', date: '2026.10.04', q: '그냥 이런 모든 규칙적이고 프로그램적인 움직임이 사실 마음에 안들어 실제 새같은 느낌을 원해.',
      fix: '09.15 부리가 까매짐 → 09.22 벌릴 때만 키움 → 09.28 부리 벌리는 곳 14군데를 빼고 몸짓으로 → 10.04 먹으러 가는 길' }
  ];
  var DIRECT_LIST = '<ol class="jb-dir">' + DIRECT.map(function (d) {
    return '<li><time>' + d.date + '</time><blockquote>' + W.esc(d.q) + '</blockquote><p>' + W.esc(d.fix) + '</p>' +
      '<button type="button" class="jb-dir-play" data-mv="' + d.mv + '">▶ ' + d.label + ' 보기</button></li>';
  }).join('') + '</ol>';
  var VIZ_DIRECT = '<figure class="jb-lab jb-direct">' +
    '<div class="jb-lab-stage" data-jb-live="direct"></div>' +
    '<figcaption><span>왼쪽 동작을 누르면 위젯 코드 그대로 재생합니다</span><span>식빵은 새 위에 커서를 올려도 됩니다</span></figcaption></figure>';

  var VIZ_BIRDLOG = '<ol class="jb-steps">' +
    '<li><span class="mono">09.10</span><b>타원 몇 개</b><p>첫 설계는 "도형 먼저, 나중에 픽셀 아트"였습니다.</p></li>' +
    '<li><span class="mono">09.10</span><b>정면 땅콩 실루엣</b><p>옆모습은 눈이 하나라 작게 보면 감정이 안 읽히고, 한 덩어리면 알이 됩니다. 머리와 몸을 살짝 가른 뱁새 모양으로 바꾸고 1.7배 키웠습니다.</p></li>' +
    '<li><span class="mono">09.11</span><b>색과 선</b><p>순백과 순흑을 피했고, 부리는 주황 두 개를 버리고 살구 #F5B273을 골랐습니다. 몸이 기울어도 선 굵기는 그대로 둡니다.</p></li>' +
    '<li><span class="mono">11.17</span><b>볼터치 8안</b><p>직접 그린 스케치를 주고 8안을 받아 "동글"로, 투명도 35%로 정했습니다.</p></li>' +
    '</ol>';

  var VIZ_PROPS = '<figure class="jb-lab jb-props">' +
    '<div class="jb-lab-stage" data-jb-live="props"></div>' +
    '<div class="jb-props-q" data-jb-props-q></div>' +
    '<figcaption><span>소품은 실제 위젯의 날짜 조건과 그림을 그대로 씁니다</span><span>날짜를 눌러 보세요</span></figcaption></figure>';
  /* 날짜별로 무엇이 바뀌었고 왜인지 한 문장씩 (대화 원문은 옮기지 않는다) */
  function pn(t) { return '<p class="jb-props-n">' + t + '</p>'; }
  var PROP_QUOTES = {
    today: pn('철 모자와 날씨 소품은 2026년 10월 4일에 시작했습니다. 평소에는 아무것도 걸치지 않습니다.'),
    halloween: pn('호박 모자는 제가 확인하기 전에 먼저 나왔습니다. 받아 보니 기분이 좋아서, 이 일이 깜짝 이벤트 요청 #179가 됐습니다.'),
    pepero: pn('빼빼로는 작게 보면 담배처럼 읽혀서 2027년 11월 전까지 다시 그리기로 했습니다.'),
    suneung: pn('수능 찹쌀떡은 무엇인지 알아보기 어려워 같은 날 네 번 다시 그렸고, "합격" 도장 찍힌 떡이 됐습니다.'),
    dongji: pn('이 일 뒤로 깜짝 소품은 벽, 천장, 식빵 자세까지 실제 크기로 한 번 더 검수합니다.'),
    xmas: pn('산타 모자는 12월 23일부터 25일까지 씁니다. 설과 추석 소품은 음력 달력으로 날짜를 셉니다.'),
    rain: pn('비를 맞고 몸을 털 때 강아지처럼 보여서, 더 작고 빠르게 부르르 떨도록 고쳐 달라고 했습니다.'),
    snow: pn('목도리가 목을 두르지 않고 안쪽으로 나 있어서 열두 자세 모두 다시 그렸습니다.'),
    hot: pn('체감 30도가 넘으면 부채와 땀방울, 3도 아래로 내려가면 목도리를 씁니다.')
  };

  var VIZ_PICKS = '<div class="jb-picks">' +
    '<table class="jb-tbl"><thead><tr><th>요청</th><th>받은 시안</th><th>고른 것</th></tr></thead><tbody>' +
    '<tr><td>패널 #147</td><td>9 + 부품 16 → 13 → 4 + 간식 3</td><td>4차례 만에 최종</td></tr>' +
    '<tr><td>앱 아이콘 #183</td><td>SVG 9개</td><td>E5 (이목구비를 아래로)</td></tr>' +
    '<tr><td>볼터치 #226</td><td>8</td><td>동글, 투명 35%</td></tr>' +
    '<tr><td>트레이 #234</td><td>6</td><td>A · D · E</td></tr>' +
    '<tr><td>혼잣말 #224</td><td>5</td><td>C + D</td></tr>' +
    '<tr><td>상세 창 #160</td><td>배치 3</td><td>B, 디자이너 추천과 다름</td></tr>' +
    '</tbody></table>' +
    '<div class="jb-mut"><p class="jb-mut-h">혼잣말 말풍선 #224, 최종</p>' +
    '<div class="jb-mut-row"><span class="m-sfx">(휘잉)</span><small>효과음은 글자만</small></div>' +
    '<div class="jb-mut-row"><span class="m-pill">여가 내 자리</span><small>보통 혼잣말은 테 없는 알약</small></div>' +
    '<div class="jb-mut-row"><span class="m-ai">반듯한 도안을 묵묵히 매만지는 모양새가 참 보기 좋더라꼬예</span><small>AI 혼잣말과 알림은 원래 말풍선</small></div></div>' +
    '</div>';

  var VIZ_VOICE = '<div class="jb-voice">' +
    '<figure class="jb-vc"><figcaption>운세 쪽지, 위젯 코드가 그린 실제 쪽지</figcaption><div class="jb-vc-slip" data-jb-live="slip"></div></figure>' +
    '<figure class="jb-vc"><figcaption>AI 혼잣말, 위젯 로그 원문</figcaption>' +
    '<p class="jb-bub">입체 도안을 묵묵히 빚어가는 솜씨가 참 야무지디예<small>2026.11.30 22:53</small></p>' +
    '<p class="jb-bub">벌써 두 시가 넘었으니 둥지 찾아 가야지예 행님<small>2026.12.02 04:33, 실제로는 4시 33분</small></p>' +
    '<p class="jb-bub bad">한참 동안 도구 창을 붙잡고 코드를 짜고 계시네예 행님아파트 다 지어간다이거지예~<small>말끝이 늘어지다 잘린 답. 이 뒤로 잘린 답은 앞쪽의 온전한 문장만 건집니다</small></p></figure>' +
    '<figure class="jb-vc"><figcaption>제비 일기 11월 27일과 28일, 파일 이름은 가림</figcaption>' +
    '<blockquote>한글 창에 <span class="jb-redact" title="가림" role="img" aria-label="가림">가림</span> 파일이 최종v2에서 최종v4로 넘어가는 걸 나는 책상 모서리에서 하나하나 봤어예. 최종이라 해 놓고 또 최종이 붙는 게 웃기면서도 안쓰러웠네예.</blockquote>' +
    '<blockquote>(다음 날) …최종v7이라고 붙어 있는 걸 보고 나는 속으로 웃음이 났어예.</blockquote></figure>' +
    '</div>';

  /* 바탕화면 벽지: 밝고 따뜻한 바탕(FB32, 케이스 놀이 창과 같은 결) */
  var WALL = 'radial-gradient(60% 55% at 78% 16%,rgba(255,251,244,.95),rgba(255,251,244,0) 70%),linear-gradient(160deg,#FBF3E6 0%,#F6E3CF 55%,#EFD5BC 100%)';

  /* ================= 홈 미리보기 (V3): 장면 넷, 카메라는 SHELL이 움직인다 ================= */
  var HOME =
    '<div class="home jebi"><div class="pv-cam">' +
      '<div class="pv-win pv-dm"><div class="pv-bar"><i></i>제비서 · Discord</div>' +
        '<div class="pv-log">' +
          '<div class="pv-msg old"><span class="pv-av me">나</span><p>10분뒤에 리마인드로 물마시라고 알려줘</p></div>' +
          '<div class="pv-msg old"><span class="pv-av bot"></span><p>알겠심더 행님! 딱 챙겨드리겠심더.</p></div>' +
          '<div class="pv-msg pv-sent"><span class="pv-av me">나</span><p>금요일까지 과제 제출</p></div>' +
          '<div class="pv-msg pv-ack"><span class="pv-av bot"></span><div class="pv-embed"><b>할 일에 넣었십니더</b><span>과제 제출 · 금요일까지</span></div></div>' +
        '</div>' +
        '<div class="pv-input"><span class="pv-ph">@제비서에게 메시지 보내기</span><span class="pv-type">금요일까지 과제 제출</span></div>' +
      '</div>' +
      '<div class="pv-win pv-cal"><div class="pv-bar light"><i></i>Google Calendar</div>' +
        '<div class="pv-days"><span>일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span>토</span></div>' +
        '<div class="pv-grid"><span class="pv-ev" style="left:28.6%;top:22%"></span><span class="pv-ev" style="left:57.1%;top:52%"></span><span class="pv-new">과제 제출</span></div>' +
      '</div>' +
      '<div class="pv-bird"><canvas class="pv-cv" data-jb-live="home" aria-hidden="true"></canvas></div>' +
    '</div>' +
    '<div class="pv-task" aria-hidden="true"><i></i><i></i><span class="clock"></span></div>' +
    '<span class="home-strip">01 · 제비서 · CLICK TO ENTER</span></div>';

  /* 홈 새: 미리보기 장면마다 말을 하거나 춤을 춘다 */
  var homeBird = null;

  /* ================= 놀이 창: 맥 플로팅 창 안의 밝은 바탕화면 (V33 3.1) =================
     바탕화면에는 폴더(제비 일기)와 시계 위젯, 아래에는 독. 새는 6–10초마다 걷거나, 폴더·시계 위로 날아가 앉았다 오거나, 통 뛴다.
     창은 살짝 기운 채 떠 있다가 커서 쪽으로 ±3° 기운다. 창 밖 장난감은 커서 반대로 밀리고 스크롤에 따라 돈다 */
  function macDesk(el, T) {
    var fig = el.closest('.jb-mac'), win = fig.querySelector('.jb-macwin'), stageBox = fig.querySelector('.jb-mac-stage');
    /* 혼잣말은 끈다: 새가 바탕화면 물건 앞을 지나가므로 캔버스 말풍선이 카드·시계 글자를 덮게 된다(글 겹침 금지). 혼잣말 원문은 아래 '목소리' 칸에 있다 */
    var st = makeStage(T, el, { t: 0.18, facing: 1, chatter: false, blush: false, floorFrac: 0.2, clickMove: true,
      label: '제비. 새를 끌어 옮기거나 던질 수 있고, 톡 누르거나 머리를 문지를 수 있습니다. 빈 곳을 누르면 그리로 걸어가거나 날아갑니다',
      scale: function (cv) { return Math.max(1, Math.min(2.4, cv.clientHeight / 180, cv.clientWidth / 300)); } });
    /* 53-9: 새를 들고 있는 동안 창 기울기를 멈춘다(손 밑에서 창이 돌면 새가 커서에서 미끄러진다). 놓은 뒤 8초는 스스로 돌아다니지 않는다 */
    st.on(function (n) { if (n === 'grab') fig.classList.add('jb-grab'); if (n === 'drop') fig.classList.remove('jb-grab'); if (n === 'grab' || n === 'land') userAt = Date.now(); });

    /* 바탕화면 물건 */
    var folderImg = h('img', { src: 'assets/jebi/folder-diary.svg', alt: '', width: 120, height: 96, decoding: 'async' });
    var folder = h('button', { type: 'button', class: 'jb-ico', onclick: function () { toggle('diary'); } }, [folderImg, h('span', {}, '제비 일기')]);
    var clockT, clockD, clock = h('div', { class: 'jb-clockw', 'aria-hidden': 'true' }, [clockT = h('b'), clockD = h('span')]);
    function tick() { var n = new Date(); clockT.textContent = W.fmtTime(n.getHours(), n.getMinutes()); clockD.textContent = W.fmtDate(n); }
    tick(); T.i(tick, 20000);

    /* 독: 아이콘 + 라벨, 누르면 통 튄다. 커서가 지나가면 맥처럼 부풀어 오른다 */
    function dk(kind, label, fn) {
      var b = h('button', { type: 'button', class: 'jb-dk jb-dk-' + kind, html: '<span class="jb-dk-i">' + ACT_IC[kind] + '</span><span class="jb-dk-l">' + label + '</span>' });
      b.addEventListener('click', function () { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); fn(); });
      return b;
    }
    var dock = h('div', { class: 'jb-dock', role: 'toolbar', 'aria-label': '제비와 놀기' }, [
      dk('feed', '밥', function () { st.feed(); }), dk('dance', '춤', function () { st.dance(8000); }), dk('pet', '쓰다듬기', function () { st.pet(); }),
      h('i', { class: 'jb-dk-sep', 'aria-hidden': 'true' }),
      dk('fortune', '운세', function () { toggle('fortune'); }), dk('diary', '일기', function () { toggle('diary'); })
    ]);
    var icons = [].slice.call(dock.querySelectorAll('.jb-dk'));
    if (W.fine && !W.reduce) {
      dock.addEventListener('pointermove', function (e) {
        icons.forEach(function (b) { var r = b.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2)); b.style.setProperty('--dk-s', (1 + 0.32 * Math.max(0, 1 - d / 120)).toFixed(3)); });
      });
      dock.addEventListener('pointerleave', function () { icons.forEach(function (b) { b.style.removeProperty('--dk-s'); }); });
    }
    el.appendChild(h('div', { class: 'jb-mac-glow', 'aria-hidden': 'true' }));

    /* 오른쪽 아래 소품(V34 B-33): 실제 위젯 패널(features/panel)의 '오늘' 카드 한 장 + 뒤에 꽂힌 운세 쪽지.
       할 일을 체크하면 새가 카드 위로 날아와 칭찬한다. 쪽지를 누르면 창 안에 쪽지가 펼쳐진다 */
    var n0 = new Date(), toFri = (12 - n0.getDay()) % 7 || 7;
    function memoLi(t, i) {
      var id = 'jbm-t' + i, li;
      li = h('li', {}, [h('input', { type: 'checkbox', id: id, onchange: function () {
        li.classList.toggle('done', this.checked);
        if (!this.checked) return;
        st.use(function (b) { var q = perches(b, true).filter(function (s) { return s.memo; })[0]; if (q && !sheet) b.visit(q.x, q.y); });
        T.t(function () { st.say(W.pick(['잘했십니더!', '하나 끝냈네예']), null, 2000); }, 450);
      } }), h('label', { for: id }, t)]);
      return li;
    }
    var memo = h('div', { class: 'jb-memo jebi-pn', role: 'group', 'aria-label': '제비 위젯 패널: 오늘 할 일' }, [
      h('div', { class: 'hd' }, [h('span', { class: 'hd-n' }, '오늘'), h('span', { class: 'hd-m' }, W.fmtDate(n0))]),
      h('div', { class: 'ro' }, [h('div', { class: 'rhw' }, [h('span', { class: 'sl' }, '할 일')]), h('ul', { class: 'jb-w-todo' }, [memoLi('레퍼런스 정리', 0), memoLi('과제 제출', 1)])]),
      h('div', { class: 'ro jb-memo-dd' }, [h('div', { class: 'rhw' }, [h('span', { class: 'sl' }, '디데이')]), h('ul', { class: 'jb-w-dd' }, [h('li', {}, [h('b', { class: 'dd' }, 'D-' + toFri), h('span', {}, '금요일까지 과제 제출')])])])
    ]);
    var slipTab = h('button', { type: 'button', class: 'jb-memo-slip', 'aria-label': '운세 쪽지 펼치기', onclick: function () { toggle('fortune'); },
      html: '<b>오늘의 운세</b><span>★★★★★ <em>대길</em></span>' });
    var memoWrap = h('div', { class: 'jb-memo-wrap' }, [slipTab, memo]);

    /* 안내: 새 옆에 붙어 다니는 말풍선(사이트 문장, 제비 말투 아님). 창을 한 번 누르면 사라진다 */
    var hint = h('p', { class: 'jb-tip', 'aria-hidden': 'true' }, '새를 집어 들어 옮겨 보세요');
    el.appendChild(folder); el.appendChild(clock); el.appendChild(memoWrap); el.appendChild(dock); el.appendChild(hint);
    el.addEventListener('pointerdown', function () { hint.classList.add('gone'); T.t(function () { hint.remove(); }, 500); }, { once: true });
    var tipRaf = 0;
    function placeTip() {
      tipRaf = 0;
      if (!hint.parentNode || !vis) return;
      var b = el._jb && el._jb();
      if (b) {
        /* 새 오른쪽 → 왼쪽 → 머리 위 → 발치 순서로 놓아 보고, 새 몸·카드·시계·폴더·쪽지·독과 덜 겹치는 자리를 고른다(글 겹침 금지) */
        var p = b.pos(), k = p.s, Wd = el.clientWidth, Hd = el.clientHeight, tw = hint.offsetWidth, th = hint.offsetHeight, R = el.getBoundingClientRect();
        var bx = p.x * k, by = p.y * k, cy = by - 34 * k - th / 2;
        var obs = [folder, clock, memo, slipTab, dock].map(function (o) { var q = o.getBoundingClientRect(); return [q.left - R.left, q.top - R.top, q.width, q.height]; })
          .filter(function (q) { return q[2] > 0; }).concat([[bx - 34 * k, by - 64 * k, 68 * k, 64 * k]]);
        var best = null;
        [[bx + 44 * k, cy, ''], [bx - 44 * k - tw, cy, 'flip'], [bx - tw / 2, by - 64 * k - th - 10, 'up'], [bx + 44 * k, by - th - 2, ''], [bx - 44 * k - tw, by - th - 2, 'flip']].forEach(function (c) {
          var x = Math.max(8, Math.min(Wd - tw - 8, c[0])), y = Math.max(8, Math.min(Hd - th - 8, c[1])), hit = 0;
          obs.forEach(function (q) { hit += Math.max(0, Math.min(x + tw, q[0] + q[2]) - Math.max(x, q[0])) * Math.max(0, Math.min(y + th, q[1] + q[3]) - Math.max(y, q[1])); });
          if (!best || hit < best.hit - 1) best = { x: x, y: y, c: c[2], hit: hit };
        });
        hint.style.transform = 'translate(' + best.x.toFixed(1) + 'px,' + best.y.toFixed(1) + 'px)';
        hint.className = 'jb-tip' + (best.hit ? '' : ' on') + (best.c ? ' ' + best.c : '');   // 어디에 놓아도 겹치면 잠깐 숨는다
      }
      tipRaf = requestAnimationFrame(placeTip);
    }

    /* 쪽지·일기는 창 안 시트로 */
    var sheet = null, sheetKind = '';
    function closeSheet() {
      if (!sheet) return;
      sheet.remove(); sheet = null; sheetKind = '';
      icons.forEach(function (b) { b.classList.remove('on'); b.removeAttribute('aria-pressed'); });
    }
    function toggle(kind) {
      var was = sheetKind; closeSheet();
      if (was === kind) return;
      sheet = h('div', { class: 'jb-sheet jb-sheet-' + kind }, kind === 'fortune' ? slipEl(closeSheet) : diaryBook(closeSheet));
      el.appendChild(sheet); sheetKind = kind;
      var b = dock.querySelector('.jb-dk-' + kind); b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
      /* 새가 시트 옆 바닥으로 와서(가리지 않게) 말한다 */
      st.use(function (b) {
        var p = b.pos(), k = p.s, r = st.cv.getBoundingClientRect(), q = sheet.getBoundingClientRect();
        var L = (q.left - r.left) / k - 70, R = (q.right - r.left) / k + 70, m = Math.min(p.w * 0.3, 60);
        if (p.x > L - 60 && p.x < R + 60) {
          var x = L > m ? L : R < p.w - m ? R : null;
          if (x != null) { if (Math.abs(x - p.x) * k < 220) b.walkTo(x); else b.visit(x, p.floor, true); }
        }
      });
      /* 새 말풍선은 캔버스에 그려져 시트에 가려 잘리므로, 시트가 열릴 때는 말하지 않는다(글 겹침 금지) */
    }

    /* 신호등: 빨강은 창이 도리질하고 새가 말린다, 노랑은 내려갔다 올라온다, 초록은 창을 크게 */
    var bar = fig.querySelector('.jb-tl');
    function bump(cls, ms) { win.classList.remove(cls); void win.offsetWidth; win.classList.add(cls); T.t(function () { win.classList.remove(cls); }, ms); }
    bar.querySelector(".jb-r").addEventListener('click', function () { bump('jb-shake', 520); st.say(W.pick(['문 닫지 마이소', '어데 가십니꺼', '여가 내 자리']), 'pill', 1800); });
    bar.querySelector(".jb-y").addEventListener('click', function () { bump('jb-dip', 900); st.say('(휘잉)', 'sfx', 1200); });
    bar.querySelector(".jb-g").addEventListener('click', function () {
      var on = fig.classList.toggle('jb-zoomed'); this.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    /* 돌아다니기 */
    /* 처음 두 번은 정해 둔다: 먼 쪽 물건 위로 날아가 앉았다 오기, 그다음 위를 가로질러 반대편 바닥으로. 그 뒤로는 무작위.
       사용자가 창을 누르면 8초 동안은 스스로 돌아다니지 않는다 */
    var vis = false, began = false, plan = ['perch', 'across'], userAt = 0;
    el.addEventListener('pointerdown', function () { userAt = Date.now(); });
    /* 안내 말풍선이 떠 있는 동안은 새가 4초쯤 제자리에서 기다렸다가 돌아다닌다 */
    function begin() { if (began) return; began = true; T.t(function () { wander(plan.shift()); T.t(roam, 6500); }, hint.parentNode && !W.reduce ? 4200 : 1400); }
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) { begin(); if (!tipRaf) placeTip(); } }, { rootMargin: '80px' }).observe(el);
    else { vis = true; begin(); placeTip(); }
    function perches(b, any) {
      var p = b.pos(), k = p.s, r = st.cv.getBoundingClientRect(), out = [];
      /* 앉을 자리: 폴더 위, 할 일 카드 왼쪽 위. 머리 위 공간(새 키 약 66)이 모자라면 앉지 않는다(창 밖으로 잘리지 않게) */
      [[folderImg, 0.14, 0.5], [memo, 0, 0.3, 1]].forEach(function (o) {
        var q = o[0].getBoundingClientRect(); if (!q.width) return;
        out.push({ x: (q.left + q.width * o[2] - r.left) / k, y: (q.top + q.height * o[1] - r.top) / k, memo: !!o[3] });
      });
      return out.filter(function (s) { return s.y > 68 && s.x > 40 && s.x < p.w - 40 && (any || Math.abs(s.x - p.x) > 80); });
    }
    function wander(kind) {
      if (document.hidden || !vis || W.reduce || sheet || Date.now() - userAt < 8000) return;
      st.use(function (b) {
        var p = b.pos(), m = Math.min(p.w * 0.3, 70), r = kind === 'perch' ? 0 : kind === 'across' ? 0.45 : Math.random();
        var other = function () { var lo = p.x < p.w / 2 ? Math.max(p.w * 0.55, m) : m, hi = p.x < p.w / 2 ? p.w - m : Math.min(p.w * 0.45, p.w - m); return lo + Math.random() * Math.max(0, hi - lo); };
        if (r < 0.3) { var sp = perches(b); if (sp.length) { var s = kind ? sp.sort(function (a, c) { return Math.abs(c.x - p.x) - Math.abs(a.x - p.x); })[0] : W.pick(sp); return b.visit(s.x, s.y); } }
        if (r < 0.6) return b.visit(other(), p.floor, true);   // 위쪽을 가로질러 반대편 바닥에 내린다
        if (r < 0.9) return b.walkTo(Math.max(m, Math.min(p.w - m, p.x + (Math.random() < 0.5 ? -1 : 1) * p.w * (0.15 + Math.random() * 0.2))));
        b.poke();
      });
    }
    function roam() { T.t(roam, 6000 + Math.random() * 4000); wander(plan.shift()); }

    /* 창 기울기와 장난감: 커서 쪽 ±3°, 장난감은 반대로 밀림. 스크롤 진행도(--jb-sp)로 장난감이 돈다 */
    if (!W.reduce) {
      var raf = 0, ev = null;
      if (W.fine) {
        fig.addEventListener('pointermove', function (e) {
          ev = e; if (raf || fig.classList.contains('jb-grab')) return;
          raf = requestAnimationFrame(function () {
            raf = 0; var r = stageBox.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
            x = Math.max(-0.6, Math.min(0.6, x)); y = Math.max(-0.6, Math.min(0.6, y));
            fig.style.setProperty('--jb-px', x.toFixed(3)); fig.style.setProperty('--jb-py', y.toFixed(3));
            fig.classList.add('jb-hover');
          });
        }, { passive: true });
        fig.addEventListener('pointerleave', function () { fig.classList.remove('jb-hover'); fig.style.setProperty('--jb-px', 0); fig.style.setProperty('--jb-py', 0); });
      }
      var onScroll = function () {
        if (!vis) return;
        var r = fig.getBoundingClientRect(), p = (innerHeight - r.top) / (innerHeight + r.height);
        fig.style.setProperty('--jb-sp', Math.max(0, Math.min(1, p)).toFixed(3));
      };
      window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }
    return st;
  }

  /* ================= 살아 있는 조각 채우기 ================= */
  function hydrate(el) {
    el.setAttribute('data-on', '');
    var kind = el.getAttribute('data-jb-live'), T = W.timers();
    if (kind === 'home') {
      whenBird(function (B) {
        var go = function () {
          if (!el.clientHeight) return setTimeout(go, 200);
          /* 크기는 새 칸(.pv-bird) 높이로 잰다: 캔버스는 말풍선 자리만큼 위로 더 크다(53-6) */
          homeBird = B.create(el, { scale: (el.parentNode.clientHeight || el.clientHeight) / 120, t: 0.55, facing: -1, walk: false, rare: false, chatter: false, input: false });
        };
        go();
      });
    } else if (kind === 'slip') {
      el.appendChild(slipEl(null));
    } else if (kind === 'lab') {
      macDesk(el, T);
    } else if (kind === 'direct') {
      /* 놀이 캔버스: 바닥선은 캔버스 높이 80%, 간식 자리(폭 22–78%)에서도 새가 캔버스 밖으로 나가지 않는 크기, 볼 홍조는 그리지 않는다 */
      var st = makeStage(T, el, { t: 0.5, facing: -1, chatter: false, blush: false, floorFrac: 0.2, clickFeed: true,
        label: '제비. 커서를 따라 고개를 돌리고, 빈 곳을 누르면 그 자리에 간식이 떨어집니다',
        scale: function (cv) { return Math.max(1, Math.min(2.2, cv.clientHeight / 150, cv.clientWidth / 340)); } });
      {
        var ch = el.closest('.chapter') || el.parentNode, loafT = 0;
        var play = function (mv) {
          if (mv === 'dance') return st.dance(6000);
          if (mv === 'feed') return st.feed();
          st.use(function (b) {
            var p = b.pos();
            if (mv === 'fly') b.visit(p.w * (p.x / p.w < 0.5 ? 0.78 : 0.22), p.floor, true);
            if (mv === 'loaf') {   // 커서를 새 위에 잠시 둔 것처럼: 식빵은 커서가 다가오면 납작해지는 동작이다
              var r = st.cv.getBoundingClientRect(), ev = { clientX: r.left + p.x * p.s, clientY: r.top + (p.y - 30) * p.s, pointerId: 1, bubbles: false };
              st.cv.dispatchEvent(new PointerEvent('pointermove', ev));
              clearTimeout(loafT); loafT = T.t(function () { st.cv.dispatchEvent(new PointerEvent('pointerleave', ev)); }, 3200);
            }
          });
        };
        [].forEach.call(ch.querySelectorAll('[data-mv]'), function (b) { b.addEventListener('click', function () { play(b.getAttribute('data-mv')); }); });
      }
    } else if (kind === 'props') {
      var sp = makeStage(T, el, { t: 0.5, facing: -1, walk: false, chatter: false, rare: false, label: '철 소품을 쓴 제비' });
      var qbox = el.parentNode.querySelector('[data-jb-props-q]');
      var put = function (s) { sp.scene(s.scene); if (qbox) qbox.innerHTML = PROP_QUOTES[s.id] || ''; };
      el.appendChild(sceneRow(put, 'light'));
      put(SCENES[1]);
      var b1 = el.querySelector('[data-sc="halloween"]'); if (b1) b1.click();
    }
  }
  function scan() { [].forEach.call(document.querySelectorAll('[data-jb-live]:not([data-on])'), hydrate); }
  function boot() {
    scan();
    if (window.MutationObserver) new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  /* ================= 세계 ================= */
  W.worlds.jebi = {
    no: '01',
    title: '제비서 · 제비',
    line: '디스코드에 "내일 3시 회의"처럼 쓰면 구글 캘린더에 넣어 주고, 밤마다 다음 날 일정을 알려 주는 비서입니다. 바탕화면에는 밥 먹고 춤추는 새가 삽니다. 서버에서 늘 켜져 있어 2026년 9월부터 매일 쓰고 있고, 자동 테스트 2,486개가 고장을 먼저 잡아 줍니다.',
    status: '2026년 9월부터 매일 씀',
    live: true,
    name: '제비서 <small>개인 비서 봇 + 바탕화면 새</small>',
    wall: WALL,
    home: HOME,
    preview: {
      still: 2,
      steps: [
        { dur: 2200, cap: '디스코드 비서와 바탕화면에 사는 새입니다' },
        { dur: 2000, cap: '디스코드에 말로 일정을 쓰면', focus: '.pv-dm', zoom: 1.45 },
        { dur: 1700, cap: '구글 캘린더에 들어갑니다', focus: '.pv-cal', zoom: 1.45 },
        { dur: 2300, cap: '노래가 나오면 박자에 맞춰 춤을 춥니다', focus: '.pv-bird', zoom: 1.5 }
      ],
      enter: function (home, i) {
        if (!homeBird) return;
        if (i === 0) homeBird.say('여가 내 자리', 'pill', 1700);
        if (i === 3) homeBird.dance(2300);
      }
    },
    case: {
      headline: '말로 넣은 일정은 캘린더로 가고, 바탕화면에는 제가 그려 달라고 조른 새가 삽니다',
      meta: [
        ['ROLE', '기획 · 디자인 디렉션 · 개발 단독'],
        ['PERIOD', '매일 사용 2026.09–'],
        ['STACK', 'TypeScript · Cloudflare Workers · Tauri · Canvas']
      ],
      what: '디스코드에 말로 쓰면 구글 캘린더에 일정이 들어가고, 밤마다 다음 날 브리핑이 오는 개인 비서 봇입니다. Windows 바탕화면에는 제비가 살면서 할 일과 마감을 짚어 주고, 밥을 먹고, 노래에 맞춰 춤을 추고, 운세 쪽지를 물어 옵니다.',
      chapters: [
        { id: 'what', label: '무엇을 하나', crit: ['BUILD', 'PUBLISH'],
          body: '<p>약속이나 과제가 생기면 디스코드에 친구한테 말하듯 "내일 3시 팀 회의", "금요일까지 과제 제출"이라고 씁니다. 그러면 제비서가 날짜와 시간을 알아듣고 구글 캘린더에 일정이나 할 일로 넣어 줍니다. 밤에는 다음 날 일정을 한 번에 정리한 브리핑이 와서, 잠들기 전에 내일을 미리 봅니다.</p>' +
            '<p>컴퓨터를 켜면 바탕화면 구석에 제비가 앉아 있고, 옆 작은 패널에 오늘 할 일과 다가오는 마감, 운세 쪽지가 놓여 있습니다. 곧 일정이 있으면 제비가 고개를 들어 이쪽을 봅니다. 비서가 조용하면 일이 없는 건지 고장 난 건지 알 수 없어서, 연결이 끊기면 제비서가 캘린더에 경고 일정을 직접 만들어 알려 줍니다.</p>',
          viz: VIZ_FLOW },
        { id: 'bird', label: '새를 그리고 움직이기', crit: ['BUILD'],
          body: '<p>제비는 그림 파일이 아니라 캔버스 코드로 그려집니다. 그림은 따로 연 그림 세션이 맡았고, 저는 손그림과 조정 도구로 값을 직접 맞춰 넘겼습니다. 몸이 기울 때 선까지 눌리면 싸구려처럼 보여서, 몸을 눌러도 선 굵기는 그대로 두게 했습니다.</p>' +
            '<p>참고 동물은 앵무새로 정했습니다. 머리와 몸이 따로 움직이고, 동작이 끝나면 원래 자리로 돌아가지 않고 끝난 자리에 머뭅니다. 대기 11개, 가끔 하는 동작 29개, 반응 37개를 모션 플레이어로 하나씩 돌려 보며 고쳤습니다. 아래 새는 위젯 저장소의 코드를 그대로 묶어 온 것이라 실제 위젯과 똑같이 움직입니다.</p>',
          viz: VIZ_LAB + VIZ_BIRDLOG },
        { id: 'direct', label: '동작은 제가 디렉션했습니다', crit: ['BUILD', 'AI-NATIVE'],
          body: '<p>코드는 AI 세션이 짰지만, 동작 하나하나는 제가 모션 플레이어로 돌려 보고 말로 고쳐 달라고 했습니다. 아래는 그때 쓴 말 그대로이고, 날짜는 세션 기록 기준입니다.</p>' + DIRECT_LIST +
            '<p>10월 4일에는 동작을 정하는 일을 팀에 넘겼습니다. "내가 어떤식으로 프로그래밍된건지 알고 보니까 제비가 너무 로봇같이 보이는 역효과가 있더라구"라는 이유였습니다.</p>',
          viz: VIZ_DIRECT },
        { id: 'props', label: '철 소품과 깜짝 소품', crit: ['VALIDATE'],
          body: '<p>크리스마스에는 산타 모자, 핼러윈에는 호박 모자, 비가 오면 우산, 눈이 오면 머리에 눈이 쌓입니다. 깜짝 소품은 소리 없이, 화면을 가리지 않게 나오고, 작은 크기에서 잘못 읽힌 적이 있어 지금은 실제 크기로 한 번 더 검수합니다.</p>',
          viz: VIZ_PROPS },
        { id: 'picks', label: '시안 고르기와 말투', crit: ['AI-NATIVE'],
          body: '<p>디자인 요청도 기능 요청과 같은 요청 표에 번호를 붙여 넣습니다. 2026년 12월 1일까지 디자인과 모션 요청만 46번이었습니다. 요청마다 전담 디자이너 세션이 시안 여러 장을 HTML로 만들어 오고, 저는 실제 크기 화면에서 고르거나 섞어서 돌려보냅니다. 패널은 1차 9종을 전부 반려하고 네 차례 만에 정했습니다.</p>' +
            '<p>말투는 경상도 사투리 하나로 정해서 위젯과 봇이 같은 목소리로 말합니다. 운세 쪽지는 처음에 덕담에 가까워서 재물, 애정, 일, 건강 칸을 나눴고, 매일 아침에는 AI가 어제 하루를 돌아보는 일기를 씁니다.</p>',
          viz: VIZ_PICKS + VIZ_VOICE },
        { id: 'memo', label: '기술 메모', crit: ['BUILD'],
          body: '<p>개발자를 위한 메모입니다. 봇은 TypeScript로 짰고 Cloudflare Workers에서 돌며 Google Calendar와 Discord에 붙습니다. 바탕화면 위젯은 Tauri 앱이고, 새는 Canvas 2D 코드로 그립니다. 테스트는 Vitest로 돌립니다.</p>' +
            '<p>혼자 쓰는 단독 저장소에 커밋 4,291개, 자동 테스트 2,486개(235개 파일)가 쌓였고 테스트는 모두 통과합니다. 처음에는 슬랙에서 돌던 봇이었는데, 디스코드로 옮기기 전에 운영 입구 전체를 자동 테스트로 묶어 두고 입구만 갈아 끼웠습니다.</p>' }
      ],
      metrics: [
        { value: 46, label: '디자인 · 모션 요청' },
        { text: '2026.09–', label: '매일 사용' }
      ],
      bpv: {
        build: ['TypeScript로 혼자 설계·개발', '자동 테스트 2,486개(235개 파일), 커밋 4,291개', '새는 캔버스 코드, 대기 11 · 가끔 29 · 반응 37 · 소품 34'],
        publish: ['서버에서 늘 켜져 있어 내 컴퓨터를 꺼도 일정이 들어감', '바탕화면 위젯은 Windows에서 상주', '디스코드가 끊기면 캘린더에 경고 일정'],
        validate: ['2026년 9월부터 매일 직접 사용', '쓰다가 생긴 말이 요청 번호가 됨(디자인·모션 요청 46번)'],
        ai: ['디자인 요청마다 디자이너 세션이 시안 여러 장을 만들고 직접 고름', 'AI가 짓는 혼잣말과 일기, 잘린 답은 온전한 문장만 건짐', '슬랙에서 디스코드로 옮길 때 운영 입구 전체를 테스트로 묶음']
      },
      note: '이 체험판은 브라우저 안에서만 돌아갑니다. 새는 위젯 저장소의 그림·동작 코드를 그대로 묶어 왔고, 소리·타자 같은 데스크톱 신호는 버튼으로 흉내 냅니다.'
    },

    mount: function (root) {
      var T = W.timers(), now = new Date(), events = [], latest = null, onAdd = [], coach = null, offs = [], acted = [];
      var d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      function day(n) { var d = new Date(d0); d.setDate(d.getDate() + n); return d; }
      function add(e) { events.push(e); return e; }
      add({ date: day(0), hour: 14, min: 0, title: '디자인 크리틱' });
      add({ date: day(0), hour: null, title: '레퍼런스 정리', todo: true });
      add({ date: day(1), hour: 10, min: 30, title: '스터디 모임' });
      add({ date: day(1), hour: null, title: '디생 과제 제출', todo: true });
      add({ date: day(2), hour: 19, min: 0, title: '저녁 약속' });
      var first = parse('금요일까지 과제 제출', now); first.mine = true; add(first);
      function act(k) { acted.slice().forEach(function (f) { f(k); }); }

      var d = W.desk(root, {
        os: 'win',
        wallpaper: WALL,
        task: [{ id: 'discord', label: 'Discord', icon: IC.discord }, { id: 'cal', label: 'Calendar', icon: IC.cal }]
      });
      d.el.classList.add('jb-desk');

      /* ---------- 창 1: 디스코드 DM ---------- */
      var log, input, typingRow;
      var dc = h('div', { class: 'jb-dc' }, [
        h('div', { class: 'jb-dc-head' }, [
          h('span', { class: 'jb-at', html: IC.at }), h('b', {}, '제비서'), h('span', { class: 'jb-app' }, 'APP'),
          h('span', { class: 'jb-dc-sub' }, '개인 비서 · DM')
        ]),
        h('div', { class: 'jb-pinbar' }, [
          h('span', { class: 'jb-pin-ic', html: IC.pin }),
          h('span', { class: 'jb-pin-t' }, '매일 밤 다음 날 브리핑이 옵니다'),
          h('button', { type: 'button', class: 'chipbtn jb-brief', onclick: function () { briefing(); } }, '밤 브리핑 미리 받기')
        ]),
        log = h('div', { class: 'jb-log', role: 'log', 'aria-live': 'polite' }),
        h('div', { class: 'jb-compose' }, [
          h('div', { class: 'jb-sugg' }, [h('span', { class: 'jb-sugg-l' }, '눌러서 일정 넣어 보기')].concat(SUGG.map(function (s) {
            return h('button', { type: 'button', class: 'chipbtn jb-chip', onclick: function () { send(s); } }, s);
          }))),
          h('form', { class: 'jb-in', onsubmit: function (e) { e.preventDefault(); send(input.value); } }, [
            h('span', { class: 'jb-plus', html: IC.plus }),
            input = h('input', { placeholder: '@제비서에게 메시지 보내기', 'aria-label': '제비서에게 메시지 보내기', autocomplete: 'off', enterkeyhint: 'send' }),
            h('button', { type: 'submit', class: 'jb-send', 'aria-label': '보내기', html: IC.send })
          ])
        ]),
        typingRow = h('div', { class: 'jb-typing', 'aria-hidden': 'true' })
      ]);
      W.win(d, { id: 'discord', title: '제비서 · Discord', icon: IC.discord, theme: 'dark', x: '2.5%', y: '4%', w: '45%', h: '86%', cls: 'jb-discord', body: dc, mobileOrder: 2 });

      /* ---------- 창 2: 구글 캘린더 ---------- */
      var weekStart = new Date(d0), monthLbl, headRow, allRow, cols, scroller;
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
      W.win(d, { id: 'cal', title: 'Google Calendar', icon: IC.cal, theme: 'light', x: '50%', y: '12%', w: '47.5%', h: '43%', cls: 'jb-cal', body: gc, mobileOrder: 3 });

      function range(a, b) { var r = []; for (var i = a; i < b; i++) r.push(i); return r; }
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
        monthLbl.textContent = weekStart.getFullYear() + '년 ' + (weekStart.getMonth() + 1) + '월' + (end.getMonth() !== weekStart.getMonth() ? ' – ' + (end.getMonth() + 1) + '월' : '');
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
          if (e.todo) allEls[i].appendChild(h('div', { class: 'gc-task' + (e.done ? ' done' : '') + (isNew ? ' is-new' : '') + (e === latest ? ' is-latest' : ''), title: e.title }, [h('i'), e.title]));
          else {
            var top = Math.max(0, (e.hour + e.min / 60 - HOUR0) * ROW);
            colEls[i].appendChild(h('div', { class: 'gc-ev' + (isNew ? ' is-new' : '') + (e === latest ? ' is-latest' : ''), style: 'top:' + top + 'px;height:' + (ROW - 2) + 'px' }, [h('b', {}, e.title), h('span', {}, W.fmtTime(e.hour, e.min))]));
          }
          e.fresh = false;
        });
        var ti = inWeek({ date: d0 }), mins = now.getHours() * 60 + now.getMinutes();
        if (ti >= 0 && now.getHours() >= HOUR0) colEls[ti].appendChild(h('div', { class: 'gc-now', style: 'top:' + (mins / 60 - HOUR0) * ROW + 'px' }));
      }

      /* ---------- 바탕화면: 새가 사는 자리 + 작은 패널 ---------- */
      var pop = null, popKind = '';
      var todoBox = h('ul', { class: 'jb-w-todo' }), ddBox = h('ul', { class: 'jb-w-dd' });
      var acts = h('div', { class: 'jb-acts', role: 'toolbar', 'aria-label': '제비와 놀기' }, [
        actBtn('feed', '간식', function () { stage.feed(); act('feed'); }),
        actBtn('dance', '노래', function () { stage.dance(9000); act('dance'); }),
        actBtn('pet', '쓰다듬기', function () { stage.pet(); act('pet'); }),
        actBtn('fortune', '운세', function () { toggle('fortune'); }),
        actBtn('diary', '일기', function () { toggle('diary'); })
      ]);
      var panel = h('div', { class: 'jebi-pn' }, [
        h('div', { class: 'hd' }, [h('span', { class: 'hd-n' }, '오늘'), h('span', { class: 'hd-m' }, W.fmtDate(now))]),
        h('div', { class: 'ro' }, [h('div', { class: 'rhw' }, [h('span', { class: 'sl' }, '할 일')]), todoBox]),
        h('div', { class: 'ro' }, [h('div', { class: 'rhw' }, [h('span', { class: 'sl' }, '디데이')]), ddBox]),
        acts
      ]);
      var perch = h('div', { class: 'jb-perch' });
      var popHost = h('div', { class: 'jb-pophost' });
      var home = h('div', { class: 'jb-home' }, [popHost, h('div', { class: 'jb-home-row' }, [panel, perch]), sceneRow(function (s) {
        stage.scene(s.scene); act('scene');
        if (s.id !== 'today') stage.say(s.label === '눈' ? '눈 오네예' : '(주섬주섬)', null, 1800);
      })]);
      d.area.appendChild(home);
      /* 새는 바탕화면 전체를 덮는 투명 캔버스(.jb-sky)에 산다: 작업표시줄 위 바닥을 걷고 통통 뛰고, 가끔 창 위나 패널 위로 날아가 앉는다.
         캔버스는 클릭을 막지 않고(pointer-events:none), 새 몸통을 누를 때만 그 입력을 새가 받는다. 좁은 화면(.compact)에서는 패널 옆 칸에 산다 */
      var sky = h('div', { class: 'jb-sky' });
      d.area.appendChild(sky);
      /* 넓은 화면에서 새가 쉬는 자리는 디스코드 창 아래 바닥(왼쪽). 오른쪽 바닥에는 '날짜 바꿔 보기' 칩 줄이 있다 */
      var stage = makeStage(T, sky, { t: d.el.classList.contains('compact') ? 0.86 : 0.3, facing: 1, chatter: true, walk: true, scale: function () { return 1.3; } });
      stage.on(function (n) { if (n === 'eat-end') act('eat-end'); if (n === 'poke' || n === 'pet-start') act(n); if (n === 'grab' || n === 'drop') d.area.classList.toggle('jb-grabbing', n === 'grab'); });
      offs.push(function () { stage.destroy(); });
      function placeBird() {
        var host = d.el.classList.contains('compact') ? perch : sky;
        if (stage.cv.parentNode !== host) { host.insertBefore(stage.cv, host.firstChild); stage.use(function (b) { b.resize(); }); }
      }
      placeBird();
      /* 새 몸통 입력만 캔버스로 넘긴다. 몸통을 누르면 그 아래 창이나 단추는 그 클릭을 받지 않는다 */
      var pressing = false;
      var fwd = function (e) {
        if (stage.cv.parentNode !== sky || !e.isTrusted) return;   // 아래에서 캔버스로 다시 쏘는 가짜 이벤트가 여기로 돌아와 무한히 도는 것을 막는다
        stage.use(function (b) {
          var on = b.hit(e);
          if (e.type === 'pointerdown') {
            if (!on || e.button !== 0) return;
            pressing = true; e.preventDefault(); e.stopPropagation();
            d.area.addEventListener('click', function eat(c) { c.preventDefault(); c.stopPropagation(); }, { capture: true, once: true });
          } else if (e.type === 'pointerup' || e.type === 'pointercancel') {
            if (!pressing) return;
            pressing = false;
          } else if (e.type === 'pointermove') d.area.classList.toggle('jb-on-bird', on || pressing);
          stage.cv.dispatchEvent(new PointerEvent(e.type, { clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId, button: e.button, buttons: e.buttons }));
        });
      };
      ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { d.area.addEventListener(t, fwd, true); });
      /* 8–15초마다 한 번: 창 위 모서리나 패널 위로 날아가 앉았다 돌아오거나, 바닥의 다른 자리로 옮겨 앉는다.
         날기는 위젯의 '커서 찾아가기' 비행을 그대로 쓴다 */
      function hopAround() {
        T.t(hopAround, 8000 + Math.random() * 7000);
        if (document.hidden || W.reduce || stage.cv.parentNode !== sky) return;
        stage.use(function (b) {
          var p = b.pos(), k = p.s, ar = sky.getBoundingClientRect(), spots = [];
          var top = function (r, x) { spots.push({ x: (x - ar.left) / k, y: (r.top - ar.top) / k }); };
          [].forEach.call(d.area.querySelectorAll('.vwin'), function (w) {
            var r = w.getBoundingClientRect(); if (r.width < 160) return;
            top(r, r.right - 48); top(r, r.left + 48);
          });
          var pr = panel.getBoundingClientRect(); top(pr, pr.left + pr.width * 0.7);
          spots = spots.filter(function (s) { return s.y > 80 && s.y < p.floor - 40 && s.x > 40 && s.x < p.w - 40 && Math.abs(s.x - p.x) > 60; });
          if (!spots.length || Math.random() < 0.4) return b.visit(freeFloorX(p), p.floor, true);
          var s = W.pick(spots); b.visit(s.x, s.y);
        });
      }
      T.t(hopAround, 5000);
      /* 바닥에서 칩 줄 위에 서 있지 않게: 칩 줄 가로 범위(새 좌표)를 피해 바닥 자리를 고른다 */
      function chipSpan(p) {
        var row = home.querySelector('.jb-scenes'), ar = sky.getBoundingClientRect();
        if (!row || !row.offsetWidth) return null;
        var r = row.getBoundingClientRect(), k = p.s;
        if (r.bottom < ar.top + (p.floor - 90) * k) return null;   // 칩 줄이 바닥 높이에 없으면 상관없다
        return [(r.left - ar.left) / k - 40, (r.right - ar.left) / k + 40];
      }
      function freeFloorX(p) {
        var c = chipSpan(p), lo = 60, hi = p.w - 60;
        if (!c) return lo + Math.random() * (hi - lo);
        var L = c[0] - lo, R = hi - c[1];
        if (L <= 0 && R <= 0) return lo;
        return L >= R ? lo + Math.random() * L : c[1] + Math.random() * R;
      }
      T.i(function () {
        if (document.hidden || stage.cv.parentNode !== sky) return;
        stage.use(function (b) {
          var p = b.pos(), c = chipSpan(p);
          if (c && Math.abs(p.y - p.floor) < 6 && p.x > c[0] && p.x < c[1]) b.visit(freeFloorX(p), p.floor, true);
        });
      }, 1500);
      /* AI 혼잣말은 실제 로그 문장을 가끔 큰 말풍선으로 */
      var ai = 0;
      T.i(function () { if (!document.hidden && !pop) stage.say(AI_MUTTER[ai++ % AI_MUTTER.length], 'ai', 4600); }, 23000);

      function todosToday() { return events.filter(function (e) { return e.todo && (W.sameDay(e.date, d0) || (e.date < d0 && !e.done)); }); }
      function ddays() {
        return events.filter(function (e) { return e.todo && !e.done && e.date > d0; }).sort(function (a, b) { return a.date - b.date; }).slice(0, 2)
          .map(function (e) { return { n: Math.round((e.date - d0) / 864e5), e: e }; });
      }
      function renderPanel() {
        todoBox.innerHTML = ''; ddBox.innerHTML = '';
        var td = todosToday();
        if (!td.length) todoBox.appendChild(h('li', { class: 'empty' }, '오늘 할 일은 다 했십니더'));
        td.forEach(function (e, j) {
          var id = 'jbt' + j + Math.round(e.date / 1e5);
          todoBox.appendChild(h('li', { class: e.done ? 'done' : '' }, [
            h('input', { type: 'checkbox', id: id, checked: e.done || false, onchange: function () { e.done = this.checked; renderCal(); renderPanel(); if (e.done) stage.say(W.pick(['잘했십니더!', '하나 끝냈네예'])); } }),
            h('label', { for: id }, e.title)
          ]));
        });
        var dd = ddays();
        if (!dd.length) ddBox.appendChild(h('li', { class: 'empty' }, '다가오는 마감이 없심더'));
        dd.forEach(function (x) { ddBox.appendChild(h('li', {}, [h('b', { class: 'dd' }, 'D-' + x.n), h('span', {}, x.e.title)])); });
      }
      function closePop() {
        if (!pop) return;
        pop.remove(); pop = null; popKind = '';
        [].forEach.call(acts.children, function (b) { b.classList.remove('on'); b.removeAttribute('aria-pressed'); });
      }
      function toggle(kind) {
        var was = popKind; closePop();
        if (was === kind) return;
        var btn = acts.querySelector('.jb-act-' + kind);
        btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true');
        pop = h('div', { class: 'jb-pop' }, kind === 'fortune' ? slipEl(closePop) : diaryBook(closePop));
        stage.say(kind === 'fortune' ? '오늘 운세 쪽지 물어 왔십니더' : '어제 일기 썼십니더');
        popKind = kind; popHost.appendChild(pop);
        if (d.el.classList.contains('compact')) T.t(function () { W.revealIn(pop); }, 60);
        act(kind);
      }

      /* ---------- 디스코드 메시지 ---------- */
      function stamp() { var t = new Date(); return '오늘 ' + W.fmtTime(t.getHours(), t.getMinutes()); }
      var lastWho = null, sink = log;
      function msg(who, content, when) {
        var me = who === 'me', grouped = lastWho === who;
        lastWho = who;
        var m = h('div', { class: 'jb-m' + (grouped ? ' grouped' : '') }, [
          grouped ? null : (me ? h('span', { class: 'jb-av me', 'aria-hidden': 'true' }, '나') : h('span', { class: 'jb-av bot', 'aria-hidden': 'true' })),
          h('div', { class: 'jb-m-c' }, [
            grouped ? null : h('div', { class: 'jb-m-h' }, [h('b', {}, me ? '나' : '제비서'), me ? null : h('span', { class: 'jb-app' }, 'APP'), when === '' ? null : h('time', {}, when || stamp())]),
            content
          ])
        ]);
        put(m); log.scrollTop = log.scrollHeight; return m;
      }
      /* 코치 1단계 동안 대화 끝에 빈 칸(gap)을 깔아 말풍선이 마지막 메시지를 가리지 않게 한다. 새 메시지는 그 칸 위로 */
      var gap = h('div', { class: 'jb-coachgap', 'aria-hidden': 'true' });
      function put(el) { sink.insertBefore(el, gap.parentNode === sink ? gap : null); }
      function divider(s) { lastWho = null; put(h('div', { class: 'jb-div', role: 'separator' }, h('span', {}, s))); }
      function note(s) { lastWho = null; put(h('p', { class: 'jb-note' }, [h('b', {}, '버그 기록'), s])); }
      function text(s) { return h('p', { class: 'jb-m-t' }, s); }
      function embed(color, title, rows, foot) {
        return h('div', { class: 'jb-embed', style: 'border-left-color:' + color }, [
          h('b', { class: 'jb-e-t' }, title),
          rows.length ? h('div', { class: 'jb-e-rows' }, rows.map(function (r) { return h('div', { class: 'jb-e-row' }, [h('span', {}, r[0]), h('p', {}, r[1])]); })) : null,
          foot ? h('small', { class: 'jb-e-f' }, foot) : null
        ]);
      }
      function typing(on) { typingRow.innerHTML = on ? '<i></i><i></i><i></i><span><b>제비서</b> 님이 입력하고 있어요</span>' : ''; }
      function briefEmbed() {
        var tm = day(1);
        var list = events.filter(function (e) { return W.sameDay(e.date, tm); }).sort(function (a, b) { return (a.hour == null ? -1 : a.hour * 60 + a.min) - (b.hour == null ? -1 : b.hour * 60 + b.min); });
        return embed('#5865F2', '내일 브리핑 · ' + W.fmtDate(tm), list.length ? list.map(function (e) { return [e.todo ? '할 일' : W.fmtTime(e.hour, e.min), e.title]; }) : [['', '내일은 비어 있심더.']], '매일 밤 이 시간에 오는 브리핑');
      }
      function addedEmbed(p) {
        return embed('#1A73E8', p.todo ? '할 일에 넣었십니더' : '캘린더에 넣었십니더', [['제목', p.title], [p.todo ? '마감' : '날짜', W.fmtDate(p.date) + (p.todo ? '까지' : ' ' + W.fmtTime(p.hour, p.min))]], '틀렸으면 "취소"라고 보내 주이소');
      }
      function reply(fn) { typing(true); T.t(function () { typing(false); fn(); }, 700); }
      function briefing() { reply(function () { var m = msg('bot', text('행님, 내일 브리핑 왔심더. 눌러 보이소')); m.querySelector('.jb-m-c').appendChild(briefEmbed()); log.scrollTop = log.scrollHeight; }); act('brief'); }
      function send(raw) {
        var s = (raw || '').trim(); if (!s) return;
        input.value = ''; msg('me', text(s)); W.sound.pop();
        if (/브리핑|내일\s*일정\s*(알려|뭐|보여)|뭐\s*있/.test(s)) return briefing();
        reply(function () {
          if (/운세|쪽지/.test(s)) { msg('bot', text('바탕화면에 오늘 운세 쪽지 펼쳐 놨심더.')); if (popKind !== 'fortune') toggle('fortune'); return; }
          if (/간식|밥/.test(s)) { msg('bot', text('제비한테 간식 하나 던져 줬심더.')); stage.feed(); return; }
          if (/(취소|지워|삭제)/.test(s)) {
            var mine = events.filter(function (e) { return e.mine; }).pop();
            if (!mine) { msg('bot', text('지울 일정이 없심더. 방금 넣은 일정만 지울 수 있어예.')); return; }
            events = events.filter(function (e) { return e !== mine; }); renderCal(); renderPanel();
            msg('bot', embed('#949BA4', '일정을 지웠십니더', [['제목', mine.title]])); return;
          }
          var p = parse(s, new Date());
          if (!p) { msg('bot', text('언제인지 못 알아들었심더. "내일 3시", "금요일까지", "12월 10일 저녁 7시"처럼 날짜나 시간을 같이 써 주이소.')); return; }
          p.mine = true; p.fresh = true; latest = p; add(p);
          setWeek(p.date); renderPanel();
          if (!p.todo) scrollToHour(Math.max(HOUR0, p.hour - 1), true);
          msg('bot', addedEmbed(p));
          W.sound.ding();
          stage.say(p.todo ? '할 일 하나 늘었네예' : '일정 받았심더', null, 2000);
          onAdd.slice().forEach(function (f) { f(p); });
        });
      }

      /* ---------- 시작 상태: 실제로 주고받은 말(가린 것) ---------- */
      /* 지난 대화는 한 묶음(날짜는 구분선에만, 말풍선에는 시각 없음), 체험판은 '오늘' 아래 */
      var past = h('div', { class: 'jb-past', role: 'group', 'aria-label': '지난 대화 기록' }, h('p', { class: 'jb-past-h' }, '지난 대화 · 실제 기록, 가게 이름은 가림'));
      log.appendChild(past); sink = past;
      divider('2026년 9월 · 슬랙 시절');
      msg('me', text('10분뒤에 리마인드로 물마시라고 알려줘'), '');
      msg('bot', text('알겠심더 행님! 10분 뒤에 물 마시라고 딱 챙겨드리겠심더. 건강 생각해서 보리차 텀블러 한 잔 하이소!'), '');
      note('"10분 뒤"라고 했는데 1시 10분으로 예약했다.');
      divider('2026년 10월');
      msg('bot', h('div', { class: 'jb-embed jb-pick', style: 'border-left-color:#5865F2' }, [h('b', { class: 'jb-e-t' }, '빼기'), h('p', { class: 'jb-m-t' }, '뺄 항목을 고르이소'), h('span', { class: 'jb-select', 'aria-hidden': 'true' }, '항목 고르기')]), '');
      msg('me', h('p', { class: 'jb-m-t' }, ['야 이거 (블프) 태그 붙여서 내 캘린더에 ', h('span', { class: 'jb-redact', title: '가림', role: 'img', 'aria-label': '가림' }, '가림'), ' 세 곳 넣어주라']), '');
      msg('bot', text('일부만 됐심더. 안 된 건 아래 영수증에 까닭이 있심더'), '');
      past.lastChild.querySelector('.jb-m-c').appendChild(text('말보다 영수증을 믿어 주이소'));
      sink = log;
      divider('오늘 · ' + W.fmtDate(now) + ' · 체험판');
      msg('me', text('금요일까지 과제 제출'));
      msg('bot', addedEmbed(first));
      setWeek(d0); renderPanel(); scrollToHour(9);
      T.t(function () { log.scrollTop = log.scrollHeight; }, 0);

      /* ---------- 튜토리얼: 일정 넣기 → 캘린더 → 간식 → 노래 ---------- */
      function waitAdd(next) { var f = function () { T.t(next, 60); }; onAdd.push(f); return function () { var i = onAdd.indexOf(f); if (i >= 0) onAdd.splice(i, 1); }; }
      function waitAct(kind, delay) {
        return function (next) { var f = function (k) { if (k === kind) T.t(next, delay || 600); }; acted.push(f); return function () { var i = acted.indexOf(f); if (i >= 0) acted.splice(i, 1); }; };
      }
      /* 1단계: 예시 문장 줄 바로 위에 말풍선. 그동안 대화 끝에 말풍선 높이만큼 빈 칸을 깔아 메시지를 밀어 올린다 */
      function step1(next) {
        var tip = null;
        log.appendChild(gap);
        var fit = function () {
          tip = tip || (root.closest('.world') || document).querySelector('.coach-tip');
          var hh = !tip ? 120 : tip.getAttribute('data-place') === 'top' && !tip.closest('.jb-tipoff') ? tip.offsetHeight + 28 : 0;
          if (gap.offsetHeight !== hh) { gap.style.height = hh + 'px'; log.scrollTop = log.scrollHeight; }
        };
        fit(); var iv = T.i(fit, 250);
        var off = waitAdd(next);
        return function () { off(); clearInterval(iv); gap.remove(); log.scrollTop = log.scrollHeight; };
      }
      /* 코치 말풍선 손보기(공용 코치가 자리를 잡은 뒤 같은 프레임에 덮어쓴다).
         1단계 말풍선이 오늘 위젯·예시 문장·캘린더 창에 겹치면 입력칸 오른쪽 끝 바로 위로 옮긴다.
         말풍선 밖을 누르면 그 단계 동안 말풍선을 접는다(다음 단계에서 다시 뜬다) */
      function hits(a, b) { return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }
      var tipRaf = 0;
      (function tipFix() {
        tipRaf = requestAnimationFrame(tipFix);
        var w = root.closest('.world') || document, layer = w.querySelector('.coach');
        if (!layer) return;
        var tip = layer.querySelector('.coach-tip'), st = (layer.querySelector('.coach-step') || {}).textContent || '';
        layer.classList.toggle('jb-tipoff', layer.getAttribute('data-off') === st);
        /* 3·4단계(간식·노래 단추) 말풍선이 위로 뜨면 오늘 위젯의 할 일·디데이 목록을 덮는다.
           넓은 화면은 위젯 오른쪽 빈 바탕에, 좁은 화면은 위젯 위(새 아래)에 띄운다 */
        var s34 = /^STEP [34] /.test(st);
        if (!s34 && tip.style.maxWidth) tip.style.maxWidth = '';
        if (s34) {
          var tr = tip.getBoundingClientRect();
          if (!tr.width) return;
          var p = panel.getBoundingClientRect(), b = acts.querySelector(st.charAt(5) === '3' ? '.jb-act-feed' : '.jb-act-dance').getBoundingClientRect();
          var px, py, pl, tl;
          if (p.right + 16 + 260 <= innerWidth - 8) {
            if (tip.style.maxWidth) tip.style.maxWidth = '';
            px = p.right + 16; py = Math.max(60, Math.min(p.bottom - tr.height, b.top + b.height / 2 - tr.height / 2));
            pl = 'right'; tl = b.top + b.height / 2 - py;
          } else {
            /* 좁은 화면: 새 머리 위 말(캔버스에 그린다)과 글자가 겹치지 않게 폭을 줄여 새 반대쪽에 둔다 */
            if (tip.style.maxWidth !== '210px') tip.style.maxWidth = '210px';
            var bp = sky._jb && sky._jb(), cr = stage.cv.getBoundingClientRect();
            var bx = bp ? cr.left + bp.pos().x * bp.pos().s : innerWidth;
            px = bx > innerWidth / 2 ? Math.max(8, p.left) : Math.min(innerWidth - tr.width - 8, p.right - tr.width);
            py = Math.max(48, p.top - tr.height - 12);
            pl = 'top'; tl = b.left + b.width / 2 - px;
          }
          tip.setAttribute('data-place', pl);
          tip.style.transform = 'translate(' + Math.round(px) + 'px,' + Math.round(py) + 'px)';
          tip.style.setProperty('--tail', Math.max(14, Math.min((pl === 'top' ? tr.width : tr.height) - 14, tl)) + 'px');
          return;
        }
        if (st.indexOf('STEP 1 ') !== 0) return;
        var t = tip.getBoundingClientRect(), calWin = d.area.querySelector('[data-win=cal]');
        if (!t.width || ![panel, dc.querySelector('.jb-sugg'), calWin].some(function (o) { return o && o.offsetWidth && hits(t, o.getBoundingClientRect()); })) return;
        var c = dc.querySelector('.jb-compose').getBoundingClientRect(), f = input.parentNode.getBoundingClientRect();
        var x = Math.max(8, Math.min(innerWidth - t.width - 8, f.right - t.width)), y = Math.max(48, c.top - t.height - 14);
        tip.setAttribute('data-place', 'top');
        tip.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
        tip.style.setProperty('--tail', Math.max(14, Math.min(t.width - 14, f.right - 28 - x)) + 'px');
      })();
      offs.push(function () { cancelAnimationFrame(tipRaf); });
      var onOut = function (e) {
        var w = root.closest('.world') || document, layer = w.querySelector('.coach.show');
        if (!layer || e.target.closest('.coach-tip,.jb-compose,.world-bar')) return;
        layer.setAttribute('data-off', (layer.querySelector('.coach-step') || {}).textContent || '');
      };
      document.addEventListener('pointerdown', onOut, true); offs.push(function () { document.removeEventListener('pointerdown', onOut, true); });

      /* '실제 기록 보기'에 체험판은 진짜 캘린더에 쓰지 않는다는 안내를 붙인다(공용 단추라 나갈 때 되돌린다) */
      var infoBtn = document.getElementById('infoBtn');
      if (infoBtn) {
        var infoTitle = infoBtn.title;
        infoBtn.title = '실제 화면과 기록 보기 · 이 체험판은 브라우저 안에서만 돌고 실제 캘린더에는 쓰지 않습니다';
        offs.push(function () { infoBtn.title = infoTitle; });
      }

      T.t(function () {
        coach = W.coach(root, [
          { target: '[data-win=discord] .jb-in', text: '말로 쓴 일정이 캘린더에 들어가고 바탕화면 새가 반응합니다. 예시 문장을 누르거나 직접 써 보세요', placement: 'right', until: step1 },
          { target: '[data-win=cal] .is-latest', text: '말로 쓴 일정이 캘린더에 들어갔어요', placement: 'bottom',
            until: function (next) { var id = T.t(next, 2600), off = waitAdd(next); return function () { clearTimeout(id); off(); }; } },
          { target: '.jb-home .jb-act-feed', text: '바탕화면 구석에는 제비가 삽니다. 간식을 던져 보세요', placement: 'top', until: waitAct('eat-end', d.el.classList.contains('compact') ? 2600 : 300) },   // 좁은 화면은 4단계 말풍선이 새 위로 뜨므로 먹고 난 한마디가 끝난 뒤에 띄운다
          { target: '.jb-home .jb-act-dance', text: '노래를 틀면 박자에 맞춰 춤을 춥니다', placement: 'top', until: waitAct('dance', 2600) }
        ], { key: 'jebi', done: '새를 톡 누르거나 문질러 보세요. 날짜를 바꾸면 철 소품을 씁니다' });
      }, 600);

      /* 들어오자마자 타자를 치면 입력칸으로. SHELL이 mount 직후 뒤로 단추에 포커스를 주므로 한 틱 뒤에 가져온다.
         터치 기기는 자판이 화면을 덮으니 자동 포커스하지 않는다 */
      var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (fine) T.t(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 0);
      var onKey = function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey || !(e.key && (e.key.length === 1 || e.key === 'Process')) || e.key === ' ') return;
        var a = document.activeElement;
        if (a === input || (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable))) return;
        if (!root.isConnected) return;
        try { input.focus({ preventScroll: true }); } catch (x) {}
      };
      document.addEventListener('keydown', onKey, true); offs.push(function () { document.removeEventListener('keydown', onKey, true); });

      var onResize = function () { d.el.classList.toggle('jb-narrow', d.el.clientWidth < 1100); d.el.classList.toggle('jb-short', d.el.clientHeight < 812); if (viewDays() !== nDays) setWeek(d0); };
      onResize(); window.addEventListener('resize', onResize); offs.push(function () { window.removeEventListener('resize', onResize); });

      return function () {
        T.clear();
        if (coach && coach.stop) coach.stop();
        offs.forEach(function (f) { f(); });
        if (d.destroy) d.destroy();
        onAdd = []; acted = [];
      };
    }
  };
  W.order.push('jebi');
  /* TOOLS 무대(V33 2.1·2.2)에 주는 것: 한 줄 정의(line 첫 문장)와 캐릭터 훅.
     W.jebiParts.peek(el): el 안에 캔버스 제비를 깔고, 아래에서 깡총 올라와 앉은 뒤 통 튄다. 반환값 { poke(), destroy() }.
     el 크기와 자리는 SHELL이 정한다(글자 영역 안, 정의 문장과 겹치지 않게). 새 발은 el 바닥에서 4% 위에 닿는다 */
  W.worlds.jebi.def = '디스코드에 "내일 3시 회의"처럼 쓰면 구글 캘린더에 넣어 주고, 밤마다 다음 날 일정을 알려 주는 비서입니다.';
  W.jebiParts = {
    peek: function (host) {
      var cv = h('canvas', { class: 'jb-peek-cv', 'aria-hidden': 'true' }), bird = null, dead = false, t1 = 0;
      host.classList.add('jb-peek'); host.appendChild(cv);
      whenBird(function (B) {
        var go = function () {
          if (dead) return;
          if (!cv.clientHeight) { t1 = setTimeout(go, 80); return; }
          bird = B.create(cv, { scale: Math.max(0.7, Math.min(2.4, cv.clientHeight / 110)), t: 0.5, facing: -1, walk: false, rare: false, chatter: false, blush: false, input: false, floorFrac: 0.04 });
          requestAnimationFrame(function () { if (!dead) host.classList.add('jb-peek-in'); });
          t1 = setTimeout(function () { if (bird && !dead && !W.reduce) bird.poke(); }, 560);
        };
        go();
      });
      return {
        poke: function () { if (bird) bird.poke(); },
        destroy: function () { dead = true; clearTimeout(t1); if (bird) bird.destroy(); cv.remove(); host.classList.remove('jb-peek', 'jb-peek-in'); }
      };
    }
  };
})();
