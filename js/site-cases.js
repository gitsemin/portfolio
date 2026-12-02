/* 케이스 스터디 4개를 세계 객체의 case 데이터로 그린다. 증거 서랍과 같은 데이터를 쓴다.
   접힌 채로 한 화면: 이름 + 무엇을 하는지 한 문장 + 살아 있는 목업 하나 + '써 보기 ▶' + '자세히 ↓'.
   목차, 장 전부, 숫자, 메타는 펼쳤을 때만 보인다. 목업은 그 장의 viz를 옮겨 와 쓰고, 펼치면 제자리로 돌려 놓는다. */
'use strict';
(function () {
  var list = document.getElementById('caseList');
  if (!list) return;
  var pad2 = function (n) { return String(n).padStart(2, '0'); };
  /* 접힌 화면에 쓸 장: 따로 정한 것이 없으면 viz가 있는 첫 장 */
  var MOCK = { jebi: 'bird' };
  var META_LABEL = { ROLE: '맡은 일', PERIOD: '기간', STACK: '만든 재료' };

  function metric(m) {
    var txt = W.esc(W.metricText(m));
    var b = m.text != null ? '<b class="is-text">' + txt + '</b>'
      : '<b data-count="' + Number(m.value) + '"' + (m.suffix ? ' data-suffix="' + W.esc(m.suffix) + '"' : '') + (m.prefix ? ' data-prefix="' + W.esc(m.prefix) + '"' : '') + '>' + txt + '</b>';
    return '<div class="metric">' + b + '<span>' + W.esc(m.label) + '</span></div>';
  }
  function short(w, k) { return String(w.title || k).split(' · ')[0]; }

  function render(k) {
    var w = W.worlds[k], c = w.case || {};
    var title = w.title || k;
    var chapters = c.chapters || [];
    if (!chapters.length && (c.what || w.line)) chapters = [{ id: 'what', label: '무엇을 하나', body: '<p>' + (c.what || W.esc(w.line)) + '</p>' }];
    var mockId = MOCK[k] && chapters.some(function (ch) { return ch.id === MOCK[k] && ch.viz; }) ? MOCK[k] : ((chapters.filter(function (ch) { return ch.viz; })[0] || {}).id);
    var meta = (c.meta || []).filter(function (m) { return META_LABEL[m[0]]; });

    var h = '';
    h += '<div class="case-fold wrap"><div class="cf-text">';
    h += '<p class="cf-st"><i class="live' + (w.live === false ? ' off' : '') + '" aria-hidden="true"></i>' + (w.live === false ? '시제품' : '매일 사용 중') + '</p>';
    h += '<h2 class="case-h" id="case-' + k + '-h">' + W.esc(title) + '</h2>';
    if (w.line) h += '<p class="case-def">' + W.esc(w.line) + '</p>';
    h += '<div class="cf-acts"><button class="btn-try" type="button" data-enter="' + k + '" data-cursor="ENTER →">' + W.esc(short(w, k)) + ' 써 보기 ▶</button>' +
      '<button class="case-toggle" type="button" aria-expanded="false" aria-controls="case-' + k + '-more">자세히 <span class="arr" aria-hidden="true">↓</span></button></div>';
    h += '</div><div class="cf-mock" id="case-' + k + '-mock"></div></div>';

    h += '<div class="case-more" id="case-' + k + '-more" hidden>';
    h += '<div class="wrap cm-head">';
    if (c.headline) h += '<p class="cm-hl">' + W.esc(c.headline) + '</p>';
    if (meta.length) h += '<dl class="case-meta">' + meta.map(function (m) { return '<div><dt>' + META_LABEL[m[0]] + '</dt><dd>' + W.esc(m[1]) + '</dd></div>'; }).join('') + '</dl>';
    h += '</div>';
    h += '<div class="case-body wrap">';
    h += '<nav class="toc" aria-label="' + W.esc(title) + ' 목차"><div class="toc-in"><i class="toc-bar" aria-hidden="true"></i><ol>' +
      chapters.map(function (ch, j) { return '<li><a href="#case-' + k + '-' + ch.id + '" data-ch="' + j + '"><span>' + pad2(j + 1) + '</span>' + W.esc(ch.label) + '</a></li>'; }).join('') +
      '</ol></div></nav>';
    h += '<div class="chapters" id="case-' + k + '-chs">';
    chapters.forEach(function (ch, j) {
      h += '<section class="chapter' + (ch.fig || ch.viz ? ' has-fig' : '') + '" id="case-' + k + '-' + ch.id + '" data-ch="' + j + '" data-crit="' + (ch.crit || []).join(' ') + '">';
      h += '<div class="ch-top"><h3 class="ch-label">' + W.esc(ch.label) + '</h3></div>';
      h += '<div class="ch-body">' + (ch.body || '') + '</div>';
      if (ch.fig || ch.viz) h += '<div class="ch-fig">';
      if (ch.fig) {
        var f = ch.fig, url = f.frame === 'browser' ? (f.url || 'sharefolio.kr') : '';
        h += '<figure class="plate' + (f.frame === 'browser' ? ' browser' : '') + '"><button class="plate-in" type="button" data-cursor="VIEW"' + (url ? ' data-url="' + W.esc(url) + '"' : '') + ' aria-label="' + W.esc(f.alt || '') + ' 크게 보기">' +
          '<img src="' + W.esc(f.src) + '" alt="' + W.esc(f.alt || '') + '" loading="lazy" decoding="async"' + (f.w ? ' width="' + f.w + '"' : '') + (f.h ? ' height="' + f.h + '"' : '') + '></button>' +
          '<figcaption><span>' + W.esc(f.cap || '') + '</span></figcaption></figure>';
      }
      if (ch.viz) h += '<div class="viz-wrap"' + (ch.id === mockId ? ' data-mock="' + k + '"' : '') + '>' + ch.viz + (ch.vizCap ? '<p class="viz-cap">' + W.esc(ch.vizCap) + '</p>' : '') + '</div>';
      if (ch.fig || ch.viz) h += '</div>';
      h += '</section>';
    });
    h += '</div></div>';
    if (c.metrics && c.metrics.length) h += '<div class="wrap"><div class="metrics">' + c.metrics.map(metric).join('') + '</div></div>';
    h += '<div class="wrap case-close"><button class="btn-try" type="button" data-enter="' + k + '" data-cursor="ENTER →">' + W.esc(short(w, k)) + ' 써 보기 ▶</button>' +
      '<button class="txt-btn" type="button" data-evidence="' + k + '">실제 기록 모아 보기</button>' +
      (c.links && c.links.length ? '<span class="links">' + c.links.map(function (l) { return '<a href="' + W.esc(l.href) + '" target="_blank" rel="noopener" data-cursor="OPEN ↗">' + W.esc(l.label.replace(/\s*↗$/, '')) + ' ↗</a>'; }).join('') + '</span>' : '') +
      '<button class="txt-btn case-fold-btn" type="button">접기 <span aria-hidden="true">↑</span></button></div>';
    h += '</div>';

    var art = W.h('article', { class: 'case case-' + k, id: 'case-' + k, 'aria-labelledby': 'case-' + k + '-h', html: h });
    list.appendChild(art);
    [].forEach.call(art.querySelectorAll('.ch-fig svg text'), function (t) { t.closest('.chapter').classList.add('wide'); });
    placeMock(art, false);
  }

  /* 목업을 접힌 칸(false)과 원래 장(true) 사이에서 옮긴다. 살아 있는 캔버스는 노드째 옮겨서 그대로 돈다 */
  function placeMock(art, back) {
    var slot = art.querySelector('.cf-mock'), v = art.querySelector('.viz-wrap[data-mock]');
    if (!slot || !v) return;
    if (back) { var home = art.querySelector('.chapter.has-fig[data-mockhome] .ch-fig'); if (home) home.appendChild(v); }
    else { var ch = v.closest('.chapter'); if (ch) ch.setAttribute('data-mockhome', ''); slot.appendChild(v); }
  }

  function setOpen(art, on) {
    var btn = art.querySelector('.case-toggle'), more = art.querySelector('.case-more');
    if (!btn || art.classList.contains('open') === on) return;
    art.classList.toggle('open', on);
    more.hidden = !on;
    placeMock(art, on);
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    btn.innerHTML = on ? '접기 <span class="arr" aria-hidden="true">↑</span>' : '자세히 <span class="arr" aria-hidden="true">↓</span>';
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    if (!on && art.getBoundingClientRect().top < 0) jump(art);
  }
  function jump(el) { if (W.stage && W.stage.scrollToEl) W.stage.scrollToEl(el, true); else el.scrollIntoView(); }
  /* 숨은 장으로 가야 하면 먼저 펼친다 */
  function reveal(el) { var art = el && el.closest && el.closest('.case'); if (art && el.closest('.case-more')) setOpen(art, true); }
  function flash(el) {
    if (!el || !el.classList) return;
    el.classList.remove('flash-hit'); void el.offsetWidth; el.classList.add('flash-hit');
    setTimeout(function () { el.classList.remove('flash-hit'); }, 2400);
  }

  W.order.forEach(render);

  /* 버튼 */
  list.addEventListener('click', function (e) {
    var t = e.target.closest('.case-toggle');
    if (t) { var art = t.closest('.case'); setOpen(art, !art.classList.contains('open')); return; }
    t = e.target.closest('.case-fold-btn');
    if (t) { setOpen(t.closest('.case'), false); return; }
    var ta = e.target.closest('.toc a');
    if (ta) reveal(document.getElementById(ta.getAttribute('href').slice(1)));
    var b = e.target.closest('[data-enter]');
    if (b) { W.stage && W.stage.enter(b.getAttribute('data-enter'), b); return; }
    b = e.target.closest('[data-evidence]');
    if (b) { W.stage && W.stage.evidence(b.getAttribute('data-evidence'), b); return; }
    b = e.target.closest('.plate-in');
    if (b) {
      var lb = document.getElementById('lightbox'), img = b.querySelector('img');
      if (!lb || !lb.showModal) return window.open(img.src, '_blank');
      lb.querySelector('img').src = img.src; lb.querySelector('img').alt = img.alt;
      lb.querySelector('.lb-cap').textContent = b.parentNode.querySelector('figcaption span').textContent;
      lb.showModal();
      if (W.lenis) W.lenis.stop();
      lb.addEventListener('close', function () { if (W.lenis) W.lenis.start(); }, { once: true });
    }
  });
  var lbx = document.getElementById('lightbox');
  if (lbx) lbx.addEventListener('click', function (e) { if (e.target === lbx) lbx.close(); });

  /* 목차: 지금 읽는 장 */
  if ('IntersectionObserver' in window) {
    [].forEach.call(list.querySelectorAll('.case'), function (art) {
      var links = art.querySelectorAll('.toc a'), bar = art.querySelector('.toc-bar');
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (!en.isIntersecting) return;
          var j = +en.target.getAttribute('data-ch');
          [].forEach.call(links, function (a, x) { a.classList.toggle('on', x === j); if (x === j) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
          var a = links[j];
          if (a && bar) { bar.style.transform = 'translateY(' + a.offsetTop + 'px)'; bar.style.height = a.offsetHeight + 'px'; }
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      [].forEach.call(art.querySelectorAll('.chapter'), function (s) { io.observe(s); });
    });
  }

  /* Receipts: 줄 하나가 링크 하나. 그 케이스로 올라가서 반짝인다 */
  var rc = document.getElementById('mx');
  if (rc) rc.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-case]'); if (!a) return;
    var art = document.getElementById('case-' + a.getAttribute('data-case')); if (!art) return;
    e.preventDefault();
    if (W.stage && W.stage.scrollToEl) W.stage.scrollToEl(art); else art.scrollIntoView({ behavior: 'smooth' });
    flash(art.querySelector('.case-fold') || art);
  });

  document.dispatchEvent(new Event('cases:ready'));
})();
