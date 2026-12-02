/* 모션: 헤더, 진행 표시, Lenis 스크롤, 리빌, viz 훅, METHOD·FOUNDER 세로 진행선. 고정(pin) 구간은 없다(BRIEF 12).
   GSAP가 없거나 reduced-motion이면 html.no-motion만 달고 모든 내용이 그대로 보인다. 커서·자석은 site-cursor.js. */
'use strict';
(function () {
  var html = document.documentElement, $ = function (id) { return document.getElementById(id); };
  var fine = matchMedia('(pointer:fine)').matches;

  /* ================= 모션과 상관없이 늘 동작하는 것 ================= */

  /* 헤더 숨김 + 진행 막대 + 알약 내비 현재 구역 */
  var hdr = $('hdr'), prog = $('progress'), lastY = 0, ticking = false;
  var secs = [].slice.call(document.querySelectorAll('[data-no]'));
  var lastSec = null;
  var pill = $('hdrPill'), ind = pill && pill.querySelector('.hp-ind'), pillLinks = pill ? [].slice.call(pill.querySelectorAll('a[data-sec]')) : [];
  /* 히어로(#stage 첫 칸)에서는 아무것도 켜지 않는다. 도구 목록이나 케이스가 화면에 들어와야 Tools */
  var NAV = { residents: 'stage', cases: 'stage', founder: 'founder', design: 'design' };
  function setPill(id) {
    var on = null;
    pillLinks.forEach(function (a) { var m = a.getAttribute('data-sec') === id; a.classList.toggle('on', m); if (m) on = a; });
    pill.classList.toggle('has-on', !!on);
    if (on && ind) { ind.style.setProperty('--x', on.offsetLeft + 'px'); ind.style.setProperty('--w', on.offsetWidth + 'px'); }
  }
  function onScroll() {
    ticking = false;
    var y = window.scrollY || 0, max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    prog.style.transform = 'scaleX(' + Math.min(1, y / max).toFixed(4) + ')';
    var hide = y > 80 && y > lastY + 2;
    if (y < lastY - 2 || y <= 80) hide = false;
    if (Math.abs(y - lastY) > 2) { hdr.classList.toggle('hide', hide && !(pill && pill.classList.contains('open'))); lastY = y; }
    html.classList.toggle('scrolled', y > 8);
    /* 지금 섹션: 화면 가운데를 지나는 것 */
    var mid = innerHeight * .45, sec = secs[0];
    for (var i = 0; i < secs.length; i++) { if (secs[i].getBoundingClientRect().top <= mid) sec = secs[i]; }
    if (sec.id !== lastSec) { lastSec = sec.id; if (pill) setPill(NAV[sec.id] || ''); }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', function () { lastSec = null; onScroll(); });
  onScroll();
  if (document.fonts) document.fonts.ready.then(function () { lastSec = null; onScroll(); });

  /* 모바일 메뉴 */
  var mb = $('menuBtn');
  if (mb && pill) {
    mb.addEventListener('click', function () { var o = !pill.classList.contains('open'); pill.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'CLOSE' : 'MENU'; });
    pill.addEventListener('click', function (e) { if (e.target.closest('a')) { pill.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); mb.textContent = 'MENU'; } });
  }

  /* G = 12열 격자 */
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'g' || e.key === 'G') && !e.ctrlKey && !e.metaKey && !e.altKey && !(W.stage && W.stage.open) && !(e.target.closest && e.target.closest('input,textarea,select,[contenteditable],dialog'))) document.body.classList.toggle('show-grid');
  });

  /* 푸터 워드마크: 커서 아래만 켜진다 (BRIEF 28) */
  var wm = $('wordmark');
  if (wm && fine) {
    var lit = wm.querySelector('.wm-lit');
    wm.parentNode.addEventListener('pointermove', function (e) {
      var lr = lit.getBoundingClientRect();
      lit.style.setProperty('--mx', (e.clientX - lr.left) + 'px'); lit.style.setProperty('--my', (e.clientY - lr.top) + 'px');
    });
    wm.parentNode.addEventListener('pointerleave', function () { lit.style.setProperty('--mx', '-999px'); });
  }

  /* ================= GSAP 없음 / 모션 줄이기 ================= */
  /* stage.js가 없으면(로드 실패) 고정 무대도 걸지 않는다: 정적 포스터와 #cases 링크로 남는다 */
  if (!window.gsap || !window.ScrollTrigger || W.reduce || !W.stage) {
    html.classList.add('no-motion');
    [].forEach.call(document.querySelectorAll('.m-step,.fd-s'), function (s) { s.classList.add('on'); });
    if (W.preview && W.stage) W.preview.still(W.stage.keys[Math.max(0, W.stage.cur)]);
    document.dispatchEvent(new Event('hero:words'));
    return;
  }
  /* CDN 스크립트는 내용 스크립트 뒤에 실린다(늦어도 내용은 먼저 보인다). 그동안 정지 화면이던 미리보기를 이제 재생 */
  if (W.preview && W.stage && !W.stage.open) W.preview.play(W.stage.keys[Math.max(0, W.stage.cur)]);

  gsap.registerPlugin(ScrollTrigger);
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .12, smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    W.lenis = lenis;
    /* 같은 페이지 앵커는 Lenis로 (짧게) */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || a.closest('#world')) return;
      var id = a.getAttribute('href').slice(1), el = id === 'top' ? document.body : document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      var dest = id === 'top' ? 0 : el;
      var off = id === 'top' || id === 'stage' ? 0 : -72;
      lenis.scrollTo(dest, { duration: 1, offset: off, onComplete: function () {
        /* 위쪽 이미지가 늦게 로드되어 자리가 밀렸으면 한 번 더 맞춘다 */
        if (typeof dest !== 'number' && Math.abs(dest.getBoundingClientRect().top - off) > 4) lenis.scrollTo(dest, { duration: .45, offset: off });
      } });
      if (id === 'cases') setTimeout(function () { el.focus({ preventScroll: true }); }, 900);
    });
  }

  /* ---------- 어절 쪼개기 (한글 안전, 마침표·이탤릭 보존) ---------- */
  function splitWords(el) {
    if (el.dataset.split) return el.querySelectorAll('.wi');
    el.dataset.split = '1';
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    var lines = el.querySelectorAll('.ln');
    var targets = lines.length ? [].slice.call(lines) : [el];
    targets.forEach(function (t) {
      /* 텍스트 노드는 어절로, 요소(.dot, em)는 통째로 한 덩어리 */
      var out = [];
      [].slice.call(t.childNodes).forEach(function (n) {
        if (n.nodeType === 3) n.nodeValue.split(/(\s+)/).forEach(function (w) { if (w) out.push(/^\s+$/.test(w) ? ' ' : '<span class="wm" aria-hidden="true"><span class="wi">' + W.esc(w) + '</span></span>'); });
        else if (n.classList && n.classList.contains('dot') && out.length) {
          var last = out.length - 1; while (last >= 0 && out[last] === ' ') last--;
          if (last >= 0) out[last] = out[last].replace('</span></span>', n.outerHTML + '</span></span>');
        } else out.push('<span class="wm" aria-hidden="true"><span class="wi">' + n.outerHTML + '</span></span>');
      });
      t.innerHTML = out.join('');
    });
    return el.querySelectorAll('.wi');
  }

  /* ---------- 등장 연출 안전장치 ----------
     숨긴 채 시작하는 연출(gsap.from)은 트리거가 화면에 들어온 뒤 1초 안에 시작하지 않으면(빠른 점프, 계산이 어긋난 트리거)
     끝 상태로 바로 보낸다. 내용이 숨은 채 남는 일이 없게. */
  function guard(tw, trig) {
    var els = typeof trig === 'string' ? [].slice.call(document.querySelectorAll(trig)) : (trig && trig.length != null ? [].slice.call(trig) : [trig]);
    els = els.filter(Boolean);
    if (!tw || !els.length) return tw;
    var force = function () { if (tw.progress() < 1 && !tw.isActive()) tw.progress(1); };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (!es.some(function (e) { return e.isIntersecting; })) return;
        io.disconnect(); setTimeout(force, 1000);
      });
      els.forEach(function (e) { io.observe(e); });
    } else setTimeout(force, 3000);
    return tw;
  }
  function from(targets, vars, trig) { return guard(gsap.from(targets, vars), trig); }

  /* ---------- 첫 화면 ---------- */
  /* CDN이 늦게 와서 이미 한참 보던 중이면 히어로를 다시 숨겼다 보여 주지 않는다 */
  if (performance.now() > 2500) document.dispatchEvent(new Event('hero:words'));
  else (function heroIn() {
    var words = splitWords($('heroTitle'));
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: .1 });
    tl.from(words, { yPercent: 110, duration: 1, stagger: .06 })
      .call(function () { document.dispatchEvent(new Event('hero:words')); }, null, .95)
      /* 자리는 첫 화면부터 잡혀 있고 투명도만 바뀐다(레이아웃이 튀지 않게) */
      .from('.hero .kicker, .lead-wrap, .hero-cta', { opacity: 0, duration: .8, stagger: .07, clearProps: 'opacity' }, .2)
      .from('#scene', { opacity: 0, duration: 1, clearProps: 'opacity' }, .1);
  })();

  /* 해시로 바로 들어왔으면 무대 맨 위 */
  if (W.stage.open || W.worlds[location.hash.slice(1)]) { if (lenis) lenis.scrollTo(0, { immediate: true }); }

  /* ---------- 섹션 리빌 (once, 짧게, top 88%) ---------- */
  gsap.utils.toArray('.rh').forEach(function (rh) {
    if (rh.closest('#stage')) return;
    guard(gsap.fromTo(rh, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'expo.out', scrollTrigger: { trigger: rh, start: 'top 92%', once: true } }), rh);
  });
  gsap.utils.toArray('.split').forEach(function (h) {
    var w = splitWords(h);
    from(w, { yPercent: 110, duration: .8, stagger: .045, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 90%', once: true } }, h);
  });
  gsap.utils.toArray('.method-head .lead, .skl-head .lead').forEach(function (p) {
    from(p, { y: 24, opacity: 0, duration: .7, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 90%', once: true } }, p);
  });
  gsap.utils.toArray('.plate-in').forEach(function (p) {
    var img = p.querySelector('img');
    gsap.fromTo(p, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', ease: 'none', scrollTrigger: { trigger: p, start: 'top 95%', end: 'top 60%', scrub: .6 } });
    if (img) gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: .6 } });
  });

  /* ---------- viz 훅 ---------- */
  function fmt(n, el) { return (el.getAttribute('data-prefix') || '') + Math.round(n).toLocaleString('en-US') + (el.getAttribute('data-suffix') || ''); }
  gsap.utils.toArray('[data-count]').forEach(function (el) {
    var v = parseFloat(el.getAttribute('data-count')); if (isNaN(v)) return;
    var o = { n: 0 };
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.textContent = fmt(0, el);
    ScrollTrigger.create({ trigger: el, start: 'top 95%', once: true, onEnter: function () {
      gsap.to(o, { n: v, duration: .9, ease: 'expo.out', onUpdate: function () { el.textContent = fmt(o.n, el); } });
    } });
  });
  gsap.utils.toArray('[data-draw]').forEach(function (el) {
    var len = 0; try { len = el.getTotalLength(); } catch (e) {}
    if (!len) return;
    gsap.fromTo(el, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: el.ownerSVGElement || el, start: 'top 85%', end: 'top 40%', scrub: .6 } });
  });
  var fillGroups = new Map();
  gsap.utils.toArray('[data-fill]').forEach(function (el) {
    var host = el.closest('.viz') || el.parentNode;
    if (!fillGroups.has(host)) fillGroups.set(host, []);
    fillGroups.get(host).push(el);
  });
  fillGroups.forEach(function (els, host) {
    guard(gsap.fromTo(els, { opacity: .12 }, { opacity: 1, stagger: .004, duration: .3, ease: 'none', scrollTrigger: { trigger: host, start: 'top 85%', once: true } }), host);
  });
  gsap.utils.toArray('[data-orbit]').forEach(function (el) {
    var svg = el.ownerSVGElement, path = svg && svg.getElementById ? svg.getElementById(el.getAttribute('data-orbit-path')) : null;
    if (!path || !path.getTotalLength) return;
    var len = path.getTotalLength(), bb = el.getBBox(), ox = bb.x + bb.width / 2, oy = bb.y + bb.height / 2, o = { t: 0 };
    gsap.to(o, { t: 1, duration: 10, ease: 'none', repeat: -1, scrollTrigger: { trigger: svg, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' }, onUpdate: function () {
      var p = path.getPointAtLength(o.t * len); el.setAttribute('transform', 'translate(' + (p.x - ox).toFixed(2) + ' ' + (p.y - oy).toFixed(2) + ')');
    } });
  });

  /* ---------- 세로 진행선: METHOD, FOUNDER (고정 없음, 스크롤만큼 차오름) ---------- */
  function vline(lineEl, trigger, items) {
    if (!lineEl) return;
    gsap.fromTo(lineEl, { scaleY: 0 }, { scaleY: 1, ease: 'none', transformOrigin: 'top', scrollTrigger: { trigger: trigger, start: 'top 70%', end: 'bottom 70%', scrub: .4 } });
    items.forEach(function (s) { ScrollTrigger.create({ trigger: s, start: 'top 72%', end: 'max', onToggle: function (self) { s.classList.toggle('on', self.isActive); } }); });
  }
  vline($('mLine'), '#methodTrack', gsap.utils.toArray('.m-step'));
  vline($('fdLine'), '#fdSteps', gsap.utils.toArray('.fd-s'));

  /* ---------- 등장 ---------- */
  from('.idx-row', { y: 14, opacity: 0, stagger: .03, duration: .5, ease: 'expo.out', scrollTrigger: { trigger: '.idx-list', start: 'top 90%', once: true } }, '.idx-list');
  from('.fan-c', { y: 60, opacity: 0, rotation: 0, stagger: .08, duration: .9, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.skl-fan', start: 'top 88%', once: true } }, '.skl-fan');

  /* ---------- 새로 고침 ---------- */
  var loaded = new Promise(function (r) { if (document.readyState === 'complete') r(); else window.addEventListener('load', r, { once: true }); });
  Promise.all([document.fonts ? document.fonts.ready : null, loaded]).then(function () { ScrollTrigger.refresh(); });
  document.addEventListener('design:ready', function () { ScrollTrigger.refresh(); });
  [].forEach.call(document.querySelectorAll('.plate img:not([height])'), function (img) { if (!img.complete) img.addEventListener('load', function () { ScrollTrigger.refresh(); }, { once: true }); });
})();
