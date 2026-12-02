/* 무대: 3D 컴퓨터, 화면 넘기기, 주석선, 화면 속으로 들어가기, 세계 바, 증거 서랍, 해시 라우팅 */
'use strict';
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var html = document.documentElement;
  var rig = $('rig'), screen = $('screen'), bezel = $('bezel'), slides = $('slides'), scene = $('scene'), pin = $('stagePin');
  var world = $('world'), body = $('worldBody'), info = $('worldInfo'), main = $('main');
  var keys = W.order, N = keys.length, cur = 0, open = null, cleanup = null, returnFocus = null, busy = false;
  var reduce = W.reduce;
  var pad2 = function (n) { return String(n).padStart(2, '0'); };

  keys.forEach(function (k) { W.worlds[k].key = k; });
  var CAPTION = {
    jebi: '말로 일정을 넣으면 캘린더에 들어간다',
    nyang: '딴짓 창을 띄우면 고양이가 알아채고 닫는다',
    dog: '공부 중에 SNS를 오래 보면 디스코드에서 짖는다',
    talk: '자랑하듯 말하면 포트폴리오 문장이 된다'
  };
  var capEl = $('stageCap') && $('stageCap').firstChild;

  /* ---------- 슬라이드 · 거주자 · 헤더 번호 · 눈금 ---------- */
  var resList = $('resList'), hdrRes = $('hdrRes'), ticks = $('ticks');
  keys.forEach(function (k, i) {
    var w = W.worlds[k], no = w.no || pad2(i + 1);
    slides.appendChild(W.h('div', { class: 'slide', 'data-key': k, 'aria-hidden': 'true', html: w.home || '' }));
    var title = (w.title || k);
    var li = W.h('li', { class: 'res', 'data-key': k }, [
      W.h('button', { class: 'res-btn', type: 'button', 'aria-controls': 'resMore-' + k, onclick: function () { goTo(i); } }, [
        W.h('span', { class: 'res-no' }, no),
        W.h('span', { class: 'res-name' }, title),
        W.h('span', { class: 'res-st' }, [W.h('i', { class: 'live' + (w.live === false ? ' off' : ''), 'aria-hidden': 'true' }), w.live === false ? 'PROTOTYPE' : 'LIVE'])
      ]),
      W.h('div', { class: 'res-more', id: 'resMore-' + k }, W.h('div', {}, [
        W.h('p', {}, w.line || ''),
        W.h('div', { class: 'res-acts' }, [
          W.h('button', { class: 'btn', type: 'button', tabindex: -1, onclick: function (e) { if (cur === i) enter(k); else goTo(i); } }, ['들어가서 써 보기 ', W.h('span', { class: 'arr', 'aria-hidden': 'true' }, '↗')]),
          W.h('a', { class: 'txt-link', href: '#case-' + k, tabindex: -1 }, '케이스 스터디 ↓')
        ])
      ]))
    ]);
    resList.appendChild(li);
    hdrRes.appendChild(W.h('button', { type: 'button', 'aria-label': title + ' 화면', onclick: function () { goTo(i); } }, no));
    ticks.appendChild(W.h('i'));
  });

  /* ---------- 주석선 ---------- */
  var an = [$('an1'), $('an2'), $('an3')], al = [$('al1'), $('al2'), $('al3')], annotM = $('annotM');
  var typeT = [];
  function typeLabel(el, text) {
    clearInterval(typeT[al.indexOf(el)]);
    if (reduce || !html.classList.contains('pin')) { el.textContent = text; return; }
    var n = 0;
    el.textContent = '';
    typeT[al.indexOf(el)] = setInterval(function () {
      n++; el.innerHTML = W.esc(text.slice(0, n)) + (n < text.length ? '<i class="cur"></i>' : '');
      if (n >= text.length) clearInterval(typeT[al.indexOf(el)]);
    }, 18);
  }
  function drawLines() {
    if (reduce) return;
    an.forEach(function (p) { p.animate([{ strokeDasharray: '400', strokeDashoffset: '400' }, { strokeDasharray: '400', strokeDashoffset: '0' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' }); });
  }
  function placeAnnot() {
    if (!html.classList.contains('pin')) return;
    var pr = pin.getBoundingClientRect(), b = bezel.getBoundingClientRect();
    if (!b.width) return;
    var L = b.left - pr.left, T = b.top - pr.top, R = b.right - pr.left, B = b.bottom - pr.top, up = T - 30;
    var floorY = scene.querySelector('.floor').getBoundingClientRect().top - pr.top;
    var w0 = al[0].offsetWidth, w1 = al[1].offsetWidth;
    var pts = [
      [[L + 18, T + 18], [L + 18, up], [L + 70, up]],
      [[R - 18, T + 18], [R - 18, up], [R - 70, up]],
      [[L + b.width * .18, B - 18], [L + b.width * .18, floorY + 22], [L + b.width * .18 + 52, floorY + 22]]
    ];
    pts.forEach(function (p, i) { an[i].setAttribute('points', p.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ')); });
    al[0].style.transform = 'translate(' + (L + 78) + 'px,' + (up - 9) + 'px)';
    al[1].style.transform = 'translate(calc(' + (R - 78) + 'px - 100%),' + (up - 9) + 'px)';
    al[2].style.transform = 'translate(' + (L + b.width * .18 + 60) + 'px,' + (floorY + 13) + 'px)';
    var clash = L + 78 + w0 + 24 > R - 78 - w1;
    al[0].style.visibility = an[0].style.visibility = clash ? 'hidden' : '';
  }

  /* ---------- 화면 넘기기 ---------- */
  var ctNum = $('ctNum'), hit = $('screenHit'), wipe = screen.querySelector('.wipe');
  function setSlide() { slides.style.transform = 'translateX(' + (-100 * cur) + '%)'; }
  function go(i, quiet) {
    var n = ((i % N) + N) % N;
    if (n === cur && !quiet && resList.children[n].classList.contains('on')) return;
    var first = !resList.querySelector('.on');
    cur = n;
    var w = W.worlds[keys[cur]], no = w.no || pad2(cur + 1);
    if (first || reduce || quiet) setSlide();
    else {
      wipe.getAnimations().forEach(function (a) { a.cancel(); });
      wipe.animate([{ transform: 'scaleX(0)', transformOrigin: 'left' }, { transform: 'scaleX(1)', transformOrigin: 'left' }], { duration: 280, easing: 'cubic-bezier(.76,0,.24,1)' }).onfinish = function () {
        setSlide();
        wipe.animate([{ transform: 'scaleX(1)', transformOrigin: 'right' }, { transform: 'scaleX(0)', transformOrigin: 'right' }], { duration: 280, easing: 'cubic-bezier(.76,0,.24,1)' });
      };
    }
    [].forEach.call(resList.children, function (li, j) {
      var on = j === cur;
      li.classList.toggle('on', on);
      li.querySelector('.res-btn').setAttribute('aria-expanded', on);
      [].forEach.call(li.querySelectorAll('.res-acts > *'), function (b) { b.tabIndex = on ? 0 : -1; });
    });
    [].forEach.call(ticks.children, function (t, j) { t.classList.toggle('on', j === cur); });
    [].forEach.call(slides.children, function (sl, j) { var hm = sl.querySelector('.home'); if (hm) hm.classList.toggle('is-active', j === cur); });
    document.dispatchEvent(new CustomEvent('stage:slide', { detail: { key: keys[cur], index: cur } }));
    if (capEl) {
      var cap = w.caption || CAPTION[keys[cur]] || w.line || '';
      if (capEl.textContent !== cap) {
        capEl.textContent = cap;
        if (!first && !reduce) capEl.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
    }
    [].forEach.call(hdrRes.children, function (b, j) { b.setAttribute('aria-current', j === cur ? 'true' : 'false'); });
    document.documentElement.style.setProperty('--ui', cur);
    var under = $('hdrUnder'); if (under) under.style.setProperty('--ui', cur);
    var title = w.title || keys[cur];
    hit.setAttribute('aria-label', title + ' 화면으로 들어가기');
    /* 카운터: 숫자가 굴러간다 */
    if (!first && !reduce) {
      var roll = ctNum.parentNode, nx = W.h('span', {}, no);
      roll.appendChild(nx);
      roll.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-1.4em)' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = function () { ctNum.textContent = no; nx.remove(); };
    } else ctNum.textContent = no;
    $('counter').setAttribute('aria-label', (cur + 1) + ' / ' + N + ' ' + title);
    var status = w.status || (w.live === false ? 'PROTOTYPE' : 'LIVE');
    typeLabel(al[0], 'RESIDENT ' + no + ' / ' + pad2(N));
    typeLabel(al[1], status);
    typeLabel(al[2], 'CLICK SCREEN TO ENTER');
    annotM.textContent = no + ' / ' + pad2(N) + ' · ' + status;
    if (!first) { drawLines(); W.sound.blip(); }
  }
  function goTo(i) {
    var n = ((i % N) + N) % N;
    if (W.stage.scrollTo && W.stage.scrollTo(n)) return;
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
  hit.addEventListener('click', function () {
    if (dragged) return;
    enter(keys[cur]);
  });
  $('heroEnter').addEventListener('click', function () { enter(keys[cur]); });

  document.addEventListener('keydown', function (e) {
    if (open || evOpen) return;
    var t = e.target;
    if (t.closest && t.closest('input,textarea,select,[contenteditable]')) return;
    if (e.key === 'ArrowRight' && !e.altKey) { if (inStage()) { e.preventDefault(); goTo(cur + 1); } }
    else if (e.key === 'ArrowLeft' && !e.altKey) { if (inStage()) { e.preventDefault(); goTo(cur - 1); } }
    else if (e.key === 'Enter' && (t === document.body || t === document.documentElement) && inStage()) enter(keys[cur]);
  });
  function inStage() { var r = pin.getBoundingClientRect(); return r.bottom > innerHeight * .4 && r.top < innerHeight * .6; }

  /* 시계 */
  function tick() {
    var d = new Date(), t = W.fmtTime(d.getHours(), d.getMinutes());
    [].forEach.call(document.querySelectorAll('.home .clock'), function (c) { c.textContent = t; });
  }
  tick(); setInterval(tick, 20000);

  /* ---------- 3D 자세 ---------- */
  var mobile = matchMedia('(max-width:767px)');
  var pose = { ry: -18, rx: 3, x: 0 };      /* site-motion.js가 스크럽으로 움직인다 */
  if (!html.classList.contains('pin')) pose.ry = mobile.matches ? -4 : -12;
  var tx = 0, ty = 0, rx = 0, ry = 0, zoom = 0, tz = 0, glare = screen.querySelector('.glare');
  var running = false, stageVisible = true, dirty = true, idle = 0, lastY = 1e9, lastX = 1e9, lastZ = -1, annY = 1e9, annX = 1e9;
  function wake() { idle = 0; if (!running) { running = true; requestAnimationFrame(frame); } }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2;
    if (stageVisible) wake();
  }, { passive: true });
  window.addEventListener('scroll', function () { dirty = true; if (stageVisible) wake(); }, { passive: true });
  window.addEventListener('resize', function () { dirty = true; wake(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      stageVisible = es[es.length - 1].isIntersecting;
      html.classList.toggle('stage-off', !stageVisible);
      if (stageVisible) { dirty = true; wake(); }
    }).observe(pin);
  }
  function frame(t) {
    if ((!stageVisible && tz === zoom) || (open && zoom > .99 && tz === 1)) { running = false; return; }
    var still = reduce || mobile.matches;
    rx += ((still ? 0 : tx) - rx) * .06; ry += ((still ? 0 : ty) - ry) * .06; zoom += (tz - zoom) * (reduce ? 1 : .11);
    if (Math.abs(tz - zoom) < .001) zoom = tz;
    var breath = still ? 0 : Math.sin(t / 2200) * .4;
    var k = 1 - zoom;
    var Y = (mobile.matches ? -4 : pose.ry) * k + rx * 8 * k;
    var X = (mobile.matches ? 2 : pose.rx) * k - ry * 4 * k + breath * k;
    var moved = Math.abs(Y - lastY) > .001 || Math.abs(X - lastX) > .001 || zoom !== lastZ;
    /* 주석선은 지난 프레임 배치를 읽어 놓고 나서 쓴다 (강제 레이아웃 방지) */
    if (dirty || Math.abs(Y - annY) > .05 || Math.abs(X - annX) > .05) { placeAnnot(); annY = Y; annX = X; dirty = false; }
    if (moved) {
      rig.style.transform = 'translateZ(' + (zoom * 260).toFixed(1) + 'px) rotateY(' + Y.toFixed(2) + 'deg) rotateX(' + X.toFixed(2) + 'deg)';
      if (glare) glare.style.transform = 'translateX(' + (Y * -1.2).toFixed(1) + '%)';
      lastY = Y; lastX = X; lastZ = zoom; idle = 0;
    } else if (++idle > 20) { running = false; return; }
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
  function lock(on) {
    if (on) { if (W.lenis) W.lenis.stop(); html.style.overflow = 'hidden'; main.inert = true; html.classList.add('in-world'); }
    else { if (W.lenis) W.lenis.start(); html.style.overflow = ''; main.inert = false; html.classList.remove('in-world'); }
    $('hdr').inert = on; var f = $('about'); if (f) f.inert = on;
  }
  function setName(key) {
    var w = W.worlds[key], i = keys.indexOf(key);
    $('worldName').innerHTML = '<span class="wn-no">' + (w.no || pad2(i + 1)) + ' / ' + pad2(N) + '</span><span class="wn-t">' + (w.name || W.esc(w.title || key)) + '</span>';
    world.className = 'world w-' + key;
    W.curWorld = key;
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
    open = key; busy = true;
    returnFocus = fromEl || document.activeElement;
    if (idx !== cur) go(idx, true);
    setName(key);
    closeInfo(true);
    info.innerHTML = infoHTML(w);
    lock(true);
    html.classList.add('entering');
    if (location.hash !== '#' + key) history.pushState({ k: key, fromSite: true }, '', '#' + key);

    var cover = W.h('div', { class: 'world-cover', html: w.home || '' });
    var bar = world.querySelector('.world-bar');
    var fin = function () {
      mountWorld(key);
      busy = false;
      if (reduce) cover.remove();
      else requestAnimationFrame(function () { requestAnimationFrame(function () {
        cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).onfinish = function () { cover.remove(); };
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
    var cover = W.h('div', { class: 'world-cover', html: W.worlds[key].home || '' });
    world.appendChild(cover);
    var done = function () {
      world.hidden = true; cover.remove(); world.style.clipPath = '';
      open = null; busy = false; W.curWorld = null;
      lock(false);
      tz = 0; wake(); pin.classList.remove('entering'); html.classList.remove('entering');
      var f = returnFocus; returnFocus = null;
      if (f && f.isConnected && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) {} }
    };
    if (!fromPop && location.hash) history.replaceState({}, '', location.pathname + location.search);
    if (reduce) { world.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150 }).onfinish = done; return; }
    var target = (returnFocus && returnFocus !== $('backBtn') && returnFocus.closest && !returnFocus.closest('#stage') && visible(returnFocus.getBoundingClientRect())) ? returnFocus : null;
    tz = target ? tz : 0;
    var r = target ? target.getBoundingClientRect() : screen.getBoundingClientRect();
    if (!target) {
      /* 컴퓨터는 다가온 자세로 두고 그 화면으로 접힌다 */
      tz = 1; zoom = 1;
      rig.style.transform = 'translateZ(260px) rotateY(0deg) rotateX(0deg)';
      r = screen.getBoundingClientRect();
    }
    if (!visible(r)) { world.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).onfinish = done; return; }
    world.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: clipFrom(r) }], { duration: 640, easing: EXPO }).onfinish = function () {
      done();
    };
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
    if (W.lenis) W.lenis.scrollTo(el, { offset: 0, immediate: !!immediate, duration: 1.2 });
    else el.scrollIntoView({ behavior: immediate || reduce ? 'auto' : 'smooth' });
  }

  /* ---------- 공개 ---------- */
  W.stage = {
    goTo: goTo, go: go, enter: enter, exit: exit, evidence: evidence, scrollToEl: scrollToEl,
    pose: pose, scrollTo: null,
    get cur() { return cur; }, get open() { return open; }, get keys() { return keys; }
  };

  /* ---------- 시작 ---------- */
  cur = -1;
  var start = location.hash.slice(1);
  go(Math.max(0, keys.indexOf(start)), true);
  if (W.worlds[start]) {
    try { history.scrollRestoration = 'manual'; } catch (e) {}
    window.scrollTo(0, 0);
    setTimeout(function () { enter(start); }, 300);
  }
})();
