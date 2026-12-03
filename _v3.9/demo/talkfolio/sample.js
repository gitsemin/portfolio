/* 포트폴리오 사이트용 덧붙임 (원본 Talkfolio 앱에는 없다).
 * 1) 샘플 작업으로 시작: 주소에 #sample이 있거나 "샘플 작업으로 해 보기"를 누르면
 *    업로드 화면을 sample-data.js의 그림과 제목으로 채운다. 방문자는 "자랑 시작"만 누르면 된다.
 * 2) 바깥 페이지(가상 데스크톱)에 지금 화면 상태와 몇몇 요소의 위치를 postMessage로 알린다.
 *    file://에서는 iframe 안을 직접 읽을 수 없어서, 코치마크가 앱 안 버튼을 가리키려면 이 길이 필요하다.
 * app.js 뒤에 읽는다. app.js의 전역 함수(render, viewList, viewUpload)를 감싸기만 하고 고치지 않는다. */
(function () {
  var S = window.TALK_SAMPLE;
  var embedded = window.parent && window.parent !== window;

  function sampleRec() {
    return { id: newFileId(), name: S.name, type: 'image/jpeg', thumb: S.thumb, full: S.full };
  }
  function useSample() {
    if (!S) return;
    state.modal = null; state.lightbox = null; state.projectId = null;
    state.draft = { title: S.title, kind: S.kind || 'done', files: [sampleRec()], sample: true };
    state.screen = 'upload';
    render();
  }
  function sampleBtn(cls, text) {
    return el('button', { class: cls + ' tf-sample', type: 'button', text: text, onclick: useSample });
  }

  if (S) {
    var baseList = viewList;
    viewList = function () {
      var node = baseList();
      var cta = node.querySelector('.hero-cta');
      if (cta) cta.appendChild(sampleBtn('ghost lg', '샘플 작업으로 해 보기'));
      else {
        var head = node.querySelector('.page-head');
        if (head) head.appendChild(sampleBtn('ghost sm', '샘플 작업으로 해 보기'));
      }
      return node;
    };

    var baseUpload = viewUpload;
    viewUpload = function () {
      var node = baseUpload();
      var d = state.draft || {};
      var media = node.querySelector('.upload-media');
      if (!d.files || !d.files.length) {
        if (media) media.appendChild(el('div', { class: 'tf-sample-row' }, [
          el('span', { text: '올릴 사진이 없으면' }), sampleBtn('ghost sm', '샘플 작업으로 채우기')
        ]));
      } else if (d.sample) {
        var form = node.querySelector('.upload-form h1');
        if (form) form.insertAdjacentElement('afterend', el('p', { class: 'tf-sample-note', text: '샘플 작업을 올려 뒀어. 내 사진으로 바꾸려면 왼쪽에서 빼고 새로 올리면 돼.' }));
      }
      return node;
    };
  }

  /* ---------- 바깥 페이지에 상태 알리기 ---------- */
  function box(sel) {
    var n = typeof sel === 'string' ? document.querySelector(sel) : sel;
    if (!n) return null;
    var r = n.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)];
  }
  var lastSent = '';
  function report() {
    if (!embedded) return;
    var p = currentProject();
    var ans = document.getElementById('answer');
    var msg = {
      src: 'talkfolio',
      screen: state.screen,
      sample: !!(state.draft && state.draft.sample) || !!(p && p.files && p.files[0] && p.files[0].name === (S && S.name)),
      filled: p ? filledCount(p) : 0,
      answered: p ? p.qa.length : 0,
      rects: {
        sampleBtn: box('.tf-sample'),
        start: box('#startbtn'),
        answer: box((ans && ans.closest('.cv-callout, .ci-compose, form, .compose')) || ans || '.cv-callout.active'),
        slots: box('.cv-slots') || box('.segs'),
        result: box('.rhead')
      },
      vw: innerWidth, vh: innerHeight
    };
    var key = JSON.stringify(msg);
    if (key === lastSent) return;
    lastSent = key;
    try { window.parent.postMessage(msg, '*'); } catch (e) { /* 바깥이 없어도 앱은 그대로 */ }
  }

  var baseRender = render;
  render = function () { baseRender(); report(); };

  if (embedded) {
    window.addEventListener('message', function (e) {
      if (e.source !== window.parent || !e.data || e.data.src !== 'talk-site') return;
      if (e.data.cmd === 'sample') useSample();
      if (e.data.cmd === 'ping') { lastSent = ''; report(); }
      if (e.data.cmd === 'reveal') {
        var t = document.querySelector({ slots: '.cv-slots, .ci-cells, .segs', answer: '#answer', start: '#startbtn' }[e.data.what] || '#app');
        if (t) t.scrollIntoView({ block: e.data.what === 'start' && innerWidth < 761 ? 'center' : 'nearest', behavior: 'smooth' });  /* 자랑 시작 아래에 코치 말풍선 자리를 남긴다 */
      }
    });
    window.addEventListener('scroll', report, { passive: true });
    window.addEventListener('resize', report);
    setInterval(report, 400);
  }

  /* app.js가 이미 한 번 그렸으므로, 감싼 화면으로 다시 그린다 */
  if (/^#sample\b/.test(location.hash) && S) useSample();
  else render();
})();
