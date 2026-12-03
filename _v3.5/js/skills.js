/* skills.html (v3.3): 그리기 + 움직임. 데이터는 js/skills-data.js(window.SKILLS, 메인 페이지와 같이 쓴다).
   file://에서 돌도록 IIFE, fetch·module 없음. 움직임은 frame() 하나(rAF 1개)가 맡고, 화면 밖 구간은 계산하지 않는다.
   구간: 히어로(도트 제목 키네틱 굵기, 3D 장난감, 부채) → 대표 캐러셀 → 말 걸기(가짜 터미널 + 흐르는 띠) → 36장 격자(폴더에서 튀어나옴, 뒤집기, 묶음 필터, 섞기). */
(function () {
  'use strict';
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fine = matchMedia('(pointer:fine)').matches;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clampN = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var inView = function (r, m) { m = m || 0; return r.bottom > -m && r.top < innerHeight + m; };

  var K = window.SKILLS, S = K.skills, B = K.bundles;
  var FEAT = ['mst', 'deck', 'exp', 'video', 'univ'];
  var FAN = ['dsys', 'video', 'deck', 'mst', 'univ', 'exp', 'kkut']; // 가운데(mst)와 양옆이 폰에서 보이는 3장
  // 묶음 색: 홈 §8 부채와 같다(V33 4.6). 작업 방식 잉크, 디자인·발표 주황, 대학 생활 코발트, 생활 도구 회색
  var COL = { work: '#0C0C0D', design: '#FF4D00', univ: '#2236E0', life: '#8A8F98' };
  var byId = {}; S.forEach(function (s) { byId[s.id] = s; });
  var bById = {}; B.forEach(function (b) { bById[b.id] = b; });

  // 스킬 수는 skills-data.js 하나에서 센다. 페이지 안 모든 [data-n]이 같은 숫자 (홈 알약도 같은 값을 읽는다)
  $$('[data-n]').forEach(function (e) { e.textContent = K.total.skills; });
  $('#skBundles').textContent = B.length;

  var arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
  var flipIco = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4"/></svg>';
  var chip = '<svg class="chipg" viewBox="0 0 28 22" aria-hidden="true"><rect x=".5" y=".5" width="27" height="21" rx="4"/><path d="M0 7.5h9v7H0M28 7.5h-9v7h9M9 0v22M19 0v22"/></svg>';
  function files(s) { return (s.n > 1 ? '스킬 ' + s.n + '개 · ' : '') + '파일 ' + s.files + '개'; }
  function when(s) { return '<ul class="when" aria-label="이렇게 말하면 씁니다">' + s.when.map(function (w) { return '<li>' + (w.charAt(0) === '/' ? esc(w) : '“' + esc(w) + '”') + '</li>'; }).join('') + '</ul>'; }
  function brk(n) { return esc(n).replace(/([_-])/g, '$1<wbr>'); }
  function two(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- 제목: 글자마다 span (도트 굵기를 글자 단위로 바꾼다. Doto는 고정폭이라 굵기가 바뀌어도 줄이 밀리지 않는다) ---------- */
  var title = $('#skH'), chars = [];
  $$('.w', title).forEach(function (w) {
    [].slice.call(w.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) { chars.push({ el: n, i: chars.length, w: 0, cx: 0, cy: 0 }); return; }
      var frag = d.createDocumentFragment();
      n.textContent.split('').forEach(function (ch) {
        var sp = d.createElement('span'); sp.className = 'ch'; sp.textContent = ch; sp.setAttribute('aria-hidden', 'true');
        frag.appendChild(sp); chars.push({ el: sp, i: chars.length, w: 0, cx: 0, cy: 0 });
      });
      w.replaceChild(frag, n);
    });
  });
  function measureTitle() {
    var tr = title.getBoundingClientRect();
    chars.forEach(function (c) { var r = c.el.getBoundingClientRect(); c.cx = r.left + r.width / 2 - tr.left; c.cy = r.top + r.height / 2 - tr.top; });
    // 링 자리: 레터링 글자 상자 기준. CSS가 이 값으로 링을 글자 밖에 둔다
    var sec = title.closest('section'), hr = sec.getBoundingClientRect(), ws = $$('.w', title), lw = ws[ws.length - 1].getBoundingClientRect();
    var bot = Math.max.apply(null, chars.map(function (c) { return c.el.getBoundingClientRect().bottom; }));
    sec.style.setProperty('--tb', Math.round(bot - hr.top) + 'px');
    sec.style.setProperty('--wr', Math.round(lw.right - hr.left) + 'px');
    sec.style.setProperty('--wt', Math.round(lw.top - hr.top) + 'px');
    sec.style.setProperty('--wh', Math.round(lw.height) + 'px');
    sec.style.setProperty('--lb', Math.round($('.skx-lede').getBoundingClientRect().bottom - hr.top) + 'px');
  }
  var t0 = performance.now() + 250, titleIdle = false;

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
    // 흰 종이 위 잉크 타이포만 (BRIEF 43·49): SKILL.md · 이름 · 한 줄 · 규모와 켜는 말. 색 띠 없음
    el.innerHTML = '<span class="sfc-top"><span class="mono">SKILL.md</span>' + chip + '</span>' +
      '<b class="sfc-name">' + brk(s.name) + '</b>' +
      '<span class="sfc-one">' + esc(s.one) + '</span>' +
      '<span class="sfc-foot"><span class="mono">' + esc(s.cat.split(' · ')[0]) + ' · files ' + s.files + '</span><span class="sfc-q">“' + esc(s.when[0]) + '”</span></span>';
    el.addEventListener('click', function () {
      // 터치·좁은 화면에서는 CSS가 부채를 펴 두므로 한 번 누르면 바로 연다
      if (s.steps) openDlg(s, el); else jump(s.id);
    });
    fan.appendChild(el);
    fanCards.push({ el: el, i: i, z: 10 - Math.abs(i) * 2, lift: 0 });
  });

  /* ---------- 통계: 보이면 0에서 센다 ---------- */
  var counters = $$('.skx-stats [data-k]').map(function (e) { var v = K.total[e.getAttribute('data-k')]; e.textContent = v.toLocaleString('en-US'); return { el: e, v: v, t: 0 }; });
  counters.push({ el: $('#skBundles'), v: B.length, t: 0 });
  if (!reduce && 'IntersectionObserver' in window) {
    counters.forEach(function (c) { c.el.textContent = '0'; c.el.style.minWidth = String(c.v.toLocaleString('en-US')).length * .62 + 'em'; });
    var cio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { var n = performance.now(); counters.forEach(function (c, i) { c.t = n + i * 120; }); cio.disconnect(); } }, { threshold: .4 });
    cio.observe($('#skStats'));
  }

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

  /* ---------- 36장 격자: 카드 앞면(이름·한 줄) ↔ 뒷면(무엇·언제·규모). 폴더에서 튀어나와 자리를 잡는다 ---------- */
  var grid = $('#grid'), fold = $('#fold');
  var GC = K.cards.map(function (c, k) {
    var pid = c.href.split('#sk-')[1], p = byId[pid], sub = c.id !== pid;
    var first = !sub || /-0$/.test(c.id);
    var el = d.createElement('article');
    el.className = 'gc b-' + c.b;
    el.id = first ? 'sk-' + pid : 'sk-' + c.id; // 홈 카드의 skills.html#sk-<id> 링크가 이 자리로 온다
    el.style.setProperty('--c', COL[c.b]);
    var meta = [c.files ? '파일 ' + c.files + '개' : '', c.steps ? c.steps + '단계' : ''].filter(Boolean).join(' · ');
    var acts = '';
    if (p.steps && (!sub || p.id === 'mst')) acts += '<button type="button" class="gc-btn ink" data-open="' + p.id + '">' + p.steps.length + '단계 보기</button>';
    if (p.out) acts += '<a class="gc-btn" href="' + p.out.href + '">이 사이트 ↗</a>';
    el.innerHTML = '<div class="gc-in">' +
      '<button type="button" class="gc-f" aria-expanded="false" data-cursor="뒤집기" aria-label="' + esc(c.name) + '. ' + esc(c.one) + ' 뒤집어서 자세히 보기">' +
        '<span class="gc-top"><span class="mono">' + two(k + 1) + '</span><span class="gc-cat"><i></i>' + esc(bById[c.b].ko) + '</span></span>' +
        '<b class="gc-name">' + brk(c.name) + '</b>' +
        '<span class="gc-one">' + esc(c.one) + '</span>' +
        '<span class="gc-foot"><span>' + meta + '</span><i>' + flipIco + '</i></span>' +
      '</button>' +
      '<div class="gc-b" inert>' +
        '<p class="gc-bn">' + brk(c.name) + '</p>' +
        (sub ? '<p class="gc-sub">' + esc(p.name) + ' 묶음 · ' + esc(c.one) + '</p>' : '') +
        '<p class="gc-what">' + esc(p.what) + '</p>' +
        '<p class="gc-say">이렇게 말하면 켜져요</p>' + when(p) +
        '<div class="gc-acts">' + acts + '<button type="button" class="gc-btn ghost" data-flip aria-label="앞면으로 돌리기">' + flipIco + '앞면</button></div>' +
      '</div></div>';
    grid.appendChild(el);
    var o = { el: el, c: c, p: p, k: k, on: true, flipped: false };
    el.querySelector('.gc-f').addEventListener('click', function (e) { flip(o, true, e.detail === 0); });
    if (fine && !reduce) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 14).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (((e.clientY - r.top) / r.height - .5) * -12).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function () { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
    }
    return o;
  });
  function flip(o, on, kbd) {
    o.flipped = on;
    o.el.classList.toggle('flip', on);
    var f = o.el.querySelector('.gc-f'), b = o.el.querySelector('.gc-b');
    f.setAttribute('aria-expanded', on);
    if (on) { b.removeAttribute('inert'); f.setAttribute('tabindex', '-1'); } else { b.setAttribute('inert', ''); f.removeAttribute('tabindex'); }
    if (kbd) (on ? b.querySelector('[data-flip]') : f).focus({ preventScroll: true });
    hideCur();
  }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open]');
    if (b) { openDlg(byId[b.getAttribute('data-open')], b); return; }
    var fl = e.target.closest('[data-flip]');
    if (fl) { var o = GC[GC.map(function (g) { return g.el; }).indexOf(fl.closest('.gc'))]; flip(o, false, e.detail === 0); }
  });

  // 폴더 → 카드 날아가기 (Web Animations). 카드 바깥(.gc)에만 쓴다: 기울기·뒤집기는 안쪽(.gc-in) 몫
  function fromFolder(list, base) {
    if (reduce || !list.length) return;
    var fr = fold.getBoundingClientRect(), fx = fr.left + fr.width / 2, fy = fr.top + fr.height * .45;
    fold.classList.remove('spit'); void fold.offsetWidth; fold.classList.add('spit');
    list.forEach(function (o, i) {
      var r = o.el.getBoundingClientRect(), dx = fx - (r.left + r.width / 2), dy = fy - (r.top + r.height / 2);
      var rot = (Math.random() - .5) * 50;
      o.el.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.18) rotate(' + rot + 'deg)', opacity: 0 },
        { opacity: 1, offset: .18 },
        { transform: 'translate(' + (dx * .12) + 'px,' + (dy * .12 - 30) + 'px) scale(1.04) rotate(' + (rot * -.15) + 'deg)', offset: .72 },
        { transform: 'none', opacity: 1 }
      ], { duration: 980, delay: (base || 0) + Math.min(i, 24) * 34, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards' });
    });
  }
  // 자리 바꿈(필터·섞기): 처음 자리 → 새 자리를 뒤집어 미끄러지게 (FLIP)
  function flipMove(mutate) {
    var vis = GC.filter(function (o) { return o.on; });
    var before = new Map(); vis.forEach(function (o) { before.set(o, o.el.getBoundingClientRect()); });
    mutate();
    if (reduce) return;
    var fresh = [];
    GC.forEach(function (o, i) {
      if (!o.on) return;
      var a = before.get(o);
      if (!a) { fresh.push(o); return; }
      var r = o.el.getBoundingClientRect(), dx = a.left - r.left, dy = a.top - r.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      o.el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + ((Math.random() - .5) * 8) + 'deg)' }, { transform: 'none' }],
        { duration: 720, delay: (i % 12) * 14, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
    fromFolder(fresh, 80);
  }

  // 묶음 필터 (알약)
  var pills = $('#pills'), filter = 'all', allN = $('#allN'), allLead = $('#allLead'), leadAll = allLead.textContent;
  pills.innerHTML = '<button type="button" class="pill" data-f="all" aria-pressed="true">전부<span>' + K.cards.length + '</span></button>' +
    B.map(function (b) { return '<button type="button" class="pill" data-f="' + b.id + '" aria-pressed="false" style="--c:' + COL[b.id] + '"><i></i>' + esc(b.ko) + '<span>' + b.n + '</span></button>'; }).join('');
  pills.addEventListener('click', function (e) { var t = e.target.closest('[data-f]'); if (t) setFilter(t.getAttribute('data-f')); });
  var nShown = K.cards.length, nAnim = null;
  function setFilter(f) {
    if (f === filter) return;
    filter = f;
    $$('.pill', pills).forEach(function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-f') === f); });
    flipMove(function () {
      GC.forEach(function (o) {
        o.on = f === 'all' || o.c.b === f;
        o.el.hidden = !o.on;
        if (!o.on && o.flipped) flip(o, false);
      });
    });
    var n = GC.filter(function (o) { return o.on; }).length;
    nAnim = { a: nShown, b: n, t: performance.now() }; nShown = n;
    allLead.textContent = f === 'all' ? leadAll : bById[f].lead;
    $('#allEn').textContent = f === 'all' ? 'skills' : bById[f].en.toLowerCase();
  }
  // 폴더 누르면 섞기
  fold.addEventListener('click', function () {
    fold.classList.remove('shake'); void fold.offsetWidth; fold.classList.add('shake');
    flipMove(function () {
      var els = GC.slice();
      for (var i = els.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = els[i]; els[i] = els[j]; els[j] = t; }
      els.forEach(function (o) { grid.appendChild(o.el); });
    });
  });
  // 처음 보일 때 폴더에서 한꺼번에 튀어나온다
  var gridSeen = false;
  if ('IntersectionObserver' in window && !reduce) {
    grid.classList.add('wait');
    var gio = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      gio.disconnect(); gridSeen = true;
      grid.classList.remove('wait');
      var vr = GC.filter(function (o) { var r = o.el.getBoundingClientRect(); return o.on && r.top < innerHeight + 40; });
      fromFolder(vr, 0);
    }, { rootMargin: '0px 0px -12% 0px' });
    gio.observe(grid);
  }

  function jump(id) {
    var el = d.getElementById('sk-' + id);
    if (!el) return;
    if (el.hidden) setFilter('all');
    if (grid.classList.contains('wait')) { grid.classList.remove('wait'); gridSeen = true; }
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    var o = GC.filter(function (g) { return g.el === el; })[0];
    setTimeout(function () { if (o && !o.flipped) flip(o, true); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }, reduce ? 0 : 650);
  }
  if (/^#sk-/.test(location.hash)) setTimeout(function () { jump(location.hash.slice(4)); }, 300);

  /* ---------- 말 걸기: 가짜 터미널. 입력이 카드의 "이렇게 말하면" 문장과 얼마나 닮았는지로 스킬을 고른다 ---------- */
  var sayIn = $('#sayIn'), sayOut = $('#sayOut'), sayForm = $('#sayForm'), sayChips = $('#sayChips'), term = $('#term');
  var norm = function (s) { return String(s).toLowerCase().replace(/[\s"“”'‘’.,!?~·_\-\/()]/g, ''); };
  function grams(s) { var g = {}; for (var i = 0; i < s.length - 1; i++) g[s.substr(i, 2)] = 1; if (s.length === 1) g[s] = 1; return g; }
  function dice(a, b) {
    var A = grams(a), Bq = grams(b), n = 0, na = 0, nb = 0, k;
    for (k in A) { na++; if (Bq[k]) n++; } for (k in Bq) nb++;
    return na + nb ? 2 * n / (na + nb) : 0;
  }
  function match(q) {
    var nq = norm(q); if (!nq) return null;
    var best = null;
    S.forEach(function (s) {
      var sc = 0, hit = s.when[0];
      s.when.forEach(function (w) {
        var nw = norm(w), v;
        if (nw === nq) v = 100;
        else if (nw.length > 1 && (nq.indexOf(nw) > -1 || nw.indexOf(nq) > -1 && nq.length > 1)) v = 55 + 30 * Math.min(nq.length, nw.length) / Math.max(nq.length, nw.length);
        else v = dice(nq, nw) * 70;
        if (v > sc) { sc = v; hit = w; }
      });
      var nn = norm(s.name);
      if (nq.indexOf(nn) > -1 || (nq.length > 1 && nn.indexOf(nq) > -1)) sc = Math.max(sc, 80);
      sc = Math.max(sc, dice(nq, norm(s.what)) * 34);
      if (!best || sc > best.sc) best = { s: s, sc: sc, hit: hit };
    });
    return best && best.sc >= 22 ? best : { s: null, q: q };
  }
  var outTimer = [];
  function say(q) {
    outTimer.forEach(clearTimeout); outTimer = [];
    var m = match(q); if (!m) return;
    var lines = ['<p class="to-q"><span aria-hidden="true">&gt;</span> ' + esc(q) + '</p>'];
    if (m.s) {
      var s = m.s;
      lines.push('<p class="to-s"><i aria-hidden="true"></i><span>Skill(<b>' + esc(s.name) + '</b>)</span></p>');
      lines.push('<p class="to-l"><span aria-hidden="true">└</span> ' + esc(s.one || s.what.split('. ')[0] + '.') + '</p>');
      lines.push('<p class="to-m">“' + esc(m.hit) + '”에 가장 가까워서 이 스킬이 켜졌습니다.</p>');
      lines.push('<p class="to-a"><button type="button" class="to-go" data-go="' + s.id + '">카드 보기 <span aria-hidden="true">↓</span></button>' +
        (s.steps ? '<button type="button" class="to-go ghost" data-open="' + s.id + '">' + s.steps.length + '단계 보기</button>' : '') + '</p>');
    } else {
      lines.push('<p class="to-s no"><i aria-hidden="true"></i>맞는 스킬이 없어서 그냥 대화로 받습니다.</p>');
      lines.push('<p class="to-m">아래 문장 중 하나를 눌러 보세요.</p>');
    }
    sayOut.innerHTML = lines.map(function (l, i) { return l.replace('<p class="', '<p style="--d:' + i + '" class="'); }).join('');
    term.classList.remove('hit', 'miss'); void term.offsetWidth; term.classList.add(m.s ? 'hit' : 'miss');
  }
  sayForm.addEventListener('submit', function (e) { e.preventDefault(); stopDemo(); if (sayIn.value.trim()) say(sayIn.value.trim()); });
  sayOut.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g) { jump(g.getAttribute('data-go')); return; }
    var o = e.target.closest('[data-open]'); if (o) openDlg(byId[o.getAttribute('data-open')], o);
  });
  var CHIPS = ['끝까지', '팀 짜자', '발표 자료 만들어줘', '실패율 재 줘', '이 과목 파악해줘', 'PDF 렉 걸려', '자고 올게', '데모 영상 만들어줘', '이번 주 일정 다시 짜줘', '아이클라우드 꽉 찼어'];
  sayChips.innerHTML = CHIPS.map(function (c) { return '<button type="button" class="say-chip" data-say="' + esc(c) + '">“' + esc(c) + '”</button>'; }).join('');
  sayChips.addEventListener('click', function (e) {
    var c = e.target.closest('[data-say]'); if (!c) return;
    stopDemo(); typeIn(c.getAttribute('data-say'), 28, function () { say(sayIn.value); });
  });
  term.addEventListener('click', function (e) { if (!e.target.closest('button')) sayIn.focus(); });
  // 타자 치는 데모: 화면에 보이고, 아무도 안 건드렸을 때만
  var demo = { on: !reduce, i: 0, t: 0, typing: null };
  function stopDemo() { demo.on = false; clearTimeout(demo.t); if (demo.typing) clearTimeout(demo.typing); }
  sayIn.addEventListener('focus', stopDemo);
  sayIn.addEventListener('input', stopDemo);
  function typeIn(text, ms, done) {
    if (demo.typing) clearTimeout(demo.typing);
    sayIn.value = '';
    var i = 0;
    (function tick() {
      sayIn.value = text.slice(0, ++i);
      if (i < text.length) demo.typing = setTimeout(tick, ms + Math.random() * ms * .8);
      else demo.typing = setTimeout(done, 260);
    })();
  }
  var sayVisible = false;
  function demoStep() {
    if (!demo.on) return;
    if (!sayVisible || d.hidden) { demo.t = setTimeout(demoStep, 600); return; }
    var q = CHIPS[demo.i++ % CHIPS.length];
    typeIn(q, 70, function () { if (!demo.on) return; say(q); demo.t = setTimeout(demoStep, 3200); });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { sayVisible = es[0].isIntersecting; }, { threshold: .35 }).observe(term);
  } else sayVisible = true;
  say(CHIPS[1]); sayIn.value = reduce ? CHIPS[1] : '';
  if (demo.on) demo.t = setTimeout(demoStep, 900);

  /* ---------- 흐르는 띠 두 줄: 트리거 문장 / 스킬 이름. 스크롤 속도만큼 빨라진다 ---------- */
  var tA = $('#tickA'), tB = $('#tickB');
  var phr = []; S.forEach(function (s) { s.when.forEach(function (w) { if (phr.length < 30) phr.push(w); }); });
  var unitA = phr.map(function (w, i) { return '<span class="' + (i % 2 ? 'o' : '') + '">' + (w.charAt(0) === '/' ? esc(w) : '“' + esc(w) + '”') + '</span><i>✦</i>'; }).join('');
  var unitB = K.cards.map(function (c) { return '<span>' + esc(c.name) + '</span><i>·</i>'; }).join('');
  tA.innerHTML = '<div>' + unitA + '</div><div>' + unitA + '</div>';
  tB.innerHTML = '<div>' + unitB + '</div><div>' + unitB + '</div>';
  var tk = { a: 0, b: 0, wA: 0, wB: 0 };
  function measureTick() { tk.wA = tA.firstChild.offsetWidth; tk.wB = tB.firstChild.offsetWidth; }

  /* ---------- 설정(⚙): 지난 버전 목록. 목록은 루트 versions.js(window.VERSIONS) ---------- */
  var setBtn = $('#setBtn'), pop = $('#setPop');
  var V = window.VERSIONS || [];
  $('#verList').innerHTML = V.length ? V.map(function (v) {
    return '<li><a href="' + esc(v.href) + '"' + (v.current ? ' aria-current="page"' : '') + '><b>' + esc(v.label || v.id) + '</b>' +
      (v.date ? '<span>' + esc(v.date) + '</span>' : '') + (v.note ? '<em>' + esc(v.note) + '</em>' : '') + '</a></li>';
  }).join('') : '<li class="none">버전 목록을 불러오지 못했습니다.</li>';
  function setPop(on) { pop.hidden = !on; setBtn.setAttribute('aria-expanded', on); }
  setBtn.addEventListener('click', function (e) { e.stopPropagation(); setPop(pop.hidden); });
  d.addEventListener('click', function (e) { if (!pop.hidden && !pop.contains(e.target)) setPop(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { setPop(false); setBtn.focus(); } });

  /* ---------- 캐러셀 움직임: 스크롤하면 흘러가고(FB12), 드래그·가로 휠·화살표로 더 넘긴다 ---------- */
  var car = $('#car'), cards = $$('.fcard', track);
  var x = 0, manual = 0, minX = 0, dragMoved = false, drag = null, sb = 0;
  function bounds() {
    var last = cards[cards.length - 1];
    var pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    track.style.paddingRight = Math.max(pad, car.clientWidth - last.offsetWidth - pad) + 'px';
    minX = -(last.offsetLeft - cards[0].offsetLeft);
  }
  function clamp(v) { return Math.max(minX, Math.min(0, v)); }
  function scrollBase() {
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
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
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
      if (Math.abs(e.clientY - drag.y0) > Math.abs(dx)) { drag = null; return; }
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
  var nav = $$('.skh-nav a'), prog = $('#skProg'), navCur = null, pill = $('.skh-pill');
  var secs = nav.map(function (a) { return d.getElementById(a.getAttribute('data-sec')); });
  var lastY = scrollY, vel = 0;
  var navY = 0, navEl = $('.skh-nav'), phoneQ = matchMedia('(max-width:600px)');
  function onScroll() {
    var y = scrollY, h = d.documentElement.scrollHeight - innerHeight;
    // 폰: 아래 알약은 내려갈 때 숨고 올라갈 때 나온다(카드·버튼을 덮지 않게)
    if (Math.abs(y - navY) > 8) { navEl.classList.toggle('away', y > navY && y > 240); navY = y; }
    // 폰(≤600): 히어로 카드가 화면 아래 알약 자리에 걸려 있는 동안은 알약을 숨긴다(카드 글자를 덮지 않게)
    var fr = fan.getBoundingClientRect();
    navEl.classList.toggle('hold', phoneQ.matches && fr.top < innerHeight && fr.bottom > innerHeight - 90);
    prog.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    var cur = null;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .45) cur = nav[i]; });
    if (cur !== navCur) {
      navCur = cur;
      nav.forEach(function (n) { n.classList.toggle('on', n === cur); if (n === cur) n.setAttribute('aria-current', 'true'); else n.removeAttribute('aria-current'); });
      placePill();
    }
  }
  function placePill() {
    if (navCur) { pill.style.width = navCur.offsetWidth + 'px'; pill.style.transform = 'translateX(' + navCur.offsetLeft + 'px)'; pill.style.opacity = 1; }
    else pill.style.opacity = 0;
  }
  window.addEventListener('scroll', function () { onScroll(); pickCur(); }, { passive: true });

  /* ---------- 커서 라벨 (마우스일 때만): 카드 위에서만, 포인터 오른쪽 아래 22px ---------- */
  var mx = -1e4, my = -1e4, cur = $('#cur'), curL = cur.firstChild, cx = mx, cy = my, curT = null, moved = false;
  function setCur(t) {
    if (t === curT) return;
    curT = t;
    cur.classList.toggle('on', !!t);
    if (t) curL.textContent = t.getAttribute('data-cursor');
  }
  function hideCur() { setCur(null); }
  function pickCur() {
    if (!fine || mx < 0) return;
    var el = d.elementFromPoint(mx, my);
    setCur(el && el.closest ? el.closest('[data-cursor]') : null);
  }
  var mags = $$('[data-mag]');
  var spread = 0;
  if (fine) {
    d.documentElement.classList.add('fine');
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY; moved = true;
      setCur(e.target.closest ? e.target.closest('[data-cursor]') : null);
    }, { passive: true });
    d.addEventListener('pointerleave', function () { mx = my = -1e4; hideCur(); });
  }

  /* ---------- 3D 장난감: 깊이(data-d)만큼 마우스 반대로 밀리고, 스크롤하면 떠오르며 돈다 ---------- */
  var toys = $$('.toy').map(function (el) {
    return { el: el, d: +el.getAttribute('data-d'), r: +el.getAttribute('data-r'), sec: el.closest('section'), hero: !!el.closest('.skx-hero'),
      s: el.hasAttribute('data-s') ? +el.getAttribute('data-s') : .14, x: 0, y: 0 };
  });
  var heroEl = $('#top');

  function frame(now) {
    var y = scrollY;
    vel = vel * .85 + (y - lastY) * .15; lastY = y;
    var heroR = heroEl.getBoundingClientRect(), heroOn = inView(heroR, 100);

    // 제목: 처음엔 가는 점에서 굵은 점으로 한 글자씩 차오르고, 그 뒤엔 커서 근처 글자만 굵어진다
    if (heroOn && !reduce && (!titleIdle || moved)) {
      var tr = title.getBoundingClientRect(), allDone = true, sig = tr.height * .9;
      chars.forEach(function (c) {
        var k = clampN((now - t0 - c.i * 55) / 650, 0, 1); if (k < 1) allDone = false;
        var base = 160 + 620 * ease(k), g = 0;
        if (fine && mx > 0) { var dx = mx - tr.left - c.cx, dy = my - tr.top - c.cy; g = Math.exp(-(dx * dx + dy * dy) / (2 * sig * sig)); }
        var w = Math.round(base + (900 - base) * g * k), rd = Math.round(100 * (1 - g * k));
        if (Math.abs(w - c.w) > 3 || c.rd !== rd) { c.w = w; c.rd = rd; c.el.style.fontVariationSettings = '"wght" ' + w + ', "ROND" ' + rd; }
      });
      titleIdle = allDone; moved = false;
    }

    // 장난감
    if (!reduce) toys.forEach(function (t) {
      var sr = t.sec.getBoundingClientRect();
      if (!inView(sr, 200)) return;
      var sc = t.hero ? y : -(sr.top - innerHeight * .3);
      var px = fine && mx > 0 ? mx / innerWidth - .5 : 0, py = fine && my > 0 ? my / innerHeight - .5 : 0;
      // 히어로 조각은 스크롤에 느리게 따라 내려온다(멀리 있는 느낌). 위로 빨리 빠지면 레터링을 지나치게 된다
      var tx = -px * 46 * t.d, ty = -py * 30 * t.d + (t.hero ? sc * t.d * t.s : -sc * t.d * .1);
      t.x += (tx - t.x) * .09; t.y += (ty - t.y) * .09;
      var rot = t.r + sc * .045 * t.d * (t.r < 0 ? -1 : 1) + px * 10 * t.d;
      t.el.style.transform = 'translate3d(' + t.x.toFixed(1) + 'px,' + t.y.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
    });

    // 통계 세기
    counters.forEach(function (c) {
      if (!c.t || c.done) return;
      var k = clampN((now - c.t) / 1300, 0, 1);
      c.el.textContent = Math.round(c.v * ease(k)).toLocaleString('en-US');
      if (k >= 1) { c.done = true; c.el.style.minWidth = ''; }
    });
    if (nAnim) {
      var kk = clampN((now - nAnim.t) / 600, 0, 1);
      allN.textContent = Math.round(nAnim.a + (nAnim.b - nAnim.a) * ease(kk));
      if (kk >= 1) nAnim = null;
    }

    // 캐러셀
    if (inView(car.getBoundingClientRect(), 300)) {
      sb = scrollBase();
      manual = target() - sb;
      if (!drag || !drag.on) x += (target() - x) * (reduce ? 1 : .14);
      if (Math.abs(target() - x) < .1) x = target();
      track.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      $('#carNo').textContent = two(idx() + 1);
      $('#carBar').style.transform = 'scaleX(' + (minX ? x / minX : 0).toFixed(3) + ')';
    }

    // 띠
    if (!reduce && tk.wA && inView(tA.parentNode.getBoundingClientRect(), 50)) {
      var sp = .55 + Math.min(Math.abs(vel) * .35, 14);
      tk.a = (tk.a - sp) % tk.wA; tk.b = (tk.b + sp * .8) % tk.wB;
      tA.style.transform = 'translate3d(' + tk.a.toFixed(1) + 'px,0,0) skewX(' + clampN(-vel * .25, -10, 10).toFixed(2) + 'deg)';
      tB.style.transform = 'translate3d(' + (tk.b - tk.wB).toFixed(1) + 'px,0,0)';
    }

    if (fine) {
      cx += (mx - cx) * .35; cy += (my - cy) * .35;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      if (heroOn) {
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
      }
      // 자석 버튼
      mags.forEach(function (m) {
        var r = m.getBoundingClientRect();
        if (!inView(r, 120)) return;
        var dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2), dd = Math.hypot(dx, dy), R = 80 + r.width / 2;
        var k = dd < R ? (1 - dd / R) : 0;
        m.style.translate = (dx * k * .18).toFixed(1) + 'px ' + (dy * k * .25).toFixed(1) + 'px';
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

  function relayout() { bounds(); measureTitle(); measureTick(); onScroll(); placePill(); }
  bounds();
  measureTitle(); measureTick();
  if (reduce) chars.forEach(function (c) { c.el.style.fontVariationSettings = '"wght" 780, "ROND" 100'; });
  window.addEventListener('resize', relayout);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { relayout(); titleIdle = false; });
  onScroll();
  requestAnimationFrame(frame);
})();
