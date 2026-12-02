/* 메인 #skills: 폴더 하나 (BRIEF 29, refs/9). 서리 유리 앞판 뒤에 스킬 카드 36장이 삐죽 꽂혀 있고,
   올리면(터치는 누르면) 부채처럼 펼쳐지고, 카드를 누르면 앞으로 꺼내 이름·한 줄·규모를 보여 준다.
   카테고리는 폴더 위 탭과 카드 색으로 조용히 나눈다: 탭을 누르면 그 묶음만 남고 나머지는 폴더 안으로 가라앉는다.
   데이터는 skills.html과 같은 js/skills-data.js(window.SKILLS.bundles, .cards, .total). */
'use strict';
(function () {
  var box = document.getElementById('sklFolders');
  var D = window.SKILLS;
  if (!box || !D || !D.cards || !D.bundles) { if (box) box.hidden = true; return; }
  var esc = W.esc, cards = D.cards, N = cards.length;
  var nameOf = {}; D.bundles.forEach(function (b) { nameOf[b.id] = b.ko; });
  var wb = function (s) { return esc(s).replace(/([_-])/g, '$1<wbr>'); };

  /* 묶음을 번갈아 꽂는다(작업·디자인·대학봇·생활·작업…): 쉴 때 네 덩어리로 갈라져 폴더 네 개처럼 보이지 않게 */
  var order = [], left = D.bundles.map(function (b) { return cards.filter(function (c) { return c.b === b.id; }); });
  while (order.length < N) left.forEach(function (q) { if (q.length) order.push(q.shift()); });
  box.innerHTML =
    '<div class="sf-tabs" role="group" aria-label="스킬 묶음 고르기">' +
      '<button type="button" class="sf-tab on" data-b="" aria-pressed="true">전체 <small>' + N + '</small></button>' +
      D.bundles.map(function (b) { return '<button type="button" class="sf-tab" data-b="' + esc(b.id) + '" aria-pressed="false"><i class="sw-' + esc(b.id) + '"></i>' + esc(b.ko) + ' <small>' + b.n + '</small></button>'; }).join('') +
    '</div>' +
    '<div class="sf" id="sf">' +
      '<div class="sf-back" aria-hidden="true"><span class="sf-path">~/.claude/skills</span></div>' +
      '<div class="sf-cards" role="list" aria-label="직접 쓴 스킬 ' + N + '개">' + order.map(function (c) {
        var i = cards.indexOf(c);
        return '<button class="sf-card b-' + esc(c.b) + '" type="button" role="listitem" data-id="' + esc(c.id) + '" data-i="' + i + '" aria-label="' + esc(c.name) + ' (' + esc(nameOf[c.b] || '') + '): ' + esc(c.one || '') + '">' +
          '<b>' + wb(c.name) + '</b><span class="sc-one">' + esc(c.one || '') + '</span></button>';
      }).join('') + '</div>' +
      '<div class="sf-front"><b>' + N + '<small>개 스킬 · 직접 쓴 설명서</small></b>' +
        '<span class="sf-meta">파일 ' + (D.total ? D.total.files : '') + '개 · SKILL.md ' + (D.total ? D.total.lines.toLocaleString('en-US') : '') + '줄</span></div>' +
    '</div>';

  var sf = box.querySelector('#sf'), els = [].slice.call(box.querySelectorAll('.sf-card'));
  var filter = '';
  /* 카드 자리: 쉼(꽂힌 자리)과 부채(펼친 자리)를 각각 CSS 변수로. 번호로 정해서 새로 고쳐도 같은 배치 */
  function layout() {
    var vis = els.filter(function (el) { return !filter || el.classList.contains('b-' + filter); });
    var n = vis.length, wide = sf.clientWidth;
    var spread = Math.min(118, 18 + n * 3.4);           /* 부채 전체 각도 */
    /* 부채가 폴더 폭을 넘지 않게: 카드는 아래쪽(높이의 230%) 축으로 돈다 */
    var cw = els[0].offsetWidth || 120, R = cw * 4 / 3 * 2.3;
    spread = Math.min(spread, 2 * Math.asin(Math.max(0, Math.min(1, (wide / 2 - cw / 2 - 6) / R))) * 180 / Math.PI);
    /* 쉴 때 기울기(최대 4도)만큼 카드 윗모서리가 옆으로 밀리는 거리 */
    var tilt = R * Math.sin(4 * Math.PI / 180) + 4;
    els.forEach(function (el) {
      var k = vis.indexOf(el), i = +el.getAttribute('data-i');
      if (k < 0) { el.classList.add('out'); el.tabIndex = -1; return; }
      el.classList.remove('out'); el.tabIndex = 0;
      var t = n > 1 ? k / (n - 1) - .5 : 0;
      var jitter = ((i * 37) % 13) / 12 - .5;
      /* 폴더 안쪽에만: 카드 폭과 여백을 뺀 너비에서 좌우로 */
      el.style.setProperty('--x', (t * Math.max(0, wide - cw - 16 - 2 * tilt) + jitter * 6).toFixed(1) + 'px');
      el.style.setProperty('--y', (-(((i * 53) % 9) * 6) - 18).toFixed(1) + 'px');
      el.style.setProperty('--r', (t * 5 + jitter * 3).toFixed(2) + 'deg');
      el.style.setProperty('--fr', (t * spread).toFixed(2) + 'deg');
      el.style.setProperty('--z', k);
    });
  }
  layout();
  var rT = 0; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(layout, 120); });

  box.querySelector('.sf-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('.sf-tab'); if (!b) return;
    filter = b.getAttribute('data-b');
    [].forEach.call(box.querySelectorAll('.sf-tab'), function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    sf.className = 'sf' + (filter ? ' f-' + filter : '') + (sf.classList.contains('fan') ? ' fan' : '');
    layout();
    /* 고르면 잠깐 펼쳐 보여 준다 */
    sf.classList.add('peek'); clearTimeout(sf._pk); sf._pk = setTimeout(function () { sf.classList.remove('peek'); }, 1400);
  });

  /* 터치·키보드: 폴더를 누르면 펼치고 닫는다 */
  sf.addEventListener('click', function (e) { if (!e.target.closest('.sf-card')) sf.classList.toggle('fan'); });
  sf.addEventListener('focusin', function () { sf.classList.add('fan'); });
  sf.addEventListener('focusout', function (e) { if (!sf.contains(e.relatedTarget)) sf.classList.remove('fan'); });

  /* 카드를 누르면 앞으로 꺼낸다 */
  var byId = {}; cards.forEach(function (c) { byId[c.id] = c; });
  var dlg = W.h('dialog', { class: 'skc-dlg', 'aria-label': '스킬 카드' });
  document.body.appendChild(dlg);
  var back = null;
  var bySk = {}; (D.skills || []).forEach(function (s) { bySk[s.id] = s; });
  function quote(w) { return w.charAt(0) === '/' ? esc(w) : '“' + esc(w) + '”'; }
  function open(c, from) {
    back = from;
    /* skills.html과 같은 데이터: 묶인 카드(대학봇·multi-session·YouTube)는 부모 항목의 말을 쓴다. 대학봇 하위는 각자 슬래시 이름 */
    var p = bySk[String(c.href || '').split('#sk-')[1]] || {};
    var whens = /^univ-/.test(c.id) ? ['/' + c.name] : (p.when || []);
    var what = p.name === c.name && p.what && p.what !== c.one ? p.what : '';
    var one = what && what.indexOf(c.one) >= 0 ? '' : c.one;  /* 설명 안에 한 줄이 그대로 들어 있으면 한 번만 */
    var size = [c.steps ? '단계 ' + c.steps + '개' : '', c.files ? '파일 ' + c.files + '개' : ''].filter(Boolean).join(' · ');
    dlg.innerHTML = '<div class="skc sf-glass b-' + esc(c.b) + '"><p class="skc-b"><i class="sc-dot"></i>' + esc(nameOf[c.b] || '') + (size ? '<span class="skc-size">' + size + '</span>' : '') + '</p><h3>' + wb(c.name) + '</h3>' +
      (one ? '<p class="skc-one">' + esc(one) + '</p>' : '') + (what ? '<p class="skc-what">' + esc(what) + '</p>' : '') +
      (whens.length ? '<div class="skc-when"><p>이렇게 말하면 켜져요</p><ul>' + whens.map(function (w) { return '<li>' + quote(w) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<p class="skc-acts"><a href="' + esc(c.href || 'skills.html') + '">skills 페이지에서 자세히 →</a><button type="button" class="skc-x">닫기</button></p></div>';
    /* 누른 카드 자리에서 날아 나온다 */
    if (from && !W.reduce) {
      var r = from.getBoundingClientRect(), card = dlg.firstChild;
      dlg.showModal();
      var q = card.getBoundingClientRect();
      card.animate([{ transform: 'translate(' + (r.left + r.width / 2 - q.left - q.width / 2) + 'px,' + (r.top + r.height / 2 - q.top - q.height / 2) + 'px) scale(' + (r.width / q.width).toFixed(3) + ') rotate(-6deg)', opacity: .6 },
        { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
    } else dlg.showModal();
    if (W.lenis) W.lenis.stop();
  }
  dlg.addEventListener('close', function () { if (W.lenis) W.lenis.start(); if (back) try { back.focus({ preventScroll: true }); } catch (e) {} });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.skc-x')) dlg.close(); });
  sf.addEventListener('click', function (e) {
    var b = e.target.closest('.sf-card'); if (!b || b.classList.contains('out')) return;
    /* 터치에서 접혀 있으면 먼저 펼친다 */
    if (!matchMedia('(hover:hover)').matches && !sf.classList.contains('fan')) { sf.classList.add('fan'); return; }
    var c = byId[b.getAttribute('data-id')];
    if (c && dlg.showModal) open(c, b); else if (c) location.href = c.href || 'skills.html';
  });
})();
