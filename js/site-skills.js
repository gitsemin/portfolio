/* 메인 #skills: 카테고리 폴더 4개, 폴더마다 그 스킬 카드 전부가 뒤에서 삐죽 나와 있다 (V3.1 항목 29, refs/9).
   데이터는 skills.html과 같은 js/skills-data.js(window.SKILLS.bundles, .cards).
   올리면(또는 포커스) 부채처럼 펼쳐지고, 카드를 누르면 앞으로 나와 이름·한 줄·규모를 보여 준다. Esc로 닫는다. */
'use strict';
(function () {
  var box = document.getElementById('sklFolders');
  var D = window.SKILLS;
  if (!box || !D || !D.cards || !D.bundles) { if (box) box.hidden = true; return; }
  var esc = W.esc;

  box.innerHTML = D.bundles.map(function (b) {
    var cs = D.cards.filter(function (c) { return c.b === b.id; }), n = cs.length;
    return '<div class="skf" data-b="' + esc(b.id) + '" style="--n:' + n + '">' +
      '<div class="skf-back" aria-hidden="true"></div>' +
      '<div class="skf-cards" role="list" aria-label="' + esc(b.ko) + ' 스킬 ' + n + '개">' + cs.map(function (c, j) {
        return '<button class="card" type="button" role="listitem" data-id="' + esc(c.id) + '" data-cursor="열기" style="--i:' + (j - (n - 1) / 2).toFixed(1) + ';--j:' + j + '">' +
          '<b>' + esc(c.name).replace(/([_-])/g, '$1<wbr>') + '</b></button>';
      }).join('') + '</div>' +
      '<div class="skf-front"><b>' + esc(b.ko) + '</b><span>' + n + '개</span></div></div>';
  }).join('');

  var byId = {}; D.cards.forEach(function (c) { byId[c.id] = c; });
  var dlg = W.h('dialog', { class: 'skc-dlg', 'aria-label': '스킬 카드' });
  document.body.appendChild(dlg);
  var back = null;
  function open(c, from) {
    back = from;
    var bundle = D.bundles.filter(function (b) { return b.id === c.b; })[0] || {};
    var size = [c.steps ? '단계 ' + c.steps + '개' : '', c.files ? '파일 ' + c.files + '개' : ''].filter(Boolean).join(' · ');
    dlg.innerHTML = '<div class="skc"><p class="skc-b">' + esc(bundle.ko || '') + '</p><h3>' + esc(c.name).replace(/([_-])/g, '$1<wbr>') + '</h3>' +
      '<p class="skc-one">' + esc(c.one || '') + '</p>' + (size ? '<p class="skc-size">' + size + '</p>' : '') +
      '<p class="skc-acts"><a href="' + esc(c.href || 'skills.html') + '">skills 페이지에서 자세히 →</a><button type="button" class="skc-x">닫기</button></p></div>';
    dlg.showModal();
    if (W.lenis) W.lenis.stop();
  }
  dlg.addEventListener('close', function () { if (W.lenis) W.lenis.start(); if (back) try { back.focus({ preventScroll: true }); } catch (e) {} });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.skc-x')) dlg.close(); });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('.card'); if (!b) return;
    var c = byId[b.getAttribute('data-id')];
    if (c && dlg.showModal) open(c, b); else if (c) location.href = c.href || 'skills.html';
  });
  /* 터치: 폴더를 한 번 누르면 펼친다 */
  box.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    var f = e.target.closest('.skf'); if (!f || e.target.closest('.card')) return;
    [].forEach.call(box.children, function (x) { x.classList.toggle('fan', x === f && !x.classList.contains('fan')); });
  });
})();
