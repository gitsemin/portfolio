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
  var CHIP = function (cls, svg, txt) { return '<span class="tl-chip ' + cls + '" aria-hidden="true"><svg viewBox="0 0 24 24">' + svg + '</svg>' + txt + '</span>'; };
  var DEF_FX = {
    jebi: { key: '구글 캘린더에 넣어 주고', chip: CHIP('ch-cal', '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><circle class="lv" cx="15.5" cy="15" r="1.6"/>', '<b>내일 15:00</b>') },
    nyang: { key: '고양이가 알아채고', chip: CHIP('ch-eye', '<g class="lv"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/></g>', '<b>딴짓 감지</b>') },
    dog: { key: '마이크를 끕니다.', chip: CHIP('ch-mic', '<path d="M9 5a3 3 0 0 1 6 0v5M15 13.5A3 3 0 0 1 9 11V9M5.5 11a6.5 6.5 0 0 0 11 4.7M18.5 11a6.5 6.5 0 0 1-.4 2.2M12 17.5V21M3 3l18 18"/>', '<b id="hkClock">25:00</b>') },
    talk: { key: '자랑하듯 말하면', chip: CHIP('ch-talk', '<path d="M4 6.5h16v9H10l-4.5 3.5v-3.5H4z"/>', '<b>말 <i class="lv">→</i> 문장</b>') }
  };
  list.innerHTML = keys.map(function (k, i) {
    var w = W.worlds[k], nm = W.esc(shortName(w, k));
    /* 한 행 = 번호·이름·한 줄 설명(늘 보임) + 버튼(지금 행만). 딴짓개 설명은 케이스 제목 한 줄(훅 문장을 되풀이하지 않는다) */
    /* v3.7 55-3: 네 설명 같은 형식 = 문장 + 핵심 구절 하나만 주황 + 끝에 그 도구다운 작은 살아 있는 칩 하나(DEF_FX).
       딴짓개 문장·시계는 v3.6 53-1 그대로(시계는 site-hero.js가 모니터 속 타이머를 #hkClock에 받아 적는다) */
    var fx = DEF_FX[k], d = k === 'dog' ? '집중 시간이 되면 봇이 모두의 마이크를 끕니다.' : def(k);
    var dd = W.esc(d);
    if (fx) { var kp = W.esc(fx.key), at = dd.indexOf(kp); if (at >= 0) dd = dd.slice(0, at) + '<span class="sc">' + kp + '</span>' + dd.slice(at + kp.length); }
    dd = '<span class="tl-dt">' + dd + '</span>' + (fx ? ' ' + fx.chip : '');
    return '<li class="tl-row" data-key="' + k + '"><div class="tl-stick">' +
      '<div class="tl-line"><span class="tl-no" aria-hidden="true">' + pad2(i + 1) + '</span>' +
        '<h3 class="tl-name"><span class="tl-out">' + nm + '</span><span class="tl-lit" aria-hidden="true">' + nm + '</span></h3>' + (CHAR[k] || '') + '</div>' +
      '<div class="tl-mini" aria-hidden="true"></div>' +
      '<div class="tl-foot"><div class="tl-fin"><p class="tl-def">' + dd + '</p>' +
        '<div class="tl-acts"><div class="tl-acts-in"><button class="tl-try" type="button">써 보기 <span aria-hidden="true">↗</span></button><a class="tl-more" href="#case-' + k + '">자세히 ↓</a>' +
        (i === 0 ? '<span class="tl-cue" aria-hidden="true">스크롤하면 화면이 바뀝니다 <i>↓</i></span>' : '') + '</div></div></div></div></div>' +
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
    /* 성능: 네 행을 먼저 다 재고, 그다음 한꺼번에 쓴다(행마다 읽기·쓰기를 섞으면 강제 레이아웃) */
    var out = [];
    rows.forEach(function (row) {
      var c = row.querySelector('.tl-char'), line = row.querySelector('.tl-line');
      if (!c) return;
      var cw = c.offsetWidth || 140, m = parseFloat(getComputedStyle(line).paddingRight) || 24;
      out.push([c, Math.max(80, line.clientWidth - cw - m - 40) + 'px']);
    });
    out.forEach(function (o) { o[0].style.setProperty('--cx', o[1]); });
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
      /* 고정 무대: 다른 행을 누르면 그 단계로 스크롤, 지금 행(또는 써 보기)을 누르면 모니터 화면 속으로 들어간다 */
      if (html.classList.contains('duo-on')) {
        var j = rows.indexOf(row);
        if (j !== live && !e.target.closest('.tl-try')) { scrollToStep(j); return; }
        if (W.stage) { if (W.stage.cur !== j) W.stage.go(j, true); W.stage.enter(k); }
        return;
      }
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
  /* 성능: 읽기(readRows)와 쓰기(writeRows)를 나눈다. 행 rect는 안쪽 .tl-name의 transform(--sx)과 무관해서 먼저 다 재도 값이 같다.
     지금 행의 .tl-lit rect만 새 --sx를 따라 움직이므로, 쓰기 전에 잰 값에 --sx 차이를 더한다(.tl-name은 translate3d(--sx)만 받는다) */
  var sxNow = rows.map(function () { return 0; });
  function readRows() {
    var vh = innerHeight, out = [];
    rows.forEach(function (row, i) {
      var r = row.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var c = r.top + r.height / 2 - vh / 2, o = { i: i, c: c, sx: null, lit: null, lr: null };
      if (!reduce && !mobile.matches) o.sx = Math.max(-20, Math.min(160, (i % 2 ? -1 : 1) * c * .25)).toFixed(1);
      if (hot === row) { o.lit = row.querySelector('.tl-lit'); o.lr = o.lit.getBoundingClientRect(); }
      out.push(o);
    });
    return out;
  }
  function writeRows(out) {
    out.forEach(function (o) {
      var row = rows[o.i], dx = 0;
      if (o.sx != null) { var v = parseFloat(o.sx); dx = v - sxNow[o.i]; if (dx) { sxNow[o.i] = v; row.style.setProperty('--sx', o.sx + 'px'); } }
      if (o.c < 0) row.classList.add('seen');
      if (o.lit) { o.lit.style.setProperty('--mx', (mx - (o.lr.left + dx)).toFixed(0) + 'px'); o.lit.style.setProperty('--my', (my - o.lr.top).toFixed(0) + 'px'); }
    });
  }
  function onScroll() { writeRows(readRows()); }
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
    fitChar(rows[i]);
    if (cnt) cnt.firstChild.textContent = pad2(i + 1);
    setWm(i);
    if (W.stage && !W.stage.open && W.stage.cur !== i) W.stage.go(i, false, true);
  }
  /* 캐릭터는 목록과 모니터 사이 거터에 선다. 펼침이 끝난 뒤 글(이름·설명·버튼)과 겹치면 번호 위로 돌린다 (FB33 글 겹침 금지) */
  function hit(a, b) { return a.width && b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }
  function fitChar(row) {
    var c = row && row.querySelector('.tl-char'); if (!c) return;
    var mon = scene && scene.querySelector('.rig');
    if (mon) list.style.setProperty('--gut', Math.max(120, mon.getBoundingClientRect().left - list.getBoundingClientRect().right) + 'px');
    c.classList.remove('flip');
    clearTimeout(row._fit);
    row._fit = setTimeout(function () {
      if (!row.classList.contains('on')) return;
      var parts = [].slice.call(c.querySelectorAll('img,canvas,.say')).map(function (e) { return e.getBoundingClientRect(); });
      var txt = [].slice.call(list.querySelectorAll('.tl-def,.tl-name,.tl-acts')).map(function (e) { return e.getBoundingClientRect(); });
      if (mon) txt.push(mon.getBoundingClientRect());
      c.classList.toggle('flip', parts.some(function (p) { return txt.some(function (t) { return hit(p, t); }); }));
    }, 650);
  }
  window.addEventListener('resize', function () { if (live >= 0) fitChar(rows[live]); });
  /* 고정 무대 진행 (V34 리뷰 4·5): tl-pin을 지나는 비율로 지금 도구를 고른다. 목록과 모니터는 같은 지점에서 같이 떨어진다 */
  var pinBox = document.getElementById('tlPin'), wm = document.getElementById('tlWm'), wmN = wm && wm.querySelector('.tl-wm-n b'), wmT = wm && wm.querySelector('.tl-wm-t');
  var moved = false;
  function pinGeo() {
    var r = pinBox.getBoundingClientRect(), vh = Math.min(Math.max(innerHeight, 640), 1200);
    var top = r.top + (window.scrollY || 0), run = Math.max(1, pinBox.offsetHeight - vh);
    return { top: top, run: run, vh: vh, step: run / keys.length };
  }
  function scrollToStep(j) {
    if (!pinBox) return;
    var g = pinGeo(), y = Math.round(g.top + g.step * (j + .5));
    if (W.lenis) W.lenis.scrollTo(y, { duration: .7 }); else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  function setWm(i) {
    if (!wm || i < 0) return;
    if (wmN) wmN.textContent = pad2(i + 1);
    if (wmT) { var t = shortName(W.worlds[keys[i]], keys[i]); wmT.textContent = t; wmT.style.setProperty('--n', t.length); }
  }
  /* 성능: 레일·지금 단계·무대 끝을 "읽기(read*) → 쓰기(write*)"로 나눴다. 계산식은 그대로 */
  function readRail(i) {
    /* 레일: 지금 행의 눈금까지 차오르고, 다음 눈금 쪽으로 단계 안 진행만큼 더 */
    if (!rows[i]) return null;
    var n = rows.length - 1, r0 = rows[0].offsetTop + 27, rl = rows[n].offsetTop + 27;
    var a0 = rows[i].offsetTop + 27, a1 = rows[i + 1] ? rows[i + 1].offsetTop + 27 : a0;
    return { r0: r0, rl: rl, a0: a0, a1: a1, ch: list.clientHeight };
  }
  function writeRail(g, i, f) {
    if (!g) return;
    list.style.setProperty('--r0', g.r0 + 'px'); list.style.setProperty('--r1', (g.ch - g.rl) + 'px');
    list.style.setProperty('--rail', Math.max(0, g.a0 + (g.a1 - g.a0) * Math.max(0, Math.min(1, f)) - g.r0).toFixed(1) + 'px');
    rows.forEach(function (r, j) { r.classList.toggle('past-on', j < i); });
  }
  function readLive() {
    if (!html.classList.contains('duo-on') || (W.stage && W.stage.open) || !pinBox) return null;
    var g = pinGeo(), y = window.scrollY || 0, p = (y - g.top) / g.run;
    var sr = sec.getBoundingClientRect(), at;
    if (sr.top >= innerHeight * .5 || sr.bottom <= innerHeight * .2) at = -1;
    else at = Math.max(0, Math.min(keys.length - 1, Math.floor(p * keys.length)));
    return { at: at, f: p * keys.length - at, g: at >= 0 ? readRail(at) : null };
  }
  /* 단계가 바뀐 프레임이면 true. 그때만 행 펼침이 바뀌므로 레일 눈금을 원래처럼 쓰고 난 뒤에 다시 잰다(드묾) */
  function writeLive(L) {
    if (!L) return false;
    var at = L.at, ch = at !== live;
    if (at >= 0 && at !== live && live >= 0 && !moved) { moved = true; html.classList.add('tl-moved'); }
    setLive(at);
    if (at >= 0) writeRail(ch ? readRail(at) : L.g, at, L.f);
    return ch;
  }
  function pickLive() { writeLive(readLive()); }
  /* 무대의 끝: 떨어지기 직전 20vh 동안 모니터가 조금 작아지며 옅어진다(transform·opacity만) */
  var duoEl = document.getElementById('duo'), aboutEl = document.getElementById('about'), lastEx = -1, lastExo = -1;
  /* 성능: --ex·--exo를 쓰는 건 .duo-grid .scene 하나뿐이다. 큰 #duo 대신 #scene에 쓰고, 상속하지 않는 변수로 등록해
     모니터 속 자식들의 스타일을 매 프레임 다시 계산하지 않게 한다(값·식은 그대로, var(--ex,0) 기본값도 그대로) */
  var exEl = scene || duoEl;
  if (window.CSS && CSS.registerProperty) ['--ex', '--exo'].forEach(function (n) { try { CSS.registerProperty({ name: n, syntax: '*', inherits: false }); } catch (e) {} });
  function readExit() {
    if (!duoEl || !pinBox) return null;
    if (!html.classList.contains('duo-on') || !pinBox.offsetHeight) return { off: true };
    /* v3.5 5: 모니터는 다음 섹션(About 종이 시트)이 올라올 때 물러난다(scale .9, -40px). 04 캡션이 화면을 떠난 뒤에야 옅어지고, 시트가 덮는다 */
    var vh = innerHeight, ab = aboutEl ? aboutEl.getBoundingClientRect().top : 1e9, cap = rows.length ? rows[rows.length - 1].querySelector('.tl-def') : null;
    var ex = reduce ? 0 : Math.max(0, Math.min(1, (vh - ab) / (vh * .6)));
    var cb = cap ? cap.getBoundingClientRect().bottom : 1e9, exo = reduce ? 0 : Math.max(0, Math.min(1, -cb / 160));
    return { off: false, ex: ex, exo: exo, up: ab < vh - 2, past: sec.getBoundingClientRect().bottom < -80 };
  }
  function writeExit(E) {
    if (!E) return;
    if (E.off) { if (lastEx !== 0) { lastEx = 0; exEl.style.setProperty('--ex', '0'); } return; }
    if (Math.abs(E.ex - lastEx) >= .002 || E.exo !== lastExo) { lastEx = E.ex; lastExo = E.exo; exEl.style.setProperty('--ex', E.ex.toFixed(3)); exEl.style.setProperty('--exo', E.exo.toFixed(3)); }
    duoEl.classList.toggle('sheet-up', E.up);
    duoEl.classList.toggle('past', E.past);
  }
  function exitBeat() { writeExit(readExit()); }
  function stNow() { var L = readLive(), E = readExit(); if (writeLive(L)) E = readExit(); writeExit(E); }
  /* 무대 근처에서만 잰다(V34 리뷰 10). 한 프레임에 한 번.
     성능: 행 키네틱과 무대를 한 번의 W.frame.read(모두 읽기) → W.frame.write(모두 쓰기)로 묶었다 */
  var duoNear = true, stDue = false, tk = false;
  function tick() {
    tk = false;
    var R = readRows(), st = stDue, L = null, E = null;
    stDue = false;
    if (st) { L = readLive(); E = readExit(); }
    W.frame.write(function () {
      writeRows(R);
      if (!st) return;
      if (writeLive(L)) E = readExit();
      writeExit(E);
    });
  }
  if ('IntersectionObserver' in window && duoEl) new IntersectionObserver(function (es) { duoNear = es[0].isIntersecting; if (duoNear) stNow(); }, { rootMargin: '200px 0px' }).observe(duoEl);
  window.addEventListener('scroll', function () { if (duoNear) stDue = true; if (!tk) { tk = true; W.frame.read(tick); } }, { passive: true });
  exitBeat();
  (duoMQ.addEventListener ? duoMQ.addEventListener('change', setDuo) : duoMQ.addListener(setDuo));
  setDuo(); pickLive(); exitBeat();
  window.addEventListener('resize', function () { W.frame.read(function () { var E = readExit(); W.frame.write(function () { writeExit(E); }); }); });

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
    var mc = document.getElementById('tlMCount'); if (mc) mc.innerHTML = '<b>' + pad2(j + 1) + '</b><span>/ ' + pad2(rows.length) + '</span>';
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
