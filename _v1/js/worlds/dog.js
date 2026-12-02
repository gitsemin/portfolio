/* 딴짓하면 짖는개: 디스코드 공부방 뽀모도로 + 폰 딴짓 감시 + 통계 카드 */
'use strict';
(function () {
  var h = W.h;
  var PEOPLE = [
    { id: 'me', name: '나', color: '#ffc8a8', min: 0 },
    { id: 'mj', name: '민지', color: '#b8e6d0', min: 0 },
    { id: 'dy', name: '도윤', color: '#cdd5ff', min: 0 }
  ];
  var APPS = [{ id: 'insta', i: '📷', n: '인스타 릴스' }, { id: 'yt', i: '▶️', n: '유튜브 쇼츠' }, { id: 'toon', i: '💬', n: '웹툰' }];
  var FOCUS = 25, BREAK = 5;              // 분. 체험판은 1초 = 1분
  var BARK_AFTER = 6;                     // 폰 딴짓 60초 = 체험판 6초(10배속)

  W.worlds.dog = {
    title: '딴짓하면 짖는개',
    line: '친구들 디스코드 공부방을 지키는 봇. 딴짓하면 멘션하며 짖어요',
    name: '딴짓하면 짖는개 <small>디스코드 공부방 봇 · 24시간 운영</small>',
    home: '<div class="home dog"><span class="tag">🔊 공부방 · 3명 집중중</span><span class="clock"></span>' +
      '<span class="deco" style="left:12%;top:26%">🦴</span><span class="deco" style="right:12%;top:60%">🐾</span>' +
      '<img class="hero-img" src="assets/dog.jpg" alt="" style="border-radius:24px"><div class="t">짖는개가 사는 화면</div>' +
      '<div class="l">공부 중에 폰으로 릴스를 보면… 멍!</div><span class="tap">눌러서 들어가기</span></div>',
    info: W.infoCard({
      title: '딴짓하면 짖는개 (studypot)',
      what: '디스코드 음성 채널에서 다 같이 뽀모도로를 돌리는 봇이에요. 집중 시간엔 마이크를 끄고, 공부 중에 SNS를 1분 넘게 보면 채널에서 그 사람을 부르며 짖어요.',
      build: ['혼자 기획·개발. 통계 카드·잔디·예약 카드를 Pillow로 직접 그림', '자동 테스트 1,431개. DB 버전을 6번 올리면서 옛 기록이 안 깨지게 마이그레이션', 'PC 감시 프로그램은 화면이 아니라 "분류"만 보내고 SSH 터널로만 서버에 닿게 함'],
      publish: ['Oracle Cloud 무료 서버에 Docker로 24시간 운영', '배포 스크립트 한 줄로 배포하고 배포 전 서버 백업을 받음'],
      validate: ['친구들 디스코드 서버 여러 곳에서 매일 씀', '"빈 방 종료 30초로", "공부 시간 = 마이크 끈 시간" 같은 친구 요청을 그날 바로 배포', '실사용 로그를 보고 "60초 연속"이 안 채워지는 문제를 찾아 판정을 고침'],
      ai: ['채팅이 잡담으로 흐르면 LLM이 판단해 짧게 잔소리(잡담 재현율 97%)', 'Claude Code가 명세 문서(PLAN 24장)를 기준으로 만들고, 리뷰 문서로 다시 검토', '시안 6개를 렌더해 친구들에게 고르게 한 뒤 구현'],
      stack: ['Python', 'discord.py', 'Oracle Cloud', 'Docker', 'SQLite', 'Pillow', 'Gemini Flash Lite'],
      note: '이 체험판은 브라우저 안의 가짜 디스코드예요. 시간은 빨리 감기(1초 = 1분)예요.'
    }),

    mount: function (root) {
      var T = W.timers();
      var ppl = PEOPLE.map(function (p) { return Object.assign({}, p, { min: 0, distract: 0 }); });
      var phase = 'idle', left = 0, status = null, using = null, useFor = 0, lastBark = -99, clock = 0, pomos = 0;
      var log, startBtn, statBtn, appBtns = {}, meter, vcList;

      function pf(p, size) { return h('span', { class: 'pf', style: 'background:' + p.color + (size ? ';width:' + size + 'px;height:' + size + 'px' : '') }, p.name[0]); }
      var ui = h('div', { class: 'dc' }, [
        h('nav', { class: 'dc-servers' }, [h('i', { class: 'on' }, '📚'), h('i', {}, '🎮'), h('i', {}, '🎨'), h('i', {}, '＋')]),
        h('div', { class: 'dc-ch' }, [
          h('h6', {}, '📚 우리 공부방'),
          h('div', { class: 'c on' }, '# 공부-보드'), h('div', { class: 'c' }, '# 잡담'),
          h('div', { class: 'c', style: 'margin-top:8px' }, '🔊 같이 공부'),
          vcList = h('div')
        ]),
        h('div', { class: 'dc-main' }, [
          h('div', { class: 'dc-top' }, ['# 공부-보드', h('span', {}, '짖는개가 지키는 채널')]),
          log = h('div', { class: 'dc-log' }),
          h('div', { class: 'dc-in' }, [
            startBtn = h('button', { class: 'go', onclick: start }, '/시작 25분'),
            statBtn = h('button', { onclick: function () { post(card('오늘')); } }, '/통계 오늘'),
            h('button', { onclick: help }, '/도움말')
          ])
        ]),
        h('aside', { class: 'dc-side' }, [
          h('h6', { style: 'margin:0 0 6px;color:#fff;font-size:14px' }, '📱 내 폰'),
          h('div', { class: 'phone' }, h('div', { class: 'scr' }, [h('b', {}, '딴짓해 보기')].concat(
            APPS.map(function (a) { return appBtns[a.id] = h('button', { class: 'app', onclick: function () { useApp(a); } }, [h('i', {}, a.i), a.n]); }),
            [meter = h('div', { class: 'meter' }, h('i')), h('small', { style: 'color:#888' }, '1분 넘게 보면 짖어요')]))),
          h('p', { class: 'hint' }, '공부 중에 폰 앱을 눌러 보세요. 진짜는 PC 감시 프로그램이 ActivityWatch 기록을 읽어 분류만 서버로 보내요.'),
          h('span', { class: 'speed' }, '⏩ 체험판: 1초 = 1분')
        ])
      ]);
      root.appendChild(ui);

      function renderVC() {
        vcList.innerHTML = '';
        ppl.forEach(function (p) {
          vcList.appendChild(h('div', { class: 'vc-mem' + (phase === 'break' ? ' talk' : '') }, [pf(p), p.name, h('span', { class: 'mic' }, phase === 'focus' ? '🔇' : '🎙️')]));
        });
      }
      function now() { var d = new Date(); return W.fmtTime(d.getHours(), d.getMinutes()); }
      function post(bodyNode, opts) {
        opts = opts || {};
        var m = h('div', { class: 'dm' + (opts.bark ? ' bark' : '') }, [
          h('div', { class: 'av' }, opts.me ? pf(ppl[0], 40) : h('img', { src: 'assets/dog.jpg', alt: '' })),
          h('div', {}, [h('div', { class: 'nm', html: opts.me ? '<span style="color:#fff">나</span><time>' + now() + '</time>' : '딴짓하면 짖는개<span class="bot">봇</span><time>' + now() + '</time>' }),
            typeof bodyNode === 'string' ? h('div', { class: 'body', html: bodyNode }) : bodyNode])
        ]);
        log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
      }
      function statusEmbed() {
        var foc = phase === 'focus', total = foc ? FOCUS : BREAK, done = total - left;
        var bars = ''; for (var i = 0; i < 6; i++) bars += i < Math.round(done / total * 6) ? '▰' : '▱';
        return h('div', { class: 'embed' + (foc ? '' : ' brk') }, [
          h('div', { class: 'h' }, (foc ? '🔴 집중 ' : '🟢 휴식 ') + bars),
          h('div', { class: 'big' }, left + '분 남음 · ' + (foc ? '휴식까지' : '집중까지')),
          h('div', { class: 'sm' }, '뽀모도로 ' + (pomos + (foc ? 1 : 0)) + '개째 · 1분마다 고쳐 써요'),
          h('div', { class: 'faces' }, ppl.map(function (p) { var s = pf(p); s.className = ''; return s; }))
        ]);
      }
      function refreshStatus() { if (!status) return; var b = status.querySelector('.embed'); b.replaceWith(statusEmbed()); }

      function help() {
        post('<b>명령어</b>\n/시작 · /통계 · /예약 잡기 · /디데이 추가 · /내기록\n집중 시간엔 마이크를 꺼 드려요. 딴짓하면 짖어요 🐶', {});
      }
      function start() {
        if (phase !== 'idle') return;
        post('/시작 25분', { me: true });
        phase = 'focus'; left = FOCUS; startBtn.disabled = true; renderVC();
        W.sound.ding();
        status = post(h('div', {}, [h('div', { class: 'body', html: '<span class="mention">@같이 공부</span> 집중 시작! 마이크 꺼 둘게요 🤫' }), statusEmbed()]));
      }
      function card(label) {
        var list = ppl.slice().sort(function (a, b) { return b.min - a.min; }), max = Math.max(1, list[0].min);
        var colors = ['#1f77d0', '#e2a600', '#17a37c'], medals = ['🥇', '🥈', '🥉'];
        var tot = Math.max.apply(null, ppl.map(function (p) { return p.min; }));
        return h('div', { class: 'stat-card' }, [
          h('div', { class: 'tt' }, [h('img', { src: 'assets/dog.jpg', alt: '' }), label + ' 공부']),
          h('div', { style: 'font-size:12px;color:#8a7a70' }, '딴짓하면 짖는개가 지켜봤어요')
        ].concat(list.map(function (p, i) {
          return h('div', { class: 'r' }, [h('span', {}, medals[i]), h('span', {}, p.name),
            h('div', { class: 'bar2' }, h('i', { style: 'width:' + (p.min / max * 100) + '%;background:' + colors[i] })),
            h('b', {}, Math.floor(p.min / 60) + ':' + String(p.min % 60).padStart(2, '0'))]);
        }), [h('div', { class: 'tot' }, '🐾 다 같이 ' + Math.floor(tot / 60) + ':' + String(tot % 60).padStart(2, '0') + ' 함께했어요'),
          h('div', { style: 'font-size:11.5px;color:#8a7a70;margin-top:6px' }, '공부 시간 = 집중 중 마이크 끈 시간 · 딴짓한 시간은 빠져요')]));
      }
      function bark(p, app) {
        lastBark = clock; W.sound.bark();
        post('<span class="mention">@' + p.name + '</span> 멍! 멍멍! 🐶\n' + app.i + ' ' + app.n + ' 1분째예요. 같이 공부해요!', { bark: true });
      }
      function useApp(a) {
        if (using && using.id === a.id) { using = null; useFor = 0; }
        else { using = a; useFor = 0; W.sound.blip(); }
        Object.keys(appBtns).forEach(function (k) { appBtns[k].classList.toggle('on', !!using && using.id === k); });
        meter.firstChild.style.width = '0%';
        if (using && phase !== 'focus') post('<span style="opacity:.7">(지금은 ' + (phase === 'idle' ? '세션 전' : '휴식 시간') + '이라 안 짖어요. /시작 하고 다시 눌러 보세요)</span>');
      }

      /* 폰 감시: 100ms마다, 6초면 짖음 */
      T.i(function () {
        if (!using || phase !== 'focus') return;
        useFor += .1;
        meter.firstChild.style.width = Math.min(100, useFor / BARK_AFTER * 100) + '%';
        if (useFor >= BARK_AFTER) { bark(ppl[0], using); useFor = -6; }   // 다음 짖기까지 쉼
      }, 100);

      /* 1초 = 1분 */
      T.i(function () {
        clock++;
        if (phase === 'idle') return;
        left--;
        if (phase === 'focus') {
          ppl.forEach(function (p) { if (!(p.id === 'me' && using)) p.min++; });
          if (left === 14 && Math.random() < .9) bark(ppl[1], APPS[1]);    // 친구도 가끔 딴짓
        }
        if (left <= 0) {
          if (phase === 'focus') {
            pomos++; phase = 'break'; left = BREAK; W.sound.ding();
            status = post(h('div', {}, [h('div', { class: 'body', html: '🎉 집중 끝! 5분 쉬어요. 마이크 풀어 드릴게요' }), statusEmbed()]));
          } else {
            phase = 'idle'; status = null; startBtn.disabled = false; W.sound.ding();
            post(h('div', {}, [h('div', { class: 'body' }, '세션 끝! 오늘 기록이에요 📊'), card('오늘')]));
          }
          renderVC();
        } else refreshStatus();
      }, 1000);

      renderVC();
      post('안녕하세요! 저는 이 공부방을 지키는 개예요 🐶\n<b>/시작 25분</b>을 눌러 같이 공부를 시작해 보세요. 공부 중에 오른쪽 폰으로 릴스를 보면… 짖어요.');
      return function () { T.clear(); };
    }
  };
  W.order.push('dog');
})();
