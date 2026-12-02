/* 히어로 장식 (v3.2, BRIEF 29): 디자인 툴 주석, 배경 격자선, 바코드, 티커 속도, 코드로 그린 형상(시차·끌어 던지기),
   그리고 섹션 꾸밈 두 가지(일하는 방식 타임라인 진행, G 키 격자).
   주석: 첫 화면에서 "직접" 단어에 선택 상자 + 핸들, 위에 치수선, 오른쪽에 높이, "Semin" 커서는 상자 오른쪽 아래 모서리 밖에 앉는다.
   제목 위에서 마우스를 움직이면 선택 상자가 그 단어로 옮겨 가고 커서가 따라간다(글자를 덮지 않게 상자 밖 모서리). */
'use strict';
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var html = document.documentElement;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var pin = $('stagePin'), hero = $('hero'), wrap = $('h1Wrap'), h1 = $('heroTitle'), ov = $('dtOv');
  if (!pin || !wrap || !h1 || !ov) return;
  var sel = $('dtSel'), selL = $('dtSelL'), cur = $('dtCur'), dtM = $('dtM');

  /* ---------- 단어 상자: 텍스트 노드를 Range로 재서 h1Wrap 기준 좌표로 ---------- */
  var words = [];
  function measure() {
    words = [];
    var wr = wrap.getBoundingClientRect();
    var tw = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) {
      var re = /\S+/g, m;
      while ((m = re.exec(n.nodeValue))) {
        var r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        var b = r.getBoundingClientRect();
        if (!b.width) continue;
        /* 글자 상자보다 살짝 넉넉하게 */
        words.push({ t: m[0].replace(/[.]$/, ''), x: b.left - wr.left - 4, y: b.top - wr.top + b.height * .08, w: b.width + 8, h: b.height * .86 });
      }
    }
    var hh = $('dtH'); if (hh) hh.textContent = '높이 ' + Math.round(h1.getBoundingClientRect().height) + 'px';
    var dl = $('dtLead'), lead = document.querySelector('.hero-lead');
    if (dl && lead) dl.textContent = '본문 · ' + Math.round(parseFloat(getComputedStyle(lead).fontSize)) + 'px';
  }
  var home = null;
  function place(wd) {
    if (!wd) return;
    sel.style.width = wd.w + 'px'; sel.style.height = wd.h + 'px';
    sel.style.setProperty('--sx', wd.x + 'px'); sel.style.setProperty('--sy', wd.y + 'px');
    selL.textContent = '선택 · ' + wd.t;
    /* 라벨은 한 번에 하나, 늘 제목 상자 위(치수선 자리)에: 쉴 때는 H1 정보, 단어에 올리면 그 단어 */
    if (dtM) dtM.textContent = wd === home ? '제목 · Pretendard 820' : '단어 · ' + wd.t;
    /* 커서 라벨은 글자를 덮지 않게: 윗줄 단어면 상자 위, 아랫줄이면 상자 아래 */
    var top = wd.y < h1.offsetHeight / 3;
    ov.style.setProperty('--cx', (wd.x + wd.w + 2) + 'px');
    ov.style.setProperty('--cy', (top ? wd.y - 40 : wd.y + wd.h + 2) + 'px');
  }
  function settle() {
    measure();
    home = words.filter(function (w) { return w.t === '직접'; })[0] || words[0];
    place(home);
  }
  var shown = false;
  function show() {
    if (shown) return; shown = true;
    settle();
    requestAnimationFrame(function () { ov.classList.add('in'); hero.classList.add('ov-in'); });
  }
  document.addEventListener('hero:words', function () { setTimeout(show, 150); });
  /* 모션 스크립트가 늦거나 없어도 2.4초 뒤에는 보인다 */
  setTimeout(show, 2400);
  var rT = 0;
  window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { if (shown) settle(); grid(); }, 120); });
  if (document.fonts) document.fonts.ready.then(function () { if (shown) settle(); grid(); });

  if (fine) {
    var back = 0, lastW = null;
    wrap.addEventListener('pointermove', function (e) {
      if (!shown) return;
      var wr = wrap.getBoundingClientRect(), x = e.clientX - wr.left, y = e.clientY - wr.top;
      var hit = null;
      for (var i = 0; i < words.length; i++) { var w = words[i]; if (x >= w.x && x <= w.x + w.w && y >= w.y - 6 && y <= w.y + w.h + 6) { hit = w; break; } }
      if (hit && hit !== lastW) { lastW = hit; ov.classList.add('live'); hero.classList.toggle('ov-far', hit !== home); place(hit); }
      clearTimeout(back);
    });
    wrap.addEventListener('pointerleave', function () {
      clearTimeout(back);
      back = setTimeout(function () { lastW = null; hero.classList.remove('ov-far'); place(home); }, 900);
    });
  }

  /* ---------- 배경 격자선: 여백 두 줄 + 모니터 칸 시작 + 가로 한 줄 ---------- */
  var gEl = $('heroGrid');
  function grid() {
    if (!gEl) return;
    var pr = pin.getBoundingClientRect(), cs = getComputedStyle(pin);
    var pl = parseFloat(cs.paddingLeft), prr = parseFloat(cs.paddingRight), W = pr.width, H = pr.height;
    var cw = W - pl - prr, col = innerWidth >= 768 ? pl + cw * 6 / 12 + 4 : -10;
    var k = document.querySelector('.kicker'), ky = k ? k.getBoundingClientRect().bottom - pr.top + 10 : -10;
    var xs = [pl - .5, col, W - prr + .5];
    gEl.innerHTML = xs.map(function (x) { return '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + H + '"/>'; }).join('') +
      '<line x1="0" y1="' + ky + '" x2="' + W + '" y2="' + ky + '"/>';
  }
  grid();

  /* ---------- 바코드: 이름 글자로 막대 폭을 정한다(늘 같은 모양) ---------- */
  var bc = $('barcode');
  if (bc) {
    var s = '*HONGSEMIN*', x = 0, out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      for (var j = 0; j < 5; j++) { var bw = ((c >> j) & 1) ? 3 : 1, gap = ((c >> (j + 1)) & 1) ? 2 : 1; out += '<rect x="' + x + '" y="0" width="' + bw + '" height="28"/>'; x += bw + gap; }
      x += 2;
    }
    bc.setAttribute('width', x); bc.setAttribute('viewBox', '0 0 ' + x + ' 28'); bc.innerHTML = out;
  }

  /* ---------- 티커 40px/s ---------- */
  var track = document.querySelector('.ticker-track');
  if (track) { var setT = function () { track.style.setProperty('--tick-d', (track.scrollWidth / 2 / 40).toFixed(1) + 's'); }; setT(); if (document.fonts) document.fonts.ready.then(setT); }

  /* ---------- 형상: 커서 시차 + 끌어서 던지기 ---------- */
  var box = $('shapes');
  if (box) {
    var G = [].slice.call(box.querySelectorAll('.g')).map(function (el) { return { el: el, d: parseFloat(el.getAttribute('data-depth')) || .5, ox: 0, oy: 0, vx: 0, vy: 0, rot: 0, px: 0, py: 0 }; });
    requestAnimationFrame(function () { box.classList.add('ready'); });
    var mx = 0, my = 0, drag = null, running = false, visible = true;
    var wake = function () { if (!running && visible) { running = true; requestAnimationFrame(step); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; wake(); }).observe(pin);
    if (fine && !W.reduce) window.addEventListener('pointermove', function (e) {
      mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
      if (drag) { var g = drag.g, nx = e.clientX - drag.sx, ny = e.clientY - drag.sy; g.vx = nx - g.ox; g.vy = ny - g.oy; g.ox = nx; g.oy = ny; }
      wake();
    }, { passive: true });
    G.forEach(function (g) {
      g.el.addEventListener('pointerdown', function (e) {
        if (e.button !== 0 || W.reduce) return;
        e.preventDefault();
        drag = { g: g, sx: e.clientX - g.ox, sy: e.clientY - g.oy };
        g.el.classList.add('drag'); try { g.el.setPointerCapture(e.pointerId); } catch (er) {}
        if (!fine) g.el.addEventListener('pointermove', touchMove);
        wake();
      });
      var touchMove = function (e) { if (!drag || drag.g !== g) return; var nx = e.clientX - drag.sx, ny = e.clientY - drag.sy; g.vx = nx - g.ox; g.vy = ny - g.oy; g.ox = nx; g.oy = ny; wake(); };
      var up = function () { if (!drag || drag.g !== g) return; g.el.classList.remove('drag'); g.el.removeEventListener('pointermove', touchMove); drag = null; wake(); };
      g.el.addEventListener('pointerup', up); g.el.addEventListener('pointercancel', up);
    });
    function step() {
      var busy = false, pr = pin.getBoundingClientRect();
      G.forEach(function (g) {
        if (!drag || drag.g !== g) {
          g.ox += g.vx; g.oy += g.vy; g.vx *= .93; g.vy *= .93;
          /* 무대 밖으로 날아가지 않게 */
          var r = g.el.getBoundingClientRect();
          if (r.left < pr.left && g.vx < 0 || r.right > pr.right && g.vx > 0) g.vx *= -.6;
          if (r.top < pr.top + 60 && g.vy < 0 || r.bottom > pr.bottom && g.vy > 0) g.vy *= -.6;
          if (Math.abs(g.vx) + Math.abs(g.vy) > .05) busy = true;
        } else busy = true;
        var tx = -mx * 40 * g.d, ty = -my * 30 * g.d;
        g.px += (tx - g.px) * .08; g.py += (ty - g.py) * .08;
        if (Math.abs(tx - g.px) + Math.abs(ty - g.py) > .05) busy = true;
        g.rot += ((g.vx * 1.2) - g.rot) * .15;
        g.el.style.transform = 'translate(' + (g.ox + g.px).toFixed(1) + 'px,' + (g.oy + g.py).toFixed(1) + 'px) rotate(' + g.rot.toFixed(1) + 'deg)';
      });
      if (busy && visible) requestAnimationFrame(step); else running = false;
    }
    wake();
  }

  /* ---------- 소개: 로고 옆 'Semin' 커서 이름표가 소개 구역 안에서 포인터를 늦게 따라온다 ---------- */
  var abCur = $('abCur'), abMark = $('abMark'), about = $('about');
  if (abCur && abMark && about && fine && !W.reduce) {
    var ax = 150, ay = 96, atx = 150, aty = 96, aRun = false;
    var aStep = function () {
      ax += (atx - ax) * .12; ay += (aty - ay) * .12;
      abCur.style.transform = 'translate(' + ax.toFixed(1) + 'px,' + ay.toFixed(1) + 'px)';
      if (Math.abs(atx - ax) + Math.abs(aty - ay) > .3) requestAnimationFrame(aStep); else aRun = false;
    };
    about.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = abMark.getBoundingClientRect();
      /* 로고 상자 둘레 안에서만(본문 글을 덮지 않게) */
      atx = Math.max(-10, Math.min(r.width - 90, e.clientX - r.left + 14));
      aty = Math.max(-30, Math.min(r.height - 10, e.clientY - r.top + 10));
      if (!aRun) { aRun = true; requestAnimationFrame(aStep); }
    });
    about.addEventListener('pointerleave', function () { atx = 150; aty = 96; if (!aRun) { aRun = true; requestAnimationFrame(aStep); } });
  }

  /* ---------- 창업: sharefolio 브라우저 목업도 케이스 목업과 같이 기운다 ---------- */
  var fdB = document.querySelector('.fd-browser');
  if (fdB && W.tilt) W.tilt(fdB, fdB, { max: 5 });

  /* ---------- 일하는 방식: 지나간 단계에 점이 켜지고 선이 차오른다 ---------- */
  var steps = [].slice.call(document.querySelectorAll('.m-step')), mLine = $('mLine'), mBox = $('mSteps');
  if (steps.length && mBox) {
    var onSc = function () {
      var mid = innerHeight * .5;   /* 선이 화면 가운데를 지나면 점이 주황으로 찬다. 아직 안 지난 마지막 점은 '진행 중' */
      steps.forEach(function (s) { s.classList.toggle('on', s.getBoundingClientRect().top < mid); });
      if (mLine) { var r = mBox.getBoundingClientRect(); mLine.style.setProperty('--p', Math.max(0, Math.min(1, (mid - r.top) / r.height)).toFixed(3)); }
    };
    window.addEventListener('scroll', onSc, { passive: true }); onSc();
  }

  /* ---------- G 키: 12열 격자 보기 ---------- */
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'g' || e.key === 'G') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || '')) && !e.target.isContentEditable && !html.classList.contains('in-world')) document.body.classList.toggle('show-grid');
  });
})();
