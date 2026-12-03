/* 03 딴짓하면 짖는개: 가상 데스크톱 위 디스코드 공부방 창 + 폰 + PC 감시 카드 */
'use strict';
(function () {
  var h = W.h;
  function svg(inner, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" aria-hidden="true" focusable="false">' + inner + '</svg>'; }
  var ST = ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  var ICON = {
    discord: svg('<path fill="currentColor" d="M19.3 5.6A16.6 16.6 0 0 0 15.2 4.3l-.5 1.1a15.4 15.4 0 0 0-5.4 0l-.5-1.1a16.6 16.6 0 0 0-4.1 1.3C2.1 9.5 1.4 13.3 1.7 17a16.7 16.7 0 0 0 5.1 2.6l1.1-1.7c-.6-.2-1.2-.5-1.7-.9l.4-.3a11.9 11.9 0 0 0 10.8 0l.4.3c-.5.4-1.1.7-1.7.9l1.1 1.7a16.7 16.7 0 0 0 5.1-2.6c.4-4.3-.7-8.1-3-11.4ZM8.7 14.8c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z"/>'),
    hash: svg('<path' + ST + ' d="M10 3 8 21M16 3l-2 18M4 8.5h16.5M3.5 15.5H20"/>', 18),
    speaker: svg('<path fill="currentColor" d="M3 9.5v5h3.5L11 18.5v-13L6.5 9.5H3Z"/><path' + ST + ' d="M14.5 9a4 4 0 0 1 0 6M17 6.5a7.5 7.5 0 0 1 0 11"/>', 18),
    mic: svg('<rect x="9" y="2.5" width="6" height="11.5" rx="3" fill="currentColor"/><path' + ST + ' d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
    micOff: svg('<rect x="9" y="2.5" width="6" height="11.5" rx="3" fill="currentColor"/><path' + ST + ' d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/><path d="M4 3.5 20 20.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
    headset: svg('<path' + ST + ' d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="13.5" width="5" height="7.5" rx="2" fill="currentColor"/><rect x="16" y="13.5" width="5" height="7.5" rx="2" fill="currentColor"/>'),
    plus: svg('<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 7v10M7 12h10" stroke="#383A40" stroke-width="2.2" stroke-linecap="round"/>', 22),
    add: svg('<path' + ST + ' d="M12 5v14M5 12h14"/>'),
    chev: svg('<path' + ST + ' d="m7 10 5 5 5-5"/>', 16),
    slash: svg('<path' + ST + ' d="M15 4 9 20"/>', 16),
    signal: '<svg viewBox="0 0 18 12" width="15" height="10" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5" width="3" height="7" rx="1" fill="currentColor"/><rect x="10" y="2.5" width="3" height="9.5" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" opacity=".35"/></svg>',
    battery: '<svg viewBox="0 0 26 12" width="22" height="10" aria-hidden="true"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="15" height="8" rx="1.6" fill="currentColor"/><rect x="23.5" y="4" width="2" height="4" rx="1" fill="currentColor" opacity=".45"/></svg>'
  };
  var APPS = [
    { id: 'snap', name: '스냅', obj: '스냅을', color: '#C8235F', glyph: svg('<rect x="4" y="4" width="16" height="16" rx="5"' + ST + '/><circle cx="12" cy="12" r="3.6"' + ST + '/><circle cx="17" cy="7" r="1.1" fill="currentColor"/>', 26) },
    { id: 'shorts', name: '숏폼', obj: '숏폼을', color: '#E0262D', glyph: svg('<path d="M9 7v10l8-5-8-5Z" fill="currentColor"/>', 26) },
    { id: 'toon', name: '웹툰', obj: '웹툰을', color: '#00A651', glyph: svg('<path d="M4.5 5h15v10.5h-9L6 19.5v-4H4.5V5Z" fill="currentColor"/>', 24) },
    { id: 'board', name: '커뮤니티', obj: '커뮤니티를', color: '#2F4FCB', glyph: svg('<path' + ST + ' d="M6 8h12M6 12h12M6 16h7"/>', 24) }
  ];
  var DOCK = [
    svg('<circle cx="12" cy="12" r="8"' + ST + '/><path' + ST + ' d="M12 8v4l3 2"/>', 22),
    svg('<path' + ST + ' d="M7 4h10v16H7zM10 8h4M10 12h4"/>', 22),
    svg('<path' + ST + ' d="M4 6h16M4 12h16M4 18h10"/>', 22),
    svg('<circle cx="12" cy="12" r="3"' + ST + '/><path' + ST + ' d="M12 3v3M12 18v3M3 12h3M18 12h3"/>', 22)
  ];
  var PEOPLE = [   // 체험판 가상 인물. 오늘 이미 공부한 분은 데모 값
    { id: 'me', name: '나', color: '#5865F2', min: 35, pomo: 1 },
    { id: 'mj', name: '강현', color: '#3BA55C', min: 72, pomo: 2 },
    { id: 'dy', name: '보리', color: '#E8920C', min: 48, pomo: 1 }
  ];
  var FOCUS = 25, BREAK = 5, LIMIT = 60;   // 분, 분, 초(폰 연속 사용)
  var CHAT_STUDY = /공부|과제|시험|문제|풀이|질문|강의|정리|모르|개념|복습|예습|숙제|레포트|리포트|발표|교재|단원|암기|기출/;

  /* ================= 케이스 viz ================= */
  var VIZ_BARK =
    '<div class="viz dg-vzw" role="img" aria-label="공부 시간은 음성 채널에서 마이크를 끈 시간으로 잽니다. 딴짓은 ActivityWatch 기록을 PC에서 분류하고, 분류 결과만 SSH 터널로 봇에 보내 멘션합니다. 잡담 100개 중 97개를 골라냅니다.">' +
    '<svg class="dg-vz dg-vz-d" viewBox="0 0 800 280" aria-hidden="true">' +
    '<text class="vz-t" x="4" y="34">STUDY TIME</text>' +
    '<line data-draw x1="10" y1="72" x2="550" y2="72" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="10" cy="72" r="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="280" cy="72" r="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="550" cy="72" r="6" fill="var(--ink)"/>' +
    '<text class="dg-vz-l" x="4" y="102">음성 채널</text>' +
    '<text class="dg-vz-l" x="280" y="102" text-anchor="middle">마이크 끈 시간</text>' +
    '<text class="dg-vz-l" x="556" y="102" text-anchor="end">= 공부 시간</text>' +
    '<text class="vz-t" x="4" y="164">BARK</text>' +
    '<line data-draw x1="10" y1="202" x2="550" y2="202" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<line data-draw x1="145" y1="202" x2="415" y2="202" stroke="var(--signal)" stroke-width="3"/>' +
    '<text class="vz-t" x="280" y="188" text-anchor="middle">분류 결과만 전송</text>' +
    '<circle cx="10" cy="202" r="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="145" cy="202" r="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="280" cy="202" r="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="415" cy="202" r="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="550" cy="202" r="7" fill="var(--signal)"/>' +
    '<text class="dg-vz-l" x="4" y="232">ActivityWatch</text>' +
    '<text class="dg-vz-l" x="145" y="232" text-anchor="middle">PC 분류</text>' +
    '<text class="dg-vz-l" x="280" y="232" text-anchor="middle">SSH 터널</text>' +
    '<text class="dg-vz-l" x="415" y="232" text-anchor="middle">봇</text>' +
    '<text class="dg-vz-l" x="556" y="232" text-anchor="end">@멘션</text>' +
    '<path d="M626 204 A74 74 0 0 1 774 204" fill="none" stroke="var(--line)" stroke-width="12"/>' +
    '<path data-draw d="M626 204 A74 74 0 0 1 773.67 197.04" fill="none" stroke="var(--signal)" stroke-width="12"/>' +
    '<text class="dg-vz-big" x="700" y="196" text-anchor="middle" data-count="97" data-suffix="%">97%</text>' +
    '<text class="vz-t" x="700" y="232" text-anchor="middle">잡담 100개 중 97개</text>' +
    '</svg>' +
    '<svg class="dg-vz dg-vz-m" viewBox="0 0 360 400" aria-hidden="true">' +
    '<text class="vz-t" x="0" y="12">STUDY TIME</text>' +
    '<line data-draw x1="10" y1="36" x2="10" y2="116" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="10" cy="36" r="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="10" cy="76" r="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="10" cy="116" r="6" fill="var(--ink)"/>' +
    '<text class="dg-vz-l" x="28" y="41">음성 채널</text><text class="dg-vz-l" x="28" y="81">마이크 끈 시간</text><text class="dg-vz-l" x="28" y="121">= 공부 시간</text>' +
    '<path d="M210 104 A62 62 0 0 1 334 104" fill="none" stroke="var(--line)" stroke-width="10"/>' +
    '<path data-draw d="M210 104 A62 62 0 0 1 333.72 98.17" fill="none" stroke="var(--signal)" stroke-width="10"/>' +
    '<text class="dg-vz-big" x="272" y="98" text-anchor="middle" data-count="97" data-suffix="%">97%</text>' +
    '<text class="vz-t" x="272" y="128" text-anchor="middle">잡담 100개 중 97개</text>' +
    '<text class="vz-t" x="0" y="184">BARK</text>' +
    '<line data-draw x1="10" y1="208" x2="10" y2="368" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<line data-draw x1="10" y1="248" x2="10" y2="328" stroke="var(--signal)" stroke-width="3"/>' +
    '<circle cx="10" cy="208" r="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="10" cy="248" r="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="10" cy="288" r="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="10" cy="328" r="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<circle cx="10" cy="368" r="7" fill="var(--signal)"/>' +
    '<text class="dg-vz-l" x="28" y="213">ActivityWatch</text><text class="dg-vz-l" x="28" y="253">PC 분류</text><text class="dg-vz-l" x="28" y="293">SSH 터널</text><text class="dg-vz-l" x="28" y="333">봇</text><text class="dg-vz-l" x="28" y="373">@멘션</text>' +
    '<text class="vz-t" x="124" y="292">분류 결과만 전송</text>' +
    '</svg></div>';
  /* 좁은 그림 칸(케이스 2단)에서도 글자가 12px 아래로 안 줄게 viewBox를 480 폭으로 그린다 */
  var VIZ_REQ =
    '<svg class="viz dg-vz dg-vz-req" role="img" viewBox="0 0 480 132" aria-label="친구가 기능을 요청하면 그날 바로 배포한 일이 여러 번 있었습니다">' +
    '<text class="vz-t" x="0" y="16">REQUEST</text>' +
    '<text class="vz-t" x="480" y="16" text-anchor="end">SAME-DAY DEPLOY</text>' +
    '<rect x="0" y="34" width="150" height="40" rx="20" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<text class="dg-vz-l" x="75" y="59" text-anchor="middle">친구의 기능 요청</text>' +
    '<line data-draw x1="160" y1="54" x2="306" y2="54" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 5"/>' +
    '<path d="M304 47 318 54 304 61Z" fill="var(--signal)"/>' +
    '<rect x="330" y="34" width="150" height="40" rx="20" fill="var(--signal)"/>' +
    '<text class="dg-vz-l dg-vz-on" x="405" y="59" text-anchor="middle">그날 바로 배포</text>' +
    '<text class="dg-vz-l dg-vz-s" x="240" y="104" text-anchor="middle">이런 일이 여러 번 있었습니다</text>' +
    '</svg>';

  /* 케이스 FIG: 실제 봇의 주간 카드 문법을 체험판 카드 코드로 다시 그림. 이름은 가상, 값은 '예시'로 표시한 지어낸 수다.
     처음엔 예시 값이 차 있고, '공부 시작'(또는 카드)을 누르면 0:00부터 짧은 가짜 세션이 돌며 다시 올라간다. 짖을 때마다 '나'의 짖음이 1 오른다.
     [이름, 막대 색, 막대 %, 메달 색, 예시 분, 예시 뽀모도로] 분은 막대 비율과 맞춘 값(430:320:210 = 86:64:42) */
  var CASE_ROWS = [['나', '#0A6FB0', 86, '#E9B528', 430, 17], ['강현', '#DB9A00', 64, '#AEB5BF', 320, 12], ['보리', '#0E9467', 42, '#C27A47', 210, 8]];
  var CASE_TOT = 180;
  function hm(v) { return Math.floor(v / 60) + ':' + ('0' + v % 60).slice(-2); }
  var CASE_CARD =
    '<figure class="dg-case" aria-label="봇이 채널에 올리는 주간 통계 카드의 구성. 사람별 공부 시간 막대, 뽀모도로 수와 짖은 횟수, 다 같이 공부한 시간이 들어간다. 이름은 가상이고 값은 예시다">' +
    '<div class="dg-case-dc" data-base-w="460">' +
      '<div class="dg-case-top"><span aria-hidden="true">' + ICON.hash + '</span><b aria-hidden="true">공부방</b><em aria-hidden="true">모각공 스터디</em>' +
        '<button class="dg-case-go" type="button" aria-label="공부 시작: 예시 값으로 짧은 가짜 세션을 돌려 시간이 올라가게 합니다">공부 시작</button>' +
        '<button class="dg-case-poke" type="button" aria-label="딴짓하기: 개가 짖는 메시지를 아래에 띄우고 짖은 횟수를 올립니다">딴짓하기</button></div>' +
      '<div class="dg-m used" aria-hidden="true"><div class="dg-used"><span class="dg-av" style="background:#5865F2;width:16px;height:16px;font-size:7px">나</span><b>나</b> 님이 <span class="dg-used-c">/통계 이번 주</span> 사용</div>' +
        '<div class="dg-m-av"><img src="assets/dog.jpg" alt=""></div><div class="dg-m-c"><div class="dg-m-h"><b class="dg-m-n bot">딴짓하면 짖는개</b><span class="dg-appb">APP</span><time>월요일 오전 9:00</time></div>' +
        '<div class="dg-embed stat"><div class="dg-card">' +
          '<div class="dg-c-h"><img src="assets/dog.jpg" alt=""><div><b>이번 주 공부</b><span>딴짓하면 짖는개가 지켜봤어요</span></div><em class="dg-case-ex">예시</em><em>WEEKLY</em></div>' +
          '<div class="dg-c-p" data-n="1">' + CASE_ROWS.map(function (r, i) {
            return '<div class="dg-c-r"><span class="dg-medal" style="background:' + r[3] + '">' + (i + 1) + '</span><b class="dg-c-n">' + r[0] + '</b>' +
              '<span class="dg-c-bar"><i style="--w:' + r[2] + '%;background:' + r[1] + '"></i></span><b class="dg-c-time dg-ex" data-to="' + r[4] + '">' + hm(r[4]) + '</b>' +
              '<span class="dg-c-chips"' + (i ? '' : ' data-n="2"') + '><span>뽀모도로 <i class="dg-ex" data-to="' + r[5] + '" data-raw>' + r[5] + '</i></span><span>짖음 <i class="dg-barks">0</i>회</span></span></div>';
          }).join('') + '</div>' +
          '<div class="dg-c-tot" data-n="3"><span>다 같이</span><b class="dg-ex" data-to="' + CASE_TOT + '">' + hm(CASE_TOT) + '</b><span>함께했어요</span></div>' +
          '<div class="dg-c-cap" data-n="4">공부 시간 = 마이크 끈 집중 시간</div>' +
        '</div></div></div></div>' +
      '<div class="dg-case-log" aria-live="polite"></div>' +
    '</div>' +
    '<ol class="dg-case-notes">' +
      '<li><b>01</b>사람별 막대. 길이는 이번 주 공부 시간이고, 순위대로 메달 색이 붙습니다.</li>' +
      '<li><b>02</b>뽀모도로를 몇 번 마쳤는지, 딴짓으로 몇 번 짖었는지가 이름 아래 붙습니다.</li>' +
      '<li><b>03</b>다 같이 집중한 시간은 아래 띠에 따로 나옵니다.</li>' +
      '<li><b>04</b>공부 시간의 정의를 카드에 적어 둡니다. 집중 중에 마이크를 끈 시간만 셉니다.</li>' +
    '</ol>' +
    '<figcaption class="mono">FIG. 03.1 봇이 그림으로 만들어 채널에 올리는 주간 카드를 웹 화면으로 다시 그렸습니다. 이름은 가상이고 값은 모두 예시입니다. 공부 시작을 누르면 가짜 세션이 돌고, 딴짓하기를 누르면 짖은 횟수가 오릅니다.</figcaption>' +
    '</figure>';

  /* 케이스 FIG 03.0 (접힌 화면의 주인공): 음성 채널 패널. '/시작'을 누르면 세 사람의 마이크가 .25초 간격으로 꺼지고
     25:00이 빨리 감기로 줄어드는 동안 마이크를 끈 사람만 공부 시간이 오른다. 타일을 누르면 그 사람 마이크를 켜고 끈다.
     화면에 처음 들어오면 한 번 저절로 돈다. 모션 줄이기에서는 '마이크 다 꺼짐' 완성 상태로 멈춰 있다 */
  var VIZ_MIC =
    '<figure class="dg-mic-fig" aria-label="음성 채널 집중실에 세 사람이 있습니다. 시작을 누르면 봇이 모두의 마이크를 끄고 25분 타이머가 줄어들며, 마이크를 끈 동안만 공부 시간이 오릅니다">' +
    '<div class="dg-vcp" data-base-w="460" data-phase="idle">' +
      '<div class="dg-vcp-top"><span aria-hidden="true">' + ICON.speaker + '</span><b>집중실</b><em>모각공 스터디</em>' +
        '<span class="dg-vcp-timer" aria-hidden="true"><i></i><span class="dg-vcp-k">집중</span><span class="dg-vcp-t">25:00</span></span></div>' +
      '<div class="dg-vcp-tiles">' + PEOPLE.map(function (p, i) {
        return '<button class="dg-vcp-tile" type="button" style="--i:' + i + '" data-i="' + i + '" aria-label="' + p.name + ' 마이크 켜고 끄기">' +
          '<span class="dg-vcp-av" style="background:' + p.color + '">' + p.name.charAt(0) + '</span><b>' + p.name + '</b>' +
          '<span class="dg-vcp-min"><i>0</i>분 공부</span>' +
          '<span class="dg-vcp-mic" aria-hidden="true"><i class="on">' + ICON.mic + '</i><i class="off">' + ICON.micOff + '</i></span></button>';
      }).join('') + '</div>' +
      '<div class="dg-vcp-msg" aria-live="polite"><img src="assets/dog.jpg" alt=""><p><b>딴짓하면 짖는개</b><span class="dg-vcp-say">다 모이면 <span class="dg-code">/시작</span>을 눌러 주세요.</span></p></div>' +
      '<div class="dg-vcp-bar"><button class="dg-vcp-go" type="button"><span aria-hidden="true">' + ICON.slash + '</span>시작 25분</button>' +
        '<span class="dg-vcp-rule">공부 시간 = 마이크를 끈 시간</span><span class="dg-vcp-ff" aria-hidden="true">1분 = 0.16초</span></div>' +
    '</div>' +
    '<figcaption class="mono">FIG. 03.0 음성 채널 화면을 웹으로 다시 그렸습니다. 시작을 누르면 봇이 모두의 마이크를 끄고, 타일을 누르면 그 사람만 마이크를 켜 볼 수 있습니다. 이름은 가상입니다.</figcaption>' +
    '</figure>';
  var VCP_SAY = {
    focus: '<span class="dg-men">@집중실</span> 25분 집중을 시작합니다. 모두 마이크를 껐어요.',
    peek: '<span class="dg-men">@{n}</span> 마이크가 켜져 있는 동안은 공부 시간에 들어가지 않아요.',
    brk: '<span class="dg-men">@집중실</span> 집중 끝. 5분 쉬어요. 마이크를 다시 켰어요.',
    done: '한 판 끝났어요. 마이크를 끈 시간만 공부 시간으로 남았습니다.'
  };
  function vcpInit(p) {
    if (p._on) return; p._on = true;
    var tiles = [].slice.call(p.querySelectorAll('.dg-vcp-tile')), mins = tiles.map(function (t) { return t.querySelector('.dg-vcp-min i'); });
    var tEl = p.querySelector('.dg-vcp-t'), kEl = p.querySelector('.dg-vcp-k'), say = p.querySelector('.dg-vcp-say'), go = p.querySelector('.dg-vcp-go');
    var still = W.reduce || document.documentElement.classList.contains('no-motion');
    var off = [false, false, false], min = [0, 0, 0], left = 0, sec = 0, timer = 0, flipT = [], phase = 'idle';
    function setSay(k, n) { say.innerHTML = VCP_SAY[k].replace('{n}', n || ''); var m = say.parentNode.parentNode; m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); }
    function paint() {
      tiles.forEach(function (t, i) { t.classList.toggle('muted', off[i]); t.setAttribute('aria-pressed', off[i] ? 'true' : 'false'); mins[i].textContent = min[i]; });
      tEl.textContent = sec ? Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2) : (left < 10 ? '0' : '') + left + ':00';
    }
    function setPhase(ph) { phase = ph; p.setAttribute('data-phase', ph); }
    function stop() { clearInterval(timer); timer = 0; sec = 0; p.removeAttribute('data-auto'); flipT.forEach(clearTimeout); flipT = []; }
    /* 화면에 들어오면 한 번: /시작 → 마이크가 .15초 간격으로 꺼지고, 25:00이 실제 시간으로 줄어든다. 그 상태(전원 음소거 + 진행 중)로 둔다.
       버튼은 '빨리 감기'가 되어 누르면 아래 start()의 한 판 전체를 빨리 감아 보여 준다 */
    function auto() {
      stop(); setPhase('focus'); left = 25; sec = 1500; min = [0, 0, 0]; kEl.textContent = '집중';
      p.setAttribute('data-auto', '');
      go.innerHTML = '<span aria-hidden="true">' + ICON.slash + '</span>빨리 감아 보기'; go.disabled = false;
      setSay('focus');
      if (still) { off = [true, true, true]; paint(); return; }
      tiles.forEach(function (t, i) { flipT.push(setTimeout(function () { off[i] = true; paint(); }, 300 + i * 150)); });
      flipT.push(setTimeout(function () {
        timer = setInterval(function () {
          if (sec > 1) sec--;
          if (sec % 60 === 0) off.forEach(function (o, i) { if (o) min[i]++; });
          paint();
        }, 1000);
      }, 300 + 3 * 150));
      paint();
    }
    function start() {
      stop(); setPhase('focus'); left = 25; min = [0, 0, 0]; kEl.textContent = '집중';
      go.textContent = '집중 중'; go.disabled = true;
      W.sound && W.sound.ding && W.sound.ding();
      setSay('focus');
      if (still) { off = [true, true, true]; paint(); go.disabled = false; go.textContent = '다시 시작'; return; }
      /* 마이크가 하나씩 꺼진다 */
      tiles.forEach(function (t, i) { flipT.push(setTimeout(function () { off[i] = true; paint(); }, 250 + i * 250)); });
      flipT.push(setTimeout(function () {
        timer = setInterval(function () {
          left--; off.forEach(function (o, i) { if (o) min[i]++; });
          if (left <= 0) {
            clearInterval(timer); setPhase('break'); left = 5; kEl.textContent = '휴식';
            off = [false, false, false]; setSay('brk'); W.sound && W.sound.ding && W.sound.ding();
            timer = setInterval(function () {
              left--; if (left > 0) return paint();
              stop(); setPhase('done'); left = 25; kEl.textContent = '다음 판'; setSay('done'); go.disabled = false; go.innerHTML = '<span aria-hidden="true">' + ICON.slash + '</span>다시 시작'; paint();
            }, 260);
          }
          paint();
        }, 160);
      }, 1100));
      paint();
    }
    go.addEventListener('click', start);
    tiles.forEach(function (t, i) {
      t.addEventListener('click', function () {
        off[i] = !off[i]; paint();
        if (phase === 'focus' && !off[i]) setSay('peek', PEOPLE[i].name);
      });
    });
    /* 모션 줄이기: 애니메이션 없이 완성 상태(전원 음소거 + 25:00 집중 중)로 바로 그린다 */
    if (still || !('IntersectionObserver' in window)) { auto(); return; }
    paint();
    var io = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect(); if (phase === 'idle') auto();
    }, { threshold: .4 });
    io.observe(p);
  }

  /* '멍!' 말풍선: 잉크 몸통 + 꼬리를 SVG 한 장(한 path)으로, 흰 외곽선 스티커. 짖는 순간마다 통 튀어나왔다 사라진다 */
  var WOOF_SVG = '<svg viewBox="0 0 100 88" aria-hidden="true" focusable="false"><path d="M40.1 74.8A46 36 0 1 0 22.4 67.6Q16 78 5 86Q24 85 40.1 74.8Z"/></svg>';
  function woof(text, cls) {
    return W.h('span', { class: 'dg-woof' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true', html: WOOF_SVG }, h('b', {}, text || '멍!'));
  }
  function popWoof(host, text, cls, ms) {
    if (!host) return null;
    var w = woof(text, cls);
    host.appendChild(w);
    setTimeout(function () { if (w.parentNode) w.parentNode.removeChild(w); }, ms || 1500);
    return w;
  }

  /* TOOLS 무대 행 캐릭터 훅 (V33 2.2): W.dogParts.peek(host) → 그만두기 함수.
     host 안(오른쪽 아래 기준)에 원형 프로필 개가 통 튀어 오르고 말풍선 '멍!'이 붙는다. 크기는 host의 --peek(기본 104px).
     움직임을 끄면 튀지 않고 그 자리에 서 있다. 소리는 내지 않는다(호버만으로 짖으면 시끄럽다) */
  W.dogParts = {
    peek: function (host) {
      if (!host) return function () {};
      var el = h('span', { class: 'dg-peek', 'aria-hidden': 'true' }, [
        h('span', { class: 'dg-peek-dog' }, h('img', { src: 'assets/dog.jpg', alt: '', width: '256', height: '235', decoding: 'async' })),
        woof('멍!', 'dg-peek-woof cream')
      ]);
      host.appendChild(el);
      requestAnimationFrame(function () { el.classList.add('on'); });
      var again = W.reduce ? 0 : setInterval(function () {   // 머무는 동안 2.4초마다 한 번 더 짖는다
        el.classList.remove('yap'); void el.offsetWidth; el.classList.add('yap');
      }, 2400);
      return function () {
        clearInterval(again); el.classList.remove('on'); el.classList.add('off');
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
      };
    },
    woof: popWoof
  };

  /* ================= 홈 미리보기 (V3): 한 번에 한 장면, SHELL이 data-step과 카메라를 움직인다 =================
     0 (주인공, 정지 화면도 이 단계) 음성 채널 무대가 가운데로 당겨지고 세 사람 마이크가 .25초 간격으로 꺼짐, 25:00이 줄어듦 → 1 강현이 폰으로 숏폼, 60초 게이지 → 2 채널에서 @강현 멘션 짖음
     → 3 주간 카드. 음성 채널, 폰 게이지, 채팅이 모든 단계에서 한 화면에 보이게 짠다(카메라 줌은 1~1.3만).
     장면 상태는 dog.css의 .home.dog[data-step] 규칙이 그린다. 기본값 0은 정지 화면과 같다 */
  function pm(who, color, body, cls) {
    return '<div class="dgp-m' + (cls ? ' ' + cls : '') + '">' + (who ? '<u style="background:' + color + '">' + who.charAt(0) + '</u>' : '<img src="assets/dog.jpg" alt="">') +
      '<div><p class="dgp-h"><b' + (who ? '' : ' class="bot"') + '>' + (who || '딴짓하면 짖는개') + '</b>' + (who ? '' : '<small>APP</small>') + '</p>' + body + '</div></div>';
  }
  /* 0단계 주인공: 음성 채널 화면을 카메라가 당겨 온 것처럼 가운데 크게. 타일 셋의 마이크가 .25s 간격으로 빨간 사선 마이크로 뒤집힌다 */
  var STAGE = '<div class="dgp-stage pv-stage" aria-hidden="true">' +
    '<div class="dgp-st-top">' + ICON.speaker + '<b>집중실</b><em>모각공 스터디</em><span class="dgp-st-all">' + ICON.micOff + '전원 음소거</span></div>' +
    '<div class="dgp-st-tiles">' + PEOPLE.map(function (p, i) {
      return '<span class="dgp-st-tile" style="--i:' + i + '"><u style="background:' + p.color + '">' + p.name.charAt(0) + '</u><b>' + p.name + '</b>' +
        '<span class="dgp-st-mic"><i class="on">' + ICON.mic + '</i><i class="off">' + ICON.micOff + '</i></span></span>';
    }).join('') + '</div>' +
    '<div class="dgp-st-timer"><small><i></i>뽀모도로 집중 중</small><span class="dgp-st-t">25:00</span></div>' +
    '</div>';
  var HOME = '<div class="home dog" data-step="0"><div class="pv-cam">' +
    '<div class="dgp-win"><div class="dgp-bar">' + ICON.discord + '모각공 스터디 · Discord</div><div class="dgp-dc">' +
      '<div class="dgp-rail"><i class="on"><img src="assets/dog.jpg" alt=""></i><i></i><i></i></div>' +
      '<div class="dgp-side"><b class="dgp-guild">모각공 스터디</b>' +
        '<span class="dgp-ch on">' + ICON.hash + '공부방</span><span class="dgp-ch">' + ICON.hash + '잡담</span>' +
        '<div class="pv-vc"><span class="dgp-vch">' + ICON.speaker + '집중실</span>' +
          PEOPLE.map(function (p, i) { return '<span class="dgp-vm" style="--i:' + i + '"><u style="background:' + p.color + '">' + p.name.charAt(0) + '</u>' + p.name + '<i>' + ICON.micOff + '</i></span>'; }).join('') +
        '</div><div class="dgp-conn"><b>음성 연결됨</b>집중실 / 모각공 스터디</div></div>' +
      '<div class="dgp-main"><header>' + ICON.hash + '공부방</header><div class="dgp-log">' +
        pm('강현', '#3BA55C', '<p>오늘은 4시까지 같이 해요</p>') +
        pm('보리', '#E8920C', '<p>좋아요 바로 시작해요</p>') +
        '<p class="dgp-cmd k0"><u style="background:#5865F2">나</u><b>나</b>님이 <span>/시작 25분</span> 사용</p>' +
        pm('', '', '<p><span class="dgp-men">@집중실</span> 25분 집중을 시작합니다. 모두 마이크를 껐어요.</p><div class="dgp-emb"><b>집중 중</b><strong>25:00</strong><i><s></s></i></div>', 'k0') +
        pm('', '', '<p><span class="dgp-men">@강현</span> 멍! 멍멍!<br>숏폼을 1분 넘게 보고 있어요.</p>', 'k2 pv-bark') +
        pm('', '', '<div class="dgp-card pv-card"><div class="dgp-c-h"><img src="assets/dog.jpg" alt=""><b>이번 주 공부</b><em>WEEKLY</em></div>' +
          '<div class="dgp-c-p">' + [['강현', '#0A6FB0', 100, '#E9B528'], ['보리', '#DB9A00', 74, '#AEB5BF'], ['나', '#0E9467', 56, '#C27A47']].map(function (r, i) {
            return '<span class="dgp-c-r" style="--i:' + i + '"><i style="background:' + r[3] + '">' + (i + 1) + '</i><b>' + r[0] + '</b><span><s style="--w:' + r[2] + '%;background:' + r[1] + '"></s></span></span>'; }).join('') +
          '</div><div class="dgp-c-cap">공부 시간 = 마이크 끈 집중 시간</div></div>', 'k3') +
      '</div></div>' +
    '</div></div>' +
    '<div class="dgp-phone pv-phone"><div class="dgp-scr">' +
      '<div class="dgp-feed"><b><i style="background:#E0262D">' + APPS[1].glyph + '</i>숏폼</b>' +
        '<div class="pv-meter"><small>강현이 연속으로 보는 중</small><span class="dgp-cnt"></span><i><s></s></i><em>1분 넘음</em></div></div>' +
      '<div class="dgp-bn"><i>' + ICON.discord + '</i><span><b>딴짓하면 짖는개</b>@강현 멍! 멍멍!</span></div>' +
    '<span class="dgp-who">강현의 폰</span></div></div>' + STAGE +
    '</div><span class="home-strip">03 · 딴짓하면 짖는개 · CLICK TO ENTER</span></div>';
  /* 케이스 카드 만지기: 개(봇 아바타)가 커서 쪽으로 고개를 돌리고, 올리면 꼬리 치듯 흔들고,
     누르거나 '딴짓하기'를 누르면 짖는다. 문구는 체험판 barkMe와 같고, 메시지는 최근 2개만 남긴다 */
  var pokeN = 0;
  function caseBark(dc) {
    var a = APPS[pokeN++ % APPS.length], log = dc.querySelector('.dg-case-log'), now = new Date();
    if (!log) return;
    W.sound.bark();
    var m = W.h('div', { class: 'dg-m dg-case-bark', html: '<div class="dg-m-av"><img class="dg-dog" src="assets/dog.jpg" alt=""></div><div class="dg-m-c"><div class="dg-m-h"><b class="dg-m-n bot">딴짓하면 짖는개</b><span class="dg-appb">APP</span><time>오늘 ' + W.fmtTime(now.getHours(), now.getMinutes()) + '</time></div>' +
      '<div class="dg-m-t"><span class="dg-men">@나</span> 멍! 멍멍! ' + a.obj + ' 1분 넘게 보고 있어요.</div></div>' });
    log.appendChild(m);
    while (log.children.length > 2) log.removeChild(log.firstChild);
    if (!W.reduce) popWoof(m.querySelector('.dg-m-av'), '멍!', 'at-av', 1400);
    var chip = dc.querySelector('.dg-c-chips span:nth-child(2)');   // 첫 줄(나)의 '짖은 횟수'
    var bc = chip && chip.querySelector('.dg-barks'); if (bc) bc.textContent = +bc.textContent + 1;
    [chip].concat([].slice.call(dc.querySelectorAll('.dg-dog'))).forEach(function (x) {
      if (!x) return; x.classList.remove('barking'); void x.offsetWidth; x.classList.add('barking');
    });
    if (!W.reduce && !document.documentElement.classList.contains('no-motion') && dc.animate) dc.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 300 });
  }
  /* 가짜 세션: 막대가 0에서 차오르고 시간·뽀모도로가 0부터 예시 값까지 센다. 다시 누르면 처음부터 */
  function caseRun(dc) {
    if (dc._run) return;
    var nums = [].slice.call(dc.querySelectorAll('.dg-ex')), bars = [].slice.call(dc.querySelectorAll('.dg-c-bar i'));
    var btn = dc.querySelector('.dg-case-go'), dur = W.reduce ? 0 : 2400, t0 = performance.now();
    dc._run = true; dc.classList.add('running'); W.sound.blip && W.sound.blip();
    if (btn) btn.textContent = '공부 중…';
    function paint(k) {
      nums.forEach(function (n) {
        var v = Math.round(+n.getAttribute('data-to') * k);
        n.textContent = n.hasAttribute('data-raw') ? v : hm(v);
      });
      bars.forEach(function (b) { b.style.width = 'calc(var(--w) * ' + k.toFixed(3) + ')'; });
    }
    (function step(now) {
      var k = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3);
      paint(e);
      if (k < 1) return requestAnimationFrame(step);
      dc._run = false; dc.classList.remove('running');
      if (btn) btn.textContent = '다시 시작';
    })(t0);
  }
  /* v3.6 53-1: 히어로에 있던 훅 문장 + 마이크 꺼짐 시계 칩을 딴짓개 케이스 제목 아래로. 칩은 같은 케이스 목업(음성 채널)의 타이머를 그대로 따라 센다 */
  function caseHook() {
    var art = document.getElementById('case-dog'), hd = art && art.querySelector('.case-h');
    if (!hd || art.querySelector('.dg-hook')) return;
    var p = h('p', { class: 'dg-hook', html: '집중 시간이 되면 봇이 모두의 <em>마이크를 끕니다.</em>' +
      '<span class="dg-hook-clock" aria-hidden="true">' + ICON.micOff + '<b>25:00</b></span>' });
    hd.parentNode.insertBefore(p, hd.nextSibling);
    var src = art.querySelector('.dg-vcp-t'), out = p.querySelector('.dg-hook-clock b');
    if (!src || !('MutationObserver' in window)) return;
    var vcp = src.closest('.dg-vcp');
    function sync() { var m = /(\d+):(\d\d)/.exec(src.textContent); if (m && vcp.getAttribute('data-phase') !== 'idle') out.textContent = ('0' + m[1]).slice(-2) + ':' + m[2]; }
    new MutationObserver(sync).observe(src, { childList: true, characterData: true, subtree: true });
    sync();
  }
  function caseInit() {
    caseHook();
    [].forEach.call(document.querySelectorAll('.dg-vcp'), vcpInit);
    [].forEach.call(document.querySelectorAll('.dg-case-dc'), function (dc) {
      [].forEach.call(dc.querySelectorAll('img[src$="dog.jpg"]'), function (img) { img.classList.add('dg-dog'); });
      dc.addEventListener('click', function (e) {
        if (e.target.closest('.dg-case-poke, .dg-dog')) caseBark(dc);
        else if (e.target.closest('.dg-case-go, .dg-card')) caseRun(dc);
      });
      if (W.reduce) return;
      dc.addEventListener('pointermove', function (e) {
        [].forEach.call(dc.querySelectorAll('.dg-dog'), function (img) {
          var r = img.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
          var k = Math.min(1, Math.hypot(dx, dy) / 160);   // 가까울수록 덜, 멀면 끝까지 돌린다
          var ang = Math.atan2(dy, dx);
          img.style.setProperty('--ry', (Math.cos(ang) * 32 * k).toFixed(1) + 'deg');
          img.style.setProperty('--rx', (-Math.sin(ang) * 24 * k).toFixed(1) + 'deg');
        });
      });
      dc.addEventListener('pointerleave', function () {
        [].forEach.call(dc.querySelectorAll('.dg-dog'), function (img) { img.style.removeProperty('--ry'); img.style.removeProperty('--rx'); });
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', caseInit); else setTimeout(caseInit);

  var WALL = 'radial-gradient(120% 90% at 80% -10%, #2A2C33 0%, #16171A 55%)';

  W.worlds.dog = {
    no: '03',
    title: '딴짓하면 짖는개',
    line: '디스코드 음성 채널에서 집중 시간이 되면 봇이 모두의 마이크를 꺼서 다 같이 뽀모도로를 하게 해 줍니다. 공부 중에 SNS를 1분 넘게 보면 채널에서 멘션하며 짖고, 서버에서 24시간 켜져 친구들 공부방 여러 곳에서 매일 씁니다.',
    status: 'LIVE · 친구 공부방에서 매일 사용',
    live: true,
    name: '딴짓하면 짖는개 <small>디스코드 공부방 뽀모도로 봇</small>',
    home: HOME,
    wall: WALL,
    preview: {
      still: 0,
      steps: [
        { dur: 5200, cap: '집중 시간이 되면 봇이 모두의 마이크를 끄고 25:00 뽀모도로가 시작됩니다', focus: '.pv-stage', zoom: 1.6 },
        { dur: 2200, cap: '공부 중에 폰으로 SNS를 1분 넘게 보면', focus: '.pv-phone', zoom: 1.2 },
        { dur: 1800, cap: '채널에서 그 사람을 멘션하며 짖습니다', focus: '.pv-bark', zoom: 1.3 },
        { dur: 2000, cap: '마이크를 끈 시간이 주간 공부 카드로 쌓입니다', focus: '.pv-card', zoom: 1.25 }
      ],
      /* 0단계: 마이크가 다 꺼진 뒤 타이머가 줄어들기 시작한다(빨리 감기). 정지 화면은 25:00 그대로 */
      enter: function (home, i) {
        var t = home.querySelector('.dgp-st-t');
        if (!t) return;
        t.textContent = '25:00';
        if (i !== 0) return;
        home.classList.remove('dg-go'); void home.offsetWidth; home.classList.add('dg-go');
        var s = 1500, id = 0, t0 = setTimeout(function () {
          id = setInterval(function () { s--; t.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }, 160);
        }, 2150);
        return function () { clearTimeout(t0); clearInterval(id); };
      }
    },
    case: {
      headline: '모두의 마이크를 꺼서 다 같이 뽀모도로',
      meta: [
        ['ROLE', '기획 · 개발 · 운영 혼자'],
        ['PERIOD', '24시간 운영 중'],
        ['STACK', 'Python · Discord'],
        ['STATUS', '친구들이 매일 사용']
      ],
      what: '디스코드 음성 채널에서 집중 시간이 되면 봇이 모두의 마이크를 꺼서 다 같이 뽀모도로를 하게 해 줍니다. 공부 중에 SNS를 1분 넘게 보면 채널에서 그 사람을 멘션하며 짖습니다.',
      chapters: [
        { id: 'what', label: '무엇을 하나', crit: ['BUILD'],
          body: '<p>디스코드 음성 채널에서 집중 시간이 되면 봇이 모두의 마이크를 꺼서 다 같이 뽀모도로(정해 둔 시간만큼 집중하고 쉬기를 반복)를 하게 해 줍니다. 친구들과 음성 채널에 모여 있다가 집중이 시작되면 알림음이 울리고, 그때부터는 말없이 각자 공부합니다.</p><p>공부 중에 폰으로 SNS를 1분 넘게 보면 채널에서 그 사람을 멘션하며 짖습니다. 누가 이번 주에 얼마나 공부했는지는 카드 그림으로 만들어 올려 주고, 20주 동안의 공부 기록(잔디), 공부방 예약, 시험까지 남은 날(디데이) 이미지도 만들어 줍니다.</p>',
          viz: VIZ_MIC },
        { id: 'measure', label: '공부 시간을 무엇으로 셀까', crit: ['BUILD'],
          body: '<p>공부 시간은 집중 중에 마이크를 끈 시간으로 정했습니다. 공부방에서 원래 하던 행동을 기준으로 삼아서, 따로 누를 버튼이 늘지 않습니다.</p><p>시작 버튼과 종료 버튼을 따로 두면 누르는 걸 잊는 순간 기록이 틀어집니다. 이미 하고 있는 행동을 재면 기록이 자연스럽게 남습니다. 그렇게 쌓인 시간이 매주 이 카드로 채널에 올라갑니다.</p>',
          viz: CASE_CARD },
        { id: 'bark', label: '짖는 순간', crit: ['AI-NATIVE'],
          body: '<p>공부 중에 SNS를 1분 넘게 보면 채널에서 그 사람을 멘션하며 짖습니다. 무엇을 보고 있는지는 각자의 컴퓨터에서 먼저 가려내고, 서버에는 그 결과만 보냅니다. 화면 내용은 밖으로 나가지 않습니다.</p><p>채팅이 잡담으로 흐르면 AI가 짧게 잔소리를 합니다. 잡담 100개 중 97개를 골라냅니다.</p>' },
        { id: 'users', label: '누가 쓰나', crit: ['VALIDATE'],
          body: '<p>서버에서 24시간 켜져 있고, 친구들의 디스코드 공부방 여러 곳에서 씁니다. 친구가 요청한 기능을 그날 바로 넣어 준 일이 여러 번 있었습니다.</p>',
          viz: VIZ_REQ },
        { id: 'tech', label: '기술 메모', crit: ['PUBLISH'],
          body: '<p>Python과 discord.py로 만들었고, 주간 카드와 잔디 이미지는 Pillow로 그립니다. Oracle Cloud 무료 서버에서 Docker로 24시간 돌아갑니다. 상시 연결과 음성 채널이 필요해서 서버리스 대신 늘 켜져 있는 서버를 골랐습니다.</p><p>PC 감시 프로그램은 ActivityWatch 기록을 읽어 분류한 결과만 SSH 터널로 봇에 보냅니다. 잡담 판정은 LLM(Gemini Flash Lite)이 맡고, 잡담 재현율은 97%입니다. 자동 테스트는 1,431개입니다.</p>',
          viz: VIZ_BARK }
      ],
      metrics: [
        { text: '24시간', label: '서버에서 늘 켜져 있음' },
        { value: 97, suffix: '%', label: '잡담 100개 중 97개를 골라냄' },
        { text: '여러 곳', label: '친구들 디스코드 공부방에서 사용' }
      ],
      bpv: {
        build: ['Python, discord.py, Pillow로 혼자 개발', '자동 테스트 1,431개'],
        publish: ['Oracle Cloud 무료 서버, Docker, 24시간'],
        validate: ['친구들 디스코드 서버 여러 곳에서 사용', '친구 요청을 그날 배포한 기록 여러 번'],
        ai: ['잡담 판정과 잔소리를 LLM이 함(잡담 100개 중 97개를 골라냄)', 'PC 감시는 화면 대신 분류 결과만 전송']
      },
      note: '이 체험판은 브라우저 안의 가짜 디스코드입니다. 시간은 1초가 1분입니다.'
    },

    mount: function (root) {
      var T = W.timers();
      var ppl = PEOPLE.map(function (p) { return { id: p.id, name: p.name, color: p.color, min: p.min, pomo: p.pomo, barks: 0, mic: true, talk: false }; });
      var me = ppl[0], dy = ppl[2];
      var phase = 'idle', left = 0, clock = 0, status = null, statusEdited = false;
      var using = null, useSec = 0, barked = false, waitBark = null, waitStart = null, micNoticed = false, friendBarked = false, coach = null;
      var t0 = new Date(), holdV = 0;
      var pvoice, log, vcBox, vstrip, input, userMic, typing, compose, foldT, tclock, cmdBtns = {}, pclock, pdate, banner, homeV, feedV, feedHead, pMeter, pmTxt, pmSec, pmBar, wCat, wBar, wSec, wTxt, wSent;
      var sent = false, world = root.closest ? root.closest('.world') : null;

      function pad(n) { return String(n).padStart(2, '0'); }
      function hm(m) { return Math.floor(m / 60) + ':' + pad(m % 60); }
      function simDate(off) { return new Date(t0.getTime() + (clock + (off || 0)) * 60000); }
      /* 폰 상태 표시줄, 잠금 화면, 작업 표시줄, 메시지 시각이 모두 이 한 가짜 시계(clock)에서 같은 모양으로 나온다 */
      function clockTxt(off) { var d = simDate(off); return W.fmtTime(d.getHours(), d.getMinutes()); }
      function stamp(off) { return '오늘 ' + clockTxt(off); }
      function av(p, s) { return h('span', { class: 'dg-av', style: 'background:' + p.color + ';width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * .42) + 'px', 'aria-hidden': 'true' }, p.name.charAt(0)); }
      function txt(html) { return h('div', { class: 'dg-m-t', html: html }); }
      function men(n) { return '<span class="dg-men">@' + n + '</span>'; }

      /* ---------- 데스크톱 ---------- */
      var d = W.desk(root, {
        os: 'win',
        wallpaper: WALL,
        task: [{ id: 'discord', label: 'Discord', icon: ICON.discord }]
      });
      d.el.classList.add('dg-desk');


      /* ---------- 디스코드 창 ---------- */
      function ch(name, on) { return h('div', { class: 'dg-ch' + (on ? ' on' : '') }, [h('span', { html: ICON.hash }), name]); }
      function cmd(id, name, opt, desc, fn) {
        return cmdBtns[id] = h('button', { class: 'dg-cmd', type: 'button', 'data-cmd': id, 'aria-label': name + (opt ? ' ' + opt : ''), onclick: function () { fold(true); fn(); } }, [
          h('span', { class: 'dg-cmd-ic', html: ICON.slash }),
          h('span', { class: 'dg-cmd-main' }, [h('b', {}, name), opt ? h('span', { class: 'dg-cmd-opt' }, opt) : null]),
          h('span', { class: 'dg-cmd-d' }, desc)
        ]);
      }
      var dc = h('div', { class: 'dg-dc' }, [
        h('nav', { class: 'dg-rail', 'aria-label': '서버 목록' }, [
          h('span', { class: 'dg-sv home', html: ICON.discord }),
          h('span', { class: 'dg-sep' }),
          h('span', { class: 'dg-sv on', title: '모각공 스터디' }, h('img', { src: 'assets/dog.jpg', alt: '' })),
          h('span', { class: 'dg-sv' }, '과제'), h('span', { class: 'dg-sv' }, '동아리'),
          h('span', { class: 'dg-sv add', html: ICON.add })
        ]),
        h('div', { class: 'dg-side' }, [
          h('header', { class: 'dg-guild' }, [h('b', {}, '모각공 스터디'), h('span', { html: ICON.chev })]),
          h('div', { class: 'dg-chs' }, [
            h('div', { class: 'dg-cat' }, '채팅 채널'),
            ch('공부방', true), ch('잡담'), ch('디데이'),
            h('div', { class: 'dg-cat' }, '음성 채널'),
            h('div', { class: 'dg-ch voice' }, [h('span', { html: ICON.speaker }), '집중실']),
            vcBox = h('div', { class: 'dg-vc' })
          ]),
          h('div', { class: 'dg-conn' }, [h('b', {}, [h('i'), '음성 연결됨']), h('span', {}, '집중실 / 모각공 스터디')]),
          h('div', { class: 'dg-user' }, [av(me, 32), h('div', { class: 'dg-user-n' }, [h('b', {}, '나'), h('span', {}, '집중실에 있음')]),
            userMic = h('button', { class: 'dg-ib', type: 'button', onclick: toggleMic }),
            h('span', { class: 'dg-ib', html: ICON.headset })])
        ]),
        h('div', { class: 'dg-main' }, [
          h('header', { class: 'dg-top' }, [h('span', { class: 'dg-top-h', html: ICON.hash }), h('b', {}, '공부방'), h('span', { class: 'dg-topic' }, '다 같이 뽀모도로 · 딴짓하면 짖습니다')]),
          vstrip = h('div', { class: 'dg-vstrip' }),
          log = h('div', { class: 'dg-log', role: 'log', 'aria-live': 'polite', 'aria-label': '#공부방 메시지' }),
          compose = h('div', { class: 'dg-compose mini' }, [
            typing = h('div', { class: 'dg-typing', 'aria-hidden': 'true' }),
            h('div', { class: 'dg-cmds', role: 'group', 'aria-label': '슬래시 명령' }, [
              h('div', { class: 'dg-cmds-h' }, [h('img', { src: 'assets/dog.jpg', alt: '' }), '딴짓하면 짖는개', h('span', {}, '명령어')]),
              cmd('start', '/시작', '분: 25', '다 같이 25분 집중을 시작합니다', start),
              cmd('stats', '/통계', '기간: 오늘', '오늘 공부 시간 카드를 받습니다', stats),
              cmd('help', '/도움말', '', '명령어와 규칙을 봅니다', help)
            ]),
            h('form', { class: 'dg-in', onsubmit: send }, [h('span', { class: 'dg-plus', html: ICON.plus }),
              input = h('input', { type: 'text', placeholder: '#공부방에 메시지 보내기', 'aria-label': '#공부방에 메시지 보내기', maxlength: '200', autocomplete: 'off', enterkeyhint: 'send' })])
          ])
        ])
      ]);
      W.win(d, { id: 'discord', title: '모각공 스터디 · Discord', icon: ICON.discord, theme: 'dark', x: '3%', y: '4%', w: '64%', h: '86%', cls: 'dg-win', body: dc });

      /* 슬래시 명령: 평소엔 한 줄 칩, 입력창을 누르거나 / 를 치면 펼친 목록 */
      function fold(on) { clearTimeout(foldT); compose.classList.toggle('mini', on); }
      input.addEventListener('focus', function () { fold(false); });
      input.addEventListener('input', function () { if (input.value.charAt(0) === '/') fold(false); });
      compose.addEventListener('focusout', function (e) {
        if (e.relatedTarget && compose.contains(e.relatedTarget)) return;
        clearTimeout(foldT); foldT = setTimeout(function () { if (!compose.contains(document.activeElement)) fold(true); }, 250);
      });

      /* 작업 표시줄 시계도 체험판 시간으로 (fx의 20초 갱신은 떼어 낸 원래 노드에만 간다) */
      var vclock = d.tray.querySelector('.vd-clock');
      if (vclock) { tclock = vclock.cloneNode(false); vclock.replaceWith(tclock); }

      /* ---------- 폰 ---------- */
      var appBtns = APPS.map(function (a) {
        return h('button', { class: 'dg-app', type: 'button', 'data-app': a.id, onclick: function () { openApp(a); } }, [
          h('span', { class: 'dg-app-i', style: 'background:' + a.color, html: a.glyph }), h('span', { class: 'dg-app-n' }, a.name)]);
      });
      d.area.appendChild(h('div', { class: 'dg-phone', role: 'group', 'aria-label': '내 폰' }, h('div', { class: 'dg-phone-scr' }, [
        h('div', { class: 'dg-sb' }, [pclock = h('span', { class: 'mono' }), h('span', { class: 'dg-sb-r', html: ICON.signal + ICON.battery })]),
        banner = h('div', { class: 'dg-banner', 'aria-hidden': 'true' }),
        homeV = h('div', { class: 'dg-home' }, [
          h('div', { class: 'dg-lock' }, [pdate = h('span'), h('b', { class: 'dg-lock-t' })]),
          pvoice = h('div', { class: 'dg-pv' }),
          h('div', { class: 'dg-grid' }, appBtns),
          h('div', { class: 'dg-tapme', 'aria-hidden': 'true' }, [h('span', {}, '↑'), '여기를 눌러 SNS 열기']),
          h('div', { class: 'dg-dock', 'aria-hidden': 'true', html: DOCK.map(function (g) { return '<i>' + g + '</i>'; }).join('') })
        ]),
        feedV = h('div', { class: 'dg-feed', hidden: true }, [
          feedHead = h('div', { class: 'dg-f-h' }),
          h('div', { class: 'dg-f-v' }, [h('i', { class: 'dg-f-prog' }), h('div', { class: 'dg-f-side', html: '<i></i><i></i><i></i>' }),
            pMeter = h('div', { class: 'dg-f-meter', 'aria-hidden': 'true' }, [pmTxt = h('small'),
              h('div', { class: 'dg-f-ring', html: '<svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" pathLength="100"/></svg>' }, pmSec = h('b', { class: 'mono' }))]),
            h('div', { class: 'dg-f-cap', html: '<b></b><span></span><span></span>' })])
        ]),
        h('button', { class: 'dg-homebar', type: 'button', 'aria-label': '홈 화면으로', onclick: closeApp }, h('i'))
      ])));

      pmBar = pMeter.querySelector('.fg');
      /* 코치 2단계 기준점: 폰 왼쪽 가장자리 아래쪽. 말풍선이 이 점 왼쪽(채팅창과 폰 사이)에 떠서 결과 요소를 가리지 않는다 */
      d.area.appendChild(h('span', { class: 'dg-anchor', 'aria-hidden': 'true' }));

      /* ---------- PC 감시 카드 ---------- */
      d.area.appendChild(h('aside', { class: 'dg-watch', 'aria-label': 'PC 감시 상태' }, [
        h('div', { class: 'dg-w-h' }, [h('i'), 'PC 감시 · 분류 결과만 전송']),
        h('div', { class: 'dg-w-r' }, [h('span', {}, '지금 분류'), wCat = h('b', {}, '공부')]),
        h('div', { class: 'dg-w-bar' }, wBar = h('i')),
        h('div', { class: 'dg-w-r sm' }, [wTxt = h('span', {}, '집중 시간에만 잽니다'), wSec = h('span', { class: 'mono' }, '0:00 / 1:00')]),
        h('div', { class: 'dg-w-r sm' }, [h('span', {}, '서버로 가는 것'), wSent = h('code', {}, '{"분류":"공부"}')])
      ]));

      /* ---------- 메시지 ---------- */
      function msg(who, parts, o) {
        o = o || {};
        var bot = who === 'bot';
        var m = h('div', { class: 'dg-m' + (o.hl ? ' hl' : '') + (o.used ? ' used' : '') }, [
          o.used ? h('div', { class: 'dg-used' }, [av(me, 16), h('b', {}, '나'), ' 님이 ', h('span', { class: 'dg-used-c' }, o.used), ' 사용']) : null,
          h('div', { class: 'dg-m-av' }, bot ? h('img', { src: 'assets/dog.jpg', alt: '' }) : av(who, 40)),
          h('div', { class: 'dg-m-c' }, [h('div', { class: 'dg-m-h' }, [
            h('b', { class: 'dg-m-n' + (bot ? ' bot' : '') }, bot ? '딴짓하면 짖는개' : who.name),
            bot ? h('span', { class: 'dg-appb' }, 'APP') : null,
            h('time', {}, stamp(o.off)),
            o.tag ? h('span', { class: 'dg-tag' }, o.tag) : null
          ])].concat(parts))
        ]);
        log.appendChild(m);
        log.scrollTop = o.top && m.offsetHeight > log.clientHeight - 24 ? m.offsetTop - 8 : log.scrollHeight;
        /* 모바일: 글이 목록보다 길면 카드 아래 끝이 칩 줄 위에 오게(카드가 목록보다 크면 카드 머리부터) */
        var em = d.el.classList.contains('compact') && m.offsetHeight > log.clientHeight && m.querySelector('.dg-embed');
        if (em) { var et = m.offsetTop + em.offsetTop; log.scrollTop = em.offsetHeight + 12 > log.clientHeight ? et - 6 : et + em.offsetHeight + 6 - log.clientHeight; }
        return m;
      }
      function statusEmbed() {
        var foc = phase === 'focus', total = foc ? FOCUS : BREAK;
        return h('div', { class: 'dg-embed ' + (foc ? 'focus' : 'break') }, [
          h('div', { class: 'dg-e-t' }, foc ? '집중 중' : '쉬는 시간'),
          h('div', { class: 'dg-e-big' }, [h('span', { class: 'mono' }, pad(left) + ':00'), h('span', { class: 'dg-ff' }, [h('i'), '1초 = 1분 빨리감기']), h('small', {}, foc ? '남음 · 끝나면 5분 휴식' : '남음 · 끝나면 오늘 기록')]),
          h('div', { class: 'dg-e-bar' }, h('i', { style: 'width:' + ((total - left) / total * 100) + '%' })),
          h('div', { class: 'dg-e-f' }, [h('span', { class: 'dg-e-k' }, '참여'), h('span', { class: 'dg-e-ppl' }, ppl.map(function (p) {
            return h('span', { class: 'dg-e-p' }, [av(p, 22), p.mic ? null : h('i', { html: ICON.micOff })]);
          })), h('span', { class: 'dg-e-k' }, foc ? '마이크 꺼짐 · 공부 시간 재는 중' : '마이크 켜짐')]),
          h('div', { class: 'dg-e-foot' }, [h('img', { src: 'assets/dog.jpg', alt: '' }), '1분마다 이 메시지를 고쳐 씁니다'])
        ]);
      }
      function refreshStatus() {
        if (!status) return;
        var e = status.querySelector('.dg-embed'); if (e) e.replaceWith(statusEmbed());
        if (!statusEdited) { statusEdited = true; status.querySelector('.dg-m-h').appendChild(h('span', { class: 'dg-edited' }, '(수정됨)')); }
      }
      function card() {
        var list = ppl.slice().sort(function (a, b) { return b.min - a.min; }), max = Math.max(1, list[0].min);
        var together = Math.min.apply(null, ppl.map(function (p) { return p.min; }));
        var COL = ['#0A6FB0', '#DB9A00', '#0E9467'], MED = ['#E9B528', '#AEB5BF', '#C27A47'];
        var dt = simDate();
        return h('div', { class: 'dg-embed stat' }, h('div', { class: 'dg-card', role: 'img',
          'aria-label': '오늘 공부 카드. ' + list.map(function (p) { return p.name + ' ' + hm(p.min); }).join(', ') + '. 다 같이 ' + hm(together) }, [
          h('div', { class: 'dg-c-h' }, [h('img', { src: 'assets/dog.jpg', alt: '' }),
            h('div', {}, [h('b', {}, '오늘 공부'), h('span', {}, '딴짓하면 짖는개가 지켜봤어요')]),
            h('em', {}, (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일')]),
          h('div', { class: 'dg-c-p' }, list.map(function (p, i) {
            return h('div', { class: 'dg-c-r' }, [
              h('span', { class: 'dg-medal', style: 'background:' + MED[i] }, String(i + 1)),
              h('b', { class: 'dg-c-n' }, p.name),
              h('span', { class: 'dg-c-bar' }, h('i', { style: 'width:' + (p.min / max * 100) + '%;background:' + COL[i] })),
              h('b', { class: 'dg-c-time' }, hm(p.min)),
              h('span', { class: 'dg-c-chips' }, [h('span', {}, '뽀모도로 ' + p.pomo), h('span', {}, '짖음 ' + p.barks + '회')])
            ]);
          })),
          h('div', { class: 'dg-c-tot' }, [h('span', {}, '다 같이'), h('b', {}, hm(together)), h('span', {}, '함께했어요')]),
          h('div', { class: 'dg-c-cap' }, '공부 시간 = 마이크 끈 집중 시간')
        ]));
      }

      /* ---------- 음성 채널 ---------- */
      function renderVoice(anim) {
        vcBox.innerHTML = ''; vstrip.innerHTML = '';
        vstrip.appendChild(h('span', { class: 'dg-vs-l', html: ICON.speaker + '<span>집중실</span>' }));
        ppl.forEach(function (p, i) {
          var off = !p.mic ? h('span', { class: 'dg-mic' + (anim ? ' flip' : ''), style: '--i:' + i, html: ICON.micOff, title: '마이크 꺼짐' }) : null;
          vcBox.appendChild(h('div', { class: 'dg-vm' + (p.talk ? ' talk' : '') }, [av(p, 24), h('span', { class: 'dg-vm-n' }, p.name), off]));
          vstrip.appendChild(h('span', { class: 'dg-vs-m' + (p.talk ? ' talk' : '') }, [av(p, 26), off ? h('span', { class: 'dg-vs-off' + (anim ? ' flip' : ''), style: '--i:' + i, html: ICON.micOff }) : null]));
        });
        pvoice.innerHTML = '<span class="dg-pv-i">' + ICON.discord + '</span><span class="dg-pv-c"><small>Discord · 음성 연결됨</small><b>집중실</b><em>' +
          (phase === 'focus' ? '집중 중 · ' + pad(left) + ':00 남음' : phase === 'break' ? '쉬는 시간 · ' + pad(left) + ':00 남음' : '모각공 스터디') + '</em></span><span class="dg-pv-m' + (me.mic ? '' : ' off') + '">' + (me.mic ? ICON.mic : ICON.micOff) + '</span>';
        userMic.innerHTML = me.mic ? ICON.mic : ICON.micOff;
        userMic.classList.toggle('off', !me.mic);
        userMic.setAttribute('aria-label', me.mic ? '마이크 끄기' : '마이크 켜기');
      }
      function toggleMic() {
        me.mic = !me.mic; me.talk = false; renderVoice(); refreshStatus();
        if (phase === 'focus' && me.mic && !micNoticed) {
          micNoticed = true;
          msg('bot', [txt(men('나') + ' 마이크가 켜져 있는 동안은 공부 시간에 들어가지 않아요. 집중이 끝나면 다시 켜 드릴게요.')]);
        }
      }

      /* ---------- 명령 ---------- */
      function setCmds() { cmdBtns.start.classList.toggle('busy', phase !== 'idle'); if (phase !== 'idle') cmdBtns.start.classList.add('used'); }
      function start() {
        if (phase !== 'idle') { msg('bot', [txt('이미 ' + (phase === 'focus' ? '집중' : '휴식') + ' 중이에요. 이번 세션이 끝나면 다시 시작할 수 있어요.')], { used: '/시작' }); return; }
        phase = 'focus'; left = FOCUS; statusEdited = false;
        ppl.forEach(function (p) { p.mic = false; p.talk = false; });
        holdV = Date.now() + 1400; renderVoice(true); setCmds(); W.sound.ding();
        var intro = world && world.querySelector('.coach-intro'); if (intro) intro.classList.add('out');   // 체험판 안내 칩은 첫 명령과 함께 걷는다
        status = msg('bot', [txt(men('집중실') + ' 25분 집중을 시작합니다. 모두 마이크를 껐어요.'), statusEmbed()], { used: '/시작', top: true });
        burst();
        if (using) { useSec = 0; barked = false; sent = false; }
        setWatch();
        if (waitStart) { var f = waitStart; waitStart = null; f(); }   // 코치 1단계는 어디서 시작하든(버튼, 입력, 채팅 속 /시작) 여기서 넘어간다
      }
      /* 집중 시작 순간(1.2초): 데스크톱 전체 폭 위로 세 사람의 아바타에 큰 빨간 음소거 배지가 .15초 간격으로 붙고,
         커다란 25:00이 가운데로 미끄러져 들어온 뒤 채널의 집중 패널 타이머 자리로 날아가 앉는다. 클릭은 통과 */
      function burst() {
        if (W.reduce || document.documentElement.classList.contains('no-motion')) return;
        var old = d.area.querySelector('.dg-burst'); if (old) old.remove();
        var big = h('b', { class: 'dg-bu-t' }, '25:00');
        var b = h('div', { class: 'dg-burst', 'aria-hidden': 'true' }, [
          h('div', { class: 'dg-bu-ppl' }, ppl.map(function (p, i) {
            return h('span', { class: 'dg-bu-p', style: '--i:' + i }, [av(p, 76), h('b', {}, p.name), h('span', { class: 'dg-bu-mic', html: ICON.micOff })]);
          })),
          big,
          h('span', { class: 'dg-bu-c' }, '모두의 마이크를 껐어요 · 25분 집중 시작')
        ]);
        d.area.appendChild(b);
        T.t(function () {   // 패널 타이머로 내려앉기 (그 순간의 위치를 잰다: 1초마다 패널이 새로 그려진다)
          var to = status && status.querySelector('.dg-e-big .mono');
          if (!to || !big.animate) return;
          var r0 = big.getBoundingClientRect(), r1 = to.getBoundingClientRect();
          if (!r1.width) return;
          big.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + ((r1.left + r1.width / 2) - (r0.left + r0.width / 2)) + 'px,' + ((r1.top + r1.height / 2) - (r0.top + r0.height / 2)) + 'px) scale(' + (r1.height / r0.height).toFixed(3) + ')', opacity: .35 }],
            { duration: 380, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
        }, 800);
        T.t(function () { b.remove(); }, 1200);
      }
      log.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.dg-code')) start(); });   // 채팅 속 /시작 글자도 누르면 시작
      function stats() { msg('bot', [card()], { used: '/통계', top: true }); }
      function help() {
        msg('bot', [h('div', { class: 'dg-embed help' }, [
          h('div', { class: 'dg-e-t' }, '공부방 사용법'),
          h('dl', {}, [
            h('dt', {}, '/시작'), h('dd', {}, '다 같이 25분 집중, 5분 휴식. 집중 중에는 마이크를 끕니다.'),
            h('dt', {}, '/통계 · /내기록'), h('dd', {}, '오늘·이번 주 카드와 20주 잔디를 이미지로 받습니다.'),
            h('dt', {}, '/예약 잡기 · /디데이 추가'), h('dd', {}, '공부 예약과 디데이를 걸어 둡니다.'),
            h('dt', {}, '규칙'), h('dd', {}, '공부 시간은 집중 중 마이크를 끈 시간입니다. 공부 중에 SNS를 1분 넘게 보면 멘션하며 짖습니다.')
          ])
        ])], { used: '/도움말' });
      }
      var NAG = {
        focus: ['지금은 집중 시간이에요. 그 이야기는 쉬는 시간에 해요.', '잡담은 휴식 때 몰아서 해요. 아직 {n}분 남았어요.', '공부방에서 잡담이 길어지고 있어요. 다시 집중해 봐요.'],
        other: ['여기는 공부 이야기를 하는 채널이에요. 잡담은 #잡담 채널로 가 주세요.', '그 이야기는 #잡담 채널이 더 잘 어울려요.']
      };
      function send(e) {
        e.preventDefault();
        var v = input.value.trim(); if (!v) return; input.value = '';
        if (v.charAt(0) === '/') { fold(true); input.blur(); if (/^\/시작/.test(v)) return start(); if (/^\/(통계|내기록)/.test(v)) return stats(); return help(); }
        msg(me, [txt(W.esc(v))]);
        if (CHAT_STUDY.test(v)) return;
        typing.innerHTML = '<i></i><i></i><i></i><b>딴짓하면 짖는개</b> 님이 입력하고 있어요';
        typing.classList.add('on');
        T.t(function () {
          typing.classList.remove('on');
          msg('bot', [txt(men('나') + ' ' + W.pick(phase === 'focus' ? NAG.focus : NAG.other).replace('{n}', left))], { tag: 'Gemini Flash Lite 판정 · 체험판은 규칙' });
        }, 900);
      }

      /* ---------- 폰과 감시 ---------- */
      function openApp(a) {
        using = a; useSec = 0; barked = false; W.sound.blip();
        feedHead.innerHTML = '<span style="background:' + a.color + '">' + a.glyph + '</span><b>' + a.name + '</b>';
        feedV.style.setProperty('--app', a.color);
        homeV.hidden = true; feedV.hidden = false; sent = false; setWatch(); syncCoach();
      }
      function closeApp() { using = null; useSec = 0; homeV.hidden = false; feedV.hidden = true; setWatch(); syncCoach(); }
      function setWatch() {
        var on = phase === 'focus';
        wCat.textContent = using ? 'SNS · ' + using.name : '공부';
        wCat.classList.toggle('sns', !!using);
        wBar.style.width = (on && using ? useSec / LIMIT * 100 : 0) + '%';
        wSec.textContent = '0:' + pad(on && using ? useSec : 0) + ' / 1:00';
        if (useSec >= LIMIT && on && using) wSec.textContent = '1:00 / 1:00';
        wTxt.textContent = !on ? '집중 시간에만 잽니다' : !using ? '딴짓 없음' : barked ? '멘션 보냄' : '연속으로 보는 중';
        wSent.textContent = '{"분류":"' + (using ? 'SNS' : '공부') + '"}';
        /* 폰 화면 위에도 같은 1분 게이지: 원인(폰)과 결과(짖음)가 한 화면에서 이어지게 */
        pmTxt.textContent = !on ? '집중 시간이 아니라 재지 않아요' : sent ? '1분 초과 · 채널에서 짖었어요' : barked ? '1분 초과' : '연속으로 보는 중';
        pmSec.innerHTML = on ? (useSec >= LIMIT ? '1:00' : '0:' + pad(useSec)) + '<small>/ 1:00</small>' : '';
        pmBar.style.strokeDashoffset = 100 - (on && using ? useSec / LIMIT * 100 : 0);
        pMeter.classList.toggle('over', on && barked);
        pMeter.classList.toggle('idle', !on);
      }
      function barkMe(a) {
        me.barks++; W.sound.bark();
        [].forEach.call(log.querySelectorAll('[data-bark=me]'), function (x) { x.removeAttribute('data-bark'); });
        var m = msg('bot', [txt(men('나') + ' 멍! 멍멍! ' + a.obj + ' 1분 넘게 보고 있어요. 집중실로 돌아와요.')], { hl: true });
        m.setAttribute('data-bark', 'me');
        W.revealIn(m); m.classList.add('flash');
        if (!W.reduce) log.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(0)' }], { duration: 240 });
        banner.innerHTML = '<span class="dg-bn-i">' + ICON.discord + '</span><span><small>Discord · #공부방</small><b>딴짓하면 짖는개</b>@나 멍! 멍멍! ' + a.obj + ' 1분 넘게 보고 있어요.</span>';
        banner.classList.add('on'); T.t(function () { banner.classList.remove('on'); }, 3200);
        if (!W.reduce) popWoof(root.querySelector('.dg-phone'), '멍!', 'at-phone', 1700);
        if (waitBark) { var f = waitBark; waitBark = null; f(); }
      }
      T.i(function () {   // 폰 감시: 100ms마다 6초씩(1초 = 1분, 디스코드 시계와 같은 배속), 1분 넘으면 짖음
        if (!using || phase !== 'focus' || barked) return;
        useSec = Math.min(LIMIT, useSec + 6);
        if (useSec >= LIMIT) {   // 1:00에서 '1분 초과'로 .6초 멈췄다가 짖는다: 원인(폰) → 결과(채널)가 보이게
          barked = true; var a = using;
          T.t(function () { if (using === a && phase === 'focus') { sent = true; barkMe(a); setWatch(); } else barked = false; }, W.reduce ? 0 : 600);
        }
        setWatch();
      }, 100);

      /* ---------- 시계: 1초 = 1분 ---------- */
      function tickPhone() {
        var t = clockTxt();
        pclock.textContent = t;
        homeV.querySelector('.dg-lock-t').textContent = t.replace(/^오[전후] /, '');
        pdate.textContent = W.fmtDate(simDate());
        if (tclock) tclock.textContent = t;
      }
      var idleS = 0;
      T.i(function () {
        if (phase === 'idle' && ++idleS % 60) return;   // 시작 전에는 실제 시간대로 흐른다: 진입 직후 폰 시각 = 마지막 메시지 시각
        clock++; tickPhone();
        if (phase === 'idle') return;
        left--;
        if (phase === 'focus') {
          ppl.forEach(function (p) { if (!p.mic) p.min++; });
          if (!friendBarked && left === 11) {
            friendBarked = true; dy.barks++;
            msg('bot', [txt(men('보리') + ' 멍! 멍멍! 숏폼을 1분 넘게 보고 있어요. 집중실로 돌아와요.')]);
          }
          if (left <= 0) {
            phase = 'break'; left = BREAK; statusEdited = false;
            ppl.forEach(function (p) { p.pomo++; p.mic = true; });
            renderVoice(); W.sound.ding();
            status = msg('bot', [txt(men('집중실') + ' 집중 끝. 5분 쉬어요. 마이크를 다시 켰어요.'), statusEmbed()]);
            setWatch(); return;
          }
        } else if (left <= 0) {
          phase = 'idle'; status = null; setCmds(); W.sound.ding();
          msg('bot', [txt(men('집중실') + ' 오늘 세션이 끝났어요. 기록을 정리했습니다.'), card()], { top: true });
          renderVoice(); setWatch(); return;
        }
        refreshStatus(); if (Date.now() > holdV) renderVoice();
      }, 1000);
      T.i(function () {   // 쉬는 동안 말하는 사람 테두리
        if (phase === 'focus') return;
        ppl.forEach(function (p) { p.talk = p !== me && p.mic && Math.random() < .45; });
        renderVoice();
      }, 1400);

      /* ---------- 시작 화면 ---------- */
      renderVoice(); setCmds(); setWatch(); tickPhone();
      msg(ppl[1], [txt('집중실 들어왔어요. 오늘은 4시까지 같이 해요')], { off: -3 });
      msg(dy, [txt('한 판 하고 밥 먹으러 가자')], { off: -1 });
      msg('bot', [txt('공부방을 지키는 개입니다. 아래 <span class="dg-code">/시작</span>을 누르면 다 같이 25분 집중을 시작해요. 집중 중에 SNS를 1분 넘게 보면 채널에서 멘션하며 짖습니다.')], { off: 0 });

      /* 코치 말풍선이 글을 가리지 않게.
         데스크톱: 채팅 목록 아래에 말풍선 높이만큼 빈 자리를 두고(1·3·4단계 말풍선이 거기 뜬다), 2단계는 폰 왼쪽 바깥(그 빈 자리 높이)에 띄운다. PC 감시 카드는 그대로 보인다.
         모바일: 말풍선은 늘 폰 옆 칸에 고정(dog.css), 그 칸의 PC 감시 카드는 코치가 끝날 때까지 숨긴다. */
      var padNow = 0, compactNow = function () { return d.el.classList.contains('compact'); };
      function syncCoach() {
        if (!world) return;
        var layer = world.querySelector('.coach'), tip = layer && layer.querySelector('.coach-tip');
        var m = tip && /STEP (\d)/.exec(tip.querySelector('.coach-step').textContent), n = m ? +m[1] : 0;
        world.classList.toggle('dg-coaching', !!layer);
        world.classList.toggle('dg-s2', n === 2 && !using);
        world.classList.toggle('dg-s2-open', n === 2 && !!using);
        if (n === 2 && !compactNow()) {   // 2단계 기준점 높이: 말풍선 아래 끝이 입력창 바로 위(채팅의 비워 둔 칸 안)에 오게
          var anc = d.area.querySelector('.dg-anchor'), ar = d.area.getBoundingClientRect(), cr = compose.getBoundingClientRect();
          if (anc && cr.height) anc.style.top = Math.round(cr.top - ar.top - tip.offsetHeight / 2 - 16) + 'px';
        }
        /* 1·4단계: 말풍선은 명령 버튼 가운데 위에 뜨는데, 채팅 열 왼쪽 밖(채널·음성 목록)으로 삐져나가지 않게 입력창 왼쪽 끝 안으로 민다 (dog.css가 translate로 적용, 꼬리는 버튼을 계속 가리킴) */
        var btn = !compactNow() && (n === 1 || n === 4) && compose.querySelector(n === 1 ? '[data-cmd=start]' : '[data-cmd=stats]'), sx = 0;
        if (btn) { var br = btn.getBoundingClientRect(), pr = compose.getBoundingClientRect(); sx = Math.max(0, Math.round(pr.left + 8 - (br.left + br.width / 2 - tip.offsetWidth / 2))); }
        world.style.setProperty('--dg-sx', sx + 'px');
        var want = layer && !compactNow() ? tip.offsetHeight + 28 : 0;
        if (want === padNow) return;
        padNow = want; log.style.paddingBottom = want ? want + 'px' : '';
        if (want) log.scrollTop = log.scrollHeight;
      }
      T.i(syncCoach, 200);

      T.t(function () {
        coach = W.coach(root, [
          { target: '[data-win=discord] [data-cmd=start]', text: '/시작을 누르면 봇이 모두의 마이크를 끄고 25분 뽀모도로가 시작돼요', placement: 'top',
            until: function (next) {   // 시작 직후 말풍선이 결과를 한 번 받아 주고 2단계로
              var id = 0, fire = function () {
                waitStart = null;
                var tip = world && world.querySelector('.coach-tip');
                if (tip) { tip.querySelector('.coach-text').textContent = '마이크 ' + ppl.length + '개 꺼짐 · ' + pad(FOCUS) + ':00 시작'; tip.classList.add('dg-ok'); }
                id = setTimeout(next, W.reduce ? 700 : 1300);
              };
              if (phase !== 'idle') fire(); else waitStart = fire;
              return function () { waitStart = null; clearTimeout(id); var t = world && world.querySelector('.coach-tip'); if (t) t.classList.remove('dg-ok'); };
            } },
          { get target() { return compactNow() ? '.dg-phone-scr' : '.dg-anchor'; },
            get text() { return compactNow() ? '← 폰에서 스냅을 눌러 SNS 열기. 집중 중에 1분 넘게 보면 채널에서 짖어요' : '폰에서 스냅을 눌러 보세요. 집중 중에 SNS를 1분 넘게 보면 채널에서 짖어요'; },
            get placement() { return compactNow() ? 'right' : 'left'; },
            until: function (next) { waitBark = next; syncCoach(); return function () { waitBark = null; }; } },
          { target: '[data-bark=me]', text: '1분이 넘자 채널에서 멘션하며 짖었어요', placement: 'bottom',
            until: function (next) { syncCoach(); var id = setTimeout(next, 2600); return function () { clearTimeout(id); }; } },
          { target: '[data-win=discord] [data-cmd=stats]', text: '공부 시간은 마이크를 끈 시간으로 셉니다. 통계 카드를 받아 보세요', placement: 'top', until: 'click' }
        ], { intro: '체험판 · 친구들과 공부하는 디스코드 방입니다. 1초가 1분으로 흘러요', done: '채팅창에 잡담을 써 보면 잔소리도 들을 수 있어요' });
        requestAnimationFrame(syncCoach);   // 1단계 말풍선이 처음 그려지는 프레임부터 제자리에
      }, 600);

      return function () {
        T.clear(); waitBark = null; waitStart = null;
        if (world) { world.classList.remove('dg-coaching', 'dg-s2', 'dg-s2-open'); world.style.removeProperty('--dg-sx'); }
        if (coach && coach.stop) coach.stop();
        if (d.destroy) d.destroy();
      };
    }
  };
  W.order.push('dog');
})();
