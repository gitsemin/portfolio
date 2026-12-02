/* 모션: Lenis 스크롤, 무대 고정 스크럽, 리빌, viz 훅, METHOD 가로 스크롤, 커서, 헤더.
   GSAP가 없거나 reduced-motion이면 html.no-motion만 달고 모든 내용이 그대로 보인다. */
'use strict';
(function () {
  var html = document.documentElement, $ = function (id) { return document.getElementById(id); };
  var fine = matchMedia('(pointer:fine)').matches;

  /* ================= 모션과 상관없이 늘 동작하는 것 ================= */

  /* 헤더 숨김 + 진행 막대 */
  var hdr = $('hdr'), prog = $('progress'), lastY = 0, ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY || 0, max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    prog.style.transform = 'scaleX(' + Math.min(1, y / max).toFixed(4) + ')';
    var hide = y > 80 && y > lastY + 2;
    if (y < lastY - 2 || y <= 80) hide = false;
    if (Math.abs(y - lastY) > 2) { hdr.classList.toggle('hide', hide); html.classList.toggle('hdr-hidden', hide); lastY = y; }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* G = 12열 격자 */
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'g' || e.key === 'G') && !e.ctrlKey && !e.metaKey && !e.altKey && !W.stage.open && !(e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))) document.body.classList.toggle('show-grid');
  });

  /* 매트릭스 십자선 + 기준 필터 */
  var mx = $('mx');
  if (mx) {
    var cells = [].slice.call(mx.querySelectorAll('button[data-col]')), heads = [].slice.call(mx.querySelectorAll('.mx-ch')), pinned = null;
    function cross(row, col) {
      mx.classList.toggle('focus', row != null || col != null);
      cells.forEach(function (c) {
        var r = c.closest('.mx-row'), cc = c.getAttribute('data-col');
        var hot = (row && col != null) ? (r === row && cc === col) : (col != null ? cc === col : r === row);
        var x = row && col != null && (r === row || cc === col);
        c.classList.toggle('hot', !!hot); c.classList.toggle('cross', !!x && !hot);
      });
      heads.forEach(function (hd) { hd.classList.toggle('hot', col != null && hd.getAttribute('data-col') === col); });
    }
    function reset() { if (pinned != null) cross(null, pinned); else cross(null, null); }
    cells.forEach(function (c) {
      var on = function () { cross(c.closest('.mx-row'), c.getAttribute('data-col')); };
      c.addEventListener('mouseenter', on); c.addEventListener('focus', on);
      c.addEventListener('mouseleave', reset); c.addEventListener('blur', reset);
    });
    heads.forEach(function (hd) { hd.addEventListener('mouseenter', function () { cross(null, hd.getAttribute('data-col')); }); hd.addEventListener('mouseleave', reset); });
    [].forEach.call(document.querySelectorAll('.mx-filter button'), function (b, _, all) {
      b.addEventListener('click', function () {
        var col = b.getAttribute('data-col'), on = pinned !== col;
        pinned = on ? col : null;
        [].forEach.call(all, function (x) { x.setAttribute('aria-pressed', x === b && on ? 'true' : 'false'); });
        reset();
      });
    });
  }

  /* 티커 속도 40px/s */
  var track = document.querySelector('.ticker-track');
  if (track) { var setT = function () { track.style.setProperty('--tick-d', (track.scrollWidth / 2 / 40).toFixed(1) + 's'); }; setT(); if (document.fonts) document.fonts.ready.then(setT); }

  /* 워드마크: 커서 아래만 켜진다 */
  var wm = $('wordmark');
  if (wm && fine) {
    wm.parentNode.addEventListener('pointermove', function (e) {
      var r = wm.getBoundingClientRect(), lit = wm.querySelector('.wm-lit'), lr = lit.getBoundingClientRect();
      lit.style.setProperty('--mx', (e.clientX - lr.left) + 'px'); lit.style.setProperty('--my', (e.clientY - lr.top) + 'px');
    });
    wm.parentNode.addEventListener('pointerleave', function () { var lit = wm.querySelector('.wm-lit'); lit.style.setProperty('--mx', '-999px'); });
  }

  /* 커서 */
  var cur = $('cursor');
  if (fine && !W.reduce && cur) {
    html.classList.add('has-cursor');
    var lab = cur.querySelector('span'), cx = -100, cy = -100, px = -100, py = -100, lastLab = '';
    var running = false;
    var loop = function () {
      px += (cx - px) * .22; py += (cy - py) * .22;
      cur.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)';
      if (Math.abs(cx - px) + Math.abs(cy - py) < .1) { running = false; return; }
      requestAnimationFrame(loop);
    };
    var wake = function () { if (!running) { running = true; requestAnimationFrame(loop); } };
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      cx = e.clientX; cy = e.clientY; wake();
      var t = e.target.closest && e.target.closest('[data-cursor]');
      var l = t ? t.getAttribute('data-cursor') : '';
      if (t && t.id === 'scene' && e.target.closest('.screen-hit')) l = 'ENTER ↗';
      if (l !== lastLab) { lastLab = l; cur.classList.toggle('label', !!l); if (l) lab.textContent = l; }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { cx = cy = -100; wake(); });
  }

  /* 마그네틱 버튼 */
  if (fine && !W.reduce) {
    [].forEach.call(document.querySelectorAll('.magnetic'), function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        b.style.transform = 'translate(' + (dx / r.width * 12).toFixed(1) + 'px,' + (dy / r.height * 12).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ================= GSAP 없음 / 모션 줄이기 ================= */
  if (!window.gsap || !window.ScrollTrigger || W.reduce) {
    html.classList.add('no-motion');
    try { sessionStorage.setItem('semin.booted', '1'); } catch (e) {}
    [].forEach.call(document.querySelectorAll('.m-step'), function (s) { s.classList.add('on'); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .1, smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    W.lenis = lenis;
    /* 앵커는 Lenis로 */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || a.closest('#world')) return;
      var id = a.getAttribute('href').slice(1), el = id === 'top' ? document.body : document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(id === 'top' ? 0 : el, { duration: 1.4 });
      if (id === 'cases') setTimeout(function () { el.focus({ preventScroll: true }); }, 900);
    });
  }

  /* ---------- 어절 쪼개기 (한글 안전, 마침표 강조 보존) ---------- */
  function splitWords(el) {
    if (el.dataset.split) return el.querySelectorAll('.wi');
    el.dataset.split = '1';
    var label = el.textContent.replace(/\s+/g, ' ').trim();
    el.setAttribute('aria-label', label);
    var lines = el.querySelectorAll('.ln');
    var targets = lines.length ? [].slice.call(lines) : [el];
    targets.forEach(function (t) {
      var dot = t.querySelector('.dot'), dotHTML = dot ? dot.outerHTML : '';
      if (dot) dot.remove();
      var words = t.textContent.trim().split(/\s+/);
      t.innerHTML = words.map(function (w, i) {
        return '<span class="wm" aria-hidden="true"><span class="wi">' + W.esc(w) + (i === words.length - 1 ? dotHTML : '') + '</span></span>';
      }).join(' ');
    });
    return el.querySelectorAll('.wi');
  }

  /* ---------- 부트 ---------- */
  var boot = $('boot'), booted = html.classList.contains('no-boot');
  function heroIn() {
    var words = splitWords($('heroTitle'));
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from(words, { yPercent: 110, duration: 1, stagger: .06 })
      .call(function () { document.dispatchEvent(new Event('hero:words')); }, null, 1.05)
      .from('.hero-en', { y: 18, opacity: 0, duration: .9 }, .15)
      .from('.hero .kicker, .hero-lead, .hero-cta', { y: 24, opacity: 0, duration: .8, stagger: .08, clearProps: 'transform' }, .25)
      .from('#scene', { opacity: 0, y: 40, duration: 1.2 }, .1)
      .from('.ticker', { yPercent: 100, duration: .8 }, .4);
  }
  if (!booted && boot) {
    var nEl = $('bootN'), o = { n: 0 }, skip = false;
    var end = function () {
      if (skip) return; skip = true;
      try { sessionStorage.setItem('semin.booted', '1'); } catch (e) {}
      gsap.to(nEl, { opacity: 1, duration: 0 });
      gsap.timeline({ onComplete: function () { boot.remove(); } })
        .to('.boot-read', { opacity: 0, duration: .2 })
        .to('.boot-half.top', { yPercent: -100, duration: .65, ease: 'power4.inOut' }, 0)
        .to('.boot-half.bottom', { yPercent: 100, duration: .65, ease: 'power4.inOut' }, 0)
        .add(heroIn, .3);
    };
    gsap.to(o, { n: 100, duration: .45, ease: 'power2.in', onUpdate: function () { nEl.textContent = String(Math.round(o.n)).padStart(3, '0'); }, onComplete: end });
    boot.addEventListener('click', end);
    window.addEventListener('keydown', end, { once: true });
  } else heroIn();

  /* ---------- 무대 고정 스크럽 ---------- */
  var SNAP = [0, .3175, .5125, .7075, .9025, 1], SEG0 = .22, SEG = .195;
  var stageST = null;
  var mm = gsap.matchMedia();
  mm.add('(min-width:768px)', function () {
    html.classList.add('pin');
    var pose = W.stage.pose; pose.ry = -18; pose.rx = 3;
    var cw = function () { return innerWidth - 2 * Math.min(56, Math.max(16, innerWidth * .04)); };
    var heroX = function () { return cw() * (innerWidth >= 1200 ? 1.15 : .9) / 12; };
    var heroS = innerWidth >= 1200 ? .7 : .74, heroEl = $('hero');
    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '#stage', pin: '#stagePin', start: 'top top', end: '+=500%', scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: function (self) {
          var p = self.progress, i = p < SEG0;
          heroEl.style.pointerEvents = p > .08 ? 'none' : '';
          i = p < SEG0 ? 0 : Math.min(3, Math.floor((p - SEG0) / SEG));
          if (i !== W.stage.cur && !W.stage.open) W.stage.go(i);
        }
      }
    });
    tl.fromTo('.hero .kicker, .hero-en, #h1Wrap, .hero-lead, .hero-cta, .glass-b', { yPercent: 0, opacity: 1 }, { yPercent: -120, opacity: 0, stagger: .012, duration: .1, ease: 'power1.in', immediateRender: false }, 0)
      .fromTo('.ticker', { yPercent: 0 }, { yPercent: 100, duration: .08, immediateRender: false }, 0)
      .fromTo('.scroll-cue', { autoAlpha: 1 }, { autoAlpha: 0, duration: .04, immediateRender: false }, 0)
      .fromTo('#scene', { x: heroX, y: function () { return innerHeight * .06; }, scale: heroS }, { x: 0, y: 0, scale: 1, duration: .14, ease: 'power2.inOut' }, 0)
      .fromTo(pose, { ry: -18, rx: 3 }, { ry: -6, rx: 2, duration: .14, ease: 'power2.inOut' }, 0)
      .fromTo('.floor', { scaleX: .34, transformOrigin: '72% 50%' }, { scaleX: 1, duration: .14, ease: 'power2.inOut' }, 0)
      .fromTo('#annot, .annot-l, #counter, #ticks', { autoAlpha: 0 }, { autoAlpha: 1, duration: .06 }, .14)
      .fromTo('.res-head, .res', { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, stagger: .012, duration: .06, ease: 'power2.out' }, .14)
      .to({}, { duration: 1 - .22 }, .22);
    stageST = tl.scrollTrigger;
    W.stage.scrollTo = function (i) {
      if (!stageST) return false;
      var y = stageST.start + SNAP[i + 1] * (stageST.end - stageST.start);
      if (lenis) lenis.scrollTo(y, { duration: .9 }); else window.scrollTo(0, y);
      return true;
    };
    return function () { html.classList.remove('pin'); stageST = null; W.stage.scrollTo = null; pose.ry = -4; };
  });

  /* 해시로 바로 들어왔으면 무대 맨 위 */
  if (W.stage.open || W.worlds[location.hash.slice(1)]) { if (lenis) lenis.scrollTo(0, { immediate: true }); }

  /* ---------- 섹션 리빌 ---------- */
  gsap.utils.toArray('.rh').forEach(function (rh) {
    if (rh.closest('#stage')) return;
    gsap.fromTo(rh, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: rh, start: 'top 85%', once: true } });
  });
  gsap.utils.toArray('.split').forEach(function (h) {
    var w = splitWords(h);
    gsap.from(w, { yPercent: 110, duration: 1, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 80%', once: true } });
  });
  gsap.utils.toArray('.sec-intro .lead, .method-head .lead').forEach(function (p) {
    gsap.from(p, { y: 24, opacity: 0, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 85%', once: true } });
  });
  gsap.utils.toArray('.case').forEach(function (c) {
    var no = c.querySelector('.case-no');
    if (no) gsap.fromTo(no, { yPercent: 30 }, { yPercent: -30, ease: 'none', scrollTrigger: { trigger: c.querySelector('.case-open'), start: 'top bottom', end: 'bottom top', scrub: true } });
    var meta = c.querySelectorAll('.case-meta > div');
    if (meta.length) gsap.from(meta, { y: 16, opacity: 0, stagger: .06, duration: .7, ease: 'expo.out', scrollTrigger: { trigger: c.querySelector('.case-meta'), start: 'top 90%', once: true } });
    var ms = c.querySelectorAll('.metric');
    if (ms.length) gsap.from(ms, { y: 20, opacity: 0, stagger: .08, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: c.querySelector('.metrics'), start: 'top 88%', once: true } });
  });
  gsap.utils.toArray('.plate-in').forEach(function (p) {
    var img = p.querySelector('img');
    gsap.fromTo(p, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', ease: 'none', scrollTrigger: { trigger: p, start: 'top 92%', end: 'top 50%', scrub: .6 } });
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
    gsap.fromTo(el, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: el.ownerSVGElement || el, start: 'top 80%', end: 'top 35%', scrub: .6 } });
  });
  var fillGroups = new Map();
  gsap.utils.toArray('[data-fill]').forEach(function (el) {
    var host = el.closest('.viz') || el.parentNode;
    if (!fillGroups.has(host)) fillGroups.set(host, []);
    fillGroups.get(host).push(el);
  });
  fillGroups.forEach(function (els, host) {
    gsap.fromTo(els, { opacity: .12 }, { opacity: 1, stagger: .004, duration: .3, ease: 'none', scrollTrigger: { trigger: host, start: 'top 80%', once: true } });
  });
  gsap.utils.toArray('[data-orbit]').forEach(function (el) {
    var svg = el.ownerSVGElement, path = svg && svg.getElementById ? svg.getElementById(el.getAttribute('data-orbit-path')) : null;
    if (!path || !path.getTotalLength) return;
    var len = path.getTotalLength(), bb = el.getBBox(), ox = bb.x + bb.width / 2, oy = bb.y + bb.height / 2, o = { t: 0 };
    gsap.to(o, { t: 1, duration: 10, ease: 'none', repeat: -1, scrollTrigger: { trigger: svg, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' }, onUpdate: function () {
      var p = path.getPointAtLength(o.t * len); el.setAttribute('transform', 'translate(' + (p.x - ox).toFixed(2) + ' ' + (p.y - oy).toFixed(2) + ')');
    } });
  });

  /* ---------- METHOD ---------- */
  var mtrack = $('methodTrack'), steps = gsap.utils.toArray('.m-step'), mline = $('mLine');
  mm.add('(min-width:900px)', function () {
    html.classList.add('pin-method');
    var dist = function () { return Math.max(0, mtrack.scrollWidth - innerWidth); };
    var tw = gsap.to(mtrack, {
      x: function () { return -dist(); }, ease: 'none',
      onUpdate: function () {
        gsap.set(mline, { scaleX: this.progress() });
        steps.forEach(function (s) { s.classList.toggle('on', s.querySelector('.m-node').getBoundingClientRect().left < innerWidth * .62); });
      },
      scrollTrigger: { trigger: '#methodPin', pin: true, start: 'top top', end: function () { return '+=' + dist(); }, scrub: 1, invalidateOnRefresh: true }
    });
    return function () { html.classList.remove('pin-method'); gsap.set(mline, { clearProps: 'all' }); tw.kill(); };
  });
  mm.add('(max-width:899px)', function () {
    gsap.fromTo(mline, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: mtrack, start: 'top 70%', end: 'bottom 70%', scrub: .6 } });
    steps.forEach(function (s) { ScrollTrigger.create({ trigger: s, start: 'top 70%', onToggle: function (self) { s.classList.toggle('on', self.isActive || self.progress > 0); }, end: 'max' }); });
  });

  /* ---------- MATRIX · RUNS · INDEX ---------- */
  gsap.from('.mx-row, .mx-acc details', { y: 16, opacity: 0, stagger: .05, duration: .7, ease: 'expo.out', scrollTrigger: { trigger: '#criteria .mx, #mxAcc', start: 'top 85%', once: true } });
  gsap.from('.run', { y: 24, opacity: 0, stagger: .06, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: '.runs-grid', start: 'top 85%', once: true } });
  gsap.from('.idx-row:not(.idx-headrow)', { y: 14, opacity: 0, stagger: .035, duration: .6, ease: 'expo.out', scrollTrigger: { trigger: '.idx-list', start: 'top 85%', once: true } });

  /* ---------- 새로 고침 ---------- */
  var loaded = new Promise(function (r) { if (document.readyState === 'complete') r(); else window.addEventListener('load', r, { once: true }); });
  Promise.all([document.fonts ? document.fonts.ready : null, loaded]).then(function () { ScrollTrigger.refresh(); });
  /* 크기를 모르는 이미지만 다시 잰다 */
  [].forEach.call(document.querySelectorAll('.plate img:not([height])'), function (img) { if (!img.complete) img.addEventListener('load', function () { ScrollTrigger.refresh(); }, { once: true }); });
})();
