/* 무대: 3D 모니터, 화면 넘기기, 화면 속으로 들어가기 */
'use strict';
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var rig = $('rig'), screen = $('screen'), slides = $('slides'), dots = $('dots');
  var world = $('world'), body = $('worldBody'), info = $('worldInfo');
  var keys = W.order, cur = 0, open = null, cleanup = null;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 슬라이드 ---------- */
  keys.forEach(function (k, i) {
    var w = W.worlds[k];
    var s = W.h('div', { class: 'slide', 'data-key': k, html: w.home });
    slides.appendChild(s);
    dots.appendChild(W.h('button', { 'aria-label': w.title, onclick: function () { go(i); } }));
  });

  function go(i) {
    cur = (i + keys.length) % keys.length;
    slides.style.transform = 'translateX(' + (-100 * cur) + '%)';
    [].forEach.call(dots.children, function (d, j) { d.classList.toggle('on', j === cur); });
    var w = W.worlds[keys[cur]];
    $('capTitle').textContent = w.title;
    $('capLine').textContent = w.line;
    W.sound.blip();
  }
  $('prevBtn').onclick = function () { go(cur - 1); };
  $('nextBtn').onclick = function () { go(cur + 1); };
  $('enterBtn').onclick = function () { enter(keys[cur]); };
  screen.addEventListener('click', function () { if (!dragged) enter(keys[cur]); });

  /* 스와이프 */
  var sx = null, dragged = false;
  $('scene').addEventListener('pointerdown', function (e) { sx = e.clientX; dragged = false; });
  window.addEventListener('pointerup', function (e) {
    if (sx == null) return;
    var dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) { dragged = true; go(cur + (dx < 0 ? 1 : -1)); setTimeout(function () { dragged = false; }, 50); }
  });
  document.addEventListener('keydown', function (e) {
    if (open) { if (e.key === 'Escape') exit(); return; }
    if (e.target.closest('input,textarea')) return;
    if (e.key === 'ArrowRight') go(cur + 1);
    if (e.key === 'ArrowLeft') go(cur - 1);
    if (e.key === 'Enter') enter(keys[cur]);
  });

  /* 시계 */
  function tick() {
    var d = new Date(), t = W.fmtTime(d.getHours(), d.getMinutes());
    [].forEach.call(document.querySelectorAll('.home .clock'), function (c) { c.textContent = t; });
  }
  tick(); setInterval(tick, 20000);

  /* ---------- 3D 기울기 ---------- */
  var tx = 0, ty = 0, rx = 0, ry = 0, zoom = 0, tz = 0;
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2;
  });
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return;
    tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 40) / 40));
  });
  function frame(t) {
    var idle = reduce ? 0 : Math.sin(t / 2600) * .25;
    rx += ((tx + idle) - rx) * .06; ry += (ty - ry) * .06; zoom += (tz - zoom) * .12;
    rig.style.transform = 'translateZ(' + (zoom * 700) + 'px) rotateY(' + (-14 + rx * 16) * (1 - zoom) + 'deg) rotateX(' + (6 - ry * 6) * (1 - zoom) + 'deg)';
    var g = screen.querySelector('.glare');
    if (g) g.style.transform = 'translateX(' + (rx * 12) + '%)';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- 들어가기 / 나오기 ---------- */
  function clipFrom(rect) {
    var r = Math.max(10, rect.width * .03);
    return 'inset(' + rect.top + 'px ' + (innerWidth - rect.right) + 'px ' + (innerHeight - rect.bottom) + 'px ' + rect.left + 'px round ' + r + 'px)';
  }

  function enter(key) {
    if (open) return;
    var w = W.worlds[key]; open = key;
    var rect = screen.getBoundingClientRect();
    W.sound.swoosh();
    world.hidden = false; world.className = 'world w-' + key;
    $('worldName').innerHTML = w.name;
    info.hidden = true; info.innerHTML = w.info;
    body.innerHTML = '';
    var cover = W.h('div', { class: 'world-cover', html: w.home });
    world.appendChild(cover);
    document.documentElement.style.overflow = 'hidden';
    tz = .35;
    var done = function () {
      cleanup = w.mount(body) || null;
      cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 0 : 320, fill: 'forwards' }).onfinish = function () { cover.remove(); };
    };
    if (reduce) { done(); }
    else world.animate([{ clipPath: clipFrom(rect) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }],
      { duration: 720, easing: 'cubic-bezier(.7,0,.2,1)' }).onfinish = done;
    if (location.hash !== '#' + key) history.pushState({ k: key }, '', '#' + key);
  }

  function exit(fromPop) {
    if (!open) return;
    var key = open; open = null;
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    W.sound.back();
    tz = 0;
    document.documentElement.style.overflow = '';
    var rect = screen.getBoundingClientRect();
    var cover = W.h('div', { class: 'world-cover', html: W.worlds[key].home });
    world.appendChild(cover);
    var fin = function () { world.hidden = true; body.innerHTML = ''; cover.remove(); };
    if (reduce) fin();
    else world.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: clipFrom(rect) }],
      { duration: 560, easing: 'cubic-bezier(.6,0,.3,1)' }).onfinish = fin;
    if (!fromPop && location.hash) history.pushState({}, '', location.pathname + location.search);
  }

  $('backBtn').onclick = function () { exit(); };
  $('infoBtn').onclick = function () { info.hidden = !info.hidden; W.sound.pop(); };
  info.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) info.hidden = true; });
  window.addEventListener('popstate', function () {
    var k = location.hash.slice(1);
    if (open && !k) exit(true);
    else if (!open && W.worlds[k]) { go(keys.indexOf(k)); enter(k); }
  });

  $('soundBtn').setAttribute('aria-pressed', W.sound.on);
  $('soundBtn').textContent = W.sound.on ? '🔊' : '🔈';
  $('soundBtn').onclick = function () { var on = W.sound.toggle(); this.setAttribute('aria-pressed', on); this.textContent = on ? '🔊' : '🔈'; };

  /* 시작 */
  var start = location.hash.slice(1);
  go(Math.max(0, keys.indexOf(start)));
  if (W.worlds[start]) setTimeout(function () { enter(start); }, 400);
})();
