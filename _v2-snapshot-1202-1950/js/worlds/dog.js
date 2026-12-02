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
    { id: 'mj', name: '민지', color: '#3BA55C', min: 72, pomo: 2 },
    { id: 'dy', name: '도윤', color: '#E8920C', min: 48, pomo: 1 }
  ];
  var FOCUS = 25, BREAK = 5, LIMIT = 60;   // 분, 분, 초(폰 연속 사용)
  var CHAT_STUDY = /공부|과제|시험|문제|풀이|질문|강의|정리|모르|개념|복습|예습|숙제|레포트|리포트|발표|교재|단원|암기|기출/;

  /* ================= 임시 공용 도우미 (SHELL 것이 있으면 그걸 쓴다) ================= */
  if (W.reduce == null) W.reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  W.toast = W.toast || function (root, text) {
    var t = h('div', { class: 'dg-toast', role: 'status' }, [h('i'), text]);
    root.appendChild(t); setTimeout(function () { t.remove(); }, 2400);
  };
  W.desk = W.desk || function (root, o) {
    root.innerHTML = '';
    var area = h('div', { class: 'vd-area' }), clock = h('span', { class: 'vd-clock' }), tray = h('div', { class: 'vd-tray' }, clock);
    var el = h('div', { class: 'vd dg-shim', style: 'background:' + o.wallpaper }, [area, h('div', { class: 'vd-bar' }, [
      h('div', { class: 'vd-tasks', html: (o.task || []).map(function (t) { return '<span class="vd-task" title="' + W.esc(t.label) + '">' + t.icon + '</span>'; }).join('') }), tray])]);
    root.appendChild(el);
    function tick() { var d = new Date(); clock.textContent = W.fmtTime(d.getHours(), d.getMinutes()); }
    function fit() { el.classList.toggle('compact', el.clientWidth < 760); }
    tick(); fit();
    var iv = setInterval(tick, 20000), ro = window.ResizeObserver ? new ResizeObserver(fit) : null;
    if (ro) ro.observe(el);
    var z = 10;
    return { el: el, area: area, tray: tray, _z: function () { return ++z; },
      destroy: function () { clearInterval(iv); if (ro) ro.disconnect(); } };
  };
  W.win = W.win || function (d, o) {
    var body = h('div', { class: 'vwin-body' });
    if (typeof o.body === 'string') body.innerHTML = o.body; else if (o.body) body.appendChild(o.body);
    var x = h('button', { class: 'vwin-x', type: 'button', 'aria-label': '창 닫기', html: svg('<path d="M7 7l10 10M17 7 7 17" stroke="currentColor" stroke-width="1.4"/>', 14) });
    var bar = h('div', { class: 'vwin-bar' }, [h('span', { class: 'vwin-ic', html: o.icon || '' }), h('span', { class: 'vwin-t' }, o.title),
      h('span', { class: 'vwin-g', 'aria-hidden': 'true', html: svg('<path d="M7 12h10" stroke="currentColor" stroke-width="1.4"/>', 14) + svg('<rect x="7.5" y="7.5" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1.4"/>', 14) }), x]);
    var el = h('section', { class: 'vwin' + (o.theme === 'dark' ? ' dark' : '') + (o.cls ? ' ' + o.cls : ''), 'data-win': o.id, 'aria-label': o.title,
      style: 'left:' + o.x + ';top:' + o.y + ';width:' + o.w + ';height:' + o.h }, [bar, body]);
    d.area.appendChild(el);
    function focus() { el.style.zIndex = d._z ? d._z() : 20; }
    el.addEventListener('pointerdown', focus);
    var ox = 0, oy = 0;
    bar.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button') || d.el.classList.contains('compact')) return;
      var sx = e.clientX, sy = e.clientY, bx = ox, by = oy, A = d.area.getBoundingClientRect(), R = el.getBoundingClientRect();
      var lx0 = A.left - R.left + ox, lx1 = A.right - R.right + ox, ly0 = A.top - R.top + oy, ly1 = A.bottom - R.bottom + oy;
      bar.setPointerCapture(e.pointerId);
      function mv(ev) {
        ox = Math.max(lx0, Math.min(lx1, bx + ev.clientX - sx)); oy = Math.max(ly0, Math.min(ly1, by + ev.clientY - sy));
        el.style.transform = 'translate(' + ox + 'px,' + oy + 'px)';
      }
      function up() { bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up); }
      bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
    });
    x.onclick = function () { el.remove(); };
    focus();
    return { el: el, body: body, focus: focus, close: function () { el.remove(); } };
  };
  W.coach = W.coach || (function () {
    var last = null;
    function coach(root, steps, opts) {
      opts = opts || {}; last = [root, steps, opts];
      var key = 'semin.coach.dog', force = coach._force; coach._force = false;
      var noop = { stop: function () {}, next: function () {} };
      try { if (!force && sessionStorage.getItem(key)) return noop; } catch (e) {}
      var i = -1, off = null, raf = 0, stopped = false, cur = null, introT = 0;
      var ring = h('div', { class: 'dg-co-ring', 'aria-hidden': 'true' });
      var num = h('span', { class: 'dg-co-n' }), txt = h('p', { class: 'dg-co-t' });
      var skip = h('button', { class: 'dg-co-skip', type: 'button' }, '건너뛰기');
      var tip = h('div', { class: 'dg-co-tip', role: 'dialog', 'aria-live': 'polite', 'aria-label': '사용 안내' }, [num, txt, skip]);
      root.appendChild(ring); root.appendChild(tip);
      if (opts.intro) {
        var band = h('div', { class: 'dg-co-intro' }, [h('i'), opts.intro]); root.appendChild(band);
        introT = setTimeout(function () { band.classList.add('out'); introT = setTimeout(function () { band.remove(); }, 450); }, 4000);
      }
      function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
      function place() {
        if (stopped) return;
        raf = requestAnimationFrame(place);
        var R = root.getBoundingClientRect(), r = cur && cur.isConnected ? cur.getBoundingClientRect() : null;
        var vis = r && r.width > 0 && r.bottom > R.top && r.top < R.bottom;
        ring.style.opacity = tip.style.opacity = vis ? '' : '0';
        if (!vis) return;
        ring.style.cssText = 'left:' + (r.left - R.left - 3) + 'px;top:' + (r.top - R.top - 3) + 'px;width:' + (r.width + 6) + 'px;height:' + (r.height + 6) + 'px';
        var tw = tip.offsetWidth, th = tip.offsetHeight, g = 14, p = steps[i].placement || 'top';
        var sp = { top: r.top - R.top, bottom: R.bottom - r.bottom, left: r.left - R.left, right: R.right - r.right };
        var nd = { top: th + g, bottom: th + g, left: tw + g, right: tw + g };
        if (sp[p] < nd[p]) p = ['top', 'bottom', 'left', 'right'].sort(function (a, b) { return (sp[b] - nd[b]) - (sp[a] - nd[a]); })[0];
        if (sp[p] < nd[p]) p = 'inside';
        var cx = r.left - R.left + r.width / 2, cy = r.top - R.top + r.height / 2, x, y;
        if (p === 'top' || p === 'bottom' || p === 'inside') { x = cx - tw / 2; y = p === 'top' ? r.top - R.top - th - g : p === 'bottom' ? r.bottom - R.top + g : r.bottom - R.top - th - g; }
        else { y = cy - th / 2; x = p === 'left' ? r.left - R.left - tw - g : r.right - R.left + g; }
        x = clamp(x, 8, R.width - tw - 8); y = clamp(y, 8, R.height - th - 8);
        tip.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
        tip.setAttribute('data-p', p);
        tip.style.setProperty('--a', Math.round(p === 'left' || p === 'right' ? clamp(cy - y, 14, th - 14) : clamp(cx - x, 14, tw - 14)) + 'px');
      }
      function go(n) {
        if (off) { try { off(); } catch (e) {} off = null; }
        if (stopped) return;
        i = n;
        if (i >= steps.length) return finish(true);
        var s = steps[i]; cur = typeof s.target === 'string' ? root.querySelector(s.target) : s.target;
        if (!cur) return go(i + 1);
        var R = root.getBoundingClientRect(), r = cur.getBoundingClientRect();
        if (r.top < R.top || r.bottom > R.bottom) cur.scrollIntoView({ block: 'center', behavior: W.reduce ? 'auto' : 'smooth' });
        num.textContent = 'STEP ' + (i + 1) + ' / ' + steps.length; txt.textContent = s.text;
        tip.classList.remove('in'); void tip.offsetWidth; tip.classList.add('in');
        var adv = function () { if (i === n) go(n + 1); };
        if (s.until === 'click') { var tg = cur, fn = function () { setTimeout(adv, 0); }; tg.addEventListener('click', fn); off = function () { tg.removeEventListener('click', fn); }; }
        else if (typeof s.until === 'function') { var r2 = s.until(adv); if (typeof r2 === 'function') off = r2; }
      }
      function stop() {
        if (stopped) return; stopped = true; cancelAnimationFrame(raf); clearTimeout(introT);
        if (off) { try { off(); } catch (e) {} off = null; }
        ring.remove(); tip.remove(); var b = root.querySelector('.dg-co-intro'); if (b) b.remove();
      }
      function finish(done) { stop(); try { sessionStorage.setItem(key, '1'); } catch (e) {} if (done && opts.done) W.toast(root, opts.done); }
      skip.onclick = function () { finish(false); };
      go(0); place();
      return { stop: stop, next: function () { go(i + 1); } };
    }
    coach.replay = function () { if (last) { coach._force = true; return coach(last[0], last[1], last[2]); } };
    return coach;
  })();

  /* ================= 케이스 viz ================= */
  var VIZ_BARK =
    '<svg class="viz dg-vz" role="img" viewBox="0 0 800 280" aria-label="공부 시간은 음성 채널에서 마이크를 끈 시간으로 잽니다. 딴짓은 ActivityWatch 기록을 PC에서 분류하고, 분류 결과만 SSH 터널로 봇에 보내 멘션합니다. 잡담 재현율 97%.">' +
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
    '<text class="vz-t" x="700" y="232" text-anchor="middle">잡담 재현율</text>' +
    '</svg>';
  var VIZ_REQ =
    '<svg class="viz dg-vz dg-vz-req" role="img" viewBox="0 0 800 72" aria-label="친구가 기능을 요청하면 그날 바로 배포한 일이 여러 번 있었습니다">' +
    '<text class="vz-t" x="0" y="40">REQUEST</text>' +
    '<line data-draw x1="92" y1="36" x2="566" y2="36" stroke="var(--ink)" stroke-width="1.5"/>' +
    '<path d="M562 29 576 36 562 43Z" fill="var(--signal)"/>' +
    '<text class="vz-t" x="590" y="40">SAME-DAY DEPLOY</text>' +
    '</svg>';

  /* ================= 홈 썸네일: 같은 데스크톱 축소판 ================= */
  var micOffSm = '<i class="dgh-off">' + ICON.micOff + '</i>';
  var HOME = '<div class="home dog"><div class="dgh-desk">' +
    '<div class="dgh-win"><div class="dgh-bar"><span></span>딴짓하면 짖는개 · Discord</div><div class="dgh-dc">' +
      '<div class="dgh-rail"><i></i><i class="on"><img src="assets/dog.jpg" alt=""></i><i></i><i></i></div>' +
      '<div class="dgh-side"><b>모각공 스터디</b><span># 공부방</span><span class="mute"># 잡담</span><em>집중실</em>' +
        '<span class="vm"><u style="background:#5865F2"></u>나' + micOffSm + '</span><span class="vm"><u style="background:#3BA55C"></u>민지' + micOffSm + '</span><span class="vm"><u style="background:#E8920C"></u>도윤' + micOffSm + '</span></div>' +
      '<div class="dgh-main"><header># 공부방</header>' +
        '<div class="dgh-m"><img src="assets/dog.jpg" alt=""><p><b>딴짓하면 짖는개</b><small>APP</small><br>25분 집중을 시작합니다.</p></div>' +
        '<div class="dgh-embed"><b>집중 중</b><strong>14:00</strong><i><s></s></i></div>' +
        '<div class="dgh-m hl"><img src="assets/dog.jpg" alt=""><p><b>딴짓하면 짖는개</b><small>APP</small><br><span>@나</span> 멍! 멍멍! 스냅을 1분 넘게 보고 있어요.</p></div>' +
        '<div class="dgh-in"></div></div>' +
    '</div></div>' +
    '<div class="dgh-phone"><div class="dgh-scr"><span class="clock"></span><div class="dgh-apps">' +
      APPS.map(function (a) { return '<i style="background:' + a.color + '"></i>'; }).join('') + '</div></div></div>' +
    '<div class="dgh-watch"><i></i>PC 감시 · 분류 결과만 전송</div>' +
    '</div><div class="dgh-task"><i></i></div>' +
    '<span class="home-strip">03 · 딴짓하면 짖는개 · CLICK TO ENTER</span></div>';

  W.worlds.dog = {
    no: '03',
    title: '딴짓하면 짖는개',
    line: '친구들 디스코드 공부방에서 다 같이 뽀모도로를 돌리고, 공부 중에 SNS를 1분 넘게 보면 멘션하며 짖습니다.',
    status: 'LIVE · DISCORD · ORACLE CLOUD 24H',
    live: true,
    name: '딴짓하면 짖는개 <small>디스코드 공부방 뽀모도로 봇</small>',
    home: HOME,
    case: {
      headline: '친구들 공부방에서 하루 종일 돌아가는 봇',
      meta: [
        ['ROLE', '기획 · 개발 · 운영 단독'],
        ['PERIOD', '24시간 운영 중'],
        ['STACK', 'Python · Discord · Pillow · Docker · Oracle Cloud · Gemini Flash Lite'],
        ['STATUS', 'LIVE 24H']
      ],
      what: '디스코드 공부방에서 다 같이 뽀모도로를 돌리는 봇입니다. 집중 시간에는 마이크를 끄고, 공부 중에 SNS를 1분 넘게 보면 채널에서 그 사람을 멘션하며 짖습니다.',
      chapters: [
        { id: 'what', label: '무엇을 하나', crit: ['BUILD'],
          body: '<p>친구들이 모이는 디스코드 음성 채널에서 다 같이 뽀모도로를 돌리는 봇입니다. 집중 시간이 시작되면 마이크를 끄고 알림음을 울리고, 쉬는 시간이 되면 다시 풀어 줍니다.</p><p>주간 통계 카드, 20주 잔디, 예약, 디데이 이미지는 Pillow로 직접 그려서 채널에 올립니다. 숫자를 표로 늘어놓는 대신 친구들이 캡처해서 돌려 볼 만한 카드로 만드는 데 공을 들였습니다.</p>',
          fig: { src: 'img/studypot-week.png', alt: '실제 봇이 채널에 올리는 주간 통계 카드. 사람별 공부 시간 막대와 뽀모도로 수, 다 같이 공부한 시간이 들어 있다', cap: 'FIG. 03.1 실제 봇이 보내는 주간 통계 카드', w: 1040, h: 1168 } },
        { id: 'measure', label: '공부 시간을 무엇으로 셀까', crit: ['BUILD'],
          body: '<p>공부 시간은 집중 중에 마이크를 끈 시간으로 정했습니다. 공부방에서 원래 하던 행동을 기준으로 삼아서, 따로 누를 버튼이 늘지 않습니다.</p><p>시작 버튼과 종료 버튼을 따로 두면 누르는 걸 잊는 순간 기록이 틀어집니다. 이미 하고 있는 행동을 재면 기록이 자연스럽게 남습니다.</p>' },
        { id: 'bark', label: '짖는 순간', crit: ['AI-NATIVE'],
          body: '<p>공부 중에 SNS를 1분 넘게 보면 채널에서 그 사람을 멘션하며 짖습니다. PC 쪽 프로그램은 ActivityWatch 기록을 읽어 분류한 결과만 SSH 터널로 서버에 보냅니다. 화면 내용은 서버로 가지 않습니다.</p><p>채팅이 잡담으로 흐르면 LLM(Gemini Flash Lite)이 짧게 잔소리를 하고, 잡담을 잡아내는 재현율은 97%입니다.</p>',
          viz: VIZ_BARK },
        { id: 'run', label: '어디서 돌아가나', crit: ['PUBLISH'],
          body: '<p>Oracle Cloud 무료 서버에서 Docker로 24시간 돌아갑니다. 상시 연결과 음성 채널이 필요해서 서버리스 대신 늘 켜져 있는 서버를 골랐습니다.</p>' },
        { id: 'users', label: '누가 쓰나', crit: ['VALIDATE'],
          body: '<p>친구들의 디스코드 서버 여러 곳에서 씁니다. 친구가 요청한 기능을 그날 배포한 일이 여러 번 있었습니다. 자동 테스트 1,431개가 있어서 그날 고쳐 올려도 기존 기능이 깨지지 않는지 바로 확인할 수 있습니다.</p>',
          viz: VIZ_REQ }
      ],
      metrics: [
        { value: 1431, label: '자동 테스트' },
        { text: '24H', label: 'Oracle Cloud · Docker' },
        { value: 97, suffix: '%', label: '잡담 재현율' }
      ],
      bpv: {
        build: ['Python, discord.py, Pillow로 혼자 개발', '자동 테스트 1,431개'],
        publish: ['Oracle Cloud 무료 서버, Docker, 24시간'],
        validate: ['친구들 디스코드 서버 여러 곳에서 사용', '친구 요청을 그날 배포한 기록 여러 번'],
        ai: ['잡담 판정과 잔소리를 LLM이 함(재현율 97%)', 'PC 감시는 화면 대신 분류 결과만 전송']
      },
      note: '이 체험판은 브라우저 안의 가짜 디스코드입니다. 시간은 1초가 1분입니다.'
    },

    mount: function (root) {
      var T = W.timers();
      var ppl = PEOPLE.map(function (p) { return { id: p.id, name: p.name, color: p.color, min: p.min, pomo: p.pomo, barks: 0, mic: true, talk: false }; });
      var me = ppl[0], dy = ppl[2];
      var phase = 'idle', left = 0, clock = 0, status = null, statusEdited = false;
      var using = null, useSec = 0, barked = false, waitBark = null, micNoticed = false, friendBarked = false, coach = null;
      var t0 = new Date();
      var pvoice, log, vcBox, vstrip, input, userMic, typing, cmdBtns = {}, pclock, pdate, banner, homeV, feedV, feedHead, wCat, wBar, wSec, wTxt, wSent;

      function pad(n) { return String(n).padStart(2, '0'); }
      function hm(m) { return Math.floor(m / 60) + ':' + pad(m % 60); }
      function simDate(off) { return new Date(t0.getTime() + (clock + (off || 0)) * 60000); }
      function stamp(off) { var d = simDate(off); return '오늘 ' + W.fmtTime(d.getHours(), d.getMinutes()); }
      function av(p, s) { return h('span', { class: 'dg-av', style: 'background:' + p.color + ';width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * .42) + 'px', 'aria-hidden': 'true' }, p.name.charAt(0)); }
      function txt(html) { return h('div', { class: 'dg-m-t', html: html }); }
      function men(n) { return '<span class="dg-men">@' + n + '</span>'; }

      /* ---------- 데스크톱 ---------- */
      var d = W.desk(root, {
        os: 'win',
        wallpaper: 'radial-gradient(120% 90% at 80% -10%, #2A2C33 0%, #16171A 55%)',
        task: [{ id: 'discord', label: 'Discord', icon: ICON.discord }]
      });
      d.el.classList.add('dg-desk');

      d.area.appendChild(h('div', { class: 'dg-speed' }, [h('i'), '×60 빨리 감기 · 1초 = 1분']));

      /* ---------- 디스코드 창 ---------- */
      function ch(name, on) { return h('div', { class: 'dg-ch' + (on ? ' on' : '') }, [h('span', { html: ICON.hash }), name]); }
      function cmd(id, name, opt, desc, fn) {
        return cmdBtns[id] = h('button', { class: 'dg-cmd', type: 'button', 'data-cmd': id, 'aria-label': name + (opt ? ' ' + opt : ''), onclick: fn }, [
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
          h('div', { class: 'dg-compose' }, [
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
          h('div', { class: 'dg-dock', 'aria-hidden': 'true', html: DOCK.map(function (g) { return '<i>' + g + '</i>'; }).join('') })
        ]),
        feedV = h('div', { class: 'dg-feed', hidden: true }, [
          feedHead = h('div', { class: 'dg-f-h' }),
          h('div', { class: 'dg-f-v' }, [h('i', { class: 'dg-f-prog' }), h('div', { class: 'dg-f-side', html: '<i></i><i></i><i></i>' }),
            h('div', { class: 'dg-f-cap', html: '<b></b><span></span><span></span>' })])
        ]),
        h('button', { class: 'dg-homebar', type: 'button', 'aria-label': '홈 화면으로', onclick: closeApp }, h('i'))
      ])));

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
        return m;
      }
      function statusEmbed() {
        var foc = phase === 'focus', total = foc ? FOCUS : BREAK;
        return h('div', { class: 'dg-embed ' + (foc ? 'focus' : 'break') }, [
          h('div', { class: 'dg-e-t' }, foc ? '집중 중' : '쉬는 시간'),
          h('div', { class: 'dg-e-big' }, [h('span', { class: 'mono' }, pad(left) + ':00'), h('small', {}, foc ? '남음 · 끝나면 5분 휴식' : '남음 · 끝나면 오늘 기록')]),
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
      function renderVoice() {
        vcBox.innerHTML = ''; vstrip.innerHTML = '';
        vstrip.appendChild(h('span', { class: 'dg-vs-l', html: ICON.speaker + '<span>집중실</span>' }));
        ppl.forEach(function (p) {
          var off = !p.mic ? h('span', { class: 'dg-mic', html: ICON.micOff, title: '마이크 꺼짐' }) : null;
          vcBox.appendChild(h('div', { class: 'dg-vm' + (p.talk ? ' talk' : '') }, [av(p, 24), h('span', { class: 'dg-vm-n' }, p.name), off]));
          vstrip.appendChild(h('span', { class: 'dg-vs-m' + (p.talk ? ' talk' : '') }, [av(p, 26), off ? h('span', { class: 'dg-vs-off', html: ICON.micOff }) : null]));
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
      function setCmds() { cmdBtns.start.classList.toggle('busy', phase !== 'idle'); }
      function start() {
        if (phase !== 'idle') { msg('bot', [txt('이미 ' + (phase === 'focus' ? '집중' : '휴식') + ' 중이에요. 이번 세션이 끝나면 다시 시작할 수 있어요.')], { used: '/시작' }); return; }
        phase = 'focus'; left = FOCUS; statusEdited = false;
        ppl.forEach(function (p) { p.mic = false; p.talk = false; });
        renderVoice(); setCmds(); W.sound.ding();
        status = msg('bot', [txt(men('집중실') + ' 25분 집중을 시작합니다. 모두 마이크를 껐어요.'), statusEmbed()], { used: '/시작' });
        if (using) { useSec = 0; barked = false; }
        setWatch();
      }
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
        focus: ['지금은 집중 시간이에요. 그 이야기는 쉬는 시간에 해요.', '잡담은 휴식 때 몰아서 해요. 아직 몇 분 남았어요.', '공부방에서 잡담이 길어지고 있어요. 다시 집중해 봐요.'],
        other: ['여기는 공부 이야기를 하는 채널이에요. 잡담은 #잡담 채널로 가 주세요.', '그 이야기는 #잡담 채널이 더 잘 어울려요.']
      };
      function send(e) {
        e.preventDefault();
        var v = input.value.trim(); if (!v) return; input.value = '';
        if (v.charAt(0) === '/') { if (/^\/시작/.test(v)) return start(); if (/^\/(통계|내기록)/.test(v)) return stats(); return help(); }
        msg(me, [txt(W.esc(v))]);
        if (CHAT_STUDY.test(v)) return;
        typing.innerHTML = '<i></i><i></i><i></i><b>딴짓하면 짖는개</b> 님이 입력하고 있어요';
        typing.classList.add('on');
        T.t(function () {
          typing.classList.remove('on');
          msg('bot', [txt(men('나') + ' ' + W.pick(phase === 'focus' ? NAG.focus : NAG.other))], { tag: 'Gemini Flash Lite 판정 · 체험판은 규칙' });
        }, 900);
      }

      /* ---------- 폰과 감시 ---------- */
      function openApp(a) {
        using = a; useSec = 0; barked = false; W.sound.blip();
        feedHead.innerHTML = '<span style="background:' + a.color + '">' + a.glyph + '</span><b>' + a.name + '</b>';
        feedV.style.setProperty('--app', a.color);
        homeV.hidden = true; feedV.hidden = false; setWatch();
      }
      function closeApp() { using = null; useSec = 0; homeV.hidden = false; feedV.hidden = true; setWatch(); }
      function setWatch() {
        var on = phase === 'focus';
        wCat.textContent = using ? 'SNS · ' + using.name : '공부';
        wCat.classList.toggle('sns', !!using);
        wBar.style.width = (on && using ? useSec / LIMIT * 100 : 0) + '%';
        wSec.textContent = '0:' + pad(on && using ? useSec : 0) + ' / 1:00';
        if (useSec >= LIMIT && on && using) wSec.textContent = '1:00 / 1:00';
        wTxt.textContent = !on ? '집중 시간에만 잽니다' : !using ? '딴짓 없음' : barked ? '멘션 보냄' : '연속으로 보는 중';
        wSent.textContent = '{"분류":"' + (using ? 'SNS' : '공부') + '"}';
      }
      function barkMe(a) {
        me.barks++; W.sound.bark();
        [].forEach.call(log.querySelectorAll('[data-bark=me]'), function (x) { x.removeAttribute('data-bark'); });
        var m = msg('bot', [txt(men('나') + ' 멍! 멍멍! ' + a.obj + ' 1분 넘게 보고 있어요. 집중실로 돌아와요.')], { hl: true });
        m.setAttribute('data-bark', 'me');
        if (!W.reduce) log.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(0)' }], { duration: 240 });
        banner.innerHTML = '<span class="dg-bn-i">' + ICON.discord + '</span><span><small>Discord · #공부방</small><b>딴짓하면 짖는개</b>@나 멍! 멍멍! ' + a.obj + ' 1분 넘게 보고 있어요.</span>';
        banner.classList.add('on'); T.t(function () { banner.classList.remove('on'); }, 3200);
        if (d.el.classList.contains('compact')) T.t(function () { m.scrollIntoView({ block: 'center', behavior: W.reduce ? 'auto' : 'smooth' }); }, 1100);
        if (waitBark) { var f = waitBark; waitBark = null; f(); }
      }
      T.i(function () {   // 폰 감시: 100ms마다 2초씩(체험판 ×20), 1분 넘으면 짖음
        if (!using || phase !== 'focus' || barked) return;
        useSec = Math.min(LIMIT, useSec + 2);
        if (useSec >= LIMIT) { barked = true; barkMe(using); }
        setWatch();
      }, 100);

      /* ---------- 시계: 1초 = 1분 ---------- */
      function tickPhone() {
        var dt = simDate();
        pclock.textContent = W.fmtTime(dt.getHours(), dt.getMinutes()).replace(/^오[전후] /, '');
        homeV.querySelector('.dg-lock-t').textContent = pclock.textContent;
        pdate.textContent = W.fmtDate(dt);
      }
      T.i(function () {
        clock++; tickPhone();
        if (phase === 'idle') return;
        left--;
        if (phase === 'focus') {
          ppl.forEach(function (p) { if (!p.mic) p.min++; });
          if (!friendBarked && left === 11) {
            friendBarked = true; dy.barks++;
            msg('bot', [txt(men('도윤') + ' 멍! 멍멍! 숏폼을 1분 넘게 보고 있어요. 집중실로 돌아와요.')]);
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
        refreshStatus(); renderVoice();
      }, 1000);
      T.i(function () {   // 쉬는 동안 말하는 사람 테두리
        if (phase === 'focus') return;
        ppl.forEach(function (p) { p.talk = p !== me && p.mic && Math.random() < .45; });
        renderVoice();
      }, 1400);

      /* ---------- 시작 화면 ---------- */
      renderVoice(); setCmds(); setWatch(); tickPhone();
      msg(ppl[1], [txt('집중실 들어왔어요. 오늘은 4시까지 같이 해요')], { off: -14 });
      msg(dy, [txt('한 판 하고 밥 먹으러 가자')], { off: -9 });
      msg('bot', [txt('공부방을 지키는 개입니다. 아래 <span class="dg-code">/시작</span>을 누르면 다 같이 25분 집중을 시작해요. 집중 중에 SNS를 1분 넘게 보면 채널에서 멘션하며 짖습니다.')], { off: -1 });

      T.t(function () {
        coach = W.coach(root, [
          { target: '[data-win=discord] [data-cmd=start]', text: '집중을 시작하면 봇이 마이크를 끄고 시간을 잽니다', placement: 'top', until: 'click' },
          { target: '.dg-phone-scr', text: '공부 중에 폰으로 SNS를 열어 보세요', placement: 'left',
            until: function (next) { waitBark = next; return function () { waitBark = null; }; } },
          { target: '[data-bark=me]', text: '1분이 넘자 채널에서 멘션하며 짖었어요', placement: 'top',
            until: function (next) { var id = setTimeout(next, 2600); return function () { clearTimeout(id); }; } },
          { target: '[data-win=discord] [data-cmd=stats]', text: '공부 시간은 마이크를 끈 시간으로 셉니다. 통계 카드를 받아 보세요', placement: 'top', until: 'click' }
        ], { intro: '체험판 · 친구들과 공부하는 디스코드 방입니다. 1초가 1분으로 흘러요', done: '채팅창에 잡담을 써 보면 잔소리도 들을 수 있어요' });
      }, 600);

      return function () {
        T.clear(); waitBark = null;
        if (coach && coach.stop) coach.stop();
        if (d.destroy) d.destroy();
      };
    }
  };
  W.order.push('dog');
})();
