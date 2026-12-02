/* 홈 미리보기 재생기 (DESIGN V3).
   세계가 W.worlds[key].preview = { still, steps:[{dur, cap, focus, zoom}], enter(homeEl,i) } 를 주면
   보이는 슬라이드 하나만 단계별로 돌린다: .home[data-step] 바꾸기, .pv-cam 카메라 이동, 모니터 아래 큰 캡션, 단계 막대.
   preview가 없으면 caption(또는 line) 한 줄만 보여 준다. */
'use strict';
(function () {
  var html = document.documentElement;
  var capLine = document.querySelector('#stageCap .cap-line');
  var capSpan = capLine && capLine.firstElementChild;
  var bars = document.getElementById('capSteps');
  var live = document.getElementById('stageLive');
  var mobile = matchMedia('(max-width:767px)');
  var FALLBACK = {
    jebi: '말로 일정을 넣으면 캘린더에 들어갑니다',
    nyang: '딴짓 창을 띄우면 고양이가 알아채고 닫습니다',
    dog: '공부 중에 SNS를 오래 보면 디스코드에서 짖습니다',
    talk: '자랑하듯 말하면 포트폴리오 문장이 됩니다'
  };

  var st = null;            /* { key, w, home, cam, steps, i, left, t0, timer, off } */
  var hover = false, inView = true, mobileSeen = false;

  function isStill() { return W.reduce || !window.gsap; }
  function homeOf(key) {
    var sl = document.querySelector('.slide[data-key="' + key + '"]');
    return sl && sl.querySelector('.home');
  }
  function paused() { return document.hidden || html.classList.contains('stage-off') || html.classList.contains('in-world') || hover || (mobile.matches && !mobileSeen); }

  /* ---------- 캡션 ---------- */
  /* 줄 전체를 크로스페이드한다(글자 단위로 바꾸지 않는다). 겹쳐 부르면 마지막 문장만 남는다 */
  var capTok = 0;
  function setCap(text, quiet) {
    if (!capSpan) return;
    var tok = ++capTok;
    if (capSpan.textContent === text && !capSpan.getAnimations().length) return;
    capSpan.getAnimations().forEach(function (a) { a.cancel(); });
    if (quiet || isStill() || !capSpan.animate) { capSpan.textContent = text; capSpan.style.opacity = ''; return; }
    capSpan.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-in', fill: 'forwards' }).onfinish = function () {
      if (tok !== capTok) return;
      capSpan.textContent = text;
      capSpan.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
      capSpan.getAnimations().forEach(function (a) { if (a.effect && a.effect.getComputedTiming().fill === 'forwards') a.cancel(); });
    };
  }
  function buildBars(n) {
    if (!bars) return;
    bars.innerHTML = '';
    for (var k = 0; k < n; k++) bars.appendChild(W.h('i', {}, W.h('b')));
    bars.hidden = n < 2;
  }
  function markBars(i, dur, still) {
    if (!bars) return;
    bars.classList.toggle('still', !!still);
    [].forEach.call(bars.children, function (b, k) {
      b.classList.toggle('done', k < i || (still && k <= i));
      b.classList.remove('cur');
      if (k === i && !still) { b.style.setProperty('--d', dur + 'ms'); void b.offsetWidth; b.classList.add('cur'); }
    });
  }

  /* ---------- 카메라 ---------- */
  function offsetIn(el, root) {
    var x = 0, y = 0, n = el;
    while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; if (n && !root.contains(n)) return null; }
    return n === root ? { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight } : null;
  }
  function aim(cam, sel, zoom) {
    if (!cam) return;
    var z = Math.max(1, Math.min(1.8, zoom || 1));
    if (mobile.matches && z > 1) z = Math.min(z * 1.25, 2);
    var el = sel ? cam.querySelector(sel) : null;
    var W0 = cam.offsetWidth, H0 = cam.offsetHeight, tx = 0, ty = 0;
    if (el && z > 1) {
      var r = offsetIn(el, cam);
      if (r) {
        tx = W0 / 2 - (r.x + r.w / 2) * z; ty = H0 / 2 - (r.y + r.h / 2) * z;
        tx = Math.min(0, Math.max(W0 - W0 * z, tx)); ty = Math.min(0, Math.max(H0 - H0 * z, ty));
      }
    } else z = 1;
    cam.style.transform = z === 1 ? '' : 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + z + ')';
  }

  /* ---------- 단계 ---------- */
  function clearT() { if (st) { clearTimeout(st.timer); st.timer = 0; if (st.off) { try { st.off(); } catch (e) {} st.off = null; } } }
  function show(i, quiet) {
    var s = st.steps[i];
    st.i = i;
    st.home.setAttribute('data-step', String(i));
    aim(st.cam, s.focus, s.zoom);
    setCap(s.cap || '', quiet);
    if (st.w.preview.enter && !isStill()) {
      try { var r = st.w.preview.enter(st.home, i); if (typeof r === 'function') st.off = r; } catch (e) { console.error(e); }
    }
  }
  function schedule(ms) {
    st.left = ms; st.t0 = Date.now();
    if (paused()) { bars && bars.classList.add('paused'); return; }
    bars && bars.classList.remove('paused');
    st.timer = setTimeout(advance, ms);
  }
  function advance() {
    if (!st) return;
    clearT();
    var n = st.steps.length, nx = st.i + 1;
    if (nx >= n) {
      /* 마지막 뒤: 줌을 먼저 풀고 400ms 뒤 0단계 */
      if (st.cam) st.cam.style.transform = '';
      st.timer = setTimeout(function () { if (!st) return; show(0); markBars(0, st.steps[0].dur); schedule(st.steps[0].dur || 1800); }, 400);
      return;
    }
    show(nx); markBars(nx, st.steps[nx].dur); schedule(st.steps[nx].dur || 1800);
  }

  function stop() {
    if (!st) return;
    clearT();
    if (st.home) st.home.classList.remove('pv-playing');
    if (st.cam) st.cam.style.transform = '';
    st = null;
  }

  function still(key) {
    stop();
    var w = W.worlds[key]; if (!w) return;
    var home = homeOf(key), p = w.preview;
    if (!p || !p.steps || !p.steps.length || !home) { buildBars(0); setCap(w.caption || FALLBACK[key] || w.line || '', true); return; }
    var i = Math.max(0, Math.min(p.steps.length - 1, p.still != null ? p.still : p.steps.length - 1));
    home.classList.add('pv-still');
    home.setAttribute('data-step', String(i));
    aim(home.querySelector('.pv-cam'), p.steps[i].focus, p.steps[i].zoom);
    buildBars(p.steps.length); markBars(i, 0, true);
    setCap(p.steps[i].cap || '', true);
  }

  function play(key) {
    var w = W.worlds[key]; if (!w) return;
    if (live) live.textContent = (w.title || key) + ': ' + (w.line || '');
    if (isStill()) return still(key);
    stop();
    var home = homeOf(key), p = w.preview;
    if (!p || !p.steps || !p.steps.length || !home) { buildBars(0); setCap(w.caption || FALLBACK[key] || w.line || ''); return; }
    st = { key: key, w: w, home: home, cam: home.querySelector('.pv-cam'), steps: p.steps, i: 0, left: 0, t0: 0, timer: 0, off: null };
    home.classList.remove('pv-still'); home.classList.add('pv-playing');
    buildBars(p.steps.length);
    show(0); markBars(0, p.steps[0].dur); schedule(p.steps[0].dur || 1800);
  }

  /* 멈춤과 이어 가기: 상태가 바뀔 때마다 부른다 */
  function sync() {
    if (!st) return;
    if (paused()) {
      if (st.timer) { clearTimeout(st.timer); st.timer = 0; st.left = Math.max(0, st.left - (Date.now() - st.t0)); }
      bars && bars.classList.add('paused');
    } else if (!st.timer) {
      schedule(st.left || 300);
    }
  }

  document.addEventListener('visibilitychange', sync);
  new MutationObserver(sync).observe(html, { attributes: true, attributeFilter: ['class'] });
  var screen = document.getElementById('screen');
  if (screen) {
    screen.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; sync(); } });
    screen.addEventListener('pointerleave', function () { if (hover) { hover = false; sync(); } });
  }
  /* 모바일: 무대가 고정되지 않으니 화면이 반 넘게 보일 때만 재생 */
  var sc = document.getElementById('scene');
  if (sc && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { mobileSeen = es[es.length - 1].intersectionRatio >= .5; sync(); }, { threshold: [0, .5, 1] }).observe(sc);
  } else mobileSeen = true;
  window.addEventListener('resize', function () { if (st) aim(st.cam, st.steps[st.i].focus, st.steps[st.i].zoom); });

  W.preview = { play: play, stop: stop, still: still, sync: sync, get state() { return st ? { key: st.key, i: st.i } : null; } };
})();
