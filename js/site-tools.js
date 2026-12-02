/* TOOLS 무대 (V33 2): 지루한 4줄 목록 대신 화면 폭 가득한 외곽선 이름 넷.
   - 커서 자리만 주황으로 차오른다(W.spot과 같은 기법, 행마다).
   - 행에 올리면 커서 옆에 미니 모니터가 튀어나와 그 도구의 미리보기를 재생하고, 캐릭터가 글자 뒤에서 튀어나온다.
   - 행을 누르면 그 미니 모니터 자리에서 바로 세계로 들어간다(stage.enter의 fromEl).
   - 스크롤하면 홀수 행은 왼쪽, 짝수 행은 오른쪽으로 미끄러진다(pin 없음).
   - 모바일·터치: 행이 세로 카드가 되어 가로로 넘기고, 보이는 카드의 미니 모니터가 재생된다. */
'use strict';
(function () {
  var sec = document.getElementById('tools'), list = document.getElementById('tlRows');
  if (!sec || !list || !W.order) return;
  var html = document.documentElement, reduce = W.reduce;
  var fine = W.fine, mobile = matchMedia('(max-width:767px)');
  var keys = W.order;
  var pad2 = function (n) { return String(n).padStart(2, '0'); };
  function shortName(w, k) { return String(w.title || k).split(' · ')[0]; }
  /* 정의 문장 = 세계 line의 첫 문장. 딴짓개는 마이크 끄기가 먼저(BRIEF 34) */
  var DOG_MIC = '디스코드 음성 채널에서 집중 시간이 되면 봇이 모두의 마이크를 꺼서 다 같이 뽀모도로를 하게 해 줍니다.';
  function firstSentence(t) { var m = String(t || '').match(/^.*?(다|요)\.(?=\s|$)/); return m ? m[0] : String(t || ''); }
  function def(k) { var s = firstSentence(W.worlds[k].line); if (k === 'dog' && s.indexOf('마이크') < 0) s = DOG_MIC; return s; }

  /* ---------- 행 ---------- */
  var CHAR = {
    jebi: '<span class="tl-char c-jebi"><b class="say">짹! 내일 3시 회의 있어요</b></span>',
    nyang: '<span class="tl-char c-nyang"><img src="assets/cat-watch.png" alt="" width="132" height="68" loading="lazy" decoding="async"></span>',
    dog: '<span class="tl-char c-dog"><img src="assets/dog.jpg" alt="" width="256" height="235" loading="lazy" decoding="async"><b class="say">마이크 다 껐어요 · 25:00</b></span>',
    talk: '<span class="tl-char c-talk"><b class="say">우와 이거 뭐야?</b></span>'
  };
  list.innerHTML = keys.map(function (k, i) {
    var w = W.worlds[k], nm = W.esc(shortName(w, k));
    return '<li class="tl-row" data-key="' + k + '">' +
      '<div class="tl-line"><span class="tl-no" aria-hidden="true">' + pad2(i + 1) + '</span>' +
        '<h3 class="tl-name"><span class="tl-out">' + nm + '</span><span class="tl-lit" aria-hidden="true">' + nm + '</span></h3>' + (CHAR[k] || '') + '</div>' +
      '<div class="tl-mini" aria-hidden="true"></div>' +
      '<div class="tl-foot"><div class="tl-fin">' + /* 딴짓개는 케이스 제목 한 줄만(훅 문장을 되풀이하지 않는다) */
        (k === 'dog' && w.case && w.case.headline ? '<p class="tl-kick">' + W.esc(w.case.headline) + '</p>' : '<p class="tl-def">' + W.esc(def(k)) + '</p>') +
        '<div class="tl-acts"><button class="tl-try" type="button">써 보기 <span aria-hidden="true">↗</span></button><a class="tl-more" href="#case-' + k + '">자세히 ↓</a></div></div></div>' +
      '<span class="tl-ghost" aria-hidden="true">' + nm + '</span>' +
      '</li>';
  }).join('');
  var rows = [].slice.call(list.children);
  var dotsBox = document.getElementById('tlDots');
  if (dotsBox) dotsBox.innerHTML = keys.map(function () { return '<i></i>'; }).join('');

  /* ---------- 미니 재생기: 세계의 preview 단계를 그대로 돌린다(무대 모니터와 별개 인스턴스) ---------- */
  function player(host, key, scaleTo) {
    var w = W.worlds[key];
    host.innerHTML = '';
    var sl = W.h('div', { class: 'slide', 'data-key': key, html: w.home || '' });
    host.appendChild(sl);
    var home = sl.querySelector('.home');
    if (scaleTo) { sl.style.width = '360px'; sl.style.height = '225px'; sl.style.transform = 'scale(' + (host.clientWidth / 360).toFixed(4) + ')'; }
    if (!home) return { stop: function () {} };
    home.classList.add('is-active');
    var p = w.preview, i = 0, tm = 0, off = null, dead = false;
    var clock = home.querySelector('.clock'); if (clock) { var d = new Date(); clock.textContent = W.fmtTime(d.getHours(), d.getMinutes()); }
    function show() {
      if (dead) return;
      if (off) { try { off(); } catch (e) {} off = null; }
      home.setAttribute('data-step', String(i));
      if (p && p.enter && !reduce) { try { var r = p.enter(home, i); if (typeof r === 'function') off = r; } catch (e) { console.error(e); } }
      if (!p || !p.steps || reduce) return;
      tm = setTimeout(function () { i = (i + 1) % p.steps.length; show(); }, p.steps[i].dur || 1800);
    }
    if (!p || !p.steps || !p.steps.length) { home.classList.add('pv-still'); return { stop: function () {} }; }
    if (reduce) { home.classList.add('pv-still'); i = p.still != null ? p.still : p.steps.length - 1; show(); }
    else { home.classList.add('pv-playing'); show(); }
    return { stop: function () { dead = true; clearTimeout(tm); if (off) { try { off(); } catch (e) {} } } };
  }

  /* ---------- 캐릭터 ---------- */
  function wakeChar(row) {
    var k = row.getAttribute('data-key');
    if (k === 'nyang' && !row._blink) {
      var im = row.querySelector('.c-nyang img');
      row._blink = setInterval(function () { if (!row.classList.contains('hot')) return; im.src = 'assets/cat-sleep.png'; setTimeout(function () { im.src = 'assets/cat-watch.png'; }, 160); }, 1700);
    }
  }
  /* 캐릭터는 행 오른쪽 끝(써 보기 버튼 위)에서 솟는다: 커서 옆 미니 모니터와 겹치지 않고, 이름이 미끄러져도 가리지 않는다 */
  function placeChars() {
    rows.forEach(function (row) {
      var c = row.querySelector('.tl-char'), line = row.querySelector('.tl-line');
      if (!c) return;
      var cw = c.offsetWidth || 140, m = parseFloat(getComputedStyle(line).paddingRight) || 24;
      c.style.setProperty('--cx', Math.max(80, line.clientWidth - cw - m - 40) + 'px');
    });
  }

  /* ---------- 데스크톱: 스포트라이트 + 미니 모니터 ---------- */
  var peek = document.getElementById('toolPeek'), pScr = peek && peek.querySelector('.tp-scr'), pName = peek && peek.querySelector('.tp-name');
  var hot = null, pl = null, mx = 0, my = 0, px = -999, py = -999, pv = 0, prot = 0, loop = false;
  function follow() {
    var W0 = 372, H0 = 225 + 44;
    var tx = mx + 28, ty = my + 28;
    if (tx + W0 > innerWidth - 12) tx = mx - 28 - W0;
    if (ty + H0 > innerHeight - 12) ty = my - 28 - H0;
    var nx = px + (tx - px) * .14, ny = py + (ty - py) * .14;
    pv = nx - px; px = nx; py = ny;
    prot += (Math.max(-10, Math.min(10, pv * .4)) - prot) * .2;
    peek.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0) rotate(' + prot.toFixed(2) + 'deg)';
    if (hot || Math.abs(tx - px) + Math.abs(ty - py) > .5) requestAnimationFrame(follow); else loop = false;
  }
  function setHot(row, e) {
    if (duoMQ.matches && row) return;
    if (hot === row) return;
    if (hot) hot.classList.remove('hot');
    hot = row;
    if (!row) { if (peek) peek.classList.remove('on'); if (pl) { pl.stop(); pl = null; } return; }
    row.classList.add('hot'); wakeChar(row);
    if (!peek) return;
    var k = row.getAttribute('data-key');
    if (pl) pl.stop();
    pl = player(pScr, k);
    pName.textContent = shortName(W.worlds[k], k) + ' · 누르면 들어가기';
    if (!peek.classList.contains('on')) { px = e.clientX + 28; py = e.clientY + 28; }
    peek.classList.add('on');
    if (!loop) { loop = true; requestAnimationFrame(follow); }
  }
  rows.forEach(function (row, i) {
    var lit = row.querySelector('.tl-lit');
    row.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || mobile.matches) return;
      mx = e.clientX; my = e.clientY;
      var r = lit.getBoundingClientRect();
      lit.style.setProperty('--mx', (mx - r.left).toFixed(0) + 'px'); lit.style.setProperty('--my', (my - r.top).toFixed(0) + 'px');
      setHot(row, e);
      if (!loop && hot) { loop = true; requestAnimationFrame(follow); }
    });
    row.addEventListener('pointerleave', function (e) {
      lit.style.setProperty('--mx', '-999px');
      var to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.tl-row');
      if (!to) setHot(null);
    });
    row.addEventListener('click', function (e) {
      if (e.target.closest('.tl-more')) return;
      var k = row.getAttribute('data-key'), from = null;
      /* 고정 무대: 오른쪽 모니터 화면 속으로 카메라가 들어간다 */
      if (html.classList.contains('duo-on')) { if (W.stage) { if (W.stage.cur !== rows.indexOf(row)) W.stage.go(rows.indexOf(row), true); W.stage.enter(k); } return; }
      if (peek && peek.classList.contains('on') && hot === row) from = pScr;
      else if (mobile.matches) from = row.querySelector('.tl-mini');
      if (W.stage) W.stage.enter(k, from || row.querySelector('.tl-try'), row.querySelector('.tl-try'));
      setHot(null);
    });
    row.addEventListener('focusin', function () { if (!mobile.matches) { row.classList.add('hot'); wakeChar(row); } });
    row.addEventListener('focusout', function () { if (hot !== row) row.classList.remove('hot'); });
  });
  /* 세계에서 돌아오면 미니 모니터는 꺼진 채로 */
  new MutationObserver(function () { if (html.classList.contains('in-world')) setHot(null); }).observe(html, { attributes: true, attributeFilter: ['class'] });

  /* ---------- 스크롤 키네틱: 행이 좌우로 미끄러지고, 가운데를 지난 번호가 켜진다 ---------- */
  var cmd = document.getElementById('tlCmd'), cmdX = 0, cmdT = 0, cmdLoop = false;
  function onScroll() {
    var vh = innerHeight;
    rows.forEach(function (row, i) {
      var r = row.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var c = r.top + r.height / 2 - vh / 2;
      if (!reduce && !mobile.matches) row.style.setProperty('--sx', Math.max(-20, Math.min(160, (i % 2 ? -1 : 1) * c * .25)).toFixed(1) + 'px');
      if (c < 0) row.classList.add('seen');
      if (hot === row) { var lit = row.querySelector('.tl-lit'), lr = lit.getBoundingClientRect(); lit.style.setProperty('--mx', (mx - lr.left).toFixed(0) + 'px'); lit.style.setProperty('--my', (my - lr.top).toFixed(0) + 'px'); }
    });
  }
  var tk = false;
  window.addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(function () { tk = false; onScroll(); }); } }, { passive: true });
  window.addEventListener('resize', function () { placeChars(); onScroll(); });
  if (document.fonts) document.fonts.ready.then(function () { placeChars(); onScroll(); });
  placeChars(); onScroll();

  /* ⌘ 키: 히어로에서 굴러 떨어진 그 키가 이 무대 바닥에 서 있다가, 커서가 다가오면 굴러 피한다 */
  if (cmd && fine && !reduce) {
    var cmdStep = function () {
      cmdX += (cmdT - cmdX) * .1;
      cmd.style.transform = 'translate3d(' + cmdX.toFixed(1) + 'px,0,0) rotate(' + (cmdX / (cmd.offsetWidth / 2) * 57.3).toFixed(1) + 'deg)';
      if (Math.abs(cmdT - cmdX) > .3) requestAnimationFrame(cmdStep); else cmdLoop = false;
    };
    sec.addEventListener('pointermove', function (e) {
      var r = cmd.getBoundingClientRect(), cx = r.left + r.width / 2 - cmdX, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy;
      cmdT = Math.hypot(dx, dy) < 220 ? (dx > 0 ? -60 : 60) * (1 - Math.hypot(dx, dy) / 220) * 1.6 : 0;
      cmdT = Math.max(-60, Math.min(60, cmdT));
      if (!cmdLoop) { cmdLoop = true; requestAnimationFrame(cmdStep); }
    });
  }

  /* ---------- 고정 모니터 무대 (BRIEF 36·44): 넓은 화면에서 모니터를 오른쪽 고정 칸으로 옮긴다 ---------- */
  var duoMQ = matchMedia('(min-width:900px)');
  var scene = document.getElementById('scene'), grid = document.getElementById('duoGrid'), pinEl = document.getElementById('stagePin');
  var footEl = pinEl && pinEl.querySelector('.hero-foot');
  var live = -1, cnt = document.getElementById('tlCount');
  function setDuo() {
    var on = duoMQ.matches && !!grid && !!scene;
    if (on && scene.parentNode !== grid) grid.appendChild(scene);
    else if (!on && pinEl && scene && scene.parentNode !== pinEl) pinEl.insertBefore(scene, footEl);
    html.classList.toggle('duo-on', on);
    if (!on) { rows.forEach(function (r) { r.classList.remove('on'); }); setLive(-1); }
    if (W.stage && W.stage.wake) W.stage.wake();
    window.dispatchEvent(new Event('resize'));
  }
  function setLive(i) {
    if (i === live) return;
    live = i;
    html.classList.toggle('tl-live', i >= 0);
    if (W.preview && W.preview.hold) W.preview.hold(i >= 0);
    rows.forEach(function (r, j) { r.classList.toggle('on', j === i); });
    if (i < 0) return;
    wakeChar(rows[i]);
    if (cnt) cnt.firstChild.textContent = pad2(i + 1);
    if (W.stage && !W.stage.open && W.stage.cur !== i) W.stage.go(i, false, true);
  }
  /* 화면 가운데를 지나는 행이 지금 도구 */
  function pickLive() {
    if (!html.classList.contains('duo-on') || (W.stage && W.stage.open)) return;
    var mid = innerHeight * .5, at = -1;
    rows.forEach(function (r, j) { var b = r.getBoundingClientRect(); if (b.top <= mid && b.bottom > mid) at = j; });
    var sr = sec.getBoundingClientRect();
    if (at < 0 && sr.top < mid && sr.bottom > mid) at = rows[0].getBoundingClientRect().top > mid ? 0 : live;   /* 머리말에서는 첫 도구 */
    if (sr.top >= mid || sr.bottom <= mid) at = -1;
    setLive(at);
  }
  /* 무대의 끝(04번을 지난 뒤): --ex 0..1로 모니터가 작아지며 물러나고 배경 이름이 꺼진다. 반구는 왼쪽에서 굴러 들어와 경계에 선다 */
  var duoEl = document.getElementById('duo'), cmdImg = cmd && cmd.querySelector('img'), lastEx = -1;
  function exitBeat() {
    var last = rows[rows.length - 1]; if (!last || !duoEl) return;
    var b = last.getBoundingClientRect(), ex = reduce ? 0 : Math.max(0, Math.min(1, (innerHeight * .5 - (b.top + b.height / 2)) / (innerHeight * .3)));
    if (Math.abs(ex - lastEx) >= .002) { lastEx = ex; duoEl.style.setProperty('--ex', ex.toFixed(3)); }
    /* 무대를 다 지나면 고정 모니터·오브제를 숨긴다: 소개 섹션 위로 새지 않게 */
    duoEl.classList.toggle('past', sec.getBoundingClientRect().bottom < innerHeight * .35);
    if (cmdImg && !reduce) {
      var sr = sec.getBoundingClientRect(), rl = Math.max(0, Math.min(1, (innerHeight - sr.bottom + 120) / (innerHeight * .55)));
      var dx = (1 - rl) * -Math.min(560, innerWidth * .4), w = cmdImg.offsetWidth || 100;
      cmdImg.style.transform = rl >= 1 ? '' : 'translate3d(' + dx.toFixed(1) + 'px,0,0) rotate(' + (dx / (w / 2) * 57.3).toFixed(1) + 'deg)';
    }
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(pickLive); requestAnimationFrame(exitBeat); }, { passive: true });
  exitBeat();
  (duoMQ.addEventListener ? duoMQ.addEventListener('change', setDuo) : duoMQ.addListener(setDuo));
  setDuo(); pickLive();

  /* ---------- 모바일: 가로 카드, 보이는 카드만 재생 ---------- */
  var mini = null, miniRow = null;
  function playMini(row) {
    if (miniRow === row) return;
    if (mini) mini.stop();
    miniRow = row;
    var host = row.querySelector('.tl-mini');
    mini = player(host, row.getAttribute('data-key'), true);
    var j = rows.indexOf(row);
    if (dotsBox) [].forEach.call(dotsBox.children, function (d, k) { d.classList.toggle('on', k === j); });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (!mobile.matches) return;
      es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio > .6) playMini(e.target); });
    }, { root: list, threshold: [.6, .9] });
    rows.forEach(function (r) { io.observe(r); });
    /* 섹션이 화면 밖이면 멈춘다 */
    new IntersectionObserver(function (es) {
      if (!mobile.matches) return;
      if (!es[0].isIntersecting) { if (mini) mini.stop(); mini = null; miniRow = null; }
      else if (!miniRow) {
        var best = rows[0], lr = list.getBoundingClientRect();
        rows.forEach(function (r) { var b = r.getBoundingClientRect(); if (Math.abs(b.left + b.width / 2 - (lr.left + lr.width / 2)) < Math.abs(best.getBoundingClientRect().left + best.offsetWidth / 2 - (lr.left + lr.width / 2))) best = r; });
        playMini(best);
      }
    }).observe(sec);
  }
})();
