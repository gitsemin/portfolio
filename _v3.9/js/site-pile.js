/* 스케치 더미 (BRIEF 30): 책상 위에 쏟아 둔 종이를 손으로 뒤지는 느낌.
   데스크톱(마우스): 커서로 휘저으면 종이가 밀리고 돌아간다(관성). 끌어서 옮기거나 던진다. 누르면 맨 위로 올라와 커지고,
   두 번 누르거나 "크게 보기"로 라이트박스(site-design.js의 W.design.open). "섞기"는 다시 흩뿌린다.
   터치·좁은 화면: 카드 더미. 옆으로 밀면 맨 위 장이 날아가 맨 아래로 들어가고, 누르면 크게 본다.
   마크업은 site-design.js가 그린다(#skPile .sk-p[data-sk]). */
'use strict';
(function () {
  var pile = document.getElementById('skPile');
  if (!pile || !window.SKETCHES) return;
  var SK = window.SKETCHES;
  var shuffleBtn = document.getElementById('skShuffle'), openBtn = document.getElementById('skOpen'), countEl = document.getElementById('skCount');
  var reduce = W.reduce, hint = document.getElementById('skHint');
  /* 종이는 더미가 800px 앞에 왔을 때 처음 만든다(V34 리뷰 10). 이미지는 lazy + async 디코드 */
  var els = [], P = [], built = false;
  function build() {
    if (built) return; built = true;
    var hint0 = document.getElementById('skHint'), frag = document.createDocumentFragment();
    SK.forEach(function (s, i) {
      frag.appendChild(W.h('button', { class: 'sk-p', type: 'button', 'data-sk': String(i), 'aria-label': s.title || '', html:
        '<img src="' + W.esc(s.thumb || s.src) + '" alt="' + W.esc(s.title || '') + '" width="' + s.w + '" height="' + s.h + '" loading="lazy" decoding="async" draggable="false">' }));
    });
    pile.insertBefore(frag, hint0 || pile.firstChild);
    els = [].slice.call(pile.querySelectorAll('.sk-p'));
    P = els.map(function (el, i) {
      var s = SK[i] || { w: 4, h: 3 };
      return { el: el, i: i, ar: s.h / s.w, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, s: 1, ts: 1, z: i, gx: null, gy: null, gr: null, hov: false };
    });
  }
  var deckMQ = matchMedia('(max-width:767px), (hover:none), (pointer:coarse)');
  var deck = deckMQ.matches;
  pile.classList.toggle('deck', deck);
  pile.parentNode.querySelector('.sk-head') && pile.parentNode.querySelector('.sk-head').classList.toggle('deck', deck);

  /* 고정 씨앗 난수(처음 배치는 늘 같다) → 섞기부터는 진짜 난수 */
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function gauss() { return (rnd() + rnd() + rnd() - 1.5) / 1.5; }

  var cw = 0, ch = 0, pw = 0, zTop = 0, picked = null, running = false, visible = false;
  /* 더미 구역 (V34 리뷰 1): 제목·설명·안내 알약 아래, 본문 칸 안. 쉬는 자리도, 던진 자리도 이 안으로 */
  var Z = { x0: 0, x1: 0, y0: 0, y1: 0 };
  function size() {
    cw = pile.clientWidth; ch = pile.clientHeight;
    pw = deck ? Math.min(cw * .78, 340) : Math.max(130, Math.min(210, cw / 6.6));
    P.forEach(function (p) { p.w = pw; p.h = pw * p.ar; p.el.style.width = pw + 'px'; });
    var pr = pile.getBoundingClientRect(), head = pile.parentNode.querySelector('.sk-head'), hb = head ? head.getBoundingClientRect().bottom - pr.top + 24 : 0;
    var hn = 0;   /* v3.7 58-4: 흩뿌린 더미에는 안내 알약이 없다 */
    var mx = parseFloat(getComputedStyle(pile).marginLeft) || 0;
    Z = { x0: Math.max(0, -mx), x1: cw - Math.max(0, -mx), y0: Math.max(hb, hn, 0), y1: ch - 8 };
  }
  function bounds(p) {
    /* 기울어진 종이의 실제 가로·세로 반폭 */
    var a = Math.abs(p.r) * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), w = p.w * p.s, h = p.h * p.s;
    var hw = (w * c + h * sn) / 2, hh = (w * sn + h * c) / 2;
    return { x0: Z.x0 + hw, x1: Math.max(Z.x0 + hw, Z.x1 - hw), y0: Z.y0 + hh, y1: Math.max(Z.y0 + hh, Z.y1 - hh) };
  }

  /* ---------- 흩뿌리기 ---------- */
  /* 잘 그린 장의 자리(타원 반폭 비율 x, y, 기울기). 1번이 맨 위 가운데, 나머지는 그 둘레에 조금씩 겹쳐 */
  var SLOT = [[.02, .04, -3], [-.6, -.28, -7], [.6, -.32, 6], [-.42, .55, 4], [.5, .55, -5], [-.98, .18, 9], [.98, .12, -8], [.04, -.66, 2]];
  function rk(p) { var t = (SK[p.i] || {}).top; return t ? 100 - t : 0; }
  function scatter(toss) {
    var order = P.slice();
    if (toss) order.sort(function () { return rnd() - .5; });
    /* v3.7 58-5: 처음 쏟을 때는 잘 그린 장(SKETCHES[i].top)이 마지막에 떨어져 맨 위·가운데 앞에 온다 */
    else order.sort(function (a, b) { return rk(a) - rk(b) || a.i - b.i; });
    /* 적당히 뭉친 더미 (V34 A-48): 가운데로 모이고 가장자리로 갈수록 성기다. 2D 가우시안(σx = 폭 18%, σy = 높이 16%).
       가운데 장들은 60%까지 겹쳐도 되고, 바깥 장은 덜 겹치게 다시 뽑는다(최대 12번) */
    var placed = [];
    order.forEach(function (p, k) {
      p.z = k; p.ts = 1; p.hov = false;
      /* 한 점을 중심으로 한 타원(약 40vw x 30vh) 안에 쏟는다 (V34 리뷰 1) */
      var b0 = bounds(p), ccx = (Z.x0 + Z.x1) / 2, ccy = (Z.y0 + Z.y1) / 2;   /* v3.7 58-4: 안내 알약이 없어져 구역 한가운데에 쏟는다 */
      /* v3.7 58-4: 처음 쏟을 때 조금 더 흩어지게(타원 40vw x 30vh → 54vw x 40vh). 여전히 하나의 더미 */
      var ea = Math.max(20, Math.min(innerWidth * .27, (b0.x1 - b0.x0) / 2)), eb = Math.max(14, Math.min(innerHeight * .2, (b0.y1 - b0.y0) / 2));
      var gx = ccx, gy = ccy, ed = 0, slot = !toss && SLOT[(SK[p.i] || {}).top - 1];
      if (slot) { gx = ccx + slot[0] * ea; gy = ccy + slot[1] * eb; ed = 0; }
      else for (var tries = 0; tries < 12; tries++) {
        var u = Math.max(1e-6, rnd()), v = rnd(), mag = Math.min(1.9, Math.sqrt(-2 * Math.log(u))) / 1.9;
        gx = ccx + mag * Math.cos(2 * Math.PI * v) * ea;
        gy = ccy + mag * Math.sin(2 * Math.PI * v) * eb;
        ed = mag;
        var lim = .6 + .3 * (1 - ed);   /* 가운데 겹침 허용 크게 */
        var bad = placed.some(function (q) {
          var ox = Math.max(0, Math.min(gx + p.w / 2, q.x + q.w / 2) - Math.max(gx - p.w / 2, q.x - q.w / 2));
          var oy = Math.max(0, Math.min(gy + p.h / 2, q.y + q.h / 2) - Math.max(gy - p.h / 2, q.y - q.h / 2));
          return ox * oy > lim * Math.min(p.w * p.h, q.w * q.h);
        });
        if (!bad) break;
      }
      placed.push({ x: gx, y: gy, w: p.w, h: p.h });
      var gr = slot ? slot[2] : (rnd() * 2 - 1) * (5 + 9 * ed);   /* 살짝만 기운다: 가장자리 장일수록 조금 더(±14°) */
      if (toss && !reduce) { p.gx = gx; p.gy = gy; p.gr = gr; p.vx += gauss() * 18; p.vy -= 10 + rnd() * 12; p.vr += gauss() * 14; p.delay = k * 1.2; }
      else { p.x = gx; p.y = gy; p.r = gr; p.gx = p.gy = p.gr = null; }
      p.hx = gx; p.hy = gy; p.hr = gr; p.tx = p.ty = 0;
    });
    zTop = P.length; unpick();
  }
  function stack() {
    /* 카드 더미: 맨 위가 가운데, 아래로 갈수록 살짝 어긋난다 */
    P.forEach(function (p) {
      var depth = P.length - 1 - p.z;
      p.gx = cw / 2 + (depth < 4 ? depth * 3 : 9) * (p.i % 2 ? 1 : -1);
      p.gy = ch / 2 - 10 + Math.min(depth, 4) * 4;
      p.gr = depth === 0 ? 0 : ((p.i * 37) % 11 - 5) * .9;
      p.ts = 1;
      if (reduce) { p.x = p.gx; p.y = p.gy; p.r = p.gr; }
    });
    /* v3.5 14: 넘기기 더미에서는 안내 알약이 종이 위(더미 상자 안 왼쪽 아래)에 앉는다 */
    if (hint) {
      if (!deck) { hint.style.left = hint.style.top = ''; hint.classList.remove('on-paper'); return; }
      var t = topCard(); if (!t) return;
      hint.classList.add('on-paper');
      hint.style.left = Math.round(t.gx - t.w / 2 + 12) + 'px';
      hint.style.top = Math.round(t.gy + t.h / 2 - 12 - (hint.offsetHeight || 34)) + 'px';
    }
  }

  /* ---------- 그리기 ---------- */
  function draw(p) {
    /* 바람에 들리는 종이: 움직이는 동안 rotateX/Y로 기운다 */
    var tl = (p.tx || p.ty) && !deck ? ' perspective(900px) rotateX(' + (p.tx || 0).toFixed(2) + 'deg) rotateY(' + (p.ty || 0).toFixed(2) + 'deg)' : '';
    p.el.style.transform = 'translate(' + (p.x - p.w / 2).toFixed(1) + 'px,' + (p.y - p.h / 2).toFixed(1) + 'px)' + tl + ' rotate(' + p.r.toFixed(2) + 'deg) scale(' + p.s.toFixed(3) + ')';
    p.el.style.zIndex = p === picked ? 9999 : p.z + 1;
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(step); } }
  function step() {
    var busy = false;
    P.forEach(function (p) {
      if (p.delay > 0) { p.delay--; busy = true; draw(p); return; }
      if (drag && drag.p === p) { busy = true; }
      else {
        if (p.gx != null) {
          p.vx += (p.gx - p.x) * .07; p.vy += (p.gy - p.y) * .07; p.vr += (p.gr - p.r) * .06;
          p.vx *= .72; p.vy *= .72; p.vr *= .7;
          if (Math.abs(p.gx - p.x) + Math.abs(p.gy - p.y) + Math.abs(p.gr - p.r) < .4 && Math.abs(p.vx) + Math.abs(p.vy) < .2) { p.x = p.gx; p.y = p.gy; p.r = p.gr; p.vx = p.vy = p.vr = 0; if (!deck && p !== picked) p.gx = p.gy = p.gr = null; }
        } else {
          /* v3.6 53-12: 헤친 종이는 헤친 자리에 남는다(가운데로 다시 끌려가지 않는다). 관성으로 조금 미끄러지다 멈춘다 */
          p.vx *= .82; p.vy *= .82; p.vr *= .8;
        }
        p.x += p.vx; p.y += p.vy; p.r += p.vr;
        /* 나풀나풀: 속도만큼 들리고, 펄럭이며 가라앉는다 */
        if (!deck && !reduce) {
          /* 나풀거림: 기울기 스프링(감쇠 .92) → 2~3번 흔들리다 멈춘다. 밀리는 속도만큼 계속 들린다 */
          var spd = Math.hypot(p.vx, p.vy);
          p.tvx = ((p.tvx || 0) + (p.vy * 1.6 - (p.tx || 0)) * .08) * .92;
          p.tvy = ((p.tvy || 0) + (-p.vx * 1.6 - (p.ty || 0)) * .08) * .92;
          p.tx = Math.max(-28, Math.min(28, (p.tx || 0) + p.tvx)); p.ty = Math.max(-28, Math.min(28, (p.ty || 0) + p.tvy));
          if (Math.abs(p.tx) + Math.abs(p.ty) + Math.abs(p.tvx) + Math.abs(p.tvy) < .03) { p.tx = p.ty = p.tvx = p.tvy = 0; } else busy = true;
          if (p.hx == null && !(drag && drag.p === p) && spd < .05) { p.hx = p.x; p.hy = p.y; p.hr = p.r; }   /* 던진 종이는 멈춘 자리가 새 제자리 */
        }
        if (!deck) {
          var b = bounds(p);
          if (!(drag && drag.p === p) && p !== picked && !(p.delay > 0)) {
            /* 구역 밖으로 던지거나 놓으면 스프링으로 돌아온다 */
            if (p.x < b.x0) { p.vx += (b.x0 - p.x) * .25; p.vx *= .8; busy = true; } else if (p.x > b.x1) { p.vx += (b.x1 - p.x) * .25; p.vx *= .8; busy = true; }
            if (p.y < b.y0 && p.gx == null) { p.vy += (b.y0 - p.y) * .25; p.vy *= .8; busy = true; } else if (p.y > b.y1) { p.vy += (b.y1 - p.y) * .25; p.vy *= .8; busy = true; }
            if (p.hx != null) { p.hx = Math.max(b.x0, Math.min(b.x1, p.hx)); p.hy = Math.max(b.y0, Math.min(b.y1, p.hy)); }
          }
        }
        if (Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.vr) > .03) busy = true;
      }
      var ts = p === picked ? p.ts : (p.hov ? 1.06 : 1);
      p.s += (ts - p.s) * (reduce ? 1 : .18);
      if (Math.abs(ts - p.s) > .002) busy = true; else p.s = ts;
      draw(p);
    });
    if (busy) requestAnimationFrame(step); else running = false;
  }

  /* ---------- 고르기 ---------- */
  function toTop(p) { p.z = ++zTop; }
  function pick(p) {
    if (picked && picked !== p) unpick(true);
    picked = p; toTop(p);
    p.ts = Math.min(2, Math.max(1.5, (Math.min(cw, ch * 1.3) * .42) / p.w));
    var b = { hw: p.w * p.ts / 2 + 12, hh: p.h * p.ts / 2 + 12 };
    p.gx = Math.max(Z.x0 + b.hw, Math.min(Z.x1 - b.hw, p.x)); p.gy = Math.max(Z.y0 + b.hh, Math.min(Math.max(Z.y0 + b.hh, Z.y1 - b.hh), p.y)); p.gr = 0;
    p.el.classList.add('picked'); p.el.setAttribute('aria-pressed', 'true');
    if (openBtn) openBtn.disabled = false;
    if (countEl) countEl.textContent = (p.i + 1) + ' / ' + P.length + ' · ' + (SK[p.i].title || '');
    wake();
  }
  function unpick(keepLabel) {
    if (!picked) return;
    var p = picked; picked = null;
    p.ts = 1; p.gx = p.gy = p.gr = null; p.vr += gauss() * 3;
    p.el.classList.remove('picked'); p.el.removeAttribute('aria-pressed');
    if (!keepLabel) { if (openBtn) openBtn.disabled = true; if (countEl) countEl.textContent = ''; }
    wake();
  }
  function openBig(p, from) { if (W.design && W.design.open) W.design.open(W.design.skBase + p.i, from || p.el); }

  /* ---------- 데스크톱: 휘젓기, 끌기, 던지기 ---------- */
  var drag = null, lastPt = null, lastClick = { p: null, t: 0 };
  function local(e) { var r = pile.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; }
  function topAt(x, y) {
    var best = null;
    P.forEach(function (p) {
      var dx = x - p.x, dy = y - p.y, a = -p.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      var lx = dx * c - dy * s, ly = dx * s + dy * c;
      if (Math.abs(lx) <= p.w * p.s / 2 && Math.abs(ly) <= p.h * p.s / 2 && (!best || (p === picked ? 1e9 : p.z) > (best === picked ? 1e9 : best.z))) best = p;
    });
    return best;
  }
  pile.addEventListener('pointermove', function (e) {
    if (deck || e.pointerType !== 'mouse') return;
    var pt = local(e);
    if (drag) {
      var p = drag.p, nx = pt.x - drag.ox, ny = pt.y - drag.oy;
      if (!drag.moved && Math.hypot(pt.x - drag.sx, pt.y - drag.sy) > 5) { drag.moved = true; pile.classList.add('grabbing'); if (p === picked) unpick(); }
      if (drag.moved) {
        var dt = Math.max(8, pt.t - drag.t);
        drag.vx = (nx - p.x) / dt * 16; drag.vy = (ny - p.y) / dt * 16; drag.t = pt.t;
        p.r += Math.max(-1.5, Math.min(1.5, drag.vx * .05));
        p.x = nx; p.y = ny;
      }
      wake(); lastPt = pt; return;
    }
    /* 휘젓기: 지나간 자리의 종이가 커서가 움직인 쪽으로 밀리고 돈다. 위에 있는 장일수록 많이 */
    var hov = topAt(pt.x, pt.y);
    P.forEach(function (p) { var h = p === hov; if (p.hov !== h) { p.hov = h; } });
    if (lastPt && !reduce) {
      var mvx = pt.x - lastPt.x, mvy = pt.y - lastPt.y, sp = Math.hypot(mvx, mvy);
      if (sp > 1.5) {
        /* 손바닥으로 쓸어 헤치는 느낌 (V33 4.3): 반경 300px, 가우시안 감쇠, 빠르게 휘저을수록 1.4배까지.
           한 프레임에 더하는 속도는 3px, 속도 상한 4px라 튕겨 나가지 않는다. 밀린 쪽으로 조금 돌고(±25° 안) */
        /* v3.6 53-12: 덜 움직이게. 힘 .25배, 한 프레임 상한 1.4px, 속도 상한 3px, 마찰 .82, 들림 ±16° */
        var R = 300, sig = R * .45, n = P.length, cap = 1.4, k2 = Math.min(1, 14 / sp), boost = Math.min(1.4, 1 + sp / 60), vms = sp / Math.max(8, pt.t - lastPt.t);
        P.forEach(function (p) {
          if (p === picked) return;
          var dx = p.x - pt.x, dy = p.y - pt.y, d = Math.hypot(dx, dy);
          if (d > R) return;
          var f = .25 * Math.exp(-(d * d) / (2 * sig * sig)) * boost, wgt = .3 + .7 * (p.z / Math.max(zTop, n));
          var ax = (mvx * k2 * .18 + dx / (d || 1) * .6) * f * wgt, ay = (mvy * k2 * .18 + dy / (d || 1) * .6) * f * wgt;
          var m = Math.hypot(ax, ay); if (m > cap) { ax *= cap / m; ay *= cap / m; }
          p.vx += ax; p.vy += ay;
          var v = Math.hypot(p.vx, p.vy); if (v > 3) { p.vx *= 3 / v; p.vy *= 3 / v; }
          var tq = Math.max(-.08, Math.min(.08, (dx * mvy - dy * mvx) / (R * 8))) * 57.3 * f * wgt;
          p.vr += Math.max(-.7, Math.min(.7, tq));
          /* v3.5 11: 커서 속도(px/ms)×40만큼 바람에 들린다(±28° 안). 그 뒤 기울기 스프링(감쇠 .92)이 두세 번 펄럭이며 가라앉힌다 */
          var amp = Math.min(16, vms * 30 * f), ix = mvy / sp * amp, iy = -mvx / sp * amp;
          if (Math.abs(ix) > Math.abs(p.tx || 0)) p.tx = ix;
          if (Math.abs(iy) > Math.abs(p.ty || 0)) p.ty = iy;
          var hr = p.hr != null ? p.hr : 0;   /* 휘젓기로 도는 건 제 각도에서 ±6°까지 */
          if (p.r - hr > 6 && p.vr > 0 || p.r - hr < -6 && p.vr < 0) p.vr = 0;
        });
      }
    }
    lastPt = pt; wake();
  });
  pile.addEventListener('pointerdown', function () { if (hint) hint.classList.add('gone'); }, { once: true });
  pile.addEventListener('pointerleave', function () { lastPt = null; P.forEach(function (p) { p.hov = false; }); wake(); });
  pile.addEventListener('pointerdown', function (e) {
    if (deck || e.pointerType !== 'mouse' || e.button !== 0) return;
    var pt = local(e), p = topAt(pt.x, pt.y);
    if (!p) { unpick(); return; }
    e.preventDefault();
    if (p !== picked) toTop(p);
    p.gx = p.gy = p.gr = null; p.vx = p.vy = p.vr = 0;
    p.hx = p.hy = null;
    drag = { p: p, ox: pt.x - p.x, oy: pt.y - p.y, sx: pt.x, sy: pt.y, t: pt.t, vx: 0, vy: 0, moved: false };
    try { pile.setPointerCapture(e.pointerId); } catch (er) {}
    wake();
  });
  function endDrag(e) {
    if (!drag) return;
    var d = drag, p = d.p; drag = null; pile.classList.remove('grabbing');
    if (d.moved) { p.vx = Math.max(-40, Math.min(40, d.vx)); p.vy = Math.max(-40, Math.min(40, d.vy)); p.vr = d.vx * .25; wake(); return; }
    /* 누르기: 맨 위로 + 커지기, 같은 장을 다시(두 번) 누르면 크게 보기 */
    var now = performance.now();
    if ((lastClick.p === p && now - lastClick.t < 400) || p === picked) { lastClick.p = null; openBig(p); return; }
    lastClick = { p: p, t: now };
    pick(p);
  }
  pile.addEventListener('pointerup', endDrag);
  pile.addEventListener('pointercancel', endDrag);
  /* 키보드(Enter/Space): 고르기 → 다시 누르면 크게 보기. 마우스 클릭은 위 pointer 처리로 끝났다 */
  pile.addEventListener('click', function (e) {
    var b = e.target.closest('.sk-p'); if (!b) return;
    e.preventDefault();
    if (e.detail !== 0 && !deck) return;
    var p = P[+b.getAttribute('data-sk')];
    if (deck) { if (!swiped) openBig(p, b); return; }
    if (p === picked) openBig(p, b); else pick(p);
  });
  pile.addEventListener('keydown', function (e) { if (e.key === 'Escape' && picked) { unpick(); e.stopPropagation(); } });

  /* ---------- 터치: 카드 더미 넘기기 ---------- */
  var sw = null, swiped = false, deckPos = 1;   /* 넘기기 더미 숫자는 파일 번호가 아니라 몇 번째 장인지 */
  function topCard() { return P.reduce(function (a, p) { return p.z > a.z ? p : a; }, P[0]); }
  pile.addEventListener('pointerdown', function (e) {
    if (!deck) return;
    var p = topCard(); swiped = false;
    sw = { p: p, x: e.clientX, y: e.clientY, dx: 0, lock: null };
  });
  pile.addEventListener('pointermove', function (e) {
    if (!deck || !sw) return;
    var dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    if (!sw.lock && Math.abs(dx) + Math.abs(dy) > 8) sw.lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (sw.lock !== 'x') return;
    sw.dx = dx; var p = sw.p;
    p.gx = null; p.x = cw / 2 + dx; p.r = dx * .06; p.vx = p.vy = p.vr = 0; wake();
  });
  function endSwipe() {
    if (!deck || !sw) return;
    var s = sw; sw = null;
    if (s.lock === 'x' && Math.abs(s.dx) > 60) {
      swiped = true; setTimeout(function () { swiped = false; }, 60);
      var p = s.p, dir = s.dx > 0 ? 1 : -1;
      /* 밖으로 날렸다가 맨 아래로 */
      p.gx = cw / 2 + dir * cw * .9; p.gy = p.y - 20; p.gr = dir * 24; wake();
      setTimeout(function () { var minZ = Math.min.apply(null, P.map(function (q) { return q.z; })); p.z = minZ - 1; stack(); wake(); }, reduce ? 0 : 260);
      deckPos = deckPos % P.length + 1; if (countEl) countEl.textContent = deckPos + ' / ' + P.length;
    } else if (s.lock === 'x') { stack(); wake(); }
  }
  pile.addEventListener('pointerup', endSwipe);
  pile.addEventListener('pointercancel', endSwipe);

  /* ---------- 버튼 ---------- */
  if (shuffleBtn) shuffleBtn.addEventListener('click', function () {
    seed = (Date.now() % 100000) + 1;
    if (deck) { P.slice().sort(function () { return rnd() - .5; }).forEach(function (p, k) { p.z = k; }); stack(); P.forEach(function (p) { p.vr += gauss() * 8; }); deckPos = 1; if (countEl) countEl.textContent = '1 / ' + P.length; }
    else scatter(true);
    wake();
  });
  if (openBtn) openBtn.addEventListener('click', function () { if (picked) openBig(picked, openBtn); else if (deck) openBig(topCard(), openBtn); });

  /* ---------- 시작 ---------- */
  function layout(first) {
    deck = deckMQ.matches;
    pile.classList.toggle('deck', deck);
    var head = pile.parentNode.querySelector('.sk-head'); if (head) head.classList.toggle('deck', deck);
    if (openBtn) openBtn.disabled = !deck && !picked;
    size();
    if (deck) { P.slice().sort(function (a, b) { return rk(a) - rk(b) || b.i - a.i; }).forEach(function (p, k) { p.z = k; }); stack(); P.forEach(function (p) { p.x = p.gx; p.y = p.gy; p.r = p.gr; }); deckPos = 1; if (countEl) countEl.textContent = '1 / ' + P.length; }
    else { seed = 7; scatter(false); if (countEl) countEl.textContent = ''; }
    P.forEach(draw);
    pile.classList.add('ready');
    if (first && !deck && !reduce) {
      /* 처음 화면에 들어오면 위에서 쏟아진다 */
      P.forEach(function (p, k) { p.gx = p.x; p.gy = p.y; p.gr = p.r; p.y = Z.y0 + p.h * .2; p.r += gauss() * 30; p.delay = p.z * 1.2; });   /* 아래 장부터 떨어진다(맨 위 장이 마지막) */
    }
  }
  var started = false;
  function start() {
    if (started) return; started = true; build(); zTop = P.length; layout(true); wake();
    if (hint) hint.classList.add('in');
    /* 첫 손길 안내: 다 떨어진 뒤 맨 위 한 장이 살짝 들썩인다 */
    if (!reduce) setTimeout(function () {
      var t = deck ? topCard() : P.reduce(function (a, p) { return p.z > a.z ? p : a; }, P[0]);
      if (!t || drag || picked) return;
      var g = { x: t.x, y: t.y, r: t.r }, n = 0;
      (function wig() {
        if (drag || picked) return;
        t.r = g.r + Math.sin(n * .9) * 5 * Math.max(0, 1 - n / 26); t.y = g.y - Math.abs(Math.sin(n * .45)) * 6 * Math.max(0, 1 - n / 26);
        draw(t);
        if (++n <= 26) requestAnimationFrame(wig); else { t.r = g.r; t.y = g.y; draw(t); }
      })();
    }, deck ? 600 : 1500 + P.length * 25);
  }
  if ('IntersectionObserver' in window) {
    /* 800px 앞에서 종이를 만들고(이미지 lazy), 화면에 들어오면 쏟는다 */
    var bio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { bio.disconnect(); build(); } }, { rootMargin: '800px 0px' });
    bio.observe(pile);
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) start();
    }, { rootMargin: '0px 0px -20% 0px' }).observe(pile);
  } else start();
  var rT = 0, wasDeck = deck, lastW = innerWidth;
  window.addEventListener('resize', function () {
    if (innerWidth === lastW && deckMQ.matches === wasDeck) return;   /* 모바일 주소창 높이 변화는 무시 */
    lastW = innerWidth;
    clearTimeout(rT); rT = setTimeout(function () { if (!started) return; wasDeck = deckMQ.matches; picked = null; layout(false); wake(); }, 150);
  });
})();
