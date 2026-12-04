/* 메인 #skills (BRIEF 43·49, V34 A-43): 연회색 폴더 뒤판 → 흰 종이 타이포 카드 다섯 장이 부채(-16/-8/0/8/16°)로 솟음 →
   맨 앞 서리 유리 앞판이 카드의 빈 아랫부분만 덮는다. 앞판은 폴더 겉면 라벨(~/.claude/skills · 스킬 수 · 한 줄) + 검은 원 ↗.
   카드 = 잉크 타이포만: SKILL.md / 이름 / 한 줄 / files N. 색 띠·다른 프로젝트 캡처 없음.
   올리면 카드가 36px 더 솟고 앞판이 12px 내려간다. 누르면 skills.html. 스킬 수는 skills-data.js의 cards 길이 하나로. */
'use strict';
(function () {
  var box = document.getElementById('sklFan');
  if (!box) return;
  var D = window.SKILLS || {}, reduce = W.reduce;
  var n = D.cards ? D.cards.length : (D.total ? D.total.skills : 0);
  var items = D.skills || [];
  /* 본문 속 스킬 수(일하는 방식 단계 등)도 같은 숫자 하나로 */
  if (n) [].forEach.call(document.querySelectorAll('[data-skill-count]'), function (e) { e.textContent = n; });
  function item(nm) { return items.filter(function (s) { return s.name === nm; })[0] || {}; }
  /* 끝까지 / multi-session-team / 보고만드는_발표덱 / 대학봇 8종 / seminvideo (왼쪽→오른쪽) */
  var CARDS = [
    { nm: 'multi-session-team', s: item('multi-session-team') },
    { nm: '보고만드는_발표덱', s: item('보고만드는_발표덱') },
    { nm: '끝까지', s: item('끝까지') },
    { nm: '대학봇 8종', s: item('대학봇') },
    { nm: 'seminvideo', s: item('seminvideo') }
  ];
  var ANG = [-16, -8, 0, 8, 16], OFF = [-2, -1, 0, 1, 2], Z = [1, 2, 3, 2, 1], DROP = [7, 2.5, 0, 2.5, 7];
  box.innerHTML =
    '<a class="skf skf4" id="skf" href="skills.html" aria-label="직접 쓴 스킬 ' + n + '개 전부 보기">' +
      '<span class="skf-back" aria-hidden="true"></span>' +
      '<span class="skf-cards" aria-hidden="true">' + CARDS.map(function (c, i) {
        var one = c.s.one || '', files = c.s.files;
        return '<i class="skc ' + (i < 2 ? 'skc-l' : i > 2 ? 'skc-r' : 'skc-m') + '" style="--o:' + OFF[i] + ';--a:' + ANG[i] + 'deg;--dy:' + DROP[i] + '%;z-index:' + Z[i] + '">' +
          '<span class="skc-md">SKILL.md</span>' +
          '<b class="skc-nm">' + W.esc(c.nm).replace(/([_-])/g, '$1<wbr>') + '</b>' +
          '<span class="skc-one">' + W.esc(one) + '</span>' +
          (files ? '<span class="skc-f">files ' + files + '</span>' : '') + '</i>';
      }).join('') + '</span>' +
      /* 앞판 = 폴더 겉면 라벨: 경로 / 스킬 수 / 한 줄 + 파일·줄 수(skills-data.js total) */
      '<span class="skf-front" aria-hidden="true"><span class="skf-lbl">' +
        '<span class="skf-path">~/.claude/skills</span>' +
        '<span class="skf-sum"><b class="skf-n">' + n + '</b><span class="skf-u">skills</span>' +
          '<span class="skf-txt"><span class="skf-one">직접 쓴 작업 절차서</span>' +
          (D.total ? '<span class="skf-meta">' + D.total.files + ' files · SKILL.md ' + D.total.lines.toLocaleString('en-US') + '줄</span>' : '') + '</span></span>' +
      '</span><span class="skf-go">↗</span></span>' +
    '</a>' +
    '<p class="skf-swipe" aria-hidden="true">끌어서 넘기기 · 누르면 전부 보기</p>';
  var skf = box.querySelector('#skf');
  /* 제목은 도트 영문 하나 + 스킬 수 칩 (V34 리뷰 8: 'SKILLS' 두 번째 제목은 뺐다) */
  var hd = document.querySelector('#skills .skl-head .h-en');
  if (hd && n && !hd.querySelector('.skl-count')) hd.insertAdjacentHTML('beforeend', '<span class="skl-count" aria-label="스킬 ' + n + '개">' + n + '</span>');

  /* 스크롤: 폴더 안에 잠겨 있던 카드가 솟는다 */
  /* 성능(2026-12-04): 읽기(rect)와 쓰기(--rise)를 W.frame 단계로 나누고, 값이 그대로면 큰 상자의 변수를 다시 쓰지 않는다 */
  var curRise = null;
  function measure() {
    if (reduce) return '1';
    var r = box.getBoundingClientRect();
    return Math.max(0, Math.min(1, (innerHeight * .95 - r.top) / (innerHeight * .5))).toFixed(3);
  }
  function apply(v) { if (v !== curRise) { curRise = v; skf.style.setProperty('--rise', v); } }
  function onScroll() { apply(measure()); }
  /* 화면 근처에 있을 때만 스크롤을 잰다(V34 리뷰 10) */
  var tk = false, near = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { near = es[0].isIntersecting; if (near) onScroll(); }, { rootMargin: '300px 0px' }).observe(box);
  window.addEventListener('scroll', function () { if (near && !tk) { tk = true; W.frame.read(function () { tk = false; var v = measure(); W.frame.write(function () { apply(v); }); }); } }, { passive: true });
  onScroll();
  if (W.tilt) W.tilt(box, skf, { max: 3 });
})();
