/* 메인 #skills (BRIEF 43·49, refs/44 = refs/9): 연회색 폴더 뒤판 → 스킬 타이포 카드 다섯 장이 부채꼴로 삐져나옴 →
   맨 앞 서리 유리 앞판이 카드 아래를 덮고, 오른쪽 아래 검은 원형 ↗ 버튼 → 아래 큰 제목 SKILLS + 알약 배지(스킬 수).
   올리면 카드가 더 솟으며 부채가 벌어지고 앞판이 살짝 내려간다. 누르면 skills.html.
   스크롤로 들어올 때 카드가 폴더 안에서 솟아오른다(scrub). 숫자는 js/skills-data.js(window.SKILLS.total). */
'use strict';
(function () {
  var box = document.getElementById('sklFan');
  if (!box) return;
  var D = window.SKILLS, n = D && D.total ? D.total.skills : 36, reduce = W.reduce;
  /* 카드에는 스킬 자체를 보여 준다(BRIEF 49): 스킬 이름 큰 타이포 + 한 줄 설명 + SKILL.md 첫 줄. 다른 프로젝트 캡처는 넣지 않는다 */
  var PICK = ['끝까지', '자리비움-자율진행', '작업-위임', '보고만드는_발표덱', 'multi-session-team'];
  var cards = (D && D.cards) || [];
  var CARDS = PICK.map(function (nm) { return cards.filter(function (c) { return c.name === nm; })[0]; }).filter(Boolean);
  /* 부채: 가운데 카드가 맨 앞, 바깥으로 갈수록 뒤·기울기 */
  var FAN = [{ x: -128, y: 30, r: -20, z: 1 }, { x: -64, y: 12, r: -9, z: 2 }, { x: 0, y: 0, r: 0, z: 3 }, { x: 64, y: 12, r: 9, z: 2 }, { x: 128, y: 30, r: 20, z: 1 }];
  var order = [2, 1, 3, 0, 4];   /* 끝까지가 가운데 */
  box.innerHTML =
    '<a class="skf" id="skf" href="skills.html" aria-label="직접 쓴 스킬 ' + n + '개 전부 보기">' +
      '<span class="skf-back" aria-hidden="true"></span>' +
      '<span class="skf-cards" aria-hidden="true">' + CARDS.map(function (c, i) {
        var f = FAN[order[i] != null ? order[i] : i] || FAN[2];
        return '<i class="skf-c skf-t" style="--fx:' + f.x + '%;--fy:' + f.y + '%;--fr:' + f.r + 'deg;z-index:' + f.z + '">' +
          '<span class="skt-md">---<br>name: ' + W.esc(c.name) + '<br>description: ' + W.esc(c.one) + '</span>' +
          '<b class="skt-nm">' + W.esc(c.name).replace(/([_-])/g, '$1<wbr>') + '</b>' +
          '<span class="skt-one">' + W.esc(c.one) + '</span>' +
          '<span class="skt-f">SKILL.md</span></i>';
      }).join('') + '</span>' +
      '<span class="skf-front" aria-hidden="true"><span class="skf-go">↗</span></span>' +
    '</a>' +
    '<p class="skf-title" aria-hidden="true"><b>SKILLS</b><span class="skf-badge">' + n + '</span></p>';
  var skf = box.querySelector('#skf');

  /* 스크롤: 폴더 안에 잠겨 있던 카드가 솟는다 */
  function onScroll() {
    if (reduce) { skf.style.setProperty('--rise', 1); return; }
    var r = box.getBoundingClientRect();
    skf.style.setProperty('--rise', Math.max(0, Math.min(1, (innerHeight * .95 - r.top) / (innerHeight * .5))).toFixed(3));
  }
  var tk = false;
  window.addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(function () { tk = false; onScroll(); }); } }, { passive: true });
  onScroll();
  /* 커서를 따라 폴더 전체가 살짝 기운다 */
  if (W.tilt) W.tilt(box, skf, { max: 4 });
})();
