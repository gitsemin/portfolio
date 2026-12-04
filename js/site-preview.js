/* 홈 미리보기 재생기 (DESIGN V3, V3.1 항목 12·13).
   세계가 W.worlds[key].preview = { still, steps:[{dur, cap, focus, zoom}], enter(homeEl,i) } 를 주면
   보이는 슬라이드 하나만 단계별로 돌리고, 시나리오가 끝나면 다음 도구로 넘어간다.
   모니터 아래 플레이어: [⏸/▶] [도구 칸 4개, 지금 칸이 시나리오 길이만큼 차오름] [01 / 04].
   마우스를 올려도 멈추지 않는다(BRIEF 31): 멈춤은 버튼, 탭 숨김, 화면 밖, 모션 줄이기일 때만. 장면은 화면 안에 다 보이게 확대하지 않는다(focus·zoom은 쓰지 않는다). */
'use strict';
(function () {
  var html = document.documentElement;
  var capLine = document.querySelector('#stageCap .cap-line');
  var capSpan = capLine && capLine.firstElementChild;
  var player = document.getElementById('player');
  var cells = document.getElementById('capSteps');
  var plBtn = document.getElementById('plBtn');
  var plNum = document.getElementById('plNum');
  var live = document.getElementById('stageLive');
  var mobile = matchMedia('(max-width:767px)');
  var pad2 = function (n) { return String(n).padStart(2, '0'); };

  var st = null;            /* { key, w, home, steps, i, left, t0, timer, off } */
  var hover = false, inView = true, mobileSeen = false, userPaused = false, holdOn = false;

  function isStill() { return W.reduce || !window.gsap; }
  function homeOf(key) {
    var sl = document.querySelector('.slide[data-key="' + key + '"]');
    return sl && sl.querySelector('.home');
  }
  function paused() { return userPaused || document.hidden || html.classList.contains('stage-off') || html.classList.contains('in-world') || (mobile.matches && !mobileSeen); }
  function total(p) { return p && p.steps ? p.steps.reduce(function (a, s) { return a + (s.dur || 1800); }, 0) : 6000; }

  /* ---------- 캡션 ---------- */
  var capTok = 0;
  /* 성능(2026-12-04): capSpan.getAnimations()는 스타일을 그 자리에서 다시 계산하게 한다(강제 스타일).
     캡션 애니메이션은 여기서만 만들므로 직접 들고 있다가 같은 기준(취소·끝난 것 제외, fill:forwards로 남은 것은 포함)으로 센다 */
  var capAn = [];
  function capAnims() {
    capAn = capAn.filter(function (a) { var ps = a.playState; return ps !== 'idle' && (ps !== 'finished' || a.effect.getTiming().fill === 'forwards'); });
    return capAn;
  }
  function capAnim(k, o) { var a = capSpan.animate(k, o); capAn.push(a); return a; }
  function setCap(text, quiet) {
    if (!capSpan) return;
    var tok = ++capTok;
    if (capSpan.textContent === text && !capAnims().length) return;
    capAnims().forEach(function (a) { a.cancel(); }); capAn = [];
    if (quiet || isStill() || !capSpan.animate) {
      capSpan.textContent = text;
      /* 도구가 바뀔 때: 화면 크로스페이드(300ms, stage.go)와 같은 순간·같은 곡선으로 (V34 리뷰 5) */
      if (quiet === 'sync' && !isStill() && capSpan.animate) capAnim([{ opacity: .15 }, { opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' });
      return;
    }
    capAnim([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-in', fill: 'forwards' }).onfinish = function () {
      if (tok !== capTok) return;
      capSpan.textContent = text;
      capAnims().forEach(function (a) { a.cancel(); }); capAn = [];
      capAnim([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    };
  }

  /* ---------- 플레이어 ---------- */
  var keys = W.order;
  if (cells) keys.forEach(function (k, j) {
    var w = W.worlds[k] || {};
    cells.appendChild(W.h('button', { type: 'button', 'aria-label': (w.title || k) + ' 미리보기', onclick: function () { if (W.stage) W.stage.go(j); } }, W.h('b')));
  });
  function markCells(key, dur, still) {
    if (!cells) return;
    var j = keys.indexOf(key);
    /* 성능(2026-12-04): 채움 애니메이션을 처음부터 다시 돌리려고 늘 offsetWidth로 레이아웃을 강제했다.
       새 칸은 class만 붙여도 처음부터 돈다. 이미 돌고 있던 칸(같은 도구를 다시 재생)일 때만 예전처럼 강제한다 */
    var wasStill = player.classList.contains('still');
    player.classList.toggle('still', !!still);
    [].forEach.call(cells.children, function (c, k) {
      var had = c.classList.contains('cur');
      c.classList.toggle('done', k < j);
      c.classList.remove('cur');
      c.setAttribute('aria-current', k === j ? 'true' : 'false');
      if (k === j) { c.style.setProperty('--d', dur + 'ms'); if (had && !wasStill) void c.offsetWidth; c.classList.add('cur'); }
    });
    if (plNum) plNum.textContent = pad2(j + 1) + ' / ' + pad2(keys.length);
  }
  function syncBtn() {
    if (!player) return;
    var p = st ? paused() : userPaused;
    player.classList.toggle('paused', p);
    plBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
    plBtn.setAttribute('aria-label', p ? '미리보기 재생' : '미리보기 일시정지');
    var stx = document.getElementById('plSt'); if (stx) stx.textContent = p ? '멈춤' : '재생 중';
  }
  if (plBtn) plBtn.addEventListener('click', function () { userPaused = !userPaused; sync(); });

  /* ---------- 단계 ---------- */
  function clearT() { if (st) { clearTimeout(st.timer); st.timer = 0; if (st.off) { try { st.off(); } catch (e) {} st.off = null; } } }
  /* 히어로 캡션은 훅 문장을 되풀이하지 않는다: 딴짓개 첫 장면은 짧게 */
  function capOf(key, i, s) { return key === 'dog' && i === 0 ? '세 사람 마이크가 한 번에 꺼집니다' : (s.cap || ''); }
  function show(i, quiet) {
    var s = st.steps[i];
    st.i = i;
    st.home.setAttribute('data-step', String(i));
    setCap(capOf(st.key, i, s), quiet);
    if (st.w.preview.enter && !isStill()) {
      try { var r = st.w.preview.enter(st.home, i); if (typeof r === 'function') st.off = r; } catch (e) { console.error(e); }
    }
  }
  function schedule(ms) {
    st.left = ms; st.t0 = Date.now();
    if (paused()) return syncBtn();
    syncBtn();
    st.timer = setTimeout(advance, ms);
  }
  function advance() {
    if (!st) return;
    clearT();
    var nx = st.i + 1;
    if (nx >= st.steps.length && holdOn) nx = 0;   /* 고정 무대에서는 지금 도구를 되풀이한다 */
    else if (nx >= st.steps.length) {
      /* 시나리오가 끝나면 다음 도구로 */
      var k = keys.indexOf(st.key);
      if (W.stage) return W.stage.go(k + 1, false, true);
      nx = 0;
    }
    show(nx); schedule(st.steps[nx].dur || 1800);
  }

  function stop() {
    if (!st) return;
    clearT();
    if (st.home) st.home.classList.remove('pv-playing');
    st = null;
  }

  function still(key) {
    stop();
    var w = W.worlds[key]; if (!w) return;
    var home = homeOf(key), p = w.preview;
    markCells(key, 0, true);
    if (!p || !p.steps || !p.steps.length || !home) { setCap(w.caption || W.CAPTION[key] || w.line || '', true); return; }
    var i = Math.max(0, Math.min(p.steps.length - 1, p.still != null ? p.still : p.steps.length - 1));
    home.classList.add('pv-still');
    home.setAttribute('data-step', String(i));
    setCap(capOf(key, i, p.steps[i]), true);
  }

  function play(key) {
    var w = W.worlds[key]; if (!w) return;
    if (live) live.textContent = (w.title || key) + ': ' + (w.line || '');
    if (isStill()) return still(key);
    stop();
    var home = homeOf(key), p = w.preview;
    if (!p || !p.steps || !p.steps.length || !home) {
      /* 시나리오가 없으면 캡션만 두고 6초 뒤 다음 도구 */
      p = { steps: [{ dur: 6000, cap: w.caption || W.CAPTION[key] || w.line || '' }] };
      st = { key: key, w: { preview: p }, home: home || document.createElement('div'), steps: p.steps, i: 0, left: 0, t0: 0, timer: 0, off: null };
    } else {
      st = { key: key, w: w, home: home, steps: p.steps, i: 0, left: 0, t0: 0, timer: 0, off: null };
      home.classList.remove('pv-still'); home.classList.add('pv-playing');
    }
    markCells(key, total(p));
    show(0, 'sync'); schedule(st.steps[0].dur || 1800);
  }

  /* 멈춤과 이어 가기: 상태가 바뀔 때마다 부른다 */
  function sync() {
    if (!st) return syncBtn();
    if (paused()) {
      if (st.timer) { clearTimeout(st.timer); st.timer = 0; st.left = Math.max(0, st.left - (Date.now() - st.t0)); }
    } else if (!st.timer) {
      schedule(st.left || 300);
    }
    syncBtn();
  }

  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(html, { attributes: true, attributeFilter: ['class'] });
  var screen = document.getElementById('screen');
  if (screen) {
    screen.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; sync(); } });
    screen.addEventListener('pointerleave', function () { if (hover) { hover = false; sync(); } });
  }
  /* 모바일: 화면이 반 넘게 보일 때만 재생 */
  var sc = document.getElementById('scene');
  if (sc && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { mobileSeen = es[es.length - 1].intersectionRatio >= .5; sync(); }, { threshold: [0, .5, 1] }).observe(sc);
  } else mobileSeen = true;

  W.preview = { play: play, stop: stop, still: still, sync: sync, hold: function (v) { holdOn = !!v; }, get state() { return st ? { key: st.key, i: st.i } : null; } };
})();
