/* ⚙ 팝오버(index.html): 지난 버전 목록(versions.js). 효과음은 헤더의 #sndBtn. Esc·바깥 클릭으로 닫힌다. */
'use strict';
(function () {
  var btn = document.getElementById('verBtn'), pop = document.getElementById('verPop');
  if (!btn || !pop) return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var V = window.VERSIONS || [];
  var snd = window.W && W.sound;
  pop.innerHTML = '<h2>지난 버전 보기</h2><ul>' + (V.length ? V.map(function (v) {
    return '<li><a href="' + esc(v.href) + '"' + (v.current ? ' aria-current="page"' : '') + '><b>' + esc(v.label || v.id) + '</b><span>' + esc(v.date || '') + '</span>' + (v.note ? '<em>' + esc(v.note) + '</em>' : '') + '</a></li>';
  }).join('') : '<li><a>버전 목록을 불러오지 못했습니다</a></li>') + '</ul>';
  /* 효과음: ⚙ 안에 숨기지 않고 헤더에 자기 단추 (v3.5 10) */
  var sb = document.getElementById('sndBtn');
  function syncSound() { if (sb) { sb.setAttribute('aria-pressed', snd.on ? 'true' : 'false'); sb.setAttribute('aria-label', snd.on ? '효과음 끄기' : '효과음 켜기'); } }
  if (sb && snd) { sb.hidden = false; sb.addEventListener('click', function () { snd.toggle(); syncSound(); }); syncSound(); }

  function set(on) {
    pop.hidden = !on; btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) { var a = pop.querySelector('a[href]'); if (a) a.focus({ preventScroll: true }); }
  }
  btn.addEventListener('click', function (e) { e.stopPropagation(); set(pop.hidden); });
  document.addEventListener('click', function (e) { if (!pop.hidden && !pop.contains(e.target) && e.target !== btn) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { e.stopPropagation(); set(false); btn.focus({ preventScroll: true }); } }, true);
  /* 현재 페이지 링크는 닫기만 */
  pop.addEventListener('click', function (e) { var a = e.target.closest('a[aria-current]'); if (a) { e.preventDefault(); set(false); } });
})();
