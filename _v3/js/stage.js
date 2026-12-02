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

  /* ---------- 슬라이드 · 도구 목록 ---------- */
  var resList = $('resList'), rows = [];
  slides.innerHTML = '';   /* index.html의 정적 포스터(스크립트가 없을 때 보이는 첫 화면)를 걷는다 */
  function shortName(w, k) { return String(w.title || k).split(' · ')[0]; }
  keys.forEach(function (k, i) {
    var w = W.worlds[k], no = w.no || pad2(i + 1);
    slides.appendChild(W.h('div', { class: 'slide', 'data-key': k, 'aria-hidden': 'true', html: w.home || '' }));
    var title = (w.title || k);
    var li = W.h('li', { class: 'res', 'data-key': k }, [
      W.h('button', { class: 'res-btn', type: 'button', 'aria-label': title + ' 화면 보기', onclick: function () { go(i); } }, [
        W.h('span', { class: 'res-no' }, no),
        W.h('span', { class: 'res-name' }, title),
        W.h('span', { class: 'res-st' + (w.live === false ? ' proto' : '') }, w.live === false ? '시제품' : '매일 사용 중')
      ]),
      W.h('p', { class: 'res-line' }, w.line || ''),
      W.h('div', { class: 'res-acts' }, [
        W.h('button', { class: 'btn-try', type: 'button', 'data-cursor': 'ENTER →', onclick: function () { enter(k, this); } }, shortName(w, k) + ' 써 보기 ▶'),
        W.h('a', { class: 'txt-link', href: '#case-' + k, 'data-cursor': 'READ ↓' }, '자세히 ↓')
      ])
    ]);
    resList.appendChild(li); rows.push(li);
    /* 마우스를 올리면 그 화면으로(짧게 머물렀을 때만). 키보드 포커스와 탭도 같다 */
    var ht = 0;
    li.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(ht); ht = setTimeout(function () { if (!open && cur !== i) go(i); }, 120); });
    li.addEventListener('pointerleave', function () { clearTimeout(ht); });
    li.addEventListener('focusin', function () { if (!open && cur !== i) go(i); });
    li.addEventListener('click', function (e) { if (!e.target.closest('a,button') && cur !== i) go(i); });
  });

  /* ---------- 화면 넘기기 ---------- */
  var hit = $('screenHit'), heroT = $('heroEnterT');
  function setSlide() { slides.style.transform = 'translateX(' + (-100 * cur) + '%)'; }
  function go(i, quiet) {
    var n = ((i % N) + N) % N;
    if (n === cur && !quiet && rows[n].classList.contains('on')) return;
    var first = !resList.querySelector('.res.on');
    cur = n;
    var key = keys[cur], w = W.worlds[key], no = w.no || pad2(cur + 1);
    /* 전환: 바로 넘기고 300ms 크로스페이드(어두운 화면에서 떠오름). 시간으로만 움직여 스크롤 위치에 멈춰 걸리지 않는다 */
    setSlide();
    if (!first && !reduce && !quiet && slides.animate) {
      slides.getAnimations().forEach(function (a) { if (a.id === 'xf') a.cancel(); });
      slides.animate([{ opacity: .15 }, { opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)', id: 'xf' });
    }
    rows.forEach(function (li, j) {
      var on = j === cur;
      li.classList.toggle('on', on);
      li.querySelector('.res-btn').setAttribute('aria-pressed', on);
    });
    [].forEach.call(slides.children, function (sl, j) { var hm = sl.querySelector('.home'); if (hm) hm.classList.toggle('is-active', j === cur); });
    document.dispatchEvent(new CustomEvent('stage:slide', { detail: { key: key, index: cur } }));
    if (W.preview) W.preview.play(key);
    var title = w.title || key;
    hit.setAttribute('aria-label', title + ' 화면으로 들어가기');
    if (heroT) heroT.textContent = shortName(w, key) + ' 직접 써 보기';
    if (!first && !quiet) W.sound.blip();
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
  $('heroEnter').addEventListener('click', function (e) { e.preventDefault(); enter(keys[cur]); });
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
  var pose = { ry: -12, rx: 3, sway: 0 };      /* CSS .rig 첫 자세와 같다(첫 화면에서 튀지 않게) */
  var tx = 0, ty = 0, rx = 0, ry = 0, zoom = 0, tz = 0, glare = screen.querySelector('.glare i'), onScreen = 0, onS = 0;
  var running = false, stageVisible = true, idle = 0, lastY = 1e9, lastX = 1e9, lastZ = -1, lastG = 1e9;
  function wake() { idle = 0; if (!running) { running = true; requestAnimationFrame(frame); } }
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
    }).observe(pin);
  }
  function frame(t) {
    if ((!stageVisible && tz === zoom) || (open && zoom > .99 && tz === 1)) { running = false; return; }
    var still = reduce || mobile.matches || !fine.matches;
    rx += ((still ? 0 : tx) - rx) * .08; ry += ((still ? 0 : ty) - ry) * .08; zoom += (tz - zoom) * (reduce ? 1 : .11);
    onS += (onScreen - onS) * .1;
    if (Math.abs(tz - zoom) < .001) zoom = tz;
    var breath = still ? 0 : Math.sin(t / 955) * .3;
    var k = 1 - zoom;
    var Y = (still ? -4 : pose.ry + pose.sway) * k + rx * 7 * k;
    var X = (still ? 2 : pose.rx) * k - ry * 3.5 * k + breath * k;
    var G = Y * -1.4 + rx * onS * 10;
    var moved = Math.abs(Y - lastY) > .001 || Math.abs(X - lastX) > .001 || zoom !== lastZ || Math.abs(G - lastG) > .05;
    if (moved) {
      rig.style.transform = 'translateZ(' + (zoom * 260).toFixed(1) + 'px) rotateY(' + Y.toFixed(2) + 'deg) rotateX(' + X.toFixed(2) + 'deg)';
      if (glare) glare.style.transform = 'translateX(' + G.toFixed(1) + '%)';
      lastY = Y; lastX = X; lastZ = zoom; lastG = G; idle = 0;
    } else if (!breath && ++idle > 20) { running = false; return; }
    requestAnimationFrame(frame);
  }
  wake();

  /* ---------- 들어가기 / 나오기 ---------- */
  var flash = W.h('div', { class: 'world-flash', 'aria-hidden': 'true' });
  document.body.appendChild(flash);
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
    $('hdr').inert = on; var f = $('about'); if (f) f.inert = on;
  }
  function setName(key) {
    var w = W.worlds[key], i = keys.indexOf(key);
    $('worldName').innerHTML = '<span class="wn-no">' + (w.no || pad2(i + 1)) + ' / ' + pad2(N) + '</span><span class="wn-t">' + (w.name || W.esc(w.title || key)) + '</span>';
    world.className = 'world w-' + key;
    W.curWorld = key;
  }
  /* 들어가기 커버: 세계의 가상 데스크톱 바탕(wall) 한 장 + 이름. wall이 없으면 v2처럼 home을 깐다 */
  function coverFor(key) {
    var w = W.worlds[key];
    if (w.wall) {
      var c = W.h('div', { class: 'world-cover wall' }, W.h('span', { class: 'wc-name' }, (w.no || pad2(keys.indexOf(key) + 1)) + ' · ' + (w.title || key)));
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
    [].forEach.call(world.querySelectorAll('.coach,.coach-intro,.toast'), function (n) { n.remove(); });
  }

  function enter(key, fromEl) {
    if (open || busy || !W.worlds[key]) return;
    var w = W.worlds[key], idx = keys.indexOf(key);
    open = key; busy = true; nudged = false; backBtn.classList.remove('pulse');
    returnFocus = fromEl || document.activeElement;
    if (idx !== cur) go(idx, true);
    setName(key);
    closeInfo(true);
    info.innerHTML = infoHTML(w);
    lock(true);
    html.classList.add('entering');
    if (location.hash !== '#' + key) history.pushState({ k: key, fromSite: true }, '', '#' + key);

    var cover = coverFor(key);
    var bar = world.querySelector('.world-bar');
    var fin = function () {
      mountWorld(key);
      busy = false;
      if (reduce) cover.remove();
      else requestAnimationFrame(function () { requestAnimationFrame(function () {
        cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).onfinish = function () { cover.remove(); };
      }); });
      if (!reduce) bar.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' });
      try { $('backBtn').focus({ preventScroll: true, focusVisible: false }); } catch (e) { $('backBtn').focus(); }
    };

    if (reduce) {
      world.hidden = false; world.appendChild(cover); world.style.clipPath = '';
      world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 }).onfinish = fin;
      return;
    }
    var useScreen = !fromEl && visible(screen.getBoundingClientRect());
    var startClip = function () {
      var r = useScreen ? screen.getBoundingClientRect() : (fromEl && visible(fromEl.getBoundingClientRect()) ? fromEl.getBoundingClientRect() : null);
      if (r) {
        flash.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
        flash.animate([{ opacity: 0 }, { opacity: 1, offset: .4 }, { opacity: 0 }], { duration: 180, easing: 'linear' });
      }
      W.sound.swoosh();
      setTimeout(function () {
        if (open !== key) return;
        world.hidden = false; world.appendChild(cover);
        var a = r ? world.animate([{ clipPath: clipFrom(r) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 700, easing: EXPO })
          : world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
        a.onfinish = fin;
      }, r ? 100 : 0);
    };
    if (useScreen) {
      tz = 1; wake(); pin.classList.add('entering');
      setTimeout(startClip, 350);
    } else startClip();
  }

  function exit(fromPop) {
    if (!open || busy) return;
    if (!fromPop && history.state && history.state.fromSite && location.hash === '#' + open) { history.back(); return; }
    var key = open; busy = true;
    closeInfo(true);
    unmountWorld();
    W.sound.back();
    var cover = coverFor(key);
    world.appendChild(cover);
    var done = function () {
      world.hidden = true; cover.remove(); world.style.clipPath = '';
      open = null; busy = false; W.curWorld = null;
      lock(false);
      tz = 0; wake(); pin.classList.remove('entering'); html.classList.remove('entering');
      var f = returnFocus; returnFocus = null;
      if (f && f.isConnected && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) {} }
      restartPreview();
    };
    if (!fromPop && location.hash) history.replaceState({}, '', location.pathname + location.search);
    if (reduce) { world.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150 }).onfinish = done; return; }
    var target = (returnFocus && returnFocus !== $('backBtn') && returnFocus.closest && !returnFocus.closest('#stage') && visible(returnFocus.getBoundingClientRect())) ? returnFocus : null;
    var r = target ? target.getBoundingClientRect() : null;
    if (!target) {
      /* 모니터는 다가온 자세로 두고 그 화면으로 접힌다 */
      tz = 1; zoom = 1;
      rig.style.transform = 'translateZ(260px) rotateY(0deg) rotateX(0deg)';
      r = screen.getBoundingClientRect();
    }
    if (!visible(r)) { world.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).onfinish = done; return; }
    world.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: clipFrom(r) }], { duration: 640, easing: EXPO }).onfinish = done;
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

  /* ---------- 소리 ---------- */
  var sb = $('soundBtn');
  function syncSound() { sb.setAttribute('aria-pressed', W.sound.on ? 'true' : 'false'); $('soundState').textContent = W.sound.on ? 'ON' : 'OFF'; }
  sb.onclick = function () { W.sound.toggle(); syncSound(); };
  syncSound();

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
    pose: pose, wake: wake, rows: rows,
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
