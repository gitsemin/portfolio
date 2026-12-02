/* 모션: 헤더, 진행 표시, Lenis 스크롤, 짧은 리빌, viz 훅. 고정(pin) 구간은 없다(BRIEF 12).
   GSAP가 없거나 reduced-motion이면 html.no-motion만 달고 모든 내용이 그대로 보인다. 커서·자석은 site-cursor.js. */
'use strict';
(function () {
  var html = document.documentElement, $ = function (id) { return document.getElementById(id); };
  var fine = matchMedia('(pointer:fine)').matches;

  /* ================= 모션과 상관없이 늘 동작하는 것 ================= */

  /* 헤더 숨김 + 진행 막대 + 알약 내비 현재 구역 */
  var hdr = $('hdr'), prog = $('progress'), lastY = 0, ticking = false;
  var secs = [].slice.call(document.querySelectorAll('main > section[id]'));
  var lastSec = null;
  var nav = $('hdrNav'), navLinks = nav ? [].slice.call(nav.querySelectorAll('a[data-sec]')) : [];
  var ind = nav && nav.querySelector('.hp-ind'), navOn = null;
  function setInd() {
    if (!ind) return;
    nav.classList.toggle('has-on', !!navOn);
    if (navOn) { ind.style.setProperty('--x', navOn.offsetLeft + 'px'); ind.style.setProperty('--w', navOn.offsetWidth + 'px'); }
  }
  function setNav(id) {
    navOn = null;
    navLinks.forEach(function (a) { var m = a.getAttribute('data-sec') === id; a.classList.toggle('on', m); if (m) navOn = a; });
    setInd();
  }
  function onScroll() {
    ticking = false;
    var y = window.scrollY || 0, max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    prog.style.transform = 'scaleX(' + Math.min(1, y / max).toFixed(4) + ')';
    var hide = y > 80 && y > lastY + 2;
    if (y < lastY - 2 || y <= 80) hide = false;
    if (Math.abs(y - lastY) > 2) { hdr.classList.toggle('hide', hide && !(nav && nav.classList.contains('open'))); lastY = y; }
    html.classList.toggle('scrolled', y > 8);
    /* 지금 섹션: 화면 가운데를 지나는 것 */
    var mid = innerHeight * .45, sec = secs[0];
    for (var i = 0; i < secs.length; i++) { if (secs[i].getBoundingClientRect().top <= mid) sec = secs[i]; }
    if (sec && sec.id !== lastSec) { lastSec = sec.id; setNav(sec.id); }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', function () { lastSec = null; onScroll(); setInd(); });
  onScroll();
  if (document.fonts) document.fonts.ready.then(function () { lastSec = null; onScroll(); setInd(); });

  /* 모바일 메뉴 */
  var mb = $('menuBtn');
  if (mb && nav) {
    var setMenu = function (o) { nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? '닫기' : '메뉴'; };
    mb.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  }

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
      /* 케이스 안으로 갈 때는 위에 붙는 도구 띠(.res-bar) 높이만큼 더 띄운다 */
      var bar = document.querySelector('.res-bar');
      if (bar && id !== 'cases' && el.closest && el.closest('#cases')) off -= bar.offsetHeight;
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
      .from('.hero .kicker, .hero-en, .lead-wrap, .hero-cta, .way', { opacity: 0, y: 16, duration: .8, stagger: .07, clearProps: 'opacity,transform' }, .2)
      .from('.ticker', { yPercent: 100, opacity: 0, duration: .8, clearProps: 'transform,opacity' }, .4)
      .from('#scene', { opacity: 0, duration: 1, clearProps: 'opacity' }, .1);
  })();

  /* 해시로 바로 들어왔으면 무대 맨 위 */
  if (W.stage.open || W.worlds[location.hash.slice(1)]) { if (lenis) lenis.scrollTo(0, { immediate: true }); }

  /* ---------- 섹션 리빌 (once, 짧게, top 88%) ---------- */
  /* 섹션 제목과 소개 줄: 아래에서 살짝 */
  gsap.utils.toArray('main > section:not(#stage) .h-l, main > section:not(#stage) .h-en, .about-me, .fd-stats, .big-stats').forEach(function (el) {
    from(el, { y: 20, opacity: 0, duration: .7, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }, el);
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

  /* ---------- 등장 ---------- */
  from('.idx-row', { y: 14, opacity: 0, stagger: .03, duration: .5, ease: 'expo.out', scrollTrigger: { trigger: '.idx-list', start: 'top 90%', once: true } }, '.idx-list');

  /* ---------- 새로 고침 ---------- */
  var loaded = new Promise(function (r) { if (document.readyState === 'complete') r(); else window.addEventListener('load', r, { once: true }); });
  Promise.all([document.fonts ? document.fonts.ready : null, loaded]).then(function () { ScrollTrigger.refresh(); });
  document.addEventListener('design:ready', function () { ScrollTrigger.refresh(); });
  [].forEach.call(document.querySelectorAll('.plate img:not([height])'), function (img) { if (!img.complete) img.addEventListener('load', function () { ScrollTrigger.refresh(); }, { once: true }); });
})();
