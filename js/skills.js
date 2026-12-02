/* skills.html: 그리기 + 커서 반응. 데이터는 js/skills-data.js(window.SKILLS, 메인 페이지와 같이 쓴다).
   file://에서 돌도록 IIFE, fetch·module 없음. */
(function () {
  'use strict';
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fine = matchMedia('(pointer:fine)').matches;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clampN = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  var K = window.SKILLS, S = K.skills, B = K.bundles;
  var FEAT = ['mst', 'deck', 'exp', 'video', 'univ'];
  var FAN = ['dsys', 'video', 'deck', 'mst', 'univ', 'exp', 'kkut']; // 가운데(mst)와 양옆이 폰에서 보이는 3장
  var COL = { work: '#0C0C0D', design: '#FF4D00', univ: '#8A96A6', life: '#C9A97C' };
  var byId = {}; S.forEach(function (s) { byId[s.id] = s; });
  var bById = {}; B.forEach(function (b) { bById[b.id] = b; });

  $('#skCount').textContent = K.total.skills;
  $('#skBundles').textContent = B.length;
  [].forEach.call(d.querySelectorAll('[data-k]'), function (e) { e.textContent = K.total[e.getAttribute('data-k')].toLocaleString('en-US'); });

  var arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
  var chip = '<svg class="chipg" viewBox="0 0 28 22" aria-hidden="true"><rect x=".5" y=".5" width="27" height="21" rx="4"/><path d="M0 7.5h9v7H0M28 7.5h-9v7h9M9 0v22M19 0v22"/></svg>';
  function files(s) { return (s.n > 1 ? '스킬 ' + s.n + '개 · ' : '') + '파일 ' + s.files + '개'; } // 줄바꿈은 · 에서만
  function when(s) { return '<ul class="when" aria-label="이렇게 말하면 씁니다">' + s.when.map(function (w) { return '<li>' + (w.charAt(0) === '/' ? esc(w) : '“' + esc(w) + '”') + '</li>'; }).join('') + '</ul>'; }
  function brk(n) { return esc(n).replace(/([_-])/g, '$1<wbr>'); }
  function two(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- 히어로 부채 (refs/7) ---------- */
  var fan = $('#fan'), fanCards = [];
  FAN.forEach(function (id, k) {
    var s = byId[id], i = k - (FAN.length - 1) / 2;
    var el = d.createElement('button');
    el.type = 'button';
    el.className = 'sfc t-' + (k % 4) + (Math.abs(i) >= 2 ? ' far' : '') + (i > 0 ? ' r' : i < 0 ? ' l' : '');
    el.style.setProperty('--i', i);
    el.style.zIndex = 10 - Math.abs(i) * 2;
    el.setAttribute('data-cursor', s.steps ? '눌러서 펼치기' : '눌러서 찾아가기');
    el.setAttribute('aria-label', s.name + (s.steps ? ' 자세히 보기' : ' 카드로 이동'));
    el.innerHTML = '<span class="sfc-top"><span class="mono">' + esc(s.cat) + '<br>' + files(s) + '</span>' + chip + '</span>' +
      '<span class="sfc-one">' + esc(s.one) + '</span>' +
      '<b class="sfc-name">' + brk(s.name) + '</b>' +
      '<span class="sfc-band"><span>이렇게 말하면 켜져요</span><span class="sfc-q">“' + esc(s.when[0]) + '”</span></span>';
    el.addEventListener('click', function () {
      // 터치: 첫 탭은 카드를 바로 세워 크게 보여 주고, 두 번째 탭에서 연다
      if (!fine && !el.classList.contains('up')) { fanUp(el); return; }
      if (s.steps) openDlg(s, el); else jump(s.id);
    });
    fan.appendChild(el);
    fanCards.push({ el: el, i: i, z: 10 - Math.abs(i) * 2, lift: 0 });
  });
  function fanUp(el) {
    fanCards.forEach(function (c) { var on = c.el === el; c.el.classList.toggle('up', on); c.el.style.zIndex = on ? 30 : c.z; });
  }
  d.addEventListener('click', function (e) { if (!fine && !fan.contains(e.target)) fanUp(null); });

  /* ---------- 캐러셀 (refs/8) ---------- */
  var track = $('#carTrack');
  FEAT.forEach(function (id, k) {
    var s = byId[id];
    var c = d.createElement('button');
    c.type = 'button';
    c.className = 'fcard tone-' + s.tone;
    c.setAttribute('data-cursor', '눌러서 펼치기');
    c.setAttribute('aria-label', s.name + ', ' + s.t1 + ' ' + s.t2 + '. 단계 보기');
    c.innerHTML = '<span class="fcard-cat mono"><span>' + esc(s.cat) + '</span><span>' + two(k + 1) + '</span></span>' +
      '<span class="fcard-t"><span>' + esc(s.t1) + '</span><span>' + esc(s.t2) + '</span></span>' +
      '<span class="fcard-foot"><i>' + arrow + '</i>' +
      '<span class="fcard-meta"><b>' + esc(s.name) + '</b><span>' + files(s) + ' · 단계 ' + s.steps.length + '개</span></span></span>';
    c.addEventListener('click', function (e) { if (dragMoved) { e.preventDefault(); return; } openDlg(s, c); });
    track.appendChild(c);
  });
  $('#carN').textContent = two(FEAT.length);

  /* ---------- 묶음: 왼쪽 제목(고정), 오른쪽 설명 카드 ---------- */
  var host = $('#bundles');
  B.forEach(function (b, bi) {
    var list = S.filter(function (s) { return s.b === b.id; });
    var sec = d.createElement('section');
    sec.className = 'bundle';
    sec.id = 'b-' + b.id;
    sec.setAttribute('aria-labelledby', 'bt-' + b.id);
    sec.innerHTML =
      '<div class="b-head">' +
        '<span class="b-no mono">' + two(bi + 1) + ' / ' + two(B.length) + '</span>' +
        '<h3 class="b-title" id="bt-' + b.id + '"><span lang="en">' + esc(b.en || b.ko) + '</span><small>' + esc(b.ko) + '</small></h3>' +
        '<p class="b-meta">스킬 ' + b.n + '개 · 파일 ' + b.files + '개</p>' +
        '<p class="b-lead">' + esc(b.lead) + '</p>' +
        '<button type="button" class="b-pick" data-pick="' + b.id + '"><i style="background:' + COL[b.id] + '" aria-hidden="true">↑</i>폴더에서 이 묶음만 꺼내 보기</button>' +
      '</div>' +
      '<div class="b-cards">' + list.map(card).join('') + '</div>';
    host.appendChild(sec);
  });
  function card(s) {
    var wide = s.id === 'univ';
    var h = '<article class="sk-card' + (wide ? ' wide' : '') + '" id="sk-' + s.id + '">' +
      '<div class="sk-top"><h4>' + esc(s.name) + '</h4><span>' + files(s) + '</span></div>' +
      (s.dir ? '<p class="sk-dir mono">' + esc(s.dir) + '</p>' : '') +
      '<p class="sk-what">' + esc(s.what) + '</p>';
    if (wide) h += '<ol class="sk-pack">' + s.steps.map(function (t) { return '<li><b>' + esc(t[0]) + '</b>' + esc(t[1]) + '</li>'; }).join('') + '</ol>';
    h += '<div class="sk-bot"><p class="sk-say">Claude에게 이렇게 말하면 켜져요</p>' + when(s) + '</div>';
    if (s.out) h += '<a class="sk-out" href="' + s.out.href + '">' + esc(s.out.label) + ' <span aria-hidden="true">↗</span></a>';
    if (s.steps && !wide) h += '<button type="button" class="sk-more" data-open="' + s.id + '"><i>' + arrow + '</i>' + s.steps.length + '단계 보기</button>';
    return h + '</article>';
  }
  host.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open]');
    if (b) { openDlg(byId[b.getAttribute('data-open')], b); return; }
    var p = e.target.closest('[data-pick]');
    if (p) { setFilter(p.getAttribute('data-pick')); $('#drawer').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  });

  /* ---------- 대화상자 ---------- */
  var dlg = $('#dlg'), dlgBody = $('#dlgBody'), lastFocus = null;
  function openDlg(s, from) {
    lastFocus = from || null;
    var h = '<div class="dlg-top"><h3 id="dlgT">' + esc(s.name) + '</h3><button type="button" class="dlg-x" data-close aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<p class="dlg-what">' + esc(s.what) + '</p>';
    if (s.steps) h += '<ol class="dlg-steps">' + s.steps.map(function (t, i) { return '<li><span class="mono">' + two(i + 1) + '</span><b>' + esc(t[0]) + '</b><span>' + esc(t[1]) + '</span></li>'; }).join('') + '</ol>';
    if (s.extra) h += '<p class="dlg-extra">' + esc(s.extra) + '</p>';
    h += '<dl class="dlg-meta"><div><dt>이렇게 말하면 켜집니다</dt><dd>' + when(s) + '</dd></div>' +
      '<div><dt>규모</dt><dd>' + files(s) + (s.filesNote ? ' (' + esc(s.filesNote) + ')' : '') +
      (s.parts ? '<span class="dlg-parts">' + s.parts.map(function (p) { return '<span><i style="--w:' + (p[1] / s.files) + '"></i>' + esc(p[0]) + ' ' + p[1] + '</span>'; }).join('') + '</span>' : '') + '</dd></div></dl>';
    if (s.out) h += '<a class="btn" href="' + s.out.href + '">' + esc(s.out.label) + ' <span class="arr" aria-hidden="true">↗</span></a>';
    dlgBody.innerHTML = h;
    hideCur();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    d.documentElement.classList.add('dlg-open');
  }
  function closeDlg() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  dlg.addEventListener('close', function () {
    d.documentElement.classList.remove('dlg-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-close]')) closeDlg(); });

  function jump(id) {
    var el = d.getElementById('sk-' + id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }

  /* ---------- 뒤지는 폴더 (#drawer, refs/9 · FB29·30) ----------
     카드 36장이 폴더 하나에 두 줄로 꽂혀 있다. 커서가 지나가면 그 자리 카드가 올라오고 양옆이 갈라지며(스프링),
     빠르게 훑으면 카드가 흔들린다. 누르면 꺼내 크게 읽고, 끌면 책상(폴더 밖)에 놓이고 던지면 미끄러진다. */
  var stage = $('#rmStage'), rmWrap = $('#rm'), rmHost = $('#rmCards');
  var G = {}, filter = 'all', order = K.cards.map(function (_, k) { return k; });
  var rnd = function (k, n) { var v = Math.sin(k * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
  var RC = K.cards.map(function (c, k) {
    var el = d.createElement('button');
    el.type = 'button';
    el.className = 'rmc b-' + c.b;
    el.style.setProperty('--c', COL[c.b]);
    el.setAttribute('data-cursor', '꺼내기');
    el.setAttribute('aria-label', c.name + ', ' + bById[c.b].ko + '. 눌러서 꺼내기');
    el.innerHTML = '<span class="rmc-top"><span>' + two(k + 1) + '</span><i></i></span>' +
      '<b class="rmc-name">' + brk(c.name) + '</b><span class="rmc-one">' + esc(c.one) + '</span>' +
      '<span class="rmc-meta"><span>' + esc(bById[c.b].ko) + '<br>' + [c.files ? '파일 ' + c.files + '개' : '', c.steps ? c.steps + '단계' : ''].filter(Boolean).join(' · ') + '</span>' +
      '<span class="rmc-more" data-more>자세히 ↗</span></span>';
    rmHost.appendChild(el);
    return { el: el, c: c, k: k, mode: 'in', x: 0, y: 0, r: 0, s: 1, vx: 0, vy: 0, vr: 0, vs: 0,
      jy: rnd(k, 1), jr: rnd(k, 2) - .5, dx: 0, dy: 0, dr: 0, z: 0, t: 0, act: true };
  });
  var tabs = $('#rmTabs');
  tabs.innerHTML = '<button type="button" class="rm-tab" data-f="all" aria-pressed="true">전부<span>' + K.cards.length + '</span></button>' +
    B.map(function (b) { return '<button type="button" class="rm-tab" data-f="' + b.id + '" aria-pressed="false" style="--c:' + COL[b.id] + '"><i></i>' + esc(b.ko) + '<span>' + b.n + '</span></button>'; }).join('');
  tabs.addEventListener('click', function (e) { var t = e.target.closest('[data-f]'); if (t) setFilter(t.getAttribute('data-f')); });
  function setFilter(f) {
    filter = f;
    [].forEach.call(tabs.children, function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-f') === f); });
    var n = 0;
    RC.forEach(function (o) {
      o.act = f === 'all' || o.c.b === f;
      if (o.act) n++;
      if (o.mode === 'in') { o.vy -= (o.act ? 14 : -6) * (.5 + o.jy); o.vr += o.jr * 6; } // 묶음이 바뀌면 한 번 들썩
    });
    $('#rmN').textContent = n;
    if (outCard && !outCard.act && outCard.home === 'in') putBack();
    slots();
  }
  if (!fine) $('#rmHint').textContent = '카드를 누르면 꺼내 읽고, 옆으로 끌면 책상 위로 꺼내 둡니다. 앞판의 알약으로 묶음만 골라 볼 수 있습니다.';

  function layout() {
    var W = stage.clientWidth, mob = W < 640;
    var cw = mob ? clampN(W * .27, 84, 110) : clampN(W * .125, 112, 152), ch = cw * 1.38;
    var fl = mob ? 0 : W * .1, fw = W - fl * 2;
    var fh = mob ? 156 : clampN(ch * .8, 150, 176);
    var H = Math.round(fh + ch * (mob ? 2.15 : 1.95));
    G = { seenAt: G.seenAt, W: W, H: H, cw: cw, ch: ch, fl: fl, fw: fw, ft: H - fh, mob: mob, S: mob ? Math.min(2.05, (W - 40) / cw) : 1.85 };
    stage.style.setProperty('--H', H + 'px');
    rmWrap.style.setProperty('--cw', cw + 'px');
    rmWrap.style.setProperty('--fl', fl + 'px');
    rmWrap.style.setProperty('--fw', fw + 'px');
    rmWrap.style.setProperty('--bt', (G.ft - ch * .62) + 'px');
    rmWrap.style.setProperty('--ft', G.ft + 'px');
    RC.forEach(function (o) { // 책상에 있던 카드는 무대 안으로
      o.dx = clampN(o.dx, 0, W - cw); o.dy = clampN(o.dy, 0, deskMaxY());
    });
    slots();
  }
  // 꽂힌 자리: 활성 카드를 폴더 폭에 고르게, 두 줄(뒷줄이 더 높이 나온다)
  function slots() {
    var act = order.filter(function (k) { return RC[k].act; }), n = act.length;
    var span = G.fw * .9 - G.cw, step = n > 1 ? Math.min(span / (n - 1), G.cw * .66) : 0;
    var x0 = G.fl + (G.fw - (step * (n - 1) + G.cw)) / 2;
    act.forEach(function (k, t) {
      var o = RC[k], row = n > 12 ? t % 2 : 0;
      o.t = t; o.bx = x0 + t * step;
      o.by = G.ft - G.ch * (row ? .74 : .97) - (o.jy - .5) * G.ch * .08;
      o.br = o.jr * (n > 12 ? 7 : 9);
      o.zb = row ? 40 + t : 10 + t;
    });
    order.forEach(function (k, t) {
      var o = RC[k]; if (o.act) return;
      o.bx = G.fl + (G.fw - G.cw) * t / (order.length - 1); o.by = G.ft + G.ch * .12; o.br = o.jr * 10; o.zb = 2;
    });
  }

  var rmx = null, rmy = 0, rmv = 0, press = null, outCard = null, deskZ = 0;
  function deskMaxY() { return G.ft - G.ch * .45; } // 책상 카드가 앞판 버튼을 덮지 않게
  function stageXY(e) { var r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  stage.addEventListener('pointermove', function (e) {
    var p = stageXY(e);
    if (rmx != null) rmv = rmv * .6 + (p[0] - rmx) * .4;
    if (!press || !press.on) { if (fine || press) { rmx = p[0]; rmy = p[1]; } }
    if (!press) return;
    var dx = e.clientX - press.cx, dy = e.clientY - press.cy;
    if (!press.on) {
      if (Math.hypot(dx, dy) < 7) return;
      if (!press.o || press.o === outCard) return; // 꺼낸 카드는 끌지 않는다
      press.on = true;
      var o = press.o;
      if (o.mode !== 'desk') { o.mode = 'desk'; o.dr = o.r; }
      o.z = 300 + (++deskZ);
      o.el.classList.add('grab'); o.el.classList.remove('hov');
      try { o.el.setPointerCapture(e.pointerId); } catch (_) {}
      hideCur();
      press.ox = p[0] - o.x; press.oy = p[1] - o.y;
    }
    var o2 = press.o, now = performance.now(), nx = p[0] - press.ox, ny = p[1] - press.oy, dt = Math.max(8, now - press.lt);
    press.vx = (nx - o2.x) / dt * 16; press.vy = (ny - o2.y) / dt * 16; press.lt = now;
    o2.x = o2.dx = nx; o2.y = o2.dy = ny; o2.vx = o2.vy = 0;
    o2.dr = clampN(press.vx * 1.4, -24, 24); // 끄는 방향으로 기운다
  });
  stage.addEventListener('pointerleave', function () { if (fine && !press) rmx = null; });
  stage.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    var el = e.target.closest('.rmc'), o = el ? RC[[].indexOf.call(rmHost.children, el)] : null;
    var p = stageXY(e);
    press = { o: o, cx: e.clientX, cy: e.clientY, on: false, vx: 0, vy: 0, lt: performance.now(), more: !!e.target.closest('[data-more]') };
    if (!fine) { rmx = p[0]; rmy = p[1]; }
  });
  function release(e) {
    if (!press) return;
    var pr = press; press = null;
    if (!fine) rmx = null;
    if (pr.on) {
      var o = pr.o;
      o.el.classList.remove('grab');
      if (!reduce) { // 던지기: 놓는 순간의 속도만큼 더 미끄러지고, 벽에 닿으면 튕긴다
        o.dx = o.x + pr.vx * 9; o.dy = o.y + pr.vy * 9;
        if (o.dx < 0) o.dx = -o.dx * .4; if (o.dx > G.W - G.cw) o.dx = G.W - G.cw - (o.dx - G.W + G.cw) * .4;
        if (o.dy < 0) o.dy = -o.dy * .4; if (o.dy > deskMaxY()) o.dy = deskMaxY() - (o.dy - deskMaxY()) * .4;
        o.vr += pr.vx * .8;
      }
      o.dx = clampN(o.dx, 0, G.W - G.cw); o.dy = clampN(o.dy, 0, deskMaxY());
      o.dr = clampN(o.dr * .4 + (o.jr * 16), -14, 14);
      $('#rmBack').disabled = false;
      return;
    }
    if (e && e.type === 'pointerup' && pr.o) tapCard(pr.o, pr.more);
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', function () { if (press && press.on) release(null); press = null; if (!fine) rmx = null; });
  rmHost.addEventListener('click', function (e) { // 키보드(Enter/Space)만 여기로. 포인터 누름은 pointerup에서 처리했다
    if (e.detail !== 0) return;
    var el = e.target.closest('.rmc'); if (el) tapCard(RC[[].indexOf.call(rmHost.children, el)], false);
  });
  rmHost.addEventListener('dragstart', function (e) { e.preventDefault(); });
  function tapCard(o, more) {
    if (o === outCard) {
      if (more) { var sid = o.c.href.split('#sk-')[1], s = byId[sid]; putBack(); if (s && s.steps) openDlg(s, o.el); else jump(sid); return; }
      putBack(); return;
    }
    pullOut(o);
  }
  function pullOut(o) {
    if (outCard) putBack();
    outCard = o; o.home = o.mode; o.mode = 'out';
    o.el.classList.add('out'); o.el.classList.remove('hov');
    o.el.setAttribute('data-cursor', '다시 넣기');
    stage.classList.add('has-out');
    o.vy -= 10; o.vr += (o.jr > 0 ? -1 : 1) * 8;
    hideCur();
  }
  function putBack() {
    var o = outCard; if (!o) return;
    outCard = null; o.mode = o.home || 'in';
    o.el.classList.remove('out');
    o.el.setAttribute('data-cursor', '꺼내기');
    stage.classList.remove('has-out');
  }
  d.addEventListener('pointerdown', function (e) { if (outCard && !e.target.closest('.rmc.out')) putBack(); }, true);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && outCard && !dlg.open) { var el = outCard.el; putBack(); el.focus({ preventScroll: true }); } });
  $('#rmBack').addEventListener('click', function () {
    RC.forEach(function (o) { if (o.mode === 'desk') { o.mode = 'in'; o.vy -= 8; } if (o.home === 'desk') o.home = 'in'; });
    this.disabled = true;
  });
  $('#rmShuffle').addEventListener('click', function () {
    for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
    RC.forEach(function (o) { o.jy = Math.random(); o.jr = Math.random() - .5; if (o.mode === 'in') { o.vy -= 10 + Math.random() * 22; o.vr += (Math.random() - .5) * 30; } });
    slots();
  });

  function stepCards() {
    var near = null, nd = 1e9, sig = Math.max(G.cw * .5, 34), foc = d.activeElement && d.activeElement.classList && d.activeElement.classList.contains('rmc') ? d.activeElement : null;
    var hx = rmx;
    if (foc && rmx == null) { var fo = RC[[].indexOf.call(rmHost.children, foc)]; if (fo.mode === 'in') hx = fo.bx + G.cw / 2; }
    var dragging = press && press.on;
    if (hx != null && !dragging) RC.forEach(function (o) {
      if (o.mode !== 'in' || !o.act) return;
      var dd = Math.abs(o.bx + G.cw / 2 - hx);
      if (dd < nd) { nd = dd; near = o; }
    });
    if (near && nd > G.cw * .9) near = null;
    var k = reduce ? 1 : .13, damp = reduce ? 0 : .74, now = performance.now();
    RC.forEach(function (o) {
      var tx, ty, tr, ts = 1, z;
      if (o.mode === 'out') {
        tx = G.W / 2 - G.cw / 2; ty = Math.max(G.ch * (G.S - 1) / 2 + 8, G.ft * .5 - G.ch / 2); tr = 0; ts = G.S; z = 500;
      } else if (o.mode === 'desk') {
        tx = o.dx; ty = o.dy; tr = o.dr; z = o.z || 300;
      } else {
        tx = o.bx; ty = o.by; tr = o.br; z = o.zb;
        if (!G.seenAt || now < G.seenAt + o.t * 28) ty = o.by + G.ch * .95; // 처음 보일 때 한 장씩 솟아오른다
        if (hx != null && o.act && !dragging) {
          var dx = o.bx + G.cw / 2 - hx, u = dx / sig, g = Math.exp(-.5 * u * u);
          tx += (G.mob ? 34 : 64) * u * g * (o === near ? 0 : 1); // 양옆으로 갈라진다
          ty -= G.ch * .1 * g;
          tr *= 1 - g * .7;
          if (Math.abs(dx) < sig * 2.2 && !reduce) { o.vr += rmv * .05 * g; o.vx += rmv * .1 * g; } // 빨리 훑으면 흔들린다
        }
        if (o === near) { ty = o.by - G.ch * .44; tr = 0; ts = 1.06; z = 90; }
      }
      if (press && press.on && press.o === o) { // 손에 든 카드는 손을 바로 따른다
        o.r += (o.dr - o.r) * .3; o.s += (1.08 - o.s) * .3;
      } else {
        o.vx = (o.vx + (tx - o.x) * k) * damp; o.x += o.vx;
        o.vy = (o.vy + (ty - o.y) * k) * damp; o.y += o.vy;
        o.vr = (o.vr + (tr - o.r) * k) * damp; o.r += o.vr;
        o.vs = (o.vs + (ts - o.s) * k) * damp; o.s += o.vs;
        if (reduce) { o.x = tx; o.y = ty; o.r = tr; o.s = ts; }
      }
      o.el.style.zIndex = press && press.on && press.o === o ? 900 : z;
      o.el.classList.toggle('hov', o === near);
      o.el.style.transform = 'translate3d(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px,0) rotate(' + o.r.toFixed(2) + 'deg) scale(' + o.s.toFixed(3) + ')';
    });
    rmv *= .85;
  }

  /* ---------- 설정(⚙): 지난 버전 목록. 목록은 루트 versions.js(window.VERSIONS) ---------- */
  var setBtn = $('#setBtn'), pop = $('#setPop');
  var V = window.VERSIONS || [];
  $('#verList').innerHTML = V.length ? V.map(function (v) {
    return '<li><a href="' + esc(v.href) + '"' + (v.current ? ' aria-current="page"' : '') + '><b>' + esc(v.label || v.id) + '</b>' +
      (v.date || v.note ? '<span>' + esc(v.date || v.note) + '</span>' : '') + '</a></li>';
  }).join('') : '<li class="none">버전 목록을 불러오지 못했습니다.</li>';
  function setPop(on) { pop.hidden = !on; setBtn.setAttribute('aria-expanded', on); }
  setBtn.addEventListener('click', function (e) { e.stopPropagation(); setPop(pop.hidden); });
  d.addEventListener('click', function (e) { if (!pop.hidden && !pop.contains(e.target)) setPop(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { setPop(false); setBtn.focus(); } });

  /* ---------- 캐러셀 움직임: 스크롤하면 흘러가고(FB12), 드래그·가로 휠·화살표로 더 넘긴다 ---------- */
  var car = $('#car'), cards = [].slice.call(track.querySelectorAll('.fcard'));
  var x = 0, manual = 0, minX = 0, dragMoved = false, drag = null, sb = 0;
  function bounds() {
    var last = cards[cards.length - 1];
    // 마지막 카드도 왼쪽 첫 자리까지 올 수 있게 오른쪽 여백을 둔다 → 카드 하나 = 한 칸
    var pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    track.style.paddingRight = Math.max(pad, car.clientWidth - last.offsetWidth - pad) + 'px';
    minX = -(last.offsetLeft - cards[0].offsetLeft);
  }
  function clamp(v) { return Math.max(minX, Math.min(0, v)); }
  function scrollBase() { // 캐러셀이 화면을 지나는 동안 0 → 끝까지 (앞 15%, 뒤 15%는 쉬어 간다)
    var r = car.getBoundingClientRect(), p = (innerHeight - r.top) / (innerHeight + r.height);
    return clampN((p - .2) / .6, 0, 1) * minX;
  }
  function target() { return clamp(sb + manual); }
  function idx() {
    var best = 0, bd = 1e9;
    cards.forEach(function (c, i) { var dd = Math.abs(c.offsetLeft - cards[0].offsetLeft + x); if (dd < bd) { bd = dd; best = i; } });
    return best;
  }
  function go(i) { i = clampN(i, 0, cards.length - 1); manual = -(cards[i].offsetLeft - cards[0].offsetLeft) - sb; }
  $('#carPrev').addEventListener('click', function () { go(idx() - 1); });
  $('#carNext').addEventListener('click', function () { go(idx() + 1); });
  track.addEventListener('focusin', function (e) { var i = cards.indexOf(e.target.closest('.fcard')); if (i > -1) go(i); });
  car.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // 세로 휠은 페이지 스크롤 그대로
    var before = target(); manual -= e.deltaX;
    if (target() !== before) e.preventDefault();
  }, { passive: false });
  track.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    drag = { x0: e.clientX, y0: e.clientY, m0: manual, v: 0, lx: e.clientX, lt: performance.now(), id: e.pointerId, on: false };
    dragMoved = false;
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x0;
    if (!drag.on) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(e.clientY - drag.y0) > Math.abs(dx)) { drag = null; return; } // 세로로 끌면 스크롤
      drag.on = true; dragMoved = true; car.classList.add('dragging');
      try { track.setPointerCapture(e.pointerId); } catch (_) {}
    }
    var now = performance.now();
    drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.lt) * 16;
    drag.lx = e.clientX; drag.lt = now;
    manual = drag.m0 + dx * 1.15;
    x = target();
  });
  function endDrag() {
    if (!drag) return;
    if (drag.on && !reduce) manual += drag.v * 14;
    drag = null; car.classList.remove('dragging');
    setTimeout(function () { dragMoved = false; }, 0);
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  track.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* ---------- 헤더: 지금 구역 알약, 진행 막대 ---------- */
  var nav = [].slice.call(d.querySelectorAll('.skh-nav a')), prog = $('#skProg'), navCur = null, pill = $('.skh-pill');
  var secs = nav.map(function (a) { return d.getElementById(a.getAttribute('data-sec')); });
  function onScroll() {
    var y = window.scrollY, h = d.documentElement.scrollHeight - innerHeight;
    prog.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    var cur = null;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .45) cur = nav[i]; });
    if (cur !== navCur) {
      navCur = cur; nav.forEach(function (n) { n.classList.toggle('on', n === cur); });
      if (cur) { pill.style.width = cur.offsetWidth + 'px'; pill.style.transform = 'translateX(' + cur.offsetLeft + 'px)'; pill.style.opacity = 1; }
      else pill.style.opacity = 0;
    }
  }
  window.addEventListener('scroll', function () { onScroll(); pickCur(); }, { passive: true });

  /* ---------- 커서 라벨 (마우스일 때만): 카드 위에서만, 포인터 오른쪽 아래 22px ---------- */
  var mx = -1e4, my = -1e4, cur = $('#cur'), curL = cur.firstChild, cx = mx, cy = my, curT = null;
  function setCur(t) {
    if (t === curT) return;
    curT = t;
    cur.classList.toggle('on', !!t);
    if (t) curL.textContent = t.getAttribute('data-cursor');
  }
  function hideCur() { setCur(null); }
  // 스크롤하면 커서 밑 대상이 바뀐다 → 그 자리의 요소로 다시 판정하고, 없으면 바로 거둔다
  function pickCur() {
    if (!fine || mx < 0) return;
    var el = d.elementFromPoint(mx, my);
    setCur(el && el.closest && !(press && press.on) ? el.closest('[data-cursor]') : null);
  }
  var mags = [].slice.call(d.querySelectorAll('[data-mag]'));
  var lifts = [].slice.call(d.querySelectorAll('.sk-card'));
  var spread = 0;
  if (fine) {
    d.documentElement.classList.add('fine');
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (press && press.on) { hideCur(); return; }
      setCur(e.target.closest ? e.target.closest('[data-cursor]') : null);
    }, { passive: true });
    d.addEventListener('pointerleave', function () { mx = my = -1e4; hideCur(); });
  }

  function frame() {
    // 캐러셀
    sb = scrollBase();
    manual = target() - sb; // 끝을 넘은 손 이동은 버린다
    if (!drag || !drag.on) x += (target() - x) * (reduce ? 1 : .14);
    if (Math.abs(target() - x) < .1) x = target();
    track.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    $('#carNo').textContent = two(idx() + 1);
    $('#carBar').style.transform = 'scaleX(' + (minX ? x / minX : 0).toFixed(3) + ')';

    // 폴더: 화면 근처에 있을 때만 계산
    var sr = stage.getBoundingClientRect();
    if (sr.bottom > -200 && sr.top < innerHeight + 200) stepCards();

    if (fine) {
      cx += (mx - cx) * .35; cy += (my - cy) * .35;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';

      // 부채: 커서가 가까울수록 펴지고, 커서 아래 카드가 들린다
      var fr = fan.getBoundingClientRect(), inFan = my > fr.top - 80 && my < fr.bottom + 40 && mx > fr.left - 60 && mx < fr.right + 60;
      spread += ((inFan ? 1 : 0) - spread) * (reduce ? 1 : .1);
      fan.style.setProperty('--sp', spread.toFixed(3));
      var nx = (mx - (fr.left + fr.width / 2)) / (fr.width / 2);
      fan.style.setProperty('--px', inFan ? clampN(nx, -1, 1).toFixed(3) : 0);
      fanCards.forEach(function (c) {
        var on = c.el.matches(':hover') || c.el.matches(':focus-visible');
        c.lift += ((on ? 1 : 0) - c.lift) * (reduce ? 1 : .18);
        c.el.style.setProperty('--lift', c.lift.toFixed(3));
        c.el.style.zIndex = on ? 30 : c.z;
      });

      // 자석 버튼
      mags.forEach(function (m) {
        var r = m.getBoundingClientRect(), dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2), dd = Math.hypot(dx, dy), R = 80 + r.width / 2;
        var k = dd < R ? (1 - dd / R) : 0;
        m.style.translate = (dx * k * .18).toFixed(1) + 'px ' + (dy * k * .25).toFixed(1) + 'px';
      });

      // 스킬 카드: 가까우면 살짝 들린다
      lifts.forEach(function (c) {
        var r = c.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        var dx = Math.max(r.left - mx, 0, mx - r.right), dy = Math.max(r.top - my, 0, my - r.bottom), dd = Math.hypot(dx, dy);
        c.style.setProperty('--lift', (-6 * (dd < 160 ? 1 - dd / 160 : 0)).toFixed(2) + 'px');
      });

      // 캐러셀 카드 기울기
      cards.forEach(function (c) {
        var r = c.getBoundingClientRect(), on = !drag && mx > r.left && mx < r.right && my > r.top && my < r.bottom;
        c.style.setProperty('--tx', on ? (((mx - r.left) / r.width - .5) * 8).toFixed(2) + 'deg' : '0deg');
        c.style.setProperty('--ty', on ? (((my - r.top) / r.height - .5) * -8).toFixed(2) + 'deg' : '0deg');
      });
    }
    requestAnimationFrame(frame);
  }

  bounds();
  layout();
  // 첫 자리: 폴더 아래에서 한 장씩 솟아오르며 꽂힌다
  RC.forEach(function (o) { o.x = o.bx; o.y = o.by + G.ch * .95; o.r = o.br; });
  // 누가 한 번 뒤진 것처럼 몇 장은 책상 위에 나와 있다 (대표 스킬 쪽)
  var TOSS = G.mob ? [['deck', .02, .02, -12], ['video', .68, .1, 9]] :
    [['mst-1', .015, .2, -13], ['deck', .17, .0, 7], ['video', .7, .04, -6], ['exp', .855, .22, 12]];
  TOSS.forEach(function (t) {
    var o = RC.filter(function (r) { return r.c.id === t[0]; })[0]; if (!o) return;
    o.mode = 'desk'; o.dx = clampN(t[1] * G.W, 0, G.W - G.cw); o.dy = t[2] * G.ch; o.dr = t[3]; o.z = 300 + (++deskZ);
    o.y = o.dy + G.ch * .6; o.r = t[3] * .3;
  });
  $('#rmBack').disabled = !TOSS.length;
  if (reduce || !('IntersectionObserver' in window)) G.seenAt = 1;
  else {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { G.seenAt = performance.now() + 150; io.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' });
    io.observe(stage);
  }
  window.addEventListener('resize', function () { bounds(); layout(); onScroll(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { bounds(); onScroll(); });
  onScroll();
  requestAnimationFrame(frame);
})();
