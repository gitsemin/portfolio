/* 냥교수: 딴짓 탭을 보면 잡고, 핑계를 듣고, 시간이 다 되면 탭을 닫는다 */
'use strict';
(function () {
  var h = W.h, CAT = function (k) { return 'assets/cat-' + k + '.png'; };

  var TAB_DEFS = {
    doc: { title: '📄 통계 과제 - 문서', url: 'docs.example.com/stats-hw3', kind: 'work' },
    search: { title: '🔎 R lm() 사용법', url: 'search.example.com/?q=R+lm+회귀분석', kind: 'work' },
    shorts: { title: '▶ 쇼츠 · 고양이 모음', url: 'shorts.example.com/cats', kind: 'play', what: '쇼츠로 고양이 영상 넘기는 거', min: 3 },
    insta: { title: '📷 릴스', url: 'insta.example.com/reels', kind: 'play', what: '릴스 내리는 거', min: 2 },
    toon: { title: '💬 웹툰 · 신작', url: 'toon.example.com/new', kind: 'play', what: '웹툰 정주행하는 거', min: 5 },
    shop: { title: '🛍️ 겨울 패딩 특가', url: 'shop.example.com/sale', kind: 'play', what: '패딩 장바구니 담는 거', min: 4 }
  };
  var WORKY = /자료|참고|레퍼|과제|공부|강의|찾|검색|예시|설명|코드|에러|오류|문서|교수|수업|정리|복습|발표/;
  var LAZY = /그냥|심심|재밌|잠깐만|딱\s*하나|머리\s*식|힐링|궁금해서/;

  function page(id, goal) {
    if (id === 'doc') return h('div', { class: 'pg-doc', html: '<h3>3주차 과제: 회귀분석</h3><p>' + W.esc(goal) + '</p><p>1. mtcars 데이터에서 mpg를 wt로 설명하는 모형을 세우고 결과를 해석하시오.</p><pre>fit &lt;- lm(mpg ~ wt, data = mtcars)\nsummary(fit)\n# 여기서부터 해석 쓰기 ✍️</pre><p style="color:#999">커서가 깜빡이는 중…</p>' });
    if (id === 'search') return h('div', { class: 'pg-doc', html: '<h3>R lm() 함수로 단순회귀 하기</h3><p>lm(y ~ x)는 최소제곱법으로 직선을 적합합니다. summary()로 계수와 R²를 볼 수 있어요.</p><pre>coef(fit)   # 절편과 기울기\nconfint(fit)</pre>' });
    if (id === 'shorts') return h('div', { class: 'pg-short' }, h('div', { class: 'reel', style: 'background:linear-gradient(#ff6f91,#ffc75f)' }, [h('div', { class: 'big' }, '🐱'), 'cat_daily_kr\n상자에 들어가는 고양이 ㅋㅋ #shorts', h('div', {}, '♥ 12.3만  💬 842')]));
    if (id === 'insta') return h('div', { class: 'pg-short' }, h('div', { class: 'reel', style: 'background:linear-gradient(#845ec2,#ff9671)' }, [h('div', { class: 'big' }, '💃'), 'dance_challenge_kr\n요즘 유행하는 챌린지 🔥', h('div', {}, '♥ 8.1만')]));
    if (id === 'toon') return h('div', { class: 'pg-web' }, ['🦸', '🧙', '🐉', '👻', '🏫', '💘'].map(function (e, i) { return h('div', { style: 'background:hsl(' + (i * 50) + ',80%,90%)' }, e); }));
    return h('div', { class: 'pg-web' }, ['🧥', '🧣', '🧤', '👟', '🎒', '🧢'].map(function (e, i) { return h('div', { style: 'background:hsl(' + (20 + i * 30) + ',70%,92%)' }, e); }));
  }

  W.worlds.nyang = {
    title: '냥교수',
    line: '딴짓하면 Claude가 화면을 보고 잡아요. 핑계도 들어 줘요',
    name: '냥교수 <small>딴짓 잡는 데스크톱 고양이</small>',
    home: '<div class="home nyang"><span class="tag">🐾 냥교수 감시중</span><span class="clock"></span>' +
      '<img class="hero-img px" src="assets/cat-watch.png" alt=""><div class="t">냥교수가 사는 화면</div>' +
      '<div class="l">쇼츠 탭을 열어 보세요. 딱 걸려요</div><span class="tap">눌러서 들어가기</span></div>',
    info: W.infoCard({
      title: '냥교수',
      what: '화면 구석의 고양이가 지금 띄운 창을 Claude에게 보여 주고, 오늘 할 일과 관계없으면 말을 걸고 시간이 지나면 탭을 닫아요. 핑계를 쓰면 지금 화면과 최근 30분 창 기록을 함께 보고 믿을지 정해요.',
      build: ['혼자 기획·개발, 도트 고양이 8가지 표정을 직접 찍음', '3주 동안 커밋 242개, v0.11까지. 시나리오 시험과 가짜 화면 시뮬레이터로 판정을 검사', '비밀번호·은행·결제 창은 아예 찍지 않고, 판정이 끝난 화면은 바로 지움'],
      publish: ['Windows 바탕화면 앱으로 매일 켜 둠. API 키 없이 구독 Claude CLI(claude -p)로 판정', '제비서 위젯 안의 "같이 공부" 모드로도 붙임'],
      validate: ['제 공부 시간에 직접 씀. "잡으면 안 되는데 잡는 것보다 잡아야 하는데 안 잡는 게 많았어" 같은 제 불만이 다음 버전이 됨', '로그에서 헛부름·놓친 딴짓 수를 세어 버전마다 비교'],
      ai: ['판정 자체를 Claude가 함(이미지 + 창 기록 + 오늘 메모를 읽고 일/휴식/딴짓 판단)', '5분마다 Claude가 새 로그를 읽고 잘못 잡은 경우를 찾아 고치는 개선 루프', '독립 리뷰 세션이 코드를 검토해 고칠 점 12건을 찾아 반영'],
      stack: ['Python', 'pywebview', 'Claude CLI', 'Playwright 스크린샷 QA', '도트 그림'],
      note: '이 체험판은 미리 정한 규칙으로 판정해요. 진짜 냥교수는 Claude가 실제 화면을 보고 판단해요. 시간은 빨리 감기(1초 = 1분)예요.'
    }),

    mount: function (root) {
      var T = W.timers();
      var goal = '통계 과제 R 회귀분석 코드 짜기';
      var tabs = ['doc', 'search', 'shorts', 'insta', 'toon'], closed = [], active = 'doc';
      var st = { focus: 0, streak: 0, caught: 0, churu: 0, offFor: 0, excused: {}, catching: null };
      var tabsEl, pageEl, addrEl, catImg, catSay, badge, restoreBtn;

      var goalIn;
      root.appendChild(h('div', { class: 'ny' }, [
        h('div', { class: 'ny-goal' }, ['🎯 지금 할 일', goalIn = h('input', { value: goal, 'aria-label': '지금 할 일', oninput: function () { goal = goalIn.value || '할 일'; } }),
          h('span', { class: 'stat' }, '쇼츠·릴스·웹툰 탭을 눌러 보세요')]),
        h('div', { class: 'browser' }, [
          tabsEl = h('div', { class: 'tabs' }),
          h('div', { class: 'addr' }, ['◀ ▶ ⟳', addrEl = h('span'), '⋮']),
          pageEl = h('div', { class: 'page' })
        ])
      ]));
      var cat = h('div', { class: 'ny-cat', title: '쓰다듬기', onclick: function () { pet(); } }, [
        catImg = h('img', { src: CAT('watch'), alt: '냥교수' }),
        catSay = h('div', { class: 'bubble' }, '오늘도 감시한다옹. 할 일부터 하자옹.')
      ]);
      badge = h('div', { class: 'ny-badge' });
      restoreBtn = h('button', { class: 'chipbtn restore', hidden: true, onclick: restore }, '↩ Ctrl+Shift+T 탭 되살리기');
      root.appendChild(cat); root.appendChild(badge); root.appendChild(restoreBtn);

      function face(k, s) { catImg.src = CAT(k); if (s) { catSay.textContent = s; catSay.animate([{ transform: 'scale(.85)' }, { transform: 'scale(1)' }], { duration: 220 }); } }
      function renderTabs() {
        tabsEl.innerHTML = '';
        tabs.forEach(function (id) {
          var d = TAB_DEFS[id];
          tabsEl.appendChild(h('div', { class: 'tab' + (id === active ? ' on' : ''), 'data-id': id, onclick: function () { open(id); } }, [
            d.title,
            h('button', { class: 'xx', 'aria-label': '탭 닫기', onclick: function (e) { e.stopPropagation(); closeTab(id, true); } }, '×')
          ]));
        });
        tabsEl.appendChild(h('div', { class: 'tab', title: '새 탭', onclick: function () {
          var spare = ['shop', 'toon', 'insta', 'shorts'].filter(function (k) { return tabs.indexOf(k) < 0; })[0];
          if (spare) { tabs.push(spare); open(spare); } else W.sound.blip();
        } }, '+'));
      }
      function open(id) {
        active = id; renderTabs();
        var d = TAB_DEFS[id];
        addrEl.textContent = d.url; pageEl.innerHTML = ''; pageEl.appendChild(page(id, goal));
        st.offFor = 0; W.sound.blip();
        if (d.kind === 'work') face('watch', W.pick(['좋다옹, 그거다옹.', '집중 잘하고 있다옹.', '그 탭이면 봐준다옹.']));
      }
      function closeTab(id, byUser) {
        var el = tabsEl.querySelector('[data-id="' + id + '"]');
        var after = function () {
          tabs = tabs.filter(function (t) { return t !== id; }); closed.push(id);
          if (active === id) open(tabs.filter(function (t) { return TAB_DEFS[t].kind === 'work'; })[0] || tabs[0] || 'doc');
          else renderTabs();
          restoreBtn.hidden = byUser;
        };
        if (el) { el.classList.add('closing'); T.t(after, 480); } else after();
      }
      function restore() {
        var id = closed.pop(); if (!id) return;
        tabs.push(id); restoreBtn.hidden = !closed.length; open(id);
        face('hmm', '되살렸다옹? 지켜보고 있다옹…');
      }
      function pet() {
        if (st.catching) return;
        W.sound.meow(); face('happy', W.pick(['골골골…', '거기 좋다옹 ♡', '츄르 주면 더 좋다옹']));
        T.t(function () { if (!st.catching) face('watch'); }, 1600);
      }
      function renderBadge() {
        badge.innerHTML = '<b>●</b> 감시중<br>집중 ' + st.focus + '분 · 연속 ' + st.streak + '분<br>걸림 ' + st.caught + ' · 츄르 ' + st.churu + ' 🐟';
      }

      /* ---------- 잡기 ---------- */
      function line(d) {
        return W.pick(['스읍~ 학생, ' + d.what + ' 다 보인다옹. ', '어허, ' + d.what + ' 딱 걸렸다옹. ', '학생… ' + d.what + ' 지금 할 때냐옹? ']) + '"' + goal + '" 하러 가자옹.';
      }
      function judge(text, d) {
        if (!text.trim()) return { ok: false, say: '아무 말도 안 쓰면 핑계도 아니다옹.' };
        var goalWords = goal.split(/\s+/).filter(function (w) { return w.length > 1; });
        var related = WORKY.test(text) || goalWords.some(function (w) { return text.indexOf(w) >= 0; });
        if (LAZY.test(text) && !related) return { ok: false, say: '그건 핑계다옹. 지금 화면엔 ' + d.what.replace(/ 거$/, '') + '만 보인다옹.' };
        if (related) {
          var n = /\d+\s*분/.test(text) ? Math.min(10, +text.match(/(\d+)\s*분/)[1]) : d.min;
          return { ok: true, n: n, say: '화면이랑 최근 기록 보니 말이 된다옹. ' + n + '분만 봐준다옹.' };
        }
        return { ok: false, say: '음… 과제랑 무슨 상관인지 모르겠다옹. 한 번 더 말해 보라옹.' };
      }
      function startCatch(id) {
        var d = TAB_DEFS[id], left = 15, tries = 0, ta, bar, verdict, card;
        st.catching = id; st.caught++; st.streak = 0; renderBadge();
        W.sound.alarm(); face('angry');
        var ov = h('div', { class: 'catch' }, [card = h('div', { class: 'catch-card' }, [
          h('div', { class: 'ribbon' }, '딱 걸렸다옹'),
          h('div', { class: 'catch-row' }, [h('img', { src: CAT('angry'), alt: '' }), h('div', { class: 'bubble' }, line(d))]),
          bar = h('div', { class: 'bar' }, [h('i'), h('span', {}, left + '초 뒤에 탭 닫는다옹')]),
          h('div', { style: 'font-size:13px;margin-bottom:4px' }, '한 줄 해명 (일이면 어떤 일인지 써라옹)'),
          ta = h('textarea', { placeholder: '예) 과제에 넣을 고양이 행동 자료 찾는 중 / 10분만 쉴게' }),
          verdict = h('div', { class: 'verdict' }),
          h('div', { class: 'btns' }, [
            h('button', { onclick: function () { submit(); } }, '해명 보내기'),
            h('button', { onclick: function () { finish('back'); } }, '돌아갈게'),
            h('button', { class: 'warm', onclick: function () { finish('rest'); } }, '5분만 쉴게')
          ])
        ])]);
        root.appendChild(ov);
        var tick = T.i(function () {
          left--; bar.firstChild.style.transform = 'scaleX(' + (left / 15) + ')';
          bar.lastChild.textContent = left > 0 ? left + '초 뒤에 탭 닫는다옹' : '시간 끝';
          if (left <= 0) finish('timeout');
        }, 1000);
        function submit() {
          verdict.innerHTML = '<span class="typing"><i></i><i></i><i></i></span> 화면이랑 기록 보는 중…';
          var r = judge(ta.value, d); tries++;
          T.t(function () {
            verdict.textContent = r.say;
            if (r.ok) { st.excused[id] = r.n; W.sound.ding(); T.t(function () { finish('excused'); }, 1300); }
            else if (tries >= 2) { T.t(function () { finish('timeout'); }, 1300); }
            else card.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 250 });
          }, 900);
        }
        function finish(how) {
          clearInterval(tick); if (!st.catching) return; st.catching = null; ov.remove();
          if (how === 'timeout') { face('angry', '탭 꺼버렸다옹. 할 일 하자옹.'); W.sound.pop(); closeTab(id, false); }
          if (how === 'back') { face('happy', '착하다옹. 츄르 하나 주고 싶다옹.'); open('doc'); }
          if (how === 'rest') { st.excused[id] = 5; face('sleep', '5분만이다옹. 쿨쿨…'); }
          if (how === 'excused') face('happy', st.excused[id] + '분 지나면 다시 본다옹.');
        }
      }

      /* ---------- 1초 = 1분 ---------- */
      T.i(function () {
        if (st.catching) return;
        var d = TAB_DEFS[active];
        if (d.kind === 'work') {
          st.focus++; st.streak++;
          if (st.streak && st.streak % 25 === 0) { st.churu++; W.sound.ding(); face('happy', '25분 집중! 츄르 하나 줬다옹 🐟'); }
        } else if (st.excused[active] > 0) {
          st.excused[active]--;
          if (!st.excused[active]) { face('hmm', '봐준 시간 끝났다옹…'); st.offFor = 1; }
        } else {
          st.offFor++;
          if (st.offFor === 1) face('think', '흠… 이건 무슨 탭이냐옹…');
          if (st.offFor === 2) face('think', 'Claude한테 화면 보여 주는 중… 🔍');
          if (st.offFor >= 3) startCatch(active);
        }
        renderBadge();
      }, 1000);

      renderTabs(); open('doc'); renderBadge();
      return function () { T.clear(); };
    }
  };
  W.order.push('nyang');
})();
