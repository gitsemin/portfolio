/* skills.html: 그리기 + 커서 반응. 데이터는 js/skills-data.js(window.SKILLS, 메인 페이지와 같이 쓴다).
   file://에서 돌도록 IIFE, fetch·module 없음. */
(function () {
  'use strict';
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fine = matchMedia('(pointer:fine)').matches;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var K = window.SKILLS, S = K.skills, B = K.bundles;
  var FEAT = ['mst', 'deck', 'exp', 'video', 'univ'];
  var FAN = ['dsys', 'video', 'deck', 'mst', 'univ', 'exp', 'kkut']; // 가운데(mst)와 양옆이 폰에서 보이는 3장
  var byId = {}; S.forEach(function (s) { byId[s.id] = s; });

  $('#skCount').textContent = K.total.skills;
  [].forEach.call(d.querySelectorAll('[data-k]'), function (e) { e.textContent = K.total[e.getAttribute('data-k')].toLocaleString('en-US'); });

  var arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
  function files(s) { return (s.n > 1 ? '스킬 ' + s.n + '개 · ' : '') + '파일 ' + s.files + '개'; } // 줄바꿈은 · 에서만
  function when(s) { return '<ul class="when" aria-label="이렇게 말하면 씁니다">' + s.when.map(function (w) { return '<li>' + (w.charAt(0) === '/' ? esc(w) : '“' + esc(w) + '”') + '</li>'; }).join('') + '</ul>'; }
  function brk(n) { return esc(n).replace(/([_-])/g, '$1<wbr>'); }

  /* ---------- 히어로 부채 ---------- */
  var fan = $('#fan'), fanCards = [];
  FAN.forEach(function (id, k) {
    var s = byId[id], i = k - (FAN.length - 1) / 2;
    var el = d.createElement('button');
    el.type = 'button';
    el.className = 'sfc t-' + (k % 4) + (Math.abs(i) >= 2 ? ' far' : '') + (i > 0 ? ' r' : i < 0 ? ' l' : '');
    el.style.setProperty('--i', i);
    el.style.zIndex = 10 - Math.abs(i) * 2;
    el.setAttribute('data-cursor', s.steps ? '열기' : '찾기');
    el.setAttribute('aria-label', s.name + (s.steps ? ' 자세히 보기' : ' 카드로 이동'));
    el.innerHTML = '<span class="sfc-one">' + esc(s.one) + '</span>' +
      '<b class="sfc-name">' + brk(s.name) + '</b>' +
      '<span class="sfc-band"><span>' + files(s) + '</span><span class="sfc-q">“' + esc(s.when[0]) + '”</span></span>';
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

  /* ---------- 캐러셀 ---------- */
  var track = $('#carTrack');
  FEAT.forEach(function (id) {
    var s = byId[id];
    var c = d.createElement('button');
    c.type = 'button';
    c.className = 'fcard tone-' + s.tone;
    c.setAttribute('data-cursor', '열기');
    c.setAttribute('aria-label', s.name + ', ' + s.t1 + ' ' + s.t2 + '. 단계 보기');
    c.innerHTML = '<span class="fcard-t"><span>' + esc(s.t1) + '</span><span>' + esc(s.t2) + '</span></span>' +
      '<span class="fcard-foot"><i>' + arrow + '</i>' +
      '<span class="fcard-meta"><b>' + esc(s.name) + '</b><span>' + files(s) + ' · 단계 ' + s.steps.length + '개</span></span></span>';
    c.addEventListener('click', function (e) { if (dragMoved) { e.preventDefault(); return; } openDlg(s, c); });
    track.appendChild(c);
  });
  $('#carN').textContent = '0' + FEAT.length;

  /* ---------- 묶음 폴더: 폴더에 그 묶음 카드가 전부 꽂혀 있고, 카드를 누르면 오른쪽 설명 카드로 간다 ---------- */
  var host = $('#bundles');
  B.forEach(function (b) {
    var list = S.filter(function (s) { return s.b === b.id; });
    var cs = K.cards.filter(function (c) { return c.b === b.id; }), N = cs.length;
    var sec = d.createElement('section');
    sec.className = 'bundle';
    sec.id = 'b-' + b.id;
    sec.setAttribute('aria-labelledby', 'bt-' + b.id);
    var pops = cs.map(function (c, k) {
      var j = k - (N - 1) / 2, sid = c.href.split('#sk-')[1];
      return '<button type="button" class="fd-card" style="--j:' + j.toFixed(1) + '" data-jump="' + sid + '" data-cursor="찾기" aria-label="' + esc(c.name) + ' 설명으로 이동">' +
        '<b>' + brk(c.name) + '</b><span>' + esc(c.one) + '</span></button>';
    }).join('');
    sec.innerHTML =
      '<div class="b-head">' +
        '<div class="fd" style="--n:' + N + '"><span class="fd-back"></span>' + pops +
          '<span class="fd-front" aria-hidden="true"></span></div>' +
        '<h3 class="b-title" id="bt-' + b.id + '">' + esc(b.ko) + '</h3>' +
        '<p class="b-meta">스킬 ' + N + '개 · 파일 ' + b.files + '개</p>' +
        '<p class="b-lead">' + esc(b.lead) + '</p>' +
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
    h += '<div class="sk-bot">' + when(s) + '</div>';
    if (s.out) h += '<a class="sk-out" href="' + s.out.href + '">' + esc(s.out.label) + ' <span aria-hidden="true">↗</span></a>';
    if (s.steps && !wide) h += '<button type="button" class="sk-more" data-open="' + s.id + '"><i>' + arrow + '</i>' + s.steps.length + '단계 보기</button>';
    return h + '</article>';
  }
  host.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open]');
    if (b) { openDlg(byId[b.getAttribute('data-open')], b); return; }
    var j = e.target.closest('[data-jump]');
    if (j) {
      if (!fine && !j.classList.contains('up')) { // 터치: 첫 탭은 그 카드를 들어 이름을 보여 준다
        [].forEach.call(j.parentNode.querySelectorAll('.fd-card'), function (c) { c.classList.toggle('up', c === j); });
        return;
      }
      jump(j.getAttribute('data-jump'));
    }
  });

  /* ---------- 대화상자 ---------- */
  var dlg = $('#dlg'), dlgBody = $('#dlgBody'), lastFocus = null;
  function openDlg(s, from) {
    lastFocus = from || null;
    var h = '<div class="dlg-top"><h3 id="dlgT">' + esc(s.name) + '</h3><button type="button" class="dlg-x" data-close aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<p class="dlg-what">' + esc(s.what) + '</p>';
    if (s.steps) h += '<ol class="dlg-steps">' + s.steps.map(function (t, i) { return '<li><span class="mono">' + (i < 9 ? '0' : '') + (i + 1) + '</span><b>' + esc(t[0]) + '</b><span>' + esc(t[1]) + '</span></li>'; }).join('') + '</ol>';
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

  /* ---------- 캐러셀 움직임: 드래그, 가로 휠, 화살표. 자동 흐름 없음 ---------- */
  var car = $('#car'), cards = [].slice.call(track.querySelectorAll('.fcard'));
  var x = 0, tx = 0, minX = 0, dragMoved = false, drag = null;
  function bounds() {
    var last = cards[cards.length - 1];
    // 마지막 카드도 왼쪽 첫 자리까지 올 수 있게 오른쪽 여백을 둔다 → 카드 하나 = 한 칸
    var pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    track.style.paddingRight = Math.max(pad, car.clientWidth - last.offsetWidth - pad) + 'px';
    minX = -(last.offsetLeft - cards[0].offsetLeft);
    tx = clamp(tx); x = clamp(x);
  }
  function clamp(v) { return Math.max(minX, Math.min(0, v)); }
  function idx() {
    var best = 0, bd = 1e9;
    cards.forEach(function (c, i) { var dd = Math.abs(c.offsetLeft - cards[0].offsetLeft + tx); if (dd < bd) { bd = dd; best = i; } });
    return best;
  }
  function go(i) { i = Math.max(0, Math.min(cards.length - 1, i)); tx = clamp(-(cards[i].offsetLeft - cards[0].offsetLeft)); }
  $('#carPrev').addEventListener('click', function () { go(idx() - 1); });
  $('#carNext').addEventListener('click', function () { go(idx() + 1); });
  track.addEventListener('focusin', function (e) { var i = cards.indexOf(e.target.closest('.fcard')); if (i > -1) go(i); });
  car.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // 세로 휠은 페이지 스크롤 그대로
    var nt = clamp(tx - e.deltaX);
    if (nt !== tx) { e.preventDefault(); tx = nt; }
  }, { passive: false });
  track.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    drag = { x0: e.clientX, y0: e.clientY, t0: tx, v: 0, lx: e.clientX, lt: performance.now(), id: e.pointerId, on: false };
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
    tx = x = clamp(drag.t0 + dx * 1.15);
  });
  function endDrag() {
    if (!drag) return;
    if (drag.on && !reduce) tx = clamp(tx + drag.v * 14);
    drag = null; car.classList.remove('dragging');
    setTimeout(function () { dragMoved = false; }, 0);
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  track.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* ---------- 헤더: 지금 구역 밑줄, 진행 막대 ---------- */
  var nav = [].slice.call(d.querySelectorAll('.skh-nav a')), prog = $('#skProg'), navCur = null;
  var secs = nav.map(function (a) { return d.getElementById(a.getAttribute('data-sec')); });
  function onScroll() {
    var y = window.scrollY, h = d.documentElement.scrollHeight - innerHeight;
    prog.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    var cur = null;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .45) cur = nav[i]; });
    if (cur !== navCur) { navCur = cur; nav.forEach(function (n) { n.classList.toggle('on', n === cur); }); }
  }
  window.addEventListener('scroll', function () { onScroll(); pickCur(); }, { passive: true });

  /* ---------- 폴더: 화면 가운데 오면 카드가 튀어나온다 (한 번) ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('seen'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -35% 0px' });
    [].forEach.call(d.querySelectorAll('.fd'), function (f) { io.observe(f); });
  } else [].forEach.call(d.querySelectorAll('.fd'), function (f) { f.classList.add('seen'); });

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
    setCur(el && el.closest ? el.closest('[data-cursor]') : null);
  }
  var mags = [].slice.call(d.querySelectorAll('[data-mag]'));
  var lifts = [].slice.call(d.querySelectorAll('.sk-card'));
  var folders = [].slice.call(d.querySelectorAll('.fd'));
  var spread = 0;
  if (fine) {
    d.documentElement.classList.add('fine');
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      setCur(e.target.closest ? e.target.closest('[data-cursor]') : null);
    }, { passive: true });
    d.addEventListener('pointerleave', function () { mx = my = -1e4; hideCur(); });
  }

  function frame() {
    // 캐러셀
    if (!drag || !drag.on) x += (tx - x) * (reduce ? 1 : .14);
    if (Math.abs(tx - x) < .1) x = tx;
    track.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    $('#carNo').textContent = '0' + (idx() + 1);

    if (fine) {
      cx += (mx - cx) * .35; cy += (my - cy) * .35;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';

      // 부채: 커서가 가까울수록 펴지고, 커서 아래 카드가 들린다
      var fr = fan.getBoundingClientRect(), inFan = my > fr.top - 80 && my < fr.bottom + 40 && mx > fr.left - 60 && mx < fr.right + 60;
      spread += ((inFan ? 1 : 0) - spread) * (reduce ? 1 : .1);
      fan.style.setProperty('--sp', spread.toFixed(3));
      var nx = (mx - (fr.left + fr.width / 2)) / (fr.width / 2);
      fan.style.setProperty('--px', inFan ? Math.max(-1, Math.min(1, nx)).toFixed(3) : 0);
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

      // 폴더: 커서가 올라오면 카드가 부채처럼 펼쳐진다
      folders.forEach(function (f) {
        var r = f.getBoundingClientRect();
        f.classList.toggle('hot', mx > r.left && mx < r.right && my > r.top - 40 && my < r.bottom);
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
  window.addEventListener('resize', function () { bounds(); onScroll(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(bounds);
  onScroll();
  requestAnimationFrame(frame);
})();
