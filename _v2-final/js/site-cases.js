/* 케이스 스터디 4개를 세계 객체의 case 데이터로 그린다. 증거 서랍과 같은 데이터를 쓴다. */
'use strict';
(function () {
  var list = document.getElementById('caseList');
  if (!list) return;
  var N = W.order.length, pad2 = function (n) { return String(n).padStart(2, '0'); };
  var CRIT_CLASS = { 'AI-NATIVE': 'ai', BUILD: 'build', PUBLISH: 'publish', VALIDATE: 'validate' };

  function metric(m) {
    var txt = W.esc(W.metricText(m));
    var b = m.text != null ? '<b class="is-text">' + txt + '</b>'
      : '<b data-count="' + Number(m.value) + '"' + (m.suffix ? ' data-suffix="' + W.esc(m.suffix) + '"' : '') + (m.prefix ? ' data-prefix="' + W.esc(m.prefix) + '"' : '') + '>' + txt + '</b>';
    return '<div class="metric">' + b + '<span>' + W.esc(m.label) + '</span></div>';
  }

  function render(k, i) {
    var w = W.worlds[k], c = w.case || {}, no = w.no || pad2(i + 1);
    var title = w.title || k;
    var meta = c.meta || [];
    var period = '';
    meta.forEach(function (m) { if (m[0] === 'PERIOD') period = m[1]; });
    var chapters = c.chapters || [];
    if (!chapters.length && (c.what || w.line)) chapters = [{ id: 'what', label: '무엇을 하나', crit: [], body: '<p>' + (c.what || W.esc(w.line)) + '</p>' }];

    var h = '';
    h += '<div class="case-open wrap">';
    h += '<div class="rh mono"><span>[' + no + ']</span><span>' + W.esc(title) + '</span><i></i><span>CASE STUDY</span>' + (period ? '<i></i><span>' + W.esc(period) + '</span>' : '') + '</div>';
    h += '<div class="co-grid"><p class="case-no" aria-hidden="true">' + no + '</p><div class="case-head">';
    h += '<p class="case-label mono"><i class="live' + (w.live === false ? ' off' : '') + '" aria-hidden="true"></i>' + W.esc(w.status || title) + '</p>';
    h += '<h2 class="h-l case-h split" id="case-' + k + '-h">' + W.esc(c.headline || title) + '</h2></div>';
    if (meta.length) {
      h += '<dl class="case-meta">' + meta.map(function (m) {
        var v = m[0] === 'STATUS' ? '<span class="st-live"><i class="live' + (w.live === false ? ' off' : '') + '" aria-hidden="true"></i>' + W.esc(m[1]) + '</span>' : W.esc(m[1]);
        return '<div><dt class="mono">' + W.esc(m[0]) + '</dt><dd>' + v + '</dd></div>';
      }).join('') + '</dl>';
    }
    h += '</div></div>';

    h += '<div class="case-body wrap">';
    h += '<nav class="toc" aria-label="' + W.esc(title) + ' 목차"><div class="toc-in"><i class="toc-bar" aria-hidden="true"></i><ol>' +
      chapters.map(function (ch, j) { return '<li><a href="#case-' + k + '-' + ch.id + '" data-ch="' + j + '"><span>' + pad2(j + 1) + '</span>' + W.esc(ch.label) + '</a></li>'; }).join('') +
      '</ol><button class="btn toc-try" type="button" data-enter="' + k + '">써 보기 <span class="arr" aria-hidden="true">↗</span></button></div></nav>';
    h += '<div class="chapters">';
    chapters.forEach(function (ch, j) {
      h += '<section class="chapter' + (ch.fig || ch.viz ? ' has-fig' : '') + '" id="case-' + k + '-' + ch.id + '" data-ch="' + j + '" data-crit="' + (ch.crit || []).join(' ') + '">';
      h += '<div class="ch-top"><h3 class="ch-label">' + W.esc(ch.label) + '</h3><span class="ch-n mono">' + no + '.' + (j + 1) + '</span>' +
        (ch.crit || []).map(function (cr) { return '<span class="crit mono" data-c="' + (CRIT_CLASS[cr] || '') + '">' + W.esc(cr) + '</span>'; }).join('') + '</div>';
      h += '<div class="ch-body">' + (ch.body || '') + '</div>';
      if (ch.fig || ch.viz) h += '<div class="ch-fig">';
      if (ch.fig) {
        var f = ch.fig, url = f.frame === 'browser' ? (f.url || 'sharefolio.kr') : '';
        h += '<figure class="plate' + (f.frame === 'browser' ? ' browser' : '') + '"><button class="plate-in" type="button" data-cursor="VIEW"' + (url ? ' data-url="' + W.esc(url) + '"' : '') + ' aria-label="' + W.esc(f.alt || '') + ' 크게 보기">' +
          '<img src="' + W.esc(f.src) + '" alt="' + W.esc(f.alt || '') + '" loading="lazy" decoding="async"' + (f.w ? ' width="' + f.w + '"' : '') + (f.h ? ' height="' + f.h + '"' : '') + '></button>' +
          '<figcaption class="mono"><span>' + W.esc(f.cap || '') + '</span><span>CLICK TO ENLARGE</span></figcaption></figure>';
      }
      if (ch.viz) h += '<div class="viz-wrap">' + ch.viz + '</div>';
      if (ch.fig || ch.viz) h += '</div>';
      h += '</section>';
    });
    h += '</div>';
    if (c.metrics && c.metrics.length) h += '<div class="metrics">' + c.metrics.map(metric).join('') + '</div>';
    h += '<div class="case-close"><button class="btn magnetic" type="button" data-enter="' + k + '">이 화면에 들어가서 써 보기 <span class="arr" aria-hidden="true">↗</span></button>' +
      '<button class="btn ghost" type="button" data-evidence="' + k + '">근거 모아 보기 <span class="arr" aria-hidden="true">→</span></button>' +
      (c.links && c.links.length ? '<span class="links">' + c.links.map(function (l) { return '<a href="' + W.esc(l.href) + '" target="_blank" rel="noopener" data-cursor="OPEN ↗">' + W.esc(l.label.replace(/\s*↗$/, '')) + ' ↗</a>'; }).join('') + '</span>' : '') +
      '</div>';
    h += '</div>';

    var art = W.h('article', { class: 'case case-' + k, id: 'case-' + k, 'aria-labelledby': 'case-' + k + '-h', html: h });
    list.appendChild(art);
  }

  W.order.forEach(render);

  /* 버튼 */
  list.addEventListener('click', function (e) {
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

  /* 매트릭스: 셀을 누르면 그 기준 태그가 달린 첫 장으로 */
  var mx = document.getElementById('mx');
  if (mx) {
    mx.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-crit]'); if (!b) return;
      var row = b.closest('.mx-row'), key = row.getAttribute('data-key'), crit = b.getAttribute('data-crit');
      var target = b.getAttribute('data-href') ? document.querySelector(b.getAttribute('data-href')) : null;
      if (!target) {
        var art = document.getElementById('case-' + key);
        if (art) target = [].filter.call(art.querySelectorAll('.chapter'), function (s) { return (' ' + s.getAttribute('data-crit') + ' ').indexOf(' ' + crit + ' ') >= 0; })[0] || art;
      }
      if (target) W.stage.scrollToEl(target);
    });
    /* 모바일 아코디언을 같은 표에서 만든다 */
    var acc = document.getElementById('mxAcc'), heads = [].map.call(mx.querySelectorAll('.mx-ch'), function (x) { return x.textContent; });
    [].forEach.call(mx.querySelectorAll('.mx-row:not(.mx-headrow)'), function (row, j) {
      var rh = row.querySelector('.mx-rh');
      var d = W.h('details', j === 0 ? { open: true } : {}, [
        W.h('summary', { html: rh.innerHTML }),
        W.h('dl', {}, [].map.call(row.querySelectorAll('button'), function (b, x) { return W.h('div', {}, [W.h('dt', {}, heads[x]), W.h('dd', {}, b.textContent)]); }))
      ]);
      acc.appendChild(d);
    });
  }

  document.dispatchEvent(new Event('cases:ready'));
})();
