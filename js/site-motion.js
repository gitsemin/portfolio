/* 모션: 헤더, 진행 표시, Lenis 스크롤, 짧은 리빌, viz 훅. 고정(pin) 구간은 없다(BRIEF 12).
   GSAP가 없거나 reduced-motion이면 html.no-motion만 달고 모든 내용이 그대로 보인다. 커서·자석은 site-cursor.js. */
'use strict';
(function () {
  var html = document.documentElement, $ = function (id) { return document.getElementById(id); };
  var fine = matchMedia('(pointer:fine)').matches;

  /* ================= 모션과 상관없이 늘 동작하는 것 ================= */

  /* 헤더 숨김 + 고정 알약(진행 링, 지금 섹션) + 어두운 섹션 위에서 헤더 뒤집기 (V33 1.8) */
  var hdr = $('hdr'), ring = $('pillRing'), lastY = 0, ticking = false;
  var secs = [].slice.call(document.querySelectorAll('main > section[id], main > .duo > section[id], footer.end'));
  var NAVMAP = { tools: 'tools', cases: '', about: 'about', design: 'design', founder: 'founder', skills: 'skills', index: 'skills' };
  var lastSec = null;
  var nav = $('hdrNav'), navLinks = nav ? [].slice.call(nav.querySelectorAll('a[data-sec]')) : [];
  var ind = nav && nav.querySelector('.hp-ind'), navOn = null;
  function setInd() {
    if (!ind) return;
    nav.classList.toggle('has-on', !!navOn);
    if (navOn) { ind.style.setProperty('--x', navOn.offsetLeft + 'px'); ind.style.setProperty('--w', navOn.offsetWidth + 'px'); }
    else { var f = navLinks[0]; ind.style.setProperty('--x', (f ? f.offsetLeft - 6 : 30) + 'px'); ind.style.setProperty('--w', '8px'); }
  }
  function setNav(id) {
    navOn = null;
    navLinks.forEach(function (a) { var m = a.getAttribute('data-sec') === id; a.classList.toggle('on', m); if (m) { navOn = a; a.setAttribute('aria-current', 'true'); } else a.removeAttribute('aria-current'); });
    setInd();
  }
  var lastTheme = '', stageEl = $('stage');
  /* 11 진행 막대 + 지금 섹션 이름 (스크롤하는 동안만 이름이 뜬다) */
  var NAMES = { stage: 'Intro', tools: 'Tools', about: 'About', cases: '', design: 'Design', founder: 'Founder', method: 'How I build', skills: 'Skills', index: 'Also built', finale: 'Finale', end: 'End' };
  var pillNow = $('pillNow'), nowTxt = '', movT = 0;
  var pillHide = false;
  function hasTxt(el) { return [].some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); }); }
  function pillOver() {
    if (!nav) return false;
    if (!document.elementsFromPoint) return false;
    var b = nav.getBoundingClientRect(), r = { left: b.left, width: b.width, top: nav.offsetTop, height: nav.offsetHeight };   /* 숨는 이동(translate)을 뺀 제자리 */
    r.bottom = r.top + r.height;
    var xs = [.04, .25, .5, .75, .96], ys = [r.top - 6, r.top + r.height / 2, r.bottom - 4];
    for (var i = 0; i < xs.length; i++) for (var j = 0; j < ys.length; j++) {
      var els = document.elementsFromPoint(r.left + r.width * xs[i], ys[j]);
      for (var k = 0; k < els.length; k++) {
        var el = els[k];
        if (nav.contains(el) || el === html || el === document.body) continue;
        if (el.matches('a, button, input, [role="button"], .fd-live') || hasTxt(el)) return true;
      }
    }
    return false;
  }
  /* 성능(2026-12-04): 읽기(scrollY·rect·elementsFromPoint)를 measure에서 먼저 다 하고, 쓰기는 apply에서 몰아 한다.
     스크롤 중에는 W.frame 읽기 단계 → 쓰기 단계로 돌아 같은 프레임에 강제 레이아웃이 생기지 않는다. 값이 그대로면 변수를 다시 쓰지 않는다. */
  var curPr = null, curPp = null;
  function measure() {
    var y = window.scrollY || 0, max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    var pp = Math.min(1, y / max);
    var hide = y > 80 && y > lastY + 2;
    if (y < lastY - 2 || y <= 80) hide = false;
    var moved = Math.abs(y - lastY) > 2;
    if (moved) { pillHide = hide; lastY = y; }   /* 모바일 알약: 내려갈 때 숨고 올라오면 나타난다 (V34 B-19) */
    /* v3.5 13·16: 모바일 아래 알약은 올라올 때도 그 자리에 단추·글자가 있으면 숨어 있는다(덮지 않는다) */
    var down = pillHide || (innerWidth < 768 && y > 80 && pillOver());
    /* 히어로(티커)를 지나야 모바일 아래 알약이 올라온다 */
    var past = stageEl ? stageEl.getBoundingClientRect().bottom < innerHeight * .5 : null;
    /* 지금 섹션: 화면 높이 40% 지점을 지나는 것 */
    var mid = innerHeight * .4, sec = null, top = null, pillSec = null, py = innerWidth < 768 ? innerHeight - 36 : 36;
    for (var i = 0; i < secs.length; i++) {
      var r = secs[i].getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) sec = secs[i];
      if (r.top <= 30 && r.bottom > 30) top = secs[i];
      if (r.top <= py && r.bottom > py) pillSec = secs[i];
    }
    return { y: y, pp: pp, hide: hide, moved: moved, down: down, past: past, sec: sec, top: top, pillSec: pillSec };
  }
  function apply(m) {
    var y = m.y, pp = m.pp, sec = m.sec, top = m.top, pillSec = m.pillSec;
    var pr = (100 - pp * 100).toFixed(2), pps = pp.toFixed(4);
    if (ring && pr !== curPr) { curPr = pr; ring.style.setProperty('--pr', pr); }
    if (nav && pps !== curPp) { curPp = pps; nav.style.setProperty('--pp', pps); }
    if (m.moved) hdr.classList.toggle('hide', m.hide);
    html.classList.toggle('pill-down', m.down);
    html.classList.toggle('scrolled', y > 8);
    if (m.past !== null) html.classList.toggle('past-hero', m.past);
    if (nav) nav.classList.toggle('inv', !!(pillSec && pillSec.classList.contains('dark')));
    var id = sec ? (NAVMAP[sec.id] || '') : '';
    if (pillNow) {
      /* 케이스(About 아래 도구 자세히)는 메뉴에 없다: 이름을 되돌려 'Tools'로 거꾸로 가지 않게 칩을 쉰다 */
      var nm = sec ? (NAMES[sec.id] || '') : 'Intro', t = nm ? nm + ' · ' + Math.round(pp * 100) + '%' : '';
      if (t !== nowTxt) { nowTxt = t; pillNow.textContent = t; if (nav) nav.setAttribute('title', t ? '읽은 만큼: ' + t : ''); }
      if (!t) { nav.classList.remove('moving'); clearTimeout(movT); }
      else if (y > 8) { nav.classList.add('moving'); clearTimeout(movT); movT = setTimeout(function () { nav.classList.remove('moving'); }, 1400); }
    }
    if (id !== lastSec) { lastSec = id; setNav(id); }
    /* 헤더 줄(위 30px)이 어두운 섹션 위면 알약·로고를 종이색으로 */
    var th = top && top.classList.contains('dark') ? 'light' : '';
    if (th !== lastTheme) { lastTheme = th; if (th) html.setAttribute('data-hdr', th); else html.removeAttribute('data-hdr'); }
  }
  function onScroll() { ticking = false; apply(measure()); }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; W.frame.read(function () { ticking = false; var m = measure(); W.frame.write(function () { apply(m); }); }); } }, { passive: true });
  window.addEventListener('resize', function () { lastSec = null; onScroll(); setInd(); });
  onScroll();
  if (document.fonts) document.fonts.ready.then(function () { lastSec = null; onScroll(); setInd(); });

  /* 11 디자인 큰 글자: 들어올 때 한 번 왼쪽에서 오른쪽으로 쓸려 나타난다(키네틱 한 순간). 모션 줄이기면 그대로 */
  if (!W.reduce && 'IntersectionObserver' in window) {
    var revs = [].slice.call(document.querySelectorAll('#design .dz-title, #design .h-l'));
    revs.forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight) el.classList.add('rv-wait'); });
    /* 잘린(clip-path) 글자 자체는 교차가 0이라 섹션을 지켜본다 */
    var dsec = $('design');
    var rio = dsec && new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; rio.disconnect(); revs.forEach(function (el) { el.classList.add('rv-in'); }); }, { rootMargin: '0px 0px 200px 0px' });
    if (rio) rio.observe(dsec);
  }

  /* 푸터 워드마크: 커서 아래만 켜진다 (BRIEF 28, 공용 W.spot) */
  var wm = $('wordmark');
  if (wm && W.spot) W.spot(wm.parentNode, wm.querySelector('.wm-lit'));

  /* 스크롤로 움직이는 것들 (V33 4.7): 디자인 반짝이·포스터 기울기, 창업 창 세우기·레일, 워드마크 미끄러짐 */
  var dzStar = $('dzStar'), fdSide = document.querySelector('.founder .fd-side'), fdRail = $('fdRail'), fdSteps = $('fdSteps'), wmSpans = wm ? [].slice.call(wm.querySelectorAll('span')) : [];
  var posters = [];
  function grabPosters() { posters = [].slice.call(document.querySelectorAll('#dz-adot, #dz-dongle')); sticky(); }
  document.addEventListener('design:ready', grabPosters);
  /* 성능(2026-12-04): 위치는 모두 먼저 읽고 쓰기는 목록(ws)에 모았다가 한꺼번에 한다. 각 요소의 rect는 자기 변형만 반영하므로 값은 예전과 같다 */
  var curWmx = null;
  function stickyMeasure() {
    var ws = [];
    var y = window.scrollY || 0;
    if (dzStar) { var r = dzStar.getBoundingClientRect(); if (r.bottom > -200 && r.top < innerHeight + 200) { var dzT = 'translateY(' + ((r.top - innerHeight / 2) * -.12).toFixed(1) + 'px) rotate(' + (y * .15).toFixed(1) + 'deg)'; ws.push(function () { dzStar.style.transform = dzT; }); } }
    posters.forEach(function (b, i) {
      var r = b.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) return;
      var k = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight)), rot = ((i ? -4 : 4) * k).toFixed(2) + 'deg';
      ws.push(function () { b.style.rotate = rot; });
    });
    if (fdSide && innerWidth >= 900) { var q = fdSide.getBoundingClientRect(), t = Math.max(0, Math.min(1, (innerHeight - q.top) / (innerHeight * .7))), fdT = 'rotateX(' + (10 * (1 - t)).toFixed(2) + 'deg)'; ws.push(function () { fdSide.style.transform = fdT; }); }
    if (fdRail && fdSteps) { var s = fdSteps.getBoundingClientRect(), rp = Math.max(0, Math.min(1, (innerHeight * .6 - s.top) / s.height)).toFixed(3); ws.push(function () { fdRail.style.setProperty('--p', rp); }); }
    if (wmSpans.length) { var wr = wm.getBoundingClientRect(); if (wr.top < innerHeight) { var m = Math.max(0, Math.min(1, (innerHeight - wr.top) / innerHeight)), wx = ((1 - m) * innerWidth * .03).toFixed(1) + 'px'; ws.push(function () { if (wx === curWmx) return; curWmx = wx; wmSpans.forEach(function (sp) { sp.style.setProperty('--wmx', wx); }); }); } }
    return ws;
  }
  function runAll(ws) { for (var i = 0; i < ws.length; i++) ws[i](); }
  function sticky() { if (W.reduce) return; runAll(stickyMeasure()); }
  var stT = false;
  window.addEventListener('scroll', function () { if (!stT) { stT = true; W.frame.read(function () { stT = false; if (W.reduce) return; var ws = stickyMeasure(); W.frame.write(function () { runAll(ws); }); }); } }, { passive: true });
  grabPosters();

  /* 창업 숫자: 들어오면 도트가 켜지며 올라간다(Doto 굵기 100 → 900) */
  var dots = [].slice.call(document.querySelectorAll('[data-dots]'));
  if (dots.length && 'IntersectionObserver' in window && !W.reduce) {
    dots.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) return; el.style.fontVariationSettings = '"wght" 100, "ROND" 60'; if (/^\d+$/.test(el.getAttribute('data-dots'))) el.textContent = '0'; });
    var dio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; dio.unobserve(e.target);
        var el = e.target, v = el.getAttribute('data-dots'), n = parseInt(v, 10), num = /^\d+$/.test(v), t0 = performance.now();
        (function step(now) {
          var t = Math.min(1, (now - t0) / 1300), k = 1 - Math.pow(1 - t, 3);
          if (num) el.textContent = String(Math.round(n * k));
          el.style.fontVariationSettings = '"wght" ' + Math.round(100 + 800 * k) + ', "ROND" 60';
          if (t < 1) requestAnimationFrame(step); else el.textContent = v;
        })(t0);
      });
    }, { threshold: .4 });
    dots.forEach(function (el) { dio.observe(el); });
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
    if (W.frame && W.frame.drive) W.frame.drive(gsap.ticker);   /* 성능: 공용 읽기·쓰기는 Lenis 바로 다음에 */
    gsap.ticker.lagSmoothing(0);
    W.lenis = lenis;
    var jumpT = 0, PILL_CLEAR = 88;
    function endJump() { clearTimeout(jumpT); html.classList.remove('is-jumping'); }
    /* 같은 페이지 앵커는 Lenis로 (짧게) */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || a.closest('#world')) return;
      var id = a.getAttribute('href').slice(1), el = id === 'top' ? document.body : document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      var dest = id === 'top' ? 0 : el;
      /* 섹션은 자기 위 여백이 있어 그대로, 케이스 같은 안쪽 목표는 알약 아래로 */
      /* 섹션은 위 여백이 알약(위 14 + 높이 44) + 24px보다 좁을 때만 그만큼 덜 내려간다 (V34 리뷰 17) */
      var off = id === 'top' || id === 'stage' ? 0 : el.tagName === 'SECTION' ? Math.min(0, (parseFloat(getComputedStyle(el).paddingTop) || 0) - (innerWidth < 768 ? 24 : PILL_CLEAR)) : -PILL_CLEAR;
      /* v3.5 9: 거리만큼 짧게(최대 .8초), 여섯 화면이 넘으면 바로 점프. 움직이는 동안 본문 클릭을 막아 도착한 자리의 갤러리 등이 눌리지 않게 */
      var to = typeof dest === 'number' ? dest : dest.getBoundingClientRect().top + (window.scrollY || 0) + off, dist = Math.abs(to - (window.scrollY || 0));
      var far = dist > innerHeight * 6, dur = Math.min(.8, .3 + dist / 20000);
      html.classList.add('is-jumping'); clearTimeout(jumpT); jumpT = setTimeout(endJump, far ? 300 : dur * 1000 + 700);
      lenis.scrollTo(dest, { duration: dur, immediate: far, offset: off, force: true, onComplete: function () {
        /* 위쪽 이미지가 늦게 로드되어 자리가 밀렸으면 한 번 더 맞춘다 */
        if (typeof dest !== 'number' && Math.abs(dest.getBoundingClientRect().top - off) > 4) lenis.scrollTo(dest, { duration: .3, offset: off, onComplete: endJump });
        else endJump();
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

  /* ---------- 첫 화면: 제목 글자 등장은 site-hero.js(CSS), 여기서는 나머지가 따라 들어온다 ---------- */
  document.dispatchEvent(new Event('hero:words'));
  if (performance.now() < 2500) {
    /* V34 리뷰 14: 버튼·리드는 CSS가 맡는다(버튼은 처음부터 제 색). 모니터와 바닥 띠는 0.9초 안에 자리 잡는다 */
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.hero-foot', { yPercent: 60, opacity: 0, duration: .6, clearProps: 'transform,opacity' }, .2)
      .from('#scene', { opacity: 0, y: 24, duration: .75, clearProps: 'opacity,transform' }, .05);
  }

  /* 해시로 바로 들어왔으면 무대 맨 위 */
  if (W.stage.open || W.worlds[location.hash.slice(1)]) { if (lenis) lenis.scrollTo(0, { immediate: true }); }

  /* ---------- 섹션 리빌 (once, 짧게, top 88%) ---------- */
  /* 섹션 제목과 소개 줄: 아래에서 살짝 */
  /* 픽셀 영문 제목(v3.4 QA 10): 제자리에 다 그려 둔 채 불투명도만, 화면 200px 앞에서 시작해 0.4초 안에 끝난다(반쯤 그려진 순간이 안 보이게) */
  gsap.utils.toArray('main > section:not(#stage):not(#tools):not(#design) .h-en').forEach(function (el) {
    from(el, { opacity: 0, duration: .4, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top bottom+=200', once: true } }, el);
  });
  gsap.utils.toArray('main > section:not(#stage):not(#tools):not(#founder) .h-l, .about-me, .big-stats, .fd-h').forEach(function (el) {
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


  /* ---------- 새로 고침 ---------- */
  var loaded = new Promise(function (r) { if (document.readyState === 'complete') r(); else window.addEventListener('load', r, { once: true }); });
  Promise.all([document.fonts ? document.fonts.ready : null, loaded]).then(function () { ScrollTrigger.refresh(); });
  document.addEventListener('design:ready', function () { ScrollTrigger.refresh(); });
  [].forEach.call(document.querySelectorAll('.plate img:not([height])'), function (img) { if (!img.complete) img.addEventListener('load', function () { ScrollTrigger.refresh(); }, { once: true }); });

  /* 성능(2026-12-04): 화면에서 먼(위아래 한 화면 넘게 떨어진) 섹션은 .anim-off로 CSS 애니메이션을 멈춘다. 다가오면 미리 다시 돈다 */
  if ('IntersectionObserver' in window) {
    var aio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('anim-off', !e.isIntersecting); }); }, { rootMargin: '100% 0px 100% 0px' });
    /* 섹션 하나가 몇 화면씩 길어서, 섹션과 그 안의 덩어리(section > * > *)를 따로 본다. 바깥이 멈추면 안쪽도 멈춘다 */
    [].forEach.call(document.querySelectorAll('main section'), function (s) {
      if (s.parentElement.closest('section')) return;
      aio.observe(s);
      [].forEach.call(s.children, function (c) { [].forEach.call(c.children, function (g) { if (g.offsetHeight > 200) aio.observe(g); }); });
    });
    var dm = document.getElementById('duoMon'); if (dm) aio.observe(dm);   /* 히어로·Tools를 따라오는 모니터 묶음(섹션 밖에 있다) */
  }
})();
