/* v3.6 53-2 히어로 오브제 조정 모드.
   켜기: index.html?edit 로 열거나, 페이지에서 Shift+E (글 입력 칸 밖). 끄기: 같은 키 또는 패널의 닫기.
   - 조각을 끌어 옮기고, 휠로 크기, Shift+휠로 회전, F로 모니터 앞/뒤, H로 숨기기.
   - 화면 폭마다 따로 저장된다(1440 / 1280 / 390 …). 고친 값은 이 브라우저에만 임시로 남고(조정 모드에서만 보인다),
     'JSON 복사'로 받은 값을 아래 SAVED에 붙여 넣으면 모든 사람에게 그 자리로 보인다.
   값은 모니터 베젤 기준(왼쪽 위 = 0,0, 단위 = 베젤 폭): x·y = 조각 중심, s = 폭, r = 각도(도), front = 모니터 앞, hide = 숨김 */
'use strict';
(function () {
  /* ▼ 리더가 붙여 넣는 자리. 비어 있으면 자동 배치(site-hero.js placeToys) ▼ */
  var SAVED = {
    "1920": {
      "ring": { "x": -1.6066, "y": 0.5049, "s": 0.3737, "r": 0, "front": true, "hide": false },
      "arch": { "x": 1.0422, "y": -0.0475, "s": 0.3, "r": 0, "front": false, "hide": false },
      "steps": { "x": -0.015, "y": 0.6019, "s": 0.2767, "r": 0, "front": true, "hide": false },
      "cyl": { "x": 1.4402, "y": 0.8364, "s": 0.2228, "r": 0, "front": true, "hide": false },
      "dome": { "x": -1.082, "y": -0.21, "s": 0.2084, "r": 0, "front": false, "hide": false }
    }
  };
  /* ▲ ------------------------------------------------------------------ ▲ */

  var KEY = 'heroLayoutDraft', NAMES = { ring: '링', arch: '아치', steps: '계단', cyl: '원기둥', dome: '반구' };
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function store(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  var draft = load();
  function bucket() { return String(Math.round(innerWidth)); }
  function merged() {
    var out = {}, k;
    for (k in SAVED) out[k] = JSON.parse(JSON.stringify(SAVED[k]));
    if (W.heroEdit) for (k in draft) { out[k] = out[k] || {}; for (var t in draft[k]) out[k][t] = draft[k][t]; }
    return out;
  }
  /* 지금 폭에 가장 가까운 칸. 모바일(767 이하)과 넓은 화면은 서로 섞지 않는다 */
  function pick() {
    var all = merged(), w = innerWidth, best = null, bd = 1e9, small = w < 768;
    Object.keys(all).forEach(function (k) { var n = +k; if (!n || (n < 768) !== small) return; var d = Math.abs(n - w); if (d < bd) { bd = d; best = k; } });
    return best ? all[best] : null;
  }
  W.heroLayout = { pick: pick, saved: SAVED };

  var on = false, panel = null, selK = null, drag = null;
  function H() { return W.heroToys; }
  function rel(t) {
    /* 조각의 지금 자리 → 베젤 기준 값 */
    var h = H(), m = h && h.m; if (!m) return null;
    var mw = m.r - m.l, el = t.el, S = el.offsetWidth, Hh = el.offsetHeight;
    var l = parseFloat(el.style.left) || el.offsetLeft, tp = parseFloat(el.style.top) || el.offsetTop;
    return { x: +((l + S / 2 - m.l) / mw).toFixed(4), y: +((tp + Hh / 2 - m.t) / mw).toFixed(4), s: +(S / mw).toFixed(4), r: +(t.r0 || 0).toFixed(1), front: el.classList.contains('front'), hide: el.classList.contains('off') };
  }
  function save(t, patch) {
    var b = bucket(), v = rel(t) || {};
    for (var p in patch) v[p] = patch[p];
    draft[b] = draft[b] || {}; draft[b][t.k] = v; store(draft);
    H().relayout(); paint();
  }
  function snapshotAll() {
    /* 한 조각을 처음 만질 때, 지금 자동 배치된 나머지 조각도 같은 칸에 적어 둔다(다른 화면 폭으로 옮겨도 이 구도가 유지되게) */
    var b = bucket(); if (draft[b]) return;
    draft[b] = {}; H().T.forEach(function (t) { var v = rel(t); if (v) draft[b][t.k] = v; }); store(draft);
  }
  function json() {
    var out = merged();
    return JSON.stringify(out, null, 2);
  }
  function copy() {
    var txt = json(), ta = panel.querySelector('textarea');
    ta.value = txt; ta.hidden = false; ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { msg('복사했습니다. 리더에게 붙여 넣어 주세요.'); }, function () { msg(ok ? '복사했습니다.' : '아래 칸을 직접 복사해 주세요.'); });
    else msg(ok ? '복사했습니다.' : '아래 칸을 직접 복사해 주세요.');
  }
  function msg(s) { var e = panel && panel.querySelector('.he-msg'); if (e) e.textContent = s; }

  function paint() {
    if (!panel) return;
    var h = H(), b = bucket();
    panel.querySelector('.he-b').textContent = innerWidth + '×' + innerHeight + ' → 저장 칸 ' + b + (draft[b] ? ' (고침)' : '');
    panel.querySelector('.he-list').innerHTML = h.T.map(function (t) {
      var v = rel(t) || {};
      return '<button type="button" data-k="' + t.k + '" class="' + (t.k === selK ? 'on' : '') + (v.hide ? ' off' : '') + '">' + NAMES[t.k] + '<small>' + (v.hide ? '숨김' : (v.front ? '앞' : '뒤') + ' · ' + Math.round((v.s || 0) * 100) + '%' + (v.r ? ' · ' + v.r + '°' : '')) + '</small></button>';
    }).join('');
    h.T.forEach(function (t) { t.el.classList.toggle('he-sel', t.k === selK); });
  }
  function sel(k) { selK = k; paint(); }
  function cur() { return selK && H().byK[selK]; }

  function build() {
    panel = document.createElement('div');
    panel.className = 'he-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', '오브제 조정 모드');
    panel.innerHTML = '<div class="he-top"><b>오브제 조정</b><span class="he-b"></span><button type="button" class="he-x" aria-label="조정 모드 끄기">×</button></div>' +
      '<div class="he-list"></div>' +
      '<p class="he-help">끌기 = 옮기기 · 휠 = 크기 · Shift+휠 = 회전 · F = 모니터 앞/뒤 · H = 숨기기/보이기 · 화살표 = 1px(Shift 10px)</p>' +
      '<div class="he-acts"><button type="button" data-a="front">앞/뒤</button><button type="button" data-a="hide">숨기기/보이기</button><button type="button" data-a="reset1">이 조각 원래대로</button><button type="button" data-a="resetB">이 폭 전부 원래대로</button><button type="button" class="he-copy" data-a="copy">JSON 복사</button></div>' +
      '<p class="he-msg" aria-live="polite">폭마다 따로 저장됩니다. 창 크기를 바꿔 1440 · 1280 · 390도 맞춰 보세요.</p><textarea hidden readonly rows="6" aria-label="복사할 값"></textarea>';
    document.body.appendChild(panel);
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('he-x')) return toggle(false);
      if (b.getAttribute('data-k')) return sel(b.getAttribute('data-k'));
      var a = b.getAttribute('data-a'), t = cur();
      if (a === 'copy') return copy();
      if (a === 'resetB') { delete draft[bucket()]; store(draft); H().relayout(); paint(); return msg('이 폭은 자동 배치로 돌아갔습니다.'); }
      if (!t) return msg('먼저 조각을 고르세요.');
      act(a, t);
    });
  }
  function act(a, t) {
    snapshotAll();
    if (a === 'front') save(t, { front: !t.el.classList.contains('front') });
    else if (a === 'hide') save(t, { hide: !t.el.classList.contains('off') });
    else if (a === 'reset1') { var b = bucket(); if (draft[b]) { delete draft[b][t.k]; store(draft); } H().relayout(); paint(); }
  }

  /* 조각 끌기·휠: 히어로의 던지기보다 먼저(캡처 단계) 받아서 막는다 */
  function onDown(e) {
    if (!on) return;
    var el = e.target.closest('.toy'); if (!el) return;
    e.preventDefault(); e.stopPropagation();
    var t = H().T.filter(function (q) { return q.el === el; })[0]; if (!t) return;
    snapshotAll(); sel(t.k);
    drag = { t: t, sx: e.clientX, sy: e.clientY, l: parseFloat(el.style.left) || el.offsetLeft, tp: parseFloat(el.style.top) || el.offsetTop, id: e.pointerId };
    try { el.setPointerCapture(e.pointerId); } catch (er) {}
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    e.stopPropagation();
    drag.t.el.style.left = (drag.l + e.clientX - drag.sx).toFixed(0) + 'px';
    drag.t.el.style.top = (drag.tp + e.clientY - drag.sy).toFixed(0) + 'px';
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    e.stopPropagation();
    var t = drag.t; drag = null; save(t, {});
  }
  function onWheel(e) {
    if (!on) return;
    /* 조정 중엔 페이지가 굴러가지 않게 모든 휠을 막는다. 조각 밖(링 구멍 등)의 휠은 고른 조각에 준다 */
    if (panel && panel.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    var el = e.target.closest && e.target.closest('.toy');
    var t = el ? H().T.filter(function (q) { return q.el === el; })[0] : cur(); if (!t) return;
    el = t.el; snapshotAll(); sel(t.k);
    var d = e.deltaY || e.deltaX;
    if (e.shiftKey) { t.r0 = ((t.r0 || 0) + (d > 0 ? 3 : -3)); return save(t, { r: +t.r0.toFixed(1) }); }
    var S = el.offsetWidth, Hh = el.offsetHeight, k = d > 0 ? 1 / 1.05 : 1.05, nS = Math.max(24, S * k), nH = Hh * nS / S;
    el.style.left = (parseFloat(el.style.left) + (S - nS) / 2).toFixed(0) + 'px'; el.style.top = (parseFloat(el.style.top) + (Hh - nH) / 2).toFixed(0) + 'px'; el.style.width = nS.toFixed(0) + 'px';
    save(t, {});
  }
  function typing(e) { var a = e.target; return a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); }
  function onKey(e) {
    if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'E' && e.shiftKey) { e.preventDefault(); return toggle(!on); }
    if (!on) return;
    var t = cur(); if (!t) return;
    var k = e.key.toLowerCase(), st = e.shiftKey ? 10 : 1;
    if (k === 'f') { e.preventDefault(); act('front', t); }
    else if (k === 'h') { e.preventDefault(); act('hide', t); }
    else if (/^arrow/.test(k)) {
      e.preventDefault(); snapshotAll();
      var el = t.el;
      if (k === 'arrowleft') el.style.left = (parseFloat(el.style.left) - st) + 'px';
      if (k === 'arrowright') el.style.left = (parseFloat(el.style.left) + st) + 'px';
      if (k === 'arrowup') el.style.top = (parseFloat(el.style.top) - st) + 'px';
      if (k === 'arrowdown') el.style.top = (parseFloat(el.style.top) + st) + 'px';
      save(t, {});
    }
  }

  function toggle(v) {
    var h = H(); if (!h || !h.box) return;
    on = v; W.heroEdit = v;
    document.documentElement.classList.toggle('hero-edit', v);
    if (v) {
      if (!panel) build();
      panel.hidden = false;
      window.scrollTo(0, 0); if (W.lenis) { W.lenis.scrollTo(0, { immediate: true }); if (W.lenis.stop) W.lenis.stop(); }
    } else { if (panel) panel.hidden = true; if (W.lenis && W.lenis.start) W.lenis.start(); }
    h.relayout(); paint();
  }

  function init() {
    var h = H(); if (!h || !h.box) return;
    h.box.addEventListener('pointerdown', onDown, true);
    h.box.addEventListener('pointermove', onMove, true);
    h.box.addEventListener('pointerup', onUp, true);
    h.box.addEventListener('pointercancel', onUp, true);
    h.box.addEventListener('click', function (e) { if (on) { e.stopPropagation(); e.preventDefault(); } }, true);
    window.addEventListener('wheel', onWheel, { capture: true, passive: false });
    h.onPlace = function () { if (on) paint(); };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', function () { if (on) setTimeout(paint, 200); });
    if (/[?&]edit\b/.test(location.search)) toggle(true);
  }
  /* site-hero.js가 W.heroToys를 만든 뒤에 붙는다 */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
