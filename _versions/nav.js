/* 보관 버전 페이지 공용 ⚙ 버전 목록. 각 _vX/index.html 끝에서 ../_versions/nav.js 로 불러온다. file:// 에서도 동작. */
(function () {
  var V = [
    ['현재', '../index.html'],
    ['v3.9', '../_v3.9/index.html'],
    ['v3.8', '../_v3.8/index.html'],
    ['v3.7', '../_v3.7/index.html'],
    ['v3.6', '../_v3.6/index.html'],
    ['v3.5', '../_v3.5/index.html'],
    ['v3.4', '../_v3.4/index.html'],
    ['v3.3', '../_v3.3/index.html'],
    ['v3.2 (중간 사본)', '../_v3.2-wip/index.html'],
    ['v3.1 (중간 사본)', '../_v3.1-wip/index.html'],
    ['v3', '../_v3/index.html'],
    ['v2', '../_v2-final/index.html'],
    ['v2 (중간 사본)', '../_v2-snapshot-1202-1950/index.html'],
    ['v1', '../_v1/index.html'],
    ['v0', '../_v0/index.html']
  ];
  var here = decodeURIComponent(location.pathname);
  var css = '#verBtn,#verPop{display:none!important}#vnav{position:fixed;right:18px;bottom:18px;z-index:2147483000;font:13px/1.4 Pretendard,system-ui,sans-serif}' +
    '#vnav button{width:44px;height:44px;border-radius:50%;border:1px solid rgba(0,0,0,.2);background:#0c0c0d;color:#fff;font-size:20px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.25)}' +
    '#vnav ul{position:absolute;right:0;bottom:54px;margin:0;padding:8px;list-style:none;background:#fff;color:#111;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.25);min-width:220px;display:none}' +
    '#vnav.open ul{display:block}#vnav li a{display:block;padding:8px 12px;border-radius:8px;color:inherit;text-decoration:none}' +
    '#vnav li a:hover{background:#f1efe9}#vnav li a.on{background:#ff4d00;color:#fff}#vnav .t{padding:6px 12px 8px;font-size:11px;letter-spacing:.08em;color:#888}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var box = document.createElement('div'); box.id = 'vnav';
  var html = '<ul><li class="t">VERSIONS</li>';
  V.forEach(function (v) {
    var dir = v[1].replace('../', '').replace('index.html', '');
    var on = dir ? here.indexOf('/' + dir) >= 0 : false;
    html += '<li><a href="' + v[1] + '"' + (on ? ' class="on"' : '') + '>' + v[0] + '</a></li>';
  });
  box.innerHTML = html + '</ul><button type="button" aria-label="버전 목록">⚙</button>';
  document.body.appendChild(box);
  box.querySelector('button').onclick = function () { box.classList.toggle('open'); };
})();
