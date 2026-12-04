/* 무대: 3D 모니터, 화면 넘기기, 화면 속으로 들어가기, 세계 바, 증거 서랍, 해시 라우팅.
   미리보기 재생은 site-preview.js(W.preview)가 맡는다. 스크롤 고정(pin)은 없다: 도구 목록은 보통 흐름, 모니터만 sticky. */
'use strict';
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var html = document.documentElement;
  var rig = $('rig'), screen = $('screen'), slides = $('slides'), scene = $('scene'), pin = $('stagePin'), stageSec = $('stage');
  var world = $('world'), body = $('worldBody'), info = $('worldInfo'), main = $('main');
  var keys = W.order, N = keys.length, cur = 0, open = null, cleanup = null, returnFocus = null, busy = false;
  var reduce = W.reduce;
  var fine = matchMedia('(hover:hover) and (pointer:fine)');
  var pad2 = function (n) { return String(n).padStart(2, '0'); };

  keys.forEach(function (k) { W.worlds[k].key = k; });

  /* ---------- 슬라이드 · 도구 목록(케이스 목차: 이름 + 한 줄 + 링크 하나) ---------- */
  var resList = $('resList'), rows = [];
  slides.innerHTML = '';   /* index.html의 정적 포스터(스크립트가 없을 때 보이는 첫 화면)를 걷는다 */
  function shortName(w, k) { return String(w.title || k).split(' · ')[0]; }
  /* 도구 바로가기 띠: 번호 + 이름 + 작은 화면 아이콘 칩 네 개. 케이스를 읽는 동안 위에 붙어 있고, 누르면 그 케이스로 간다.
     '써 보기'는 각 케이스 첫 장에만 둔다(여기서 겹치지 않게). 칩에 올리면 모니터도 그 도구로 넘어간다(멈추지 않음, BRIEF 31) */
  keys.forEach(function (k, i) {
    var w = W.worlds[k];
    slides.appendChild(W.h('div', { class: 'slide', 'data-key': k, 'aria-hidden': 'true', html: w.home || '' }));
    if (!resList) return;
    var li = W.h('li', { class: 'res-row', 'data-key': k }, [
      W.h('a', { class: 'res-chip', href: '#case-' + k, title: W.CAPTION[k] || w.caption || '' }, [
        W.h('span', { class: 'res-scr', 'aria-hidden': 'true' }, [W.h('i')]),
        W.h('span', { class: 'res-no' }, w.no || pad2(i + 1)),
        W.h('span', { class: 'res-name' }, shortName(w, k)),
        W.h('span', { class: 'res-arr', 'aria-hidden': 'true' }, '↘')
      ])
    ]);
    resList.appendChild(li); rows.push(li);
    var ht = 0;
    li.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(ht); ht = setTimeout(function () { if (!open && cur !== i) go(i); }, 120); });
    li.addEventListener('pointerleave', function () { clearTimeout(ht); });
    li.addEventListener('focusin', function () { if (!open && cur !== i) go(i); });
  });
  /* 지금 읽고 있는 케이스의 칩에 밑줄 */
  if (resList && 'IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var k = e.target.id.replace('case-', '');
        rows.forEach(function (li) { if (li.getAttribute('data-key') === k) li.classList.toggle('here', e.isIntersecting); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    var watch = function () { keys.forEach(function (k) { var c = document.getElementById('case-' + k); if (c) seen.observe(c); }); };
    if (document.readyState === 'complete') watch(); else window.addEventListener('load', watch);
  }

  /* ---------- 화면 넘기기 ---------- */
  var hit = $('screenHit');
  var wipe = document.createElement('div'); wipe.className = 'wipe'; wipe.setAttribute('aria-hidden', 'true'); screen.appendChild(wipe);
  function setSlide() { slides.style.transform = 'translateX(' + (-100 * cur) + '%)'; }
  var started = false;
  function go(i, quiet, auto) {
    var n = ((i % N) + N) % N;
    if (n === cur && !quiet && started) return;
    var first = !started; started = true;
    cur = n;
    var key = keys[cur], w = W.worlds[key], no = w.no || pad2(cur + 1);
    /* 전환(v2에서 되살림): 주황 막이 왼쪽에서 덮고, 그 아래서 화면을 바꾼 뒤 오른쪽으로 걷힌다. 시간으로만 움직여 스크롤 위치에 멈춰 걸리지 않는다 */
    if (!first && !reduce && !quiet && wipe.animate) {
      wipe.getAnimations().forEach(function (a) { a.cancel(); });
      var ez = 'cubic-bezier(.76,0,.24,1)';
      wipe.animate([{ transform: 'scaleX(0)', transformOrigin: 'left' }, { transform: 'scaleX(1)', transformOrigin: 'left' }], { duration: 280, easing: ez }).onfinish = function () {
        setSlide();
        wipe.animate([{ transform: 'scaleX(1)', transformOrigin: 'right' }, { transform: 'scaleX(0)', transformOrigin: 'right' }], { duration: 280, easing: ez });
      };
    } else setSlide();
    [].forEach.call(slides.children, function (sl, j) { var hm = sl.querySelector('.home'); if (hm) hm.classList.toggle('is-active', j === cur); });
    rows.forEach(function (li, j) { li.classList.toggle('on', j === cur); });
    document.dispatchEvent(new CustomEvent('stage:slide', { detail: { key: key, index: cur } }));
    if (W.preview) W.preview.play(key);
    var title = w.title || key;
    hit.setAttribute('aria-label', title + ' 화면으로 들어가기');
    if (!first && !quiet && !auto) W.sound.blip();
  }
  function goTo(i) {
    var n = ((i % N) + N) % N;
    go(n);
  }

  /* 스와이프 · 클릭 */
  var sx = null, sy = null, dragged = false;
  scene.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; dragged = false; });
  window.addEventListener('pointerup', function (e) {
    if (sx == null) return;
    var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { dragged = true; goTo(cur + (dx < 0 ? 1 : -1)); setTimeout(function () { dragged = false; }, 60); }
  });
  hit.addEventListener('click', function () { if (!dragged) enter(keys[cur]); });
  /* 히어로 검은 버튼은 늘 딴짓개 체험판(가짜 디스코드)으로. 다른 도구는 화면을 눌러 들어간다 */
  $('heroEnter').addEventListener('click', function (e) { e.preventDefault(); enter(W.worlds.dog ? 'dog' : keys[cur]); });
  /* 페이지 어디서든 data-enter 버튼으로 세계에 들어간다 (FOUNDER 등) */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-enter]');
    if (!b || b.closest('#caseList') || !W.worlds[b.getAttribute('data-enter')]) return;
    enter(b.getAttribute('data-enter'), b);
  });

  document.addEventListener('keydown', function (e) {
    if (open || evOpen) return;
    var t = e.target;
    if (t.closest && t.closest('input,textarea,select,[contenteditable],dialog')) return;
    if (e.key === 'ArrowRight' && !e.altKey) { if (inStage()) { e.preventDefault(); goTo(cur + 1); } }
    else if (e.key === 'ArrowLeft' && !e.altKey) { if (inStage()) { e.preventDefault(); goTo(cur - 1); } }
    else if (e.key === 'Enter' && (t === document.body || t === document.documentElement) && inStage()) enter(keys[cur]);
  });
  function inStage() { var r = stageSec.getBoundingClientRect(); return r.bottom > innerHeight * .4 && r.top < innerHeight * .6; }

  /* 시계 */
  function tick() {
    var d = new Date(), t = W.fmtTime(d.getHours(), d.getMinutes());
    [].forEach.call(document.querySelectorAll('.home .clock'), function (c) { c.textContent = t; });
  }
  tick(); setInterval(tick, 20000);

  /* ---------- 3D 자세: 포인터 기울기 ±7°Y / ±3.5°X, lerp .08, 숨쉬기 0.3° 6초 ---------- */
  var mobile = matchMedia('(max-width:767px)');
  var pose = { ry: -8, rx: 3, sway: 0 };      /* CSS .rig 첫 자세와 같다(첫 화면에서 튀지 않게) */
  var tx = 0, ty = 0, rx = 0, ry = 0, zoom = 0, tz = 0, glare = screen.querySelector('.glare i'), onScreen = 0, onS = 0;
  var running = false, stageVisible = true, idle = 0, lastY = 1e9, lastX = 1e9, lastZ = -1, lastG = 1e9, lastP = 0;
  window.addEventListener('scroll', function () { if (stageVisible) wake(); }, { passive: true });
  /* 성능(2026-12-04): 자세 루프는 W.frame 읽기 단계에서 값(scrollY 등)을 읽고, rig·glare 스타일은 쓰기 단계에 모아 쓴다 */
  function wake() { idle = 0; if (!running) { running = true; W.frame.read(frame); } }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2;
    if (stageVisible) wake();
  }, { passive: true });
  screen.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { onScreen = 1; wake(); } });
  screen.addEventListener('pointerleave', function () { onScreen = 0; wake(); });
  window.addEventListener('resize', wake);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      stageVisible = es[es.length - 1].isIntersecting;
      html.classList.toggle('stage-off', !stageVisible);
      if (stageVisible) wake();
    }).observe(document.getElementById('duo') || pin);   /* 고정 무대(히어로 + TOOLS) 전체가 보이는 동안 */
  }
  function frame(t) {
    if ((!stageVisible && tz === zoom) || (open && zoom > .99 && tz === 1)) { running = false; return; }
    var still = reduce || mobile.matches || !fine.matches;
    rx += ((still ? 0 : tx) - rx) * .08; ry += ((still ? 0 : ty) - ry) * .08; zoom += (tz - zoom) * (reduce ? 1 : .11);
    onS += (onScreen - onS) * .1;
    if (Math.abs(tz - zoom) < .001) zoom = tz;
    /* v3.7 55-2: 3D 모델(site-monitor3d.js)이 떠 있으면 자세는 거기서 그린다. 여기선 커서·줌·화면 위 여부만 넘기고, 다 따라잡으면 쉰다 */
    if (W.mon3d && W.mon3d.ready) {
      var mx3 = still ? 0 : rx, my3 = still ? 0 : ry;
      W.mon3d.input(mx3, my3, zoom, onS);
      if (Math.abs((still ? 0 : tx) - rx) + Math.abs((still ? 0 : ty) - ry) + Math.abs(tz - zoom) + Math.abs(onScreen - onS) < .002 && ++idle > 20) { running = false; return; }
      W.frame.read(frame); return;
    }
    var breath = still ? 0 : Math.sin(t / 955) * .3;
    var k = 1 - zoom;
    /* 스크롤로 돌아간다 (V33 1.7): 히어로를 벗어나는 동안 옆면 두께가 드러나는 각도로 */
    var p = reduce ? 0 : (W.heroP || 0), duo = html.classList.contains('duo-on');
    /* 고정 무대에서는 모니터가 남아서 정면 쪽으로 돌아서고 조금 커진다. 아니면 옆면 두께가 드러나며 물러난다 */
    /* 고정 무대: 스크롤 0→600px 동안 -8°에서 정면(0°)으로 돌아선다 (V34 A-33) */
    var q = reduce ? 0 : Math.min(1, (window.scrollY || 0) / 600);
    var Y = ((still ? -4 : pose.ry + pose.sway) + (duo ? 8 * q : -16 * p)) * k + rx * 7 * k;
    var X = ((still ? 2 : pose.rx) + (duo ? -1.5 : 5) * p) * k - ry * 3.5 * k + breath * k;
    var G = Y * -1.4 + rx * onS * 10;
    var moved = Math.abs(Y - lastY) > .001 || Math.abs(X - lastX) > .001 || zoom !== lastZ || Math.abs(G - lastG) > .05 || p !== lastP;
    if (moved) {
      lastP = p;
      var rigTf = (p * k ? (duo ? 'scale(' + (1 + .06 * p * k).toFixed(4) + ') ' : 'translateY(' + (-6 * p * k).toFixed(2) + 'vh) scale(' + (1 - .08 * p * k).toFixed(4) + ') ') : '') + 'rotateY(' + Y.toFixed(2) + 'deg) rotateX(' + X.toFixed(2) + 'deg)';
      var glTf = 'translateX(' + G.toFixed(1) + '%)';
      W.frame.write(function () { rig.style.transform = rigTf; if (glare) glare.style.transform = glTf; });
      lastY = Y; lastX = X; lastZ = zoom; lastG = G; idle = 0;
    } else if (!breath && ++idle > 20) { running = false; return; }
    W.frame.read(frame);
  }
  wake();

  /* ---------- 들어가기 / 나오기 ---------- */
  var EXPO = 'cubic-bezier(.87,0,.13,1)';

  function clipFrom(r) {
    var rad = Math.max(4, r.width * .008);
    return 'inset(' + r.top + 'px ' + Math.max(0, innerWidth - r.right) + 'px ' + Math.max(0, innerHeight - r.bottom) + 'px ' + r.left + 'px round ' + rad + 'px)';
  }
  function visible(r) { return r && r.width > 20 && r.bottom > 0 && r.top < innerHeight; }
  var savedY = 0;
  function lock(on) {
    if (on) { savedY = window.scrollY; if (W.lenis) W.lenis.stop(); html.style.overflow = 'hidden'; main.inert = true; html.classList.add('in-world'); }
    else {
      /* 스크롤을 먼저 되돌리고 나서 in-world를 걷는다: 헤더가 바로 제자리에 있게 */
      html.style.overflow = ''; main.inert = false;
      window.scrollTo(0, savedY);
      if (W.lenis) { W.lenis.start(); W.lenis.scrollTo(savedY, { immediate: true, force: true }); }
      $('hdr').classList.remove('hide');
      html.classList.remove('in-world');
    }
    $('hdr').inert = on; var f = $('end'); if (f) f.inert = on;
  }
  function setName(key) {
    var w = W.worlds[key], i = keys.indexOf(key);
    $('worldName').innerHTML = '<span class="wn-t">' + (w.name || W.esc(w.title || key)) + '</span>';
    world.className = 'world w-' + key;
    W.curWorld = key;
  }
  /* 들어가기 커버: 세계의 가상 데스크톱 바탕(wall) 한 장 + 이름. wall이 없으면 v2처럼 home을 깐다 */
  function coverFor(key) {
    var w = W.worlds[key];
    if (w.wall) {
      var c = W.h('div', { class: 'world-cover wall' });
      c.style.setProperty('--wall', w.wall);
      return c;
    }
    return W.h('div', { class: 'world-cover', html: w.home || '' });
  }
  function infoHTML(w) { return w.case ? W.infoCard(w.case, w) : (w.info || W.infoCard({}, w)); }
  function mountWorld(key) {
    body.innerHTML = '';
    var w = W.worlds[key];
    try { cleanup = w.mount(body) || null; } catch (err) { cleanup = null; console.error(err); }
  }
  function unmountWorld() {
    try { W.coach.stop && W.coach.stop(); } catch (e) {}
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    body.innerHTML = '';
    /* 세계가 남긴 떠 있는 것(코치, 안내 띠, 토스트)은 세계 안이든 body든 전부 걷는다 */
    [].forEach.call(document.querySelectorAll('.coach,.coach-intro,.world .toast,body > .toast'), function (n) { n.remove(); });
  }

  /* 카메라 이동(FLIP): 모니터와 스탠드가 통째로 다가와 화면이 뷰포트를 덮는다. 회전을 뺀 자세에서 화면 사각형을 잰다 */
  var CAM = 'cubic-bezier(.65,0,.35,1)';
  function screenTarget() {
    /* 3D 모델일 땐 화면(.face)이 matrix3d로 얹혀 있다: 그것도 풀고 정면 자리를 잰다 */
    var prev = rig.style.transform, fc = screen.parentNode, pf = fc.style.transform; rig.style.transform = 'none'; fc.style.transform = 'none';
    var r = screen.getBoundingClientRect(), sr = scene.getBoundingClientRect();
    rig.style.transform = prev; fc.style.transform = pf;
    var s = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.01;
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    return { origin: (cx - sr.left).toFixed(1) + 'px ' + (cy - sr.top).toFixed(1) + 'px',
      tf: 'translate(' + (innerWidth / 2 - cx).toFixed(1) + 'px,' + (innerHeight / 2 - cy).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')' };
  }
  var via = null;   /* 'screen'이면 나올 때도 같은 길로 */

  function enter(key, fromEl, backEl) {
    if (open || busy || !W.worlds[key]) return;
    var w = W.worlds[key], idx = keys.indexOf(key);
    open = key; busy = true; nudged = false; backBtn.classList.remove('pulse');
    returnFocus = backEl || fromEl || document.activeElement;
    if (idx !== cur) go(idx, true);
    setName(key);
    closeInfo(true);
    info.innerHTML = infoHTML(w);
    var useScreen = !reduce && !fromEl && visible(screen.getBoundingClientRect());
    via = useScreen ? 'screen' : null;
    lock(true);
    html.classList.add('entering');
    if (location.hash !== '#' + key) history.pushState({ k: key, fromSite: true }, '', '#' + key);

    var bar = world.querySelector('.world-bar');
    var fin = function () {
      world.hidden = false;
      mountWorld(key);
      busy = false;
      if (!reduce) bar.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' });
      try { $('backBtn').focus({ preventScroll: true, focusVisible: false }); } catch (e) { $('backBtn').focus(); }
    };

    if (reduce) { fin(); return; }
    W.sound.swoosh();
    if (useScreen) {
      /* 화면 안은 미리보기의 지금 프레임 그대로(in-world 클래스로 재생만 멈춘다). 다 덮으면 세계를 바로 붙인다 */
      tz = 1; wake(); pin.classList.add('entering');
      /* 성능(2026-12-04): 방금 바꾼 in-world·entering 상태를 여기서 바로 재면 문서 전체 강제 레이아웃이 된다.
         바로 다음 프레임의 읽기 단계에서 재고(그 프레임에 어차피 필요한 레이아웃) 같은 프레임 쓰기 단계에서 줌을 건다. 원래와 같은 프레임에 0%가 그려진다 */
      W.frame.read(function () {
        var t = screenTarget();
        W.frame.write(function () {
          scene.style.transformOrigin = t.origin;
          var a = scene.animate([{ transform: 'none' }, { transform: t.tf }], { duration: 680, easing: CAM, fill: 'forwards' });
          a.onfinish = function () {
            if (open !== key) return;
            fin();
            /* 다 덮었으면 모니터는 세계 뒤로 물러난다(entering의 z-index 85가 남으면 세계 위에 모니터가 비친다) */
            W.frame.write(function () { a.cancel(); scene.style.transformOrigin = ''; html.classList.remove('entering'); });
          };
        });
      });
      return;
    }
    /* 화면 밖 버튼(케이스, 창업)에서 들어오면 그 버튼에서 펼친다 */
    var r = fromEl && visible(fromEl.getBoundingClientRect()) ? fromEl.getBoundingClientRect() : null;
    var cover = coverFor(key);
    world.hidden = false; world.appendChild(cover);
    var an = r ? world.animate([{ clipPath: clipFrom(r) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 640, easing: EXPO })
      : world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    an.onfinish = function () {
      fin();
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).onfinish = function () { cover.remove(); };
      }); });
    };
  }

  function exit(fromPop) {
    if (!open || busy) return;
    if (!fromPop && history.state && history.state.fromSite && location.hash === '#' + open) { history.back(); return; }
    var key = open; busy = true;
    closeInfo(true);
    unmountWorld();
    W.sound.back();
    var done = function () {
      world.hidden = true; world.style.clipPath = '';
      open = null; busy = false; W.curWorld = null; via = null;
      if (html.classList.contains('in-world')) lock(false);
      tz = 0; wake(); pin.classList.remove('entering'); html.classList.remove('entering');
      var f = returnFocus; returnFocus = null;
      if (f && f.isConnected && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) {} }
      restartPreview();
    };
    if (!fromPop && location.hash) history.replaceState({}, '', location.pathname + location.search);
    if (reduce) { done(); return; }

    if (via === 'screen') {
      /* 같은 길을 거꾸로: 화면이 뷰포트를 덮은 자세에서 시작해 모니터 자리로 물러난다 */
      html.classList.add('entering'); pin.classList.add('entering');
      lock(false);
      tz = 1; zoom = 1; rig.style.transform = 'rotateY(0deg) rotateX(0deg)'; lastZ = 1;
      if (visible(screen.getBoundingClientRect())) {
        var t = screenTarget();
        scene.style.transformOrigin = t.origin;
        var a = scene.animate([{ transform: t.tf }, { transform: 'none' }], { duration: 620, easing: CAM });
        world.hidden = true;
        tz = 0; wake();
        a.onfinish = function () { scene.style.transformOrigin = ''; done(); };
        return;
      }
    }
    var cover = coverFor(key);
    world.appendChild(cover);
    var target = (returnFocus && returnFocus !== $('backBtn') && returnFocus.closest && !returnFocus.closest('#stage') && visible(returnFocus.getBoundingClientRect())) ? returnFocus : null;
    var fin2 = function () { cover.remove(); done(); };
    if (!target) { world.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).onfinish = fin2; return; }
    world.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: clipFrom(target.getBoundingClientRect()) }], { duration: 600, easing: EXPO }).onfinish = fin2;
  }

  function swap(dir) {
    if (!open || busy) return;
    var i = (keys.indexOf(open) + dir + N) % N, key = keys[i];
    closeInfo(true);
    unmountWorld();
    open = key;
    go(i, true);
    setName(key);
    info.innerHTML = infoHTML(W.worlds[key]);
    history.replaceState({ k: key, fromSite: !!(history.state && history.state.fromSite) }, '', '#' + key);
    if (!reduce) body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
    mountWorld(key);
  }

  /* ---------- 세계 안에서 휠·스와이프가 아무것도 움직이지 못하면: 한 번 알려 주고 나가기 버튼을 깜빡인다 ---------- */
  var nudged = false, backBtn = $('backBtn');
  function scrollsInside(el, dy) {
    for (var n = el; n && n !== world && n.nodeType === 1; n = n.parentElement) {
      if (n.scrollHeight > n.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowY)) {
        if (dy > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0) return true;
      }
    }
    return false;
  }
  function nudge(t, dy) {
    if (nudged || !open || busy || Math.abs(dy) < 4 || scrollsInside(t, dy)) return;
    nudged = true;
    W.toast(world, '체험 화면입니다 · Esc나 나가기로 돌아가요', 3200);
    backBtn.classList.remove('pulse'); void backBtn.offsetWidth; backBtn.classList.add('pulse');
  }
  world.addEventListener('wheel', function (e) { nudge(e.target, e.deltaY); }, { passive: true });
  var ty0 = null;
  world.addEventListener('touchstart', function (e) { ty0 = e.touches[0].clientY; }, { passive: true });
  world.addEventListener('touchmove', function (e) { if (ty0 == null) return; var dy = ty0 - e.touches[0].clientY; if (Math.abs(dy) > 24) { nudge(e.target, dy); ty0 = null; } }, { passive: true });

  /* ---------- 세계 바 ---------- */
  $('backBtn').onclick = function () { exit(); };
  $('wPrev').onclick = function () { swap(-1); };
  $('wNext').onclick = function () { swap(1); };
  $('helpBtn').onclick = function () { if (W.coach.replay) W.coach.replay(); };
  var infoBtn = $('infoBtn');
  function openInfo() {
    info.classList.add('open'); world.classList.add('info-open'); infoBtn.setAttribute('aria-expanded', 'true'); W.sound.pop();
    setTimeout(function () { info.focus({ preventScroll: true }); }, 60);
  }
  function closeInfo(silent) {
    if (!info.classList.contains('open')) return;
    info.classList.remove('open'); world.classList.remove('info-open'); infoBtn.setAttribute('aria-expanded', 'false');
    if (!silent) infoBtn.focus({ preventScroll: true });
  }
  infoBtn.onclick = function () { info.classList.contains('open') ? closeInfo() : openInfo(); };
  info.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) return closeInfo();
    var c = e.target.closest('[data-case]');
    if (c) { e.preventDefault(); var k = c.getAttribute('data-case'); returnFocus = null; exit(); setTimeout(function () { scrollToEl($('case-' + k)); }, 700); }
  });

  /* ---------- 증거 서랍 단독(케이스에서 열기) ---------- */
  var evSolo = $('evSolo'), evInfo = $('evSoloInfo'), evOpen = false, evReturn = null;
  function evidence(key, fromEl) {
    var w = W.worlds[key]; if (!w) return;
    evReturn = fromEl || document.activeElement;
    evInfo.innerHTML = infoHTML(w).replace(/<a class="btn ghost ev-case"[\s\S]*?<\/a>/, '');
    evSolo.hidden = false; evOpen = true;
    if (W.lenis) W.lenis.stop();
    requestAnimationFrame(function () { requestAnimationFrame(function () { evSolo.classList.add('open'); evInfo.classList.add('open'); evInfo.focus({ preventScroll: true }); }); });
    W.sound.pop();
  }
  function evClose() {
    if (!evOpen) return;
    evOpen = false;
    evSolo.classList.remove('open'); evInfo.classList.remove('open');
    if (W.lenis) W.lenis.start();
    setTimeout(function () { if (!evOpen) evSolo.hidden = true; }, reduce ? 0 : 500);
    if (evReturn && evReturn.focus) evReturn.focus({ preventScroll: true });
  }
  evSolo.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) evClose(); });

  /* ---------- 키보드: Esc 순서, 포커스 가두기 ---------- */
  function trap(e, box) {
    var f = [].filter.call(box.querySelectorAll('a[href],button:not([disabled]),input,textarea,select,[tabindex]:not([tabindex="-1"])'), function (n) {
      return n.offsetParent !== null && getComputedStyle(n).visibility !== 'hidden';
    });
    if (!f.length) return;
    var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
  document.addEventListener('keydown', function (e) {
    if (evOpen) {
      if (e.key === 'Escape') { e.preventDefault(); evClose(); }
      else if (e.key === 'Tab') trap(e, evInfo);
      return;
    }
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (info.classList.contains('open')) closeInfo(); else exit();
    } else if (e.key === 'Tab') trap(e, world);
  });

  window.addEventListener('popstate', function () {
    var k = location.hash.slice(1);
    if (open && !W.worlds[k]) exit(true);
    else if (open && W.worlds[k] && k !== open) { swap(keys.indexOf(k) - keys.indexOf(open)); }
    else if (!open && W.worlds[k]) { go(keys.indexOf(k), true); enter(k); }
  });

  function scrollToEl(el, immediate) {
    if (!el) return;
    /* 스크롤하는 동안 위쪽 이미지가 늦게 로드되어 자리가 밀리면, 끝난 뒤 한 번 더 맞춘다 */
    if (W.lenis) W.lenis.scrollTo(el, { offset: -72, immediate: !!immediate, duration: 1.1, onComplete: function () {
      if (Math.abs(el.getBoundingClientRect().top - 72) > 4) W.lenis.scrollTo(el, { offset: -72, duration: .45 });
    } });
    else el.scrollIntoView({ behavior: immediate || reduce ? 'auto' : 'smooth' });
  }

  /* ---------- 미리보기 다시 살리기: 세계에서 나왔을 때, bfcache 복귀, 탭으로 돌아왔을 때 ---------- */
  function restartPreview() {
    if (open) return;
    [].forEach.call(slides.children, function (sl, j) {
      var hm = sl.querySelector('.home'); if (!hm) return;
      hm.classList.toggle('is-active', j === cur);
      hm.setAttribute('data-step', '0');
      var cam = hm.querySelector('.pv-cam'); if (cam) cam.style.transform = '';
    });
    setSlide();
    if (W.preview) W.preview.play(keys[Math.max(0, cur)]);
  }
  window.addEventListener('pageshow', function (e) { if (e.persisted) restartPreview(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !(W.preview && W.preview.state)) restartPreview(); });
  /* 2초 뒤에도 화면이 비어 있으면(세계 스크립트나 자산이 늦거나 실패) 이름과 한 줄 설명을 정적으로 깐다 */
  setTimeout(function () {
    [].forEach.call(slides.children, function (sl) {
      var hm = sl.querySelector('.home');
      if (hm && hm.children.length) return;
      var w = W.worlds[sl.getAttribute('data-key')] || {};
      sl.innerHTML = '<div class="home pv-fallback"><div class="pv-fb"><b>' + W.esc(w.title || '') + '</b><p>' + W.esc(w.line || '') + '</p></div></div>';
    });
  }, 2000);

  /* ---------- 공개 ---------- */
  W.stage = {
    goTo: goTo, go: go, enter: enter, exit: exit, evidence: evidence, scrollToEl: scrollToEl,
    pose: pose, wake: wake,
    get cur() { return cur; }, get open() { return open; }, get keys() { return keys; }
  };

  /* ---------- 시작 ---------- */
  cur = -1;
  var start = location.hash.slice(1);
  go(Math.max(0, keys.indexOf(start)), true);
  document.documentElement.classList.add('stage-ready');   /* 여기까지 왔으면 화면 누르기가 동작한다(.needs-stage 표시) */
  if (W.worlds[start]) {
    try { history.scrollRestoration = 'manual'; } catch (e) {}
    window.scrollTo(0, 0);
    setTimeout(function () { enter(start); }, 300);
  }
})();
