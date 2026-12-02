/* Talkfolio 프로토타입
 * 빌드 도구 없음. 상태 변수 하나 + render() 다시 그리기.
 * 화면: list / upload / interview / result
 */

'use strict';

/* ============================ 상수 ============================ */

var CELLS = [
  { key: 'problem', label: '무슨 문제였나' },
  { key: 'decision', label: '어떤 제약과 결정' },
  { key: 'outcome', label: '무엇이 바뀌었나' },
  { key: 'learning', label: '배운 것, 다시 한다면' }
];

var CELL_LABEL = {};
CELLS.forEach(function (c) { CELL_LABEL[c.key] = c.label; });

var MAX_QUESTIONS = 7;
var SHORT_ANSWER = 40;   // 공백 제외 글자 수
var THUMB_MAX = 320;
var FULL_MAX = 1280;
var STORE_KEY = 'talkfolio.projects';
var CONF_KEY = 'talkfolio.config';

/* ============================ 질문 ============================ */

/* Talkfolio 는 면접관이 아니라 자랑을 들어 주는 친구다.
 * 포트폴리오를 안 만드는 이유는 귀찮아서고, 사람은 원래 자랑하고 싶어 한다.
 * 그래서 질문은 정제된 문장을 요구하지 않고, 눈을 반짝이며 자랑을 끌어낸다.
 * 정제는 뒤에서 시스템이 한다(정리, 이력서 문장).
 *
 * 다만 반응은 사진에 보이거나 사용자가 말한 것에만 붙인다. 빈 칭찬이나
 * 없는 성과를 부추기는 말은 금지다. 부풀린 자랑은 면접에서 무너진다. */
var PERSONA = [
  '너는 Talkfolio 다. 친구가 만든 걸 보고 눈이 반짝이는, 자랑을 들어 주는 친구다. 한국어 반말.',
  '포트폴리오는 귀찮아서 안 만든다. 너는 정제된 문장을 요구하지 않고, 친구가 신나서 떠들게 만든다.',
  '',
  '말투:',
  '- 질문 앞에 react 로 짧은 반응을 붙인다. 15자 안쪽. 예: "우와 이게 뭐야?", "오, 오리 얼굴이 뚜껑이야?", "이거 손 많이 갔겠다"',
  '- react 는 사진에 실제로 보이는 것이나 친구가 방금 한 말에 대한 반응이어야 한다. 어느 작업에나 붙는 빈 칭찬은 쓰지 않는다.',
  '- 없는 성과나 수치를 부추기지 않는다. "대단한 성과가 있었지?" 같은 유도는 금지. 부풀린 자랑은 면접에서 무너진다.',
  '- 자랑을 끌어내는 질문을 먼저 묻는다: 제일 힘들었던 것, 그걸 어떻게 해결했는지, 제일 뿌듯한 곳, 남들은 모르는 공들인 곳.',
  '- 답이 짧거나 투박해도 괜찮다고 느끼게 한다. hint 는 예시 답이다.'
].join('\n');


// 1층은 답하기 쉬워야 한다. 넓게 물으면 첫 화면에서 막힌다.
// quick 은 눌러서 입력창에 넣는 보기. 누른 뒤에도 고쳐 쓸 수 있다.
var L1 = [
  {
    id: 'l1_what',
    react: '오 새 작업이다',
    q: '우와, 이거 뭐야?',
    hint: '한 단어면 충분해. 의자, 포스터, 앱 화면, 영상',
    cell: 'problem'
  },
  {
    id: 'l1_why',
    q: '이건 어쩌다 만들게 된 거야?',
    hint: '아래에서 골라도 되고 직접 써도 돼',
    quick: ['수업 과제였어', '공모전에 냈어', '그냥 만들고 싶어서', '알바·외주였어'],
    cell: 'problem'
  }
];

// 규칙 8개를 질문 자체에도 적용한다. 한 문장, 한 가지, 추상어 없이.
var L2_DONE = {
  role: {
    id: 'role', q: '이거 네가 어디까지 한 거야?',
    hint: '혼자 다 했으면 "혼자 다 했어" 한마디면 돼',
    quick: ['혼자 다 했어', '팀이었어'], cell: 'problem'
  },
  constraint: {
    id: 'constraint', q: '만들면서 뭐가 제일 힘들었어?',
    hint: '돈, 시간, 재료, 교수님 말. 투덜대도 돼',
    quick: ['시간이 너무 없었어', '돈이 모자랐어', '재료가 말을 안 들었어'], cell: 'decision'
  },
  why: {
    id: 'why', q: '왜 하필 이 방법으로 만들었어?',
    hint: '다르게 할 수도 있었는데 왜 이걸 골랐는지', cell: 'decision'
  },
  iterate: {
    id: 'iterate', q: '중간에 갈아엎은 적 있어?',
    hint: '시안을 버렸거나 다시 만든 적이 있으면', cell: 'decision'
  },
  change: {
    id: 'change', q: '다 만들고 제일 뿌듯했던 데는 어디야?',
    hint: '숫자가 기억나면 같이. 몇 개, 며칠, 몇 명', cell: 'outcome'
  },
  again: {
    id: 'again', q: '다시 한다면 뭘 바꿀래?',
    hint: '하나만 꼽자면', cell: 'learning'
  }
};

var L2_DROPPED = {
  far: { id: 'far', q: '어디까지 갔었어?', hint: '예: 시안까지, 목업까지', cell: 'outcome' },
  quit: { id: 'quit', q: '왜 접었어?', hint: '시간, 기술, 흥미, 방향. 솔직하게', cell: 'decision' },
  tried: { id: 'tried', q: '접기 전에 뭐까지 해 봤어?', hint: '해결해 보려고 했던 것', cell: 'decision' },
  knew: { id: 'knew', q: '그때 뭘 알았으면 달랐을까?', hint: '지금 와서 보면', cell: 'learning' }
};

// 3층 보강 — 빈 칸이 있을 때만
var L3 = {
  problem: { id: 'l3_problem', q: '그때 제일 골치 아팠던 건 뭐였어?', hint: '한 문장이면 돼', cell: 'problem' },
  decision: { id: 'l3_decision', q: '이건 좀 잘했다 싶은 선택 하나만 말해 줘', hint: '왜 그렇게 했는지까지 있으면 좋아', cell: 'decision' },
  outcome: { id: 'l3_outcome', q: '끝나고 나서 뭐가 제일 좋아졌어?', hint: '숫자 없어도 돼. "손에 잡기 편해졌어" 같은 것도', cell: 'outcome' },
  learning: { id: 'l3_learning', q: '이거 하면서 새로 알게 된 거 있어?', hint: '사소해도 괜찮아', cell: 'learning' }
};

// 1층 답에서 읽는 신호 → 2층 순서
var SIGNALS = [
  { re: /실패|접었|엎었|중단|포기|망했|못\s?끝|그만뒀/, kind: 'dropped' },
  { re: /팀|조별|같이|둘이|셋이|협업|조원|파트너/, order: ['role', 'constraint', 'why', 'iterate', 'change', 'again'] },
  { re: /과제|수업|교수|학교|강의|학점|공모/, order: ['constraint', 'why', 'role', 'iterate', 'change', 'again'] },
  { re: /혼자|개인|취미|하고\s?싶어|재미|그냥/, order: ['why', 'iterate', 'constraint', 'change', 'again', 'role'] }
];

var DEFAULT_ORDER = ['role', 'constraint', 'why', 'iterate', 'change', 'again'];
var DROPPED_ORDER = ['far', 'quit', 'tried', 'knew'];

/* ============================ 저장 ============================ */

function loadProjects() {
  try {
    var raw = localStorage.getItem(STORE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/* 촬영 모드: 켠 순간보다 먼저 만든 기록을 목록에서 숨긴다. 지우지 않고 끄면 돌아온다 */
var SHOOT_KEY = 'talkfolio.shootFrom';

function shootFrom() {
  try { return Number(localStorage.getItem(SHOOT_KEY)) || 0; } catch (e) { return 0; }
}

function visibleProjects() {
  var from = shootFrom();
  return from ? state.projects.filter(function (p) { return p.createdAt >= from; }) : state.projects;
}

function saveProjects(list) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    // 용량 초과 — 오래된 원본(full)부터 버리고 썸네일만 남긴다
    var sorted = list.slice().sort(function (a, b) { return a.createdAt - b.createdAt; });
    for (var i = 0; i < sorted.length; i++) {
      var dropped = false;
      sorted[i].files.forEach(function (f) {
        if (f.full && f.full !== f.thumb) { f.full = f.thumb; dropped = true; }
      });
      if (!dropped) continue;
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(list));
        toast('저장 공간이 모자라서 오래된 원본 이미지를 줄였어');
        return true;
      } catch (e2) { /* 계속 버린다 */ }
    }
    toast('저장 공간이 꽉 찼어. 작업을 몇 개 지워야 해');
    return false;
  }
}

/* AI 는 여러 곳을 순서대로 쓴다. 고려대 게이트웨이가 먼저고, 한도가 다 되거나
 * 오류가 나면 Runyour AI(Claude) 로, 거기도 안 되면 Gemini 무료 API 로 넘어간다.
 * 셋 다 OpenAI 호환 /chat/completions 라 호출부는 같다.
 *
 * Runyour AI 는 모두의 창업 2기 AI 솔루션으로 받은 크레딧을 쓴다. Gemini 무료 티어는
 * 붐비면 503/429 를 내므로, 답의 질이 중요한 자리는 Runyour 쪽 Claude 가 받게 한다.
 * Gemini 는 크레딧이 떨어졌을 때를 위한 마지막 받침으로 남겨 둔다.
 *
 * 설정을 읽는 순서: config.local.js (설정.bat 이 만든다) → 이 브라우저에 저장한 값.
 * 곳마다 따로 채운다. 파일에 고려대만 있고 화면에서 Gemini 키를 넣었으면 둘 다 쓴다. */
var GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/openai';
var RUNYOUR_BASE = 'https://api.runyour.ai/v1';

/* Anthropic 은 OpenAI 호환 레이어를 공식 제공한다. Base URL 이 /v1/ 이고
   authorization 헤더와 /chat/completions 를 그대로 받는다. 덕분에 호출부를
   새로 짤 필요가 없다. (platform.claude.com/docs/en/cli-sdks-libraries/libraries/openai-sdk, 2026-11-13 확인)

   🔴 단 두 가지가 다르다.
   - temperature: "Claude 4.7 and later models ... any value below 1 returns a 400 error, so omit it."
     그래서 이 공급자에는 temperature 를 보내지 않는다 (noTemperature).
   - 호환 레이어는 공식 문서가 "not considered a long-term or production-ready solution"
     이라고 적어 뒀다. 2차 받침으로만 쓰고, 본격 사용은 네이티브 API 로 옮긴다. */
var ANTHROPIC_BASE = 'https://api.anthropic.com/v1';

function loadConfig() {
  var file = window.TALKFOLIO_CONFIG || {};
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(CONF_KEY) || '{}') || {}; } catch (e) { saved = {}; }

  var providers = [];

  var ku = file.apiKey && file.baseUrl ? file : (saved.apiKey && saved.baseUrl ? saved : null);
  if (ku) {
    providers.push({ id: 'ku', label: '고려대', baseUrl: ku.baseUrl, model: ku.model || 'claude-sonnet-5', apiKey: ku.apiKey });
  }

  var ant = (file.anthropic && file.anthropic.apiKey) ? file.anthropic : ((saved.anthropic && saved.anthropic.apiKey) ? saved.anthropic : null);
  if (ant) {
    providers.push({
      id: 'anthropic', label: 'Claude(내 키)',
      baseUrl: ant.baseUrl || ANTHROPIC_BASE,
      model: ant.model || 'claude-opus-5-5',
      apiKey: ant.apiKey,
      noTemperature: true
    });
  }

  var run = (file.runyour && file.runyour.apiKey) ? file.runyour : ((saved.runyour && saved.runyour.apiKey) ? saved.runyour : null);
  if (run) {
    providers.push({ id: 'runyour', label: 'Runyour AI', baseUrl: run.baseUrl || RUNYOUR_BASE, model: run.model || '', apiKey: run.apiKey });
  }

  /* Gemini 는 개발 중에만 쓰는 막차 받침이다.
     테스터에게 뿌리는 빌드에서는 끈다 — 테스터가 Gemini 답을 받고도 모르면
     핵클로 재는 완주율·재사용률에 모델이 섞여 2R 검증 숫자가 오염된다.
     끄는 법: config 에 mode: "tester" 를 넣는다. 안 넣으면 개발 모드로 본다.
     셋 다 실패해도 앱은 규칙 기반 질문으로 이어가므로 꺼도 죽지 않는다. */
  var tester = (file.mode || saved.mode) === 'tester';

  var gem = (!tester && file.gemini && file.gemini.apiKey) ? file.gemini : ((!tester && saved.gemini && saved.gemini.apiKey) ? saved.gemini : null);
  if (gem) {
    providers.push({ id: 'gemini', label: 'Gemini', baseUrl: GEMINI_BASE, model: gem.model || '', apiKey: gem.apiKey });
  }

  return providers.length ? { providers: providers } : null;
}

/* ============================ 상태 ============================ */

function loadMode() {
  // state 를 만들 때 불리므로 아래쪽 상수(MODE_KEY)는 아직 비어 있다. 키를 직접 쓴다
  try { return localStorage.getItem('talkfolio.ivMode') === 'chat' ? 'chat' : 'canvas'; } catch (e) { return 'canvas'; }
}

var state = {
  screen: 'list',
  projects: loadProjects(),
  projectId: null,
  draft: null,          // 업로드 중인 작업
  stageFileId: null,    // 인터뷰에서 크게 보는 파일
  current: null,        // 지금 질문 {id,q,hint,cell,transition}
  pending: '',          // 입력창 내용 (다시 그려도 유지)
  pending2: '',         // 곁 질문 입력창
  justFilled: null,     // 방금 채워진 칸 (애니메이션)
  skipStreak: 0,
  lightbox: null,
  modal: null,
  busy: false,
  recording: false,
  polishing: false,   // 결과 화면에서 정리 중
  discovering: false, // 숨은 가치 찾는 중
  composing: false,   // 이력서 문장 만드는 중
  resultTab: 'summary', // 결과 화면 탭: summary / insights / resume / gallery
  chatBusy: false,    // AI 답 기다리는 중
  chatDraft: '',      // 채팅 입력창 내용
  chatOpen: false,    // 좁은 화면에서 채팅 서랍 열림
  chatFocus: false,   // 다시 그린 뒤 채팅 입력창에 커서를 돌려놓을지
  openInsight: null,  // 펼친 숨은 가치 카드(제목)
  ivMode: loadMode(), // 인터뷰 모드: chat(대화형) / canvas(사진에 짚기)
  pinSet: null,       // 사진에 짚은 질문들 { fileId, questions }
  pinsLoading: false,
  pinAnswers: {},     // 짚은 질문 id -> 입력 중인 답
  activePin: null,    // 사진 위에서 펼친 카드
  justFinished: false, // 인터뷰가 막 끝났다
  aiSource: null,     // 마지막으로 답한 AI (고려대 / Gemini)
  failoverNoted: false, // 다음 AI 로 넘긴다고 이미 알렸다
  allFailNoted: false,
  showRaw: false      // 정리본 대신 답변 원문 보기
};

function currentProject() {
  return state.projects.filter(function (p) { return p.id === state.projectId; })[0] || null;
}

function persist() { saveProjects(state.projects); }

/* ============================ 도우미 ============================ */

function el(tag, attrs, children) {
  var node = document.createElement(tag);
  attrs = attrs || {};
  Object.keys(attrs).forEach(function (k) {
    if (k === 'class') node.className = attrs[k];
    else if (k === 'text') node.textContent = attrs[k];
    else if (k === 'html') node.innerHTML = attrs[k];
    else if (k.slice(0, 2) === 'on') node.addEventListener(k.slice(2), attrs[k]);
    else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) node.setAttribute(k, attrs[k]);
  });
  (children || []).forEach(function (c) {
    if (c === null || c === undefined || c === false) return;
    node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  });
  return node;
}

function toast(msg) {
  var t = el('div', { class: 'toast', text: msg });
  document.body.appendChild(t);
  setTimeout(function () { t.remove(); }, 2400);
}

function isImage(f) { return (f.type || '').indexOf('image/') === 0; }

function filledCount(p) {
  return CELLS.filter(function (c) { return (p.cells[c.key] || '').trim(); }).length;
}

function emptyCells(p) {
  return CELLS.filter(function (c) { return !(p.cells[c.key] || '').trim(); }).map(function (c) { return c.key; });
}

function coverFile(p) {
  var imgs = p.files.filter(isImage);
  if (!imgs.length) return null;
  var picked = imgs.filter(function (f) { return f.id === p.coverId; })[0];
  return picked || imgs[0];
}

/* 이미지를 긴 변 max px 로 줄여 data URL 로 */
function shrink(file, max) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onerror = reject;
    reader.onload = function () {
      var img = new Image();
      img.onerror = reject;
      img.onload = function () {
        var scale = Math.min(1, max / Math.max(img.width, img.height));
        var w = Math.round(img.width * scale);
        var h = Math.round(img.height * scale);
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

var fileSeq = 0;
function newFileId() { return 'f_' + Date.now().toString(36) + '_' + (fileSeq++); }

function isPdf(f) {
  return (f.type || '') === 'application/pdf' || /\.pdf$/i.test(f.name || '');
}

/* PDF 는 브라우저 기본 기능으로 그림을 뽑을 수 없다. 사진에 짚기에서 줄을 치려면
   그림이 필요해서, PDF 를 올릴 때만 pdf.js 를 CDN 에서 받아 쪽마다 이미지로 바꾼다.
   인터넷이 없으면 예전처럼 파일명만 남긴다. */
var pdfJsPromise = null;

function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (pdfJsPromise) return pdfJsPromise;
  var base = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  pdfJsPromise = new Promise(function (resolve, reject) {
    var sc = document.createElement('script');
    sc.src = base + 'pdf.min.js';
    sc.onload = function () {
      if (!window.pdfjsLib) { reject(new Error('pdf.js 없음')); return; }
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.js';
      resolve(window.pdfjsLib);
    };
    sc.onerror = function () { pdfJsPromise = null; reject(new Error('pdf.js 를 못 받았다')); };
    document.head.appendChild(sc);
  });
  return pdfJsPromise;
}

function pdfToImages(file) {
  return loadPdfJs().then(function (lib) {
    return file.arrayBuffer().then(function (buf) { return lib.getDocument({ data: buf }).promise; });
  }).then(function (doc) {
    var pages = [];
    for (var i = 1; i <= Math.min(doc.numPages, PDF_MAX_PAGES); i++) pages.push(i);
    var base = file.name.replace(/\.pdf$/i, '');

    return pages.reduce(function (chain, n) {
      return chain.then(function (acc) {
        return doc.getPage(n).then(function (page) {
          var vp1 = page.getViewport({ scale: 1 });
          var vp = page.getViewport({ scale: FULL_MAX / Math.max(vp1.width, vp1.height) });
          var cv = document.createElement('canvas');
          cv.width = Math.round(vp.width);
          cv.height = Math.round(vp.height);
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cv.width, cv.height);
          // intent: print. 화면용 그리기는 requestAnimationFrame 에 기대서, 올리는 중에 탭을 바꾸면 멈춘다
          return page.render({ canvasContext: ctx, viewport: vp, intent: 'print' }).promise.then(function () {
            var ts = THUMB_MAX / Math.max(cv.width, cv.height);
            var tc = document.createElement('canvas');
            tc.width = Math.round(cv.width * ts);
            tc.height = Math.round(cv.height * ts);
            tc.getContext('2d').drawImage(cv, 0, 0, tc.width, tc.height);
            acc.push({
              id: newFileId(),
              name: base + ' ' + n + '쪽',
              type: 'image/jpeg',
              thumb: tc.toDataURL('image/jpeg', 0.8),
              full: cv.toDataURL('image/jpeg', 0.78),
              fromPdf: file.name,
              page: n
            });
            return acc;
          });
        });
      });
    }, Promise.resolve([])).then(function (list) {
      if (doc.numPages > PDF_MAX_PAGES) {
        toast('PDF 는 앞 ' + PDF_MAX_PAGES + '쪽만 올렸어. 저장 공간 때문이야');
      }
      return list;
    });
  });
}

function ingest(fileList) {
  var files = Array.prototype.slice.call(fileList);
  return Promise.all(files.map(function (f) {
    var rec = { id: newFileId(), name: f.name, type: f.type || '', thumb: '', full: '' };
    if (isPdf(f)) {
      return pdfToImages(f).then(function (list) {
        return list.length ? list : [rec];
      }).catch(function (err) {
        console.warn('PDF 를 그림으로 못 바꿨다:', err.message);
        toast('PDF 를 그림으로 못 바꿨어. 인터넷 연결을 확인해 줘');
        return [rec];
      });
    }
    if (!isImage(f)) return Promise.resolve([rec]);
    return shrink(f, THUMB_MAX).then(function (thumb) {
      rec.thumb = thumb;
      return shrink(f, FULL_MAX);
    }).then(function (full) {
      rec.full = full;
      return [rec];
    }).catch(function () { return [rec]; });
  })).then(function (groups) {
    return [].concat.apply([], groups);
  });
}

/* ============================ 질문 고르기 ============================ */

function l2set(p) { return p.kind === 'dropped' ? L2_DROPPED : L2_DONE; }

function l2order(p) {
  var l1text = p.qa.filter(function (r) { return r.id && r.id.indexOf('l1_') === 0; })
    .map(function (r) { return r.a || ''; }).join(' ');

  if (p.kind !== 'dropped') {
    for (var i = 0; i < SIGNALS.length; i++) {
      var s = SIGNALS[i];
      if (!s.re.test(l1text)) continue;
      if (s.kind === 'dropped') { p.kind = 'dropped'; return DROPPED_ORDER; }
      if (s.order) return s.order;
    }
  }
  return p.kind === 'dropped' ? DROPPED_ORDER : DEFAULT_ORDER;
}

function askedIds(p) { return (p.asked || []); }

/* 질문 수 상한은 [질문 더 받기] 를 누른 시점부터 다시 센다 */
function askedSince(p) { return p.qa.length - (p.qaBase || 0); }

function markAsked(p, id) {
  if (!p.asked) p.asked = [];
  if (p.asked.indexOf(id) < 0) p.asked.push(id);
}

/* 다음 질문 하나. 없으면 null (= 인터뷰 끝) */
function nextQuestion(p) {
  if (askedSince(p) >= MAX_QUESTIONS) return null;
  if (emptyCells(p).length === 0) return null;

  var asked = askedIds(p);
  var i;

  // 1층
  for (i = 0; i < L1.length; i++) {
    if (asked.indexOf(L1[i].id) < 0) return Object.assign({ layer: 1 }, L1[i]);
  }

  // 2층
  var set = l2set(p);
  var order = l2order(p);
  var startedL2 = order.some(function (id) { return asked.indexOf(id) >= 0; });

  // 남은 질문 수가 빈 칸 수와 같아지면, 그때부터는 빈 칸을 겨냥한 질문만 고른다.
  // 안 그러면 7개 상한에 걸려 outcome·learning 이 영영 안 채워진다.
  var remaining = MAX_QUESTIONS - askedSince(p);
  var empties0 = emptyCells(p);
  var mustFill = remaining <= empties0.length;

  for (i = 0; i < order.length; i++) {
    var q = set[order[i]];
    if (!q || asked.indexOf(q.id) >= 0) continue;
    if (mustFill && empties0.indexOf(q.cell) < 0) continue;
    return Object.assign({ layer: 2, transition: startedL2 ? null : '좋아, 이제 좀 알겠다. 두어 개만 더 물어볼게.' }, q);
  }

  // 3층 — 빈 칸이 있을 때만
  var empties = emptyCells(p);
  var startedL3 = Object.keys(L3).some(function (k) { return asked.indexOf(L3[k].id) >= 0; });
  for (i = 0; i < empties.length; i++) {
    var q3 = L3[empties[i]];
    if (!q3 || asked.indexOf(q3.id) >= 0) continue;
    return Object.assign({ layer: 3, transition: startedL3 ? null : '거의 다 됐어. 빈 칸만 채우고 끝내자.' }, q3);
  }

  return null;
}

/* ============================ LLM (P2, 있으면 쓴다) ============================ */

/* 칸마다 "좋은 설명을 쓸 재료" 가 무엇인지.
 * 예전에는 칸에 글자가 들어가기만 하면 채운 것으로 쳤다. 그래서
 * "아쉬운 점 있었어" 한 줄로 outcome 이 채워져 다시 묻지 않았고,
 * 정리 단계에서 쓸 게 없어 빈말 같은 문장이 나왔다.
 * 이제는 매 턴 이 기준으로 칸을 판정하고 부실한 곳을 묻는다. */
var CELL_CRITERIA = {
  done: [
    'problem — 무엇을, 어디서 누가 쓰라고 만들었나. 어떤 조건(과제 주제, 브리프)이 주어졌나. 팀이면 본인이 맡은 범위.',
    'decision — 실제로 내린 결정 하나 이상과 그 이유. 버린 다른 안이 있으면 그것. 제약이 결정을 어떻게 바꿨는지.',
    'outcome — 최종 결과물이 구체적으로 어떤 모습·성능인지. 확인한 근거(테스트, 피드백, 수치, 비교). "아쉬웠다" 만으로는 부족하다. 무엇이 아쉬웠는지까지.',
    'learning — 특정 결정이나 문제와 이어진 배움. 다시 한다면 무엇을 어떻게 바꿀지.'
  ],
  dropped: [
    'problem — 무엇을 만들려 했고 왜 시작했나. 본인 역할.',
    'decision — 막힌 지점, 그걸 풀려고 시도한 것, 접기로 한 이유.',
    'outcome — 어디까지 갔는지. 남은 산출물(시안, 목업, 코드).',
    'learning — 그때 무엇을 알았으면 달랐을지. 다음에 비슷한 걸 하면 무엇을 먼저 할지.'
  ]
};

var LLM_MAX_QUESTIONS = 12;   // 한 세션에 받는 질문 수 상한. 넘으면 끝낸다
var CANVAS_MAX_QUESTIONS = 15; // 사진에 짚기는 한 번에 3개씩이라 상한을 조금 넉넉히
var MODE_KEY = 'talkfolio.ivMode';
var PDF_MAX_PAGES = 6;        // PDF 는 앞 몇 쪽만 그림으로 바꾼다. 저장 공간(5MB) 때문

function interviewerPrompt(p) {
  var kind = p.kind === 'dropped' ? 'dropped' : 'done';
  return [
    PERSONA,
    '',
    '목표: 친구의 자랑을 들으면서, 뒤에서 포트폴리오 설명을 잘 쓸 만큼 재료를 모은다.',
    '작업 유형: ' + (kind === 'dropped' ? '중단·실패작' : '완성작') + '.',
    '',
    '네 칸과 각 칸에 필요한 재료:',
    CELL_CRITERIA[kind].join('\n'),
    '',
    '할 일 1 — 지금까지의 문답만 근거로 칸마다 판정한다.',
    '  empty: 재료가 없다 / thin: 있긴 한데 위 기준으로 설명을 쓰기엔 모자라다 / ok: 쓸 수 있다.',
    '  thin 이면 missing 에 무엇이 모자란지 짧게 적는다.',
    '',
    '할 일 2 — 가장 모자란 곳을 채울 질문을 1개, 필요하면 2개 만든다.',
    '  2개일 때는 같은 이야기 안에서 이어지는 것이어야 한다. 서로 다른 주제를 섞지 않는다.',
    '  모든 칸이 ok 이면 done 을 true 로 하고 questions 는 빈 배열.',
    '',
    '질문 하나하나의 규칙:',
    '- 한 질문에 한 가지만. "모양이나 재료" 처럼 두 대상을 묶지 않는다.',
    '- 추상어 금지: 제약, 요인, 요소, 과정, 측면, 방향성, 프로세스, 인사이트.',
    '- 공백 빼고 40자 안쪽 한 문장.',
    '- 사용자가 말한 구체적인 것(형태, 재료, 숫자, 사건)을 집어서 묻는다.',
    '  나쁜 예: "결과가 어땠어?"  좋은 예: "등받이를 100도로 고정한 뒤 앉아 본 사람 반응은 어땠어?"',
    '- 막연한 재촉 금지. "조금만 더 말해 줘" 는 쓰지 않는다.',
    '- 이미 물은 것을 다시 묻지 않는다. 사용자가 모른다·없다고 한 것은 더 묻지 않는다.',
    '- 없는 성과를 지어내게 만드는 질문을 하지 않는다. "잘된 점" 을 강요하지 않는다.',
    '- hint 는 이 작업에 맞는 예시 답. quick 은 눌러서 넣을 짧은 보기 2~4개(없으면 빈 배열).',
    '',
    'JSON 한 덩어리로만 답한다.',
    '{"assess":{"problem":{"level":"empty|thin|ok","missing":""},"decision":{...},"outcome":{...},"learning":{...}},',
    ' "done":false,',
    ' "questions":[{"react":"","q":"","hint":"","quick":[],"cell":"problem|decision|outcome|learning"}]}'
  ].join('\n');
}

/* 1층 — 사진을 보고 첫 질문을 만든다.
 * 기획서는 오인식을 우려해 이미지를 안 보내기로 했지만, 그 대가로 첫 질문이
 * "이건 뭘 만든 거야?" 로 막막해진다. 대신 단정하지 않고 확인형으로 묻게 해
 * 모델이 잘못 봤으면 사용자가 그 자리에서 고치게 한다. */
function visionFirstQuestion(p) {
  var conf = loadConfig();
  if (!conf) return Promise.resolve(null);

  var imgs = p.files.filter(isImage).slice(0, 2);
  if (!imgs.length) return Promise.resolve(null);

  var sys = [
    PERSONA,
    '',
    '사진은 친구가 방금 툭 올린 작업물이다. 이걸 처음 본 반응과 함께 첫 질문 하나를 만든다.',
    '',
    '- 네가 본 것을 짧게 말하고 맞는지 확인한다. 사진은 잘못 볼 수 있으니 단정하지 않는다.',
    '- 한 번에 하나만 묻는다. 두 가지를 한 문장에 넣지 않는다.',
    '- 한 단어로도 답할 수 있게 한다. 설명을 요구하지 않는다.',
    '- quick 에는 네가 사진에서 읽은 것에 맞춘 보기를 2~4개 넣는다.',
    '  사용자가 그중 하나를 누르거나, 틀렸으면 직접 고쳐 쓴다.',
    '- 사진에 없는 성과나 의도를 넘겨짚지 않는다.',
    '',
    '아래 JSON 한 줄로만 답한다.',
    '{"react":"우와 이게 뭐야?","q":"질문","hint":"입력창 아래 회색 글씨","quick":["보기1","보기2"]}'
  ].join('\n');

  var parts = [{ type: 'text', text: '작업 제목: ' + p.title }];
  imgs.forEach(function (f) {
    parts.push({ type: 'image_url', image_url: { url: f.thumb || f.full } });
  });

  return askWithCheck(conf, [
    { role: 'system', content: sys },
    { role: 'user', content: parts }
  ]).then(function (obj) {
    if (!obj.q) throw new Error('형식 어긋남');
    return {
      id: 'l1_what',
      react: String(obj.react || '').trim().length <= 30 ? String(obj.react || '').trim() : '',
      q: obj.q,
      hint: obj.hint || '',
      quick: Array.isArray(obj.quick) ? obj.quick.slice(0, 4) : [],
      cell: 'problem',
      layer: 1,
      llm: true
    };
  }).catch(function (err) {
    console.warn('사진 읽기 실패 — 기본 첫 질문으로 간다:', err.message);
    return null;
  });
}

/* 생성된 질문을 규칙으로 검사한다.
 * 프롬프트에 규칙을 적어 두는 것만으로는 새어 나간다. 실제로
 * "글라스 모양이나 재료 정할 때 제일 고민됐던 제약이 뭐였어?" 가 나왔다.
 * 두 대상을 묶었고 추상어를 썼다. 걸리면 한 번 다시 시킨다. */
var VAGUE_WORDS = ['제약', '요인', '요소', '과정', '측면', '방향성', '프로세스', '인사이트', '포인트', '이슈'];

function questionProblems(text) {
  var t = (text || '').trim();
  var bad = [];

  if (t.replace(/\s/g, '').length > 40) bad.push('질문이 너무 길다. 공백 빼고 40자 안쪽으로');
  if ((t.match(/\?/g) || []).length > 1) bad.push('질문을 두 개 넣었다. 하나만 묻는다');

  // "A나 B", "A 또는 B", "A랑 B" 로 두 대상을 묶은 경우
  // "모양과 색" 처럼 와/과 로 묶은 것도 잡는다. "과제" 같은 낱말은 뒤에 띄어쓰기가 없어서 걸리지 않는다
  if (/\S+\s*(?:이나|또는|아니면|랑|이랑)\s*\S+/.test(t) || /[가-힣](?:과|와) [가-힣]/.test(t)) {
    bad.push('두 대상을 한 문장에 묶었다. 하나만 고른다');
  }

  VAGUE_WORDS.forEach(function (w) {
    if (t.indexOf(w) >= 0) bad.push('"' + w + '" 은 추상어다. 일상어로 바꾼다');
  });

  return bad;
}

/* 한 번 검사하고, 걸리면 무엇이 문제인지 알려 주고 다시 시킨다.
 * 두 번째도 걸리면 그냥 쓴다 — 계속 다시 시키면 인터뷰가 멈춘다. */
function askWithCheck(conf, messages) {
  return chatJson(conf, messages).then(function (obj) {
    var bad = questionProblems(obj && obj.q);
    if (!bad.length) return obj;

    console.warn('질문 규칙 위반, 다시 시킨다:', bad.join(' / '), '→', obj && obj.q);

    var retry = messages.concat([
      { role: 'assistant', content: JSON.stringify(obj) },
      {
        role: 'user',
        content: '그 질문은 못 쓴다. 이유: ' + bad.join('. ') + '.\n' +
          '같은 칸을 겨냥하되 규칙을 지켜서 다시 하나만 만들어라. JSON 한 줄로만 답한다.'
      }
    ]);

    return chatJson(conf, retry).then(function (second) {
      return (second && second.q) ? second : obj;
    }).catch(function () { return obj; });
  });
}

/* 게이트웨이 호출 공통부. JSON 한 덩어리를 뽑아 돌려준다 */
var COOL_KEY = 'talkfolio.cooldown';

function readCooldown() {
  try { return JSON.parse(localStorage.getItem(COOL_KEY) || '{}') || {}; } catch (e) { return {}; }
}

function coolDown(id, ms) {
  var c = readCooldown();
  c[id] = Date.now() + ms;
  try { localStorage.setItem(COOL_KEY, JSON.stringify(c)); } catch (e) { /* 못 적어도 이번 호출은 넘어간다 */ }
}

/* 한도·요금 쪽 오류면 쉬게 한다. 하루 한도로 보이면 길게, 분당 한도면 짧게 */
function limitCooldown(err) {
  var msg = String(err.message || '').toLowerCase();
  // 고려대는 크레딧이 모자라면 402 "insufficient_quota ... credit quota for this month" 또는
  // "이 요청에 필요한 개인 크레딧이 부족합니다" 를 낸다. 달이 바뀌어야 풀리므로 길게 쉰다.
  // 설정에서 저장하면 쉬는 기록을 지워 다시 시도한다
  if (err.status === 402 || /insufficient_quota|credit quota|크레딧|billing/.test(msg)) return 6 * 3600 * 1000;
  if (err.status === 429 || /quota|rate.?limit|exceed|exhaust|한도|초과/.test(msg)) {
    return /day|daily/.test(msg) ? 30 * 60 * 1000 : 60 * 1000;
  }
  return 0;
}

var geminiModelCache = null;

/* Gemini 무료 모델 이름은 자주 바뀐다. 이름을 박지 않고, 키로 쓸 수 있는 목록을 받아
   flash 계열 중 가장 최신 정식 모델을 고른다. 한 번 고르면 일주일 기억한다 */
function geminiModel(pv) {
  if (pv.model) return Promise.resolve(pv.model);
  if (geminiModelCache) return Promise.resolve(geminiModelCache);
  try {
    var c = JSON.parse(localStorage.getItem('talkfolio.geminiModel') || 'null');
    if (c && c.model && Date.now() - c.at < 7 * 24 * 3600 * 1000) { geminiModelCache = c.model; return Promise.resolve(c.model); }
  } catch (e) { /* 새로 고른다 */ }

  return listGeminiModels(pv.apiKey).then(function (ids) {
    var pick = pickGeminiModel(ids) || 'gemini-flash-latest';
    geminiModelCache = pick;
    try { localStorage.setItem('talkfolio.geminiModel', JSON.stringify({ model: pick, at: Date.now() })); } catch (e) { /* 다음에 다시 고른다 */ }
    return pick;
  }).catch(function () { return 'gemini-flash-latest'; });
}

function listGeminiModels(apiKey) {
  return fetch(GEMINI_BASE + '/models', { headers: { 'Authorization': 'Bearer ' + apiKey } }).then(function (res) {
    if (!res.ok) return res.text().then(function (t) { var e = new Error('HTTP ' + res.status + ' ' + t.slice(0, 160)); e.status = res.status; throw e; });
    return res.json();
  }).then(function (data) {
    return (data.data || []).map(function (m) { return String(m.id || '').replace(/^models\//, ''); });
  });
}

function pickGeminiModel(ids) {
  var skip = /lite|image|tts|live|audio|embed|vision|exp|preview|thinking|learnlm|aqa|gemma|nano/;
  var flash = ids.filter(function (id) { return /^gemini-/.test(id) && /flash/.test(id) && !skip.test(id); });
  if (!flash.length) flash = ids.filter(function (id) { return /^gemini-/.test(id) && /flash/.test(id) && !/image|tts|live|audio|embed/.test(id); });
  if (!flash.length) return null;
  function ver(id) { var m = id.match(/gemini-(\d+(?:\.\d+)?)/); return m ? parseFloat(m[1]) : 0; }
  flash.sort(function (a, b) { return ver(b) - ver(a) || a.length - b.length; });
  return flash[0];
}

/* temperature 를 받는 곳에만 붙인다. Anthropic 호환 레이어는 1 미만 값에 400 을 낸다 */
function withTemp(pv, body) {
  if (!pv.noTemperature) body.temperature = 0.6;
  return body;
}

function postChat(pv, model, messages, maxTokens) {
  var url = String(pv.baseUrl || '').replace(/\/+$/, '') + '/chat/completions';
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + pv.apiKey },
    body: JSON.stringify(withTemp(pv, {
      model: model,
      // 사고 모드 모델은 추론 토큰이 이 한도를 먼저 먹는다. 질문 한 줄보다 넉넉히 둔다.
      // 정리·발견처럼 길게 쓰는 호출은 따로 크게 준다. 모자라면 JSON 이 중간에 잘린다
      max_tokens: maxTokens || 1200,
      messages: messages
    }))
  }).then(function (res) {
    if (!res.ok) {
      return res.text().then(function (t) {
        var e = new Error('HTTP ' + res.status + ' ' + t.slice(0, 200));
        e.status = res.status;
        e.model = model;
        throw e;
      });
    }
    return res.json();
  }).then(function (data) {
    var text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!text) throw new Error('빈 답');
    return String(text).trim();
  });
}

/* Gemini 무료 모델은 사용량이 몰리면 503("high demand"), 분당 한도면 429 를 낸다.
   그 모델만 몇 분 건너뛰고 다음 flash 모델로 바로 다시 보낸다 */
var GEMINI_FALLBACKS = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-flash-lite-latest', 'gemini-2.5-flash-lite'];
var MODEL_COOL_KEY = 'talkfolio.modelCooldown';

function modelCooling(model) {
  try { return (JSON.parse(localStorage.getItem(MODEL_COOL_KEY) || '{}')[model] || 0) > Date.now(); } catch (e) { return false; }
}

function coolModel(model, ms) {
  try {
    var c = JSON.parse(localStorage.getItem(MODEL_COOL_KEY) || '{}');
    c[model] = Date.now() + ms;
    localStorage.setItem(MODEL_COOL_KEY, JSON.stringify(c));
  } catch (e) { /* 못 적어도 이번 호출은 다음 모델로 간다 */ }
}

function callGemini(pv, messages, maxTokens) {
  return geminiModel(pv).then(function (first) {
    var seen = {};
    var all = [first].concat(pv.model ? [] : GEMINI_FALLBACKS).filter(function (m) {
      if (seen[m]) return false;
      seen[m] = true;
      return true;
    });
    var ready = all.filter(function (m) { return !modelCooling(m); });
    var models = ready.length ? ready : all;
    var i = 0;

    function tryNext(lastErr) {
      if (i >= models.length) return Promise.reject(lastErr || new Error('Gemini 모델이 전부 응답하지 않는다'));
      var m = models[i++];
      return postChat(pv, m, messages, maxTokens).catch(function (err) {
        // 붐빔·분당 한도·모델 없음은 모델만 바꿔서 다시. 그 밖(키 오류 등)은 바로 실패
        if (err.status === 503 || err.status === 429 || err.status === 500 || err.status === 404) {
          coolModel(m, err.status === 404 ? 24 * 3600 * 1000 : err.status === 429 ? 60 * 1000 : 5 * 60 * 1000);
          console.warn('Gemini ' + m + ' 응답 없음(' + err.status + '), 다른 모델로 다시 보낸다');
          return tryNext(err);
        }
        throw err;
      });
    }
    return tryNext(null);
  });
}

/* Runyour AI 는 70여 종 모델을 한 키로 중계한다. 모델 이름은 콘솔 API Router 에서
   수시로 바뀌므로 이름을 박지 않고, 키로 쓸 수 있는 목록을 받아 Claude 를 고른다.
   설정에서 모델을 직접 적었으면 그걸 그대로 쓴다. */
var runyourModelCache = null;

function listRunyourModels(apiKey, baseUrl) {
  var url = String(baseUrl || RUNYOUR_BASE).replace(/\/+$/, '') + '/models';
  return fetch(url, { headers: { 'Authorization': 'Bearer ' + apiKey } }).then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }).then(function (data) {
    return (data.data || []).map(function (m) { return String(m.id || ''); }).filter(Boolean);
  });
}

/* 인터뷰는 질문 한 줄을 빠르게 많이 부른다. 가장 비싼 모델이 아니라
   sonnet 급을 고르고, 없으면 아무 claude, 그것도 없으면 목록의 첫 번째를 쓴다 */
function pickRunyourModel(ids) {
  var claude = ids.filter(function (id) { return /claude/i.test(id); });
  var sonnet = claude.filter(function (id) { return /sonnet/i.test(id); });
  function ver(id) { var m = id.match(/(\d+(?:[.-]\d+)?)/); return m ? parseFloat(String(m[1]).replace('-', '.')) : 0; }
  if (sonnet.length) { sonnet.sort(function (a, b) { return ver(b) - ver(a); }); return sonnet[0]; }
  if (claude.length) return claude[0];
  return ids[0] || '';
}

function runyourModel(pv) {
  if (pv.model) return Promise.resolve(pv.model);
  if (runyourModelCache) return Promise.resolve(runyourModelCache);
  try {
    var c = JSON.parse(localStorage.getItem('talkfolio.runyourModel') || 'null');
    if (c && c.model && Date.now() - c.at < 7 * 24 * 3600 * 1000) { runyourModelCache = c.model; return Promise.resolve(c.model); }
  } catch (e) { /* 캐시가 깨졌으면 다시 받는다 */ }
  return listRunyourModels(pv.apiKey, pv.baseUrl).then(function (ids) {
    var pick = pickRunyourModel(ids);
    if (!pick) throw new Error('Runyour AI 에서 쓸 수 있는 모델이 없다');
    runyourModelCache = pick;
    try { localStorage.setItem('talkfolio.runyourModel', JSON.stringify({ model: pick, at: Date.now() })); } catch (e) { /* 다음에 다시 고른다 */ }
    return pick;
  });
}

/* Runyour 의 Claude 는 사고 모드 모델이다. 추론 토큰이 max_tokens 를 먼저 먹고,
   남은 몫으로 본문을 쓴다. 짧은 질문 하나에 추론만 303토큰을 썼고, 한도를 200으로
   주면 추론이 전부 먹어 본문이 빈 채로 돌아온다(2026-11-07 실측).
   chatJson 은 답을 JSON 으로 파싱하므로 본문이 잘리면 그 호출이 통째로 실패한다.
   그래서 이 공급자에게만 추론 몫을 따로 얹어 준다. */
var RUNYOUR_THINK_HEADROOM = 800;

function callRunyour(pv, messages, maxTokens) {
  var budget = (maxTokens || 1200) + RUNYOUR_THINK_HEADROOM;
  return runyourModel(pv).then(function (m) {
    return postChat(pv, m, messages, budget).catch(function (err) {
      // 모델 이름이 바뀌어 404 가 나면 캐시를 버리고 목록을 다시 받아 한 번만 더 시도한다
      if (err.status === 404 && !pv.model) {
        runyourModelCache = null;
        try { localStorage.removeItem('talkfolio.runyourModel'); } catch (e) { /* 지워지지 않아도 아래에서 다시 고른다 */ }
        return listRunyourModels(pv.apiKey, pv.baseUrl).then(function (ids) {
          var again = pickRunyourModel(ids);
          if (!again || again === m) throw err;
          runyourModelCache = again;
          return postChat(pv, again, messages, budget);
        });
      }
      throw err;
    });
  });
}

function callProvider(pv, messages, maxTokens) {
  if (pv.id === 'gemini') return callGemini(pv, messages, maxTokens);
  if (pv.id === 'runyour') return callRunyour(pv, messages, maxTokens);
  if (pv.id === 'anthropic') return postChat(pv, pv.model || 'claude-opus-5-5', messages, maxTokens);
  return postChat(pv, pv.model || 'claude-sonnet-5', messages, maxTokens);
}

function chatText(conf, messages, maxTokens) {
  var all = (conf && conf.providers) || [];
  var cool = readCooldown();
  var ready = all.filter(function (pv) { return !(cool[pv.id] > Date.now()); });
  // 전부 쉬는 중이면 그래도 순서대로 한 번씩 시도한다. 멈춰 있는 것보다 낫다
  var list = ready.length ? ready : all;
  if (!list.length) return Promise.reject(new Error('쓸 수 있는 AI 가 없다'));

  var i = 0;
  var lastErr = null;

  function next() {
    if (i >= list.length) return Promise.reject(lastErr || new Error('AI 호출 실패'));
    var pv = list[i++];
    return callProvider(pv, messages, maxTokens).then(function (text) {
      noteProvider(pv);
      return text;
    }).catch(function (err) {
      lastErr = err;
      var ms = limitCooldown(err);
      if (ms) coolDown(pv.id, ms);
      var hasNext = i < list.length;
      console.warn(pv.label + ' 호출 실패' + (hasNext ? ', 다음으로 넘어간다' : '') + ':', err.message);
      // 넘어가는 순간 바로 알린다. 성공을 기다리면 다음 곳도 실패했을 때 아무 말이 없다
      if (hasNext && !state.failoverNoted) {
        state.failoverNoted = true;
        toast(pv.label + (ms >= 3600 * 1000 ? ' 크레딧이 다 돼서 ' : ' 응답이 없어서 ') + list[i].label + ' 로 넘길게');
      }
      if (!hasNext && !state.allFailNoted) {
        state.allFailNoted = true;
        toast('AI 가 지금 붐벼서 기본 질문으로 이어갈게. 잠시 뒤 다시 시도할게');
        setTimeout(function () { state.allFailNoted = false; }, 60 * 1000);
      }
      return next();
    });
  }
  return next();
}

/* 지금 답을 준 곳을 기억한다. 고려대에서 Gemini 로 넘어간 순간 한 번 알려 준다 */
function noteProvider(pv) {
  var prev = state.aiSource;
  state.aiSource = pv.label;
  // 전환 안내는 넘어가는 순간 이미 했다. 원래 곳으로 돌아왔을 때만 알린다
  if (prev && prev !== pv.label && pv.id === 'ku') {
    toast(pv.label + ' 로 돌아왔어');
  }
  if (pv.id === 'ku') state.failoverNoted = false;
  var pill = document.querySelector('.llm-state');
  if (pill) pill.textContent = pv.label + ' 연결됨';
}

function chatJson(conf, messages, maxTokens) {
  return chatText(conf, messages, maxTokens).then(function (text) {
    var m = text.match(/\{[\s\S]*\}/);
    return JSON.parse(m ? m[0] : text);
  });
}

/* 한 턴: 칸을 판정하고 질문 1~2개를 받는다.
 * 질문마다 규칙 검사를 하고, 걸리면 이유를 붙여 한 번 다시 시킨다. */
function interviewTurn(p) {
  var conf = loadConfig();
  if (!conf) return Promise.resolve(null);

  var history = p.qa.map(function (r) {
    return 'Q: ' + r.q + '\nA: ' + (r.a || '(건너뜀)');
  }).join('\n\n');

  var messages = [
    { role: 'system', content: interviewerPrompt(p) },
    { role: 'user', content: '제목: ' + p.title + '\n\n지금까지:\n' + (history || '(아직 없음)') }
  ];

  function problemsOf(obj) {
    var qs = (obj && Array.isArray(obj.questions)) ? obj.questions : [];
    var bad = [];
    qs.forEach(function (q, i) {
      questionProblems(q && q.q).forEach(function (b) { bad.push((i + 1) + '번 질문: ' + b); });
    });
    return bad;
  }

  return chatJson(conf, messages, 2500).then(function (obj) {
    var bad = problemsOf(obj);
    if (!bad.length) return obj;
    console.warn('질문 규칙 위반, 다시 시킨다:', bad.join(' / '));
    return chatJson(conf, messages.concat([
      { role: 'assistant', content: JSON.stringify(obj) },
      { role: 'user', content: '질문을 못 쓴다. 이유: ' + bad.join('. ') + '.\n판정은 그대로 두고 규칙을 지켜 질문만 다시 만들어라. JSON 한 덩어리로만 답한다.' }
    ]), 2500).then(function (second) {
      return (second && Array.isArray(second.questions)) ? second : obj;
    }).catch(function () { return obj; });
  }).then(function (obj) {
    if (obj.assess) p.assess = obj.assess;
    var qs = (Array.isArray(obj.questions) ? obj.questions : [])
      .filter(function (q) { return q && q.q && CELL_LABEL[q.cell]; })
      .slice(0, 2)
      .map(function (q, i) {
        return {
          id: 'llm_' + Date.now() + '_' + i,
          react: String(q.react || '').trim().length <= 30 ? String(q.react || '').trim() : '',
          q: q.q,
          hint: q.hint || '',
          quick: Array.isArray(q.quick) ? q.quick.slice(0, 4) : [],
          cell: q.cell,
          layer: 2,
          llm: true
        };
      });
    return { done: !!obj.done || !qs.length, questions: qs };
  }).catch(function (err) {
    console.warn('LLM 실패 — 규칙 기반으로 계속한다:', err.message);
    return null;
  });
}

/* ============================ 사진에 짚기 ============================ */

/* 모델이 이미지를 보고 물어볼 곳을 최대 3곳 고른다. 곳마다 좌표와 질문.
 * 제품·화면이면 점(point), 보고서처럼 글이 있으면 줄(line) 에 형광펜.
 * 좌표는 이미지 전체를 0~1 로 본 비율이다. 모델이 주는 좌표라 조금 빗나갈 수 있다. */

var pinToken = 0;

function pinPrompt(p, dims) {
  var kind = p.kind === 'dropped' ? 'dropped' : 'done';
  return [
    PERSONA,
    '',
    '친구 작업물 이미지 한 장을 보고, 눈에 띄는 곳을 손가락으로 짚듯이 하나씩 짚으면서 묻는다.',
    '목표는 친구의 자랑을 들으면서, 뒤에서 포트폴리오 설명을 잘 쓸 만큼 재료를 모으는 것이다.',
    '작업 유형: ' + (kind === 'dropped' ? '중단·실패작' : '완성작') + '.',
    '',
    '네 칸과 필요한 재료:',
    CELL_CRITERIA[kind].join('\n'),
    '',
    '할 일 1: 지금까지의 문답만 근거로 칸마다 판정한다. empty / thin / ok. thin 이면 missing 에 모자란 것.',
    '할 일 2: 이미지에서 물어볼 곳을 최대 3곳 고르고, 곳마다 질문을 하나씩 만든다.',
    '  모든 칸이 ok 면 done 을 true 로 하고 questions 는 빈 배열.',
    '',
    '짚는 법:',
    '- 제품, 오브젝트, 화면이면 설계 결정이 드러나는 곳을 점으로 짚는다. 부품, 버튼, 모서리, 재료가 바뀌는 곳, 색, 문구.',
    '  kind 는 "point", x 와 y 는 그 곳의 중심.',
    '- 보고서, 포스터, 슬라이드처럼 글이 있으면 판단이 드러나는 문장, 수치, 제목을 줄로 짚는다.',
    '  kind 는 "line", x 와 y 는 그 줄의 왼쪽 위, w 와 h 는 너비와 높이.',
    '- 좌표는 픽셀 단위 정수다. 이미지 크기는 가로 ' + dims.w + 'px, 세로 ' + dims.h + 'px 이고 왼쪽 위가 0,0 이다.',
    '  짚기 전에 그 대상이 이미지의 어디쯤(위·가운데·아래, 왼쪽·오른쪽)에 있는지 먼저 확인하고 좌표를 적는다.',
    '  줄은 그 글자들을 빈틈 없이 감싸는 상자로 적는다.',
    '- 세 곳은 서로 떨어져 있어야 한다. 이미 물은 곳, 피하라고 준 곳은 다시 짚지 않는다.',
    '- 문답이 비어 있으면 한 곳은 주된 대상을 짚고 이게 뭔지 확인하는 질문으로 쓴다. 단정하지 않는다.',
    '',
    '질문 규칙:',
    '- 짚은 곳을 가리키며 묻는다. 예: "여기 이 버튼은 왜 이 자리에 뒀어?", "이 문장은 왜 이렇게 적었어?"',
    '- 질문은 반드시 짚은 곳에 실제로 보이는 내용에서 나와야 한다. 짚은 곳과 상관없는 질문을 붙이지 않는다.',
    '  물어보고 싶은 게 먼저 있으면, 그 질문과 관련된 곳을 찾아서 짚는다.',
    '- 한 질문에 한 가지만. 공백 빼고 40자 안쪽 한 문장.',
    '- 추상어 금지: 제약, 요인, 요소, 과정, 측면, 방향성, 프로세스, 인사이트.',
    '- 사진을 잘못 봤을 수 있으니 단정하지 않는다. "이거 손잡이 맞아?" 처럼 확인해도 된다.',
    '- 세 질문은 되도록 서로 다른 칸을 채우게 고른다. 모자란 칸을 먼저.',
    '- 없는 성과를 지어내게 만들지 않는다.',
    '- target 은 짚은 곳을 짧게 말로 적는다. 예: "뚜껑 오른쪽 둥근 버튼". 기록에 남는다.',
    '- hint 는 이 작업에 맞는 예시 답. quick 은 눌러서 넣을 짧은 보기 0~3개.',
    '',
    'JSON 한 덩어리로만 답한다.',
    '{"assess":{"problem":{"level":"thin","missing":""},"decision":{},"outcome":{},"learning":{}},"done":false,',
    ' "questions":[{"kind":"point","x":420,"y":310,"w":0,"h":0,"target":"","react":"","q":"","hint":"","quick":[],"cell":"decision"}]}'
  ].join('\n');
}

function clamp01(v) {
  v = Number(v);
  return isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.5;
}

function imageSize(src) {
  return new Promise(function (resolve) {
    var im = new Image();
    im.onload = function () { resolve({ w: im.naturalWidth, h: im.naturalHeight }); };
    im.onerror = function () { resolve({ w: 1000, h: 1000 }); };
    im.src = src;
  });
}

function pinQuestions(p, file, avoid) {
  var conf = loadConfig();
  if (!conf || !file || !isImage(file)) return Promise.resolve(null);
  var src = file.full || file.thumb;
  // 비율(0~1)보다 픽셀 좌표를 더 정확하게 준다. 실제 크기를 알려 주고 받은 뒤 비율로 바꾼다
  return imageSize(src).then(function (dims) { return pinQuestionsAt(p, file, avoid, src, dims); });
}

function pinQuestionsAt(p, file, avoid, src, dims) {
  var conf = loadConfig();

  var history = p.qa.map(function (r) {
    return 'Q: ' + r.q + '\nA: ' + (r.a || '(건너뜀)');
  }).join('\n\n');

  var text = '제목: ' + p.title +
    '\n지금 보는 파일: ' + file.name +
    '\n\n지금까지:\n' + (history || '(아직 없음)') +
    (avoid && avoid.length ? '\n\n이번에는 피할 곳: ' + avoid.join(', ') : '');

  var messages = [
    { role: 'system', content: pinPrompt(p, dims) },
    { role: 'user', content: [
      { type: 'text', text: text },
      { type: 'image_url', image_url: { url: src } }
    ] }
  ];

  function problemsOf(obj) {
    var bad = [];
    ((obj && obj.questions) || []).forEach(function (q, i) {
      questionProblems(q && q.q).forEach(function (b) { bad.push((i + 1) + '번: ' + b); });
    });
    return bad;
  }

  return chatJson(conf, messages, 3000).then(function (obj) {
    var bad = problemsOf(obj);
    if (!bad.length) return obj;
    console.warn('짚은 질문 규칙 위반, 다시 시킨다:', bad.join(' / '));
    return chatJson(conf, messages.concat([
      { role: 'assistant', content: JSON.stringify(obj) },
      { role: 'user', content: '질문을 못 쓴다. 이유: ' + bad.join('. ') + '.\n짚은 곳과 판정은 그대로 두고 질문 글만 규칙에 맞게 고쳐라. JSON 한 덩어리로만 답한다.' }
    ]), 3000).catch(function () { return obj; });
  }).then(function (obj) {
    if (obj.assess) p.assess = obj.assess;
    var stamp = Date.now();
    var qs = (Array.isArray(obj.questions) ? obj.questions : []).filter(function (q) {
      return q && q.q && CELL_LABEL[q.cell];
    }).slice(0, 3).map(function (q, i) {
      var line = q.kind === 'line';
      // 픽셀로 받은 좌표를 비율로. 모델이 비율로 줬으면(1 이하) 그대로 쓴다
      var sx = Number(q.x) > 1 || Number(q.w) > 1 ? dims.w : 1;
      var sy = Number(q.y) > 1 || Number(q.h) > 1 ? dims.h : 1;
      var x = clamp01(q.x / sx), y = clamp01(q.y / sy);
      return {
        id: 'pin_' + stamp + '_' + i,
        kind: line ? 'line' : 'point',
        x: x,
        y: y,
        w: line ? Math.max(0.04, Math.min(1 - x, clamp01(q.w / sx))) : 0,
        h: line ? Math.max(0.012, Math.min(1 - y, clamp01(q.h / sy))) : 0,
        target: String(q.target || '').trim(),
        react: String(q.react || '').trim().length <= 30 ? String(q.react || '').trim() : '',
        q: String(q.q).trim(),
        hint: String(q.hint || '').trim(),
        quick: Array.isArray(q.quick) ? q.quick.slice(0, 3) : [],
        cell: q.cell
      };
    });
    return { done: !!obj.done || !qs.length, questions: qs };
  }).catch(function (err) {
    console.warn('사진에 짚기 실패, 규칙 질문으로 간다:', err.message);
    return null;
  });
}

function stageImage(p) {
  var f = p.files.filter(function (x) { return x.id === state.stageFileId; })[0];
  if (f && isImage(f)) return f;
  return p.files.filter(isImage)[0] || null;
}

function loadPins(p, file, avoid) {
  if (askedSince(p) >= CANVAS_MAX_QUESTIONS) { finishInterview(p); return; }
  var token = ++pinToken;
  state.stageFileId = file.id;
  state.current = null;
  state.pinSet = null;
  state.pinAnswers = {};
  state.pinsLoading = true;
  render();

  pinQuestions(p, file, avoid).then(function (res) {
    if (token !== pinToken || state.screen !== 'interview') return;
    state.pinsLoading = false;
    if (!res) {
      // 모델이 안 되면 규칙 질문 하나로 계속 간다
      state.current = nextQuestion(p);
      if (!state.current) { finishInterview(p); return; }
      render();
      return;
    }
    persist();
    if (res.done) { finishInterview(p); return; }
    state.pinSet = { fileId: file.id, questions: res.questions };
    state.activePin = null;
    render();
  });
}

function submitPins(p) {
  var set = state.pinSet;
  if (!set) return;
  var answered = 0;

  set.questions.forEach(function (q) {
    var a = (state.pinAnswers[q.id] || '').trim();
    if (a) answered += 1;
    // 짚은 곳을 질문 기록에 같이 남긴다. "여기" 만 남으면 나중에 정리할 때 뜻을 잃는다
    recordAnswer(p, { id: q.id, q: q.q + (q.target ? ' (짚은 곳: ' + q.target + ')' : ''), cell: q.cell }, a, 'text');
  });

  state.pinAnswers = {};
  state.skipStreak = answered ? 0 : state.skipStreak + 1;
  persist();
  setTimeout(function () { state.justFilled = null; }, 700);

  var file = p.files.filter(function (f) { return f.id === set.fileId; })[0] || stageImage(p);

  if (state.skipStreak >= 2) {
    state.skipStreak = 0;
    state.pinSet = null;
    state.modal = {
      title: '오늘은 여기까지 할까?',
      body: '답 안 한 질문은 빈칸으로 남겨 둬. 결과 화면에서 이어서 채울 수 있어.',
      ok: '여기까지 할래',
      cancel: '아니, 계속',
      onOk: function () { state.modal = null; finishInterview(p); },
      onCancel: function () { state.modal = null; loadPins(p, file); }
    };
    render();
    return;
  }

  loadPins(p, file);
}

function setIvMode(mode) {
  if (state.ivMode === mode) return;
  state.ivMode = mode;
  try { localStorage.setItem(MODE_KEY, mode); } catch (e) { /* 저장 못 해도 이번 화면은 바뀐다 */ }

  var p = currentProject();
  if (state.screen !== 'interview' || !p || state.busy) { render(); return; }

  if (mode === 'canvas') {
    var f = stageImage(p);
    // 더 파 볼 질문처럼 사용자가 고른 질문은 두고, 자동으로 고른 질문만 사진에 짚기로 바꾼다
    var keep = state.current && String(state.current.id).indexOf('dig_') === 0;
    if (loadConfig() && f && !keep) { loadPins(p, f); return; }
  } else {
    pinToken++;
    state.pinsLoading = false;
    state.pinSet = null;
    if (!state.current) { advance(p); return; }
  }
  render();
}

/* 다음 질문 결정.
 * 1층(뭔지 확인)은 규칙·사진 질문으로 간다. 그 뒤로 키가 있으면 LLM 이
 * 칸 판정을 보고 질문을 고른다. 실패하면 규칙 질문으로 떨어진다. */
function advance(p) {
  if (state.ivMode === 'canvas' && loadConfig()) {
    var img = stageImage(p);
    if (img) { loadPins(p, img); return; }
  }

  var rule = nextQuestion(p);

  // AI 연결이 없으면 규칙 질문으로만 간다
  if (!loadConfig()) {
    state.current = rule;
    if (!rule) finishInterview(p);
    else render();
    return;
  }

  // 1층(뭔지·왜 만들었는지 확인)은 지금까지 답이 1층 질문뿐일 때만 쓴다.
  // 사진에 짚기에서 넘어온 경우처럼 이미 다른 답이 있으면 1층을 건너뛰고 AI 판정 질문으로 간다.
  // 이걸 안 하면 이미 아는 걸 고정 문구로 다시 물어서 AI 가 빠진 것처럼 보인다
  var onlyL1 = p.qa.every(function (r) { return !r.a || String(r.id || '').indexOf('l1_') === 0; });
  if (rule && rule.layer === 1 && onlyL1) {
    if (rule.id === 'l1_what' && !p.qa.some(function (r) { return r.a; })) {
      // 첫 질문은 사진을 보고 확인형으로
      state.current = null;
      state.busy = true;
      render();
      visionFirstQuestion(p).then(function (q) {
        state.busy = false;
        if (state.screen !== 'interview') return;
        state.current = q || rule;
        render();
      });
      return;
    }
    state.current = rule;
    render();
    return;
  }

  if (askedSince(p) >= LLM_MAX_QUESTIONS) { finishInterview(p); return; }

  var firstTurn = !p.qa.some(function (r) { return r.id && r.id.indexOf('llm_') === 0; });

  state.busy = true;
  render();
  interviewTurn(p).then(function (turn) {
    state.busy = false;
    if (!turn) {
      // LLM 이 죽으면 규칙 질문. 규칙도 끝났으면 인터뷰를 닫는다
      state.current = rule;
      if (!rule) { finishInterview(p); return; }
      render();
      return;
    }
    persist();
    if (turn.done) { finishInterview(p); return; }

    var main = turn.questions[0];
    main.transition = firstTurn ? '오, 이거 재밌다. 몇 개만 더 물어볼게' : null;
    // 두 번째 질문은 쓰지 않는다. 대화형은 한 번에 하나, 사진에 짚기는 따로 여러 개를 묻는다
    main.extra = null;
    state.current = main;
    render();
  });
}

/* ============================ 인터뷰 동작 ============================ */

function startInterview(p) {
  state.projectId = p.id;
  state.screen = 'interview';
  state.pending = '';
  state.skipStreak = 0;
  var img = coverFile(p);
  state.stageFileId = img ? img.id : (p.files[0] ? p.files[0].id : null);
  state.pinSet = null;
  state.pinAnswers = {};

  if (state.ivMode === 'canvas' && loadConfig() && img) {
    loadPins(p, img);
    return;
  }

  state.current = null;
  advance(p);
}

/* 지금 화면의 질문들. 주 질문 + (있으면) 곁 질문 */
function currentItems() {
  var q = state.current;
  if (!q) return [];
  return q.extra ? [q, q.extra] : [q];
}

function recordAnswer(p, q, answer, via) {
  markAsked(p, q.id);
  p.qa.push({ q: q.q, a: answer, cell: q.cell, via: answer ? via : 'skip', id: q.id });
  if (!answer) return;
  var prev = (p.cells[q.cell] || '').trim();
  p.cells[q.cell] = prev ? prev + '\n\n' + answer : answer;
  state.justFilled = q.cell;
}

function submitAnswer(via) {
  var p = currentProject();
  var items = currentItems();
  if (!p || !items.length) return;

  var answers = [(state.pending || '').trim(), (state.pending2 || '').trim()];
  // 둘 중 하나라도 답했으면 넘어간다. 곁 질문은 비워 둬도 된다
  if (!answers[0] && !answers[1]) return;

  items.forEach(function (q, i) { recordAnswer(p, q, answers[i], via || 'text'); });

  state.pending = '';
  state.pending2 = '';
  state.skipStreak = 0;
  persist();

  setTimeout(function () { state.justFilled = null; }, 700);
  advance(p);
}

function skipQuestion() {
  var p = currentProject();
  var items = currentItems();
  if (!p || !items.length) return;

  items.forEach(function (q) { recordAnswer(p, q, '', 'skip'); });
  state.pending = '';
  state.pending2 = '';
  state.skipStreak += 1;
  persist();

  if (state.skipStreak >= 2) {
    state.skipStreak = 0;
    state.modal = {
      title: '오늘은 여기까지 할까?',
      body: '건너뛴 질문은 빈칸으로 남겨 둬. 나중에 결과 화면에서 이어서 채울 수 있어.',
      ok: '여기까지 할래',
      cancel: '아니, 계속',
      onOk: function () { state.modal = null; finishInterview(p); },
      onCancel: function () { state.modal = null; advance(p); }
    };
    render();
    return;
  }

  advance(p);
}

function finishInterview(p) {
  var answered = p.qa.filter(function (r) { return r.a; }).length;
  track(FUNNEL.complete, { answered: answered, asked: p.qa.length, mode: state.ivMode });
  state.current = null;
  state.screen = 'result';
  state.resultTab = 'summary';
  // 인터뷰에서 막 넘어왔을 때만 "케이스 스터디가 됐어" 를 한 번 보여 준다
  state.justFinished = p.qa.some(function (r) { return r.a; });
  persist();
  render();
  polish(p);
  discover(p);
}

/* ============================ 정리 ============================ */

/* 답변을 그대로 네 칸에 이어 붙이면 "아니, 렌더링" 같은 대화 잔해가
 * 그대로 남고, 답이 엉뚱한 칸에 들어간 것도 고쳐지지 않는다.
 * 인터뷰가 끝나면 전체 문답을 다시 읽고 보여 줄 문장으로 정리한다.
 *
 * 원문(p.cells)은 지우지 않는다. 다시 정리하거나 원문을 보려면 필요하다. */
function polish(p) {
  var conf = loadConfig();
  if (!conf) return Promise.resolve(false);
  if (!p.qa.filter(function (r) { return r.a; }).length) return Promise.resolve(false);

  var sys = [
    '너는 학생의 작업을 포트폴리오·이력서에 쓸 문장으로 정리한다.',
    '',
    '입력은 인터뷰 문답이다. 말하듯 답한 것이라 순서가 뒤엉켜 있고,',
    '"아니, 목업만" 처럼 앞말을 고치는 대화 잔해가 섞여 있다.',
    '이걸 읽고 네 칸에 다시 배치해 정리한다.',
    '',
    'problem — 무슨 문제였나. 상황과 과제, 그리고 본인의 역할과 기여 범위.',
    'decision — 어떤 제약과 결정. 제약 조건, 택할 수 있었던 다른 안, 왜 그것을 골랐는지, 고쳐 나간 과정.',
    'outcome — 무엇이 바뀌었나. 결과. 수치가 있으면 쓰고, 없으면 정성적 변화로.',
    'learning — 배운 것과 다시 한다면 바꿀 것.',
    '',
    '지켜야 할 것:',
    '- 답변에 없는 내용을 절대 만들어 내지 않는다. 성과를 부풀리지 않는다.',
    '  지어낸 문장은 면접에서 그대로 무너진다. 빈약하면 빈약한 채로 둔다.',
    '- 근거가 없는 칸은 빈 문자열로 둔다. 억지로 채우지 않는다.',
    '- 답을 고쳐 말한 부분은 고친 쪽을 따른다.',
    '- 평서체로 쓴다. "-했다", "-이다". 인터뷰 말투(반말)를 그대로 옮기지 않는다.',
    '- 내용 없는 문장을 쓰지 않는다. 읽고 나서 새로 알게 되는 정보가 없으면 지운다.',
    '  나쁜 예: "아쉬운 점이 남는 결과물로 마무리했다." "사용성에 신경 썼다."',
    '  좋은 예: "오래 앉는 수업용이라 등받이를 100도로 고정했다. 가변형은 예산 안에서 힌지를 넣을 수 없어 뺐다."',
    '- 결정을 쓸 때는 무엇을 골랐는지와 왜 골랐는지를 한 문장 안에서 잇는다.',
    '- 한계나 실패는 숨기지 않되, 무엇이 어떻게 모자랐는지 구체적으로 쓴다.',
    '- 한 칸은 1~3문장. 한 줄에 40~50자로 읽히게 끊는다.',
    '- 팀 작업이면 본인이 맡은 범위를 분명히 드러낸다.',
    '- summary 는 이 작업이 무엇인지 한 줄로. 30자 안쪽.',
    '',
    '아래 JSON 한 덩어리로만 답한다.',
    '{"summary":"","problem":"","decision":"","outcome":"","learning":""}'
  ].join('\n');

  var body = p.qa.map(function (r) {
    return 'Q: ' + r.q + '\nA: ' + (r.a || '(건너뜀)');
  }).join('\n\n');

  state.polishing = true;
  render();

  return chatJson(conf, [
    { role: 'system', content: sys },
    {
      role: 'user',
      content: '제목: ' + p.title + '\n유형: ' + (p.kind === 'dropped' ? '중단·실패작' : '완성작') +
        '\n\n문답:\n' + body
    }
  ], 3000).then(function (obj) {
    p.polished = {
      problem: (obj.problem || '').trim(),
      decision: (obj.decision || '').trim(),
      outcome: (obj.outcome || '').trim(),
      learning: (obj.learning || '').trim()
    };
    if (!p.summary && obj.summary) p.summary = String(obj.summary).trim();
    state.polishing = false;
    persist();
    render();
    return true;
  }).catch(function (err) {
    console.warn('정리 실패 — 답변 원문을 그대로 둔다:', err.message);
    state.polishing = false;
    render();
    return false;
  });
}

/* ============================ 숨은 가치 ============================ */

/* 정리는 "말한 것을 잘 옮기기" 까지다. 여기서는 사용자가 말은 했지만
 * 스스로 의미를 붙이지 못한 것을 찾는다. 예를 들어 "잔을 세울 수 없게
 * 만들었다" 는 말은 그냥 형태 결정이 아니라 사물로 사용자 행동을
 * 설계한 사례다. 이력서 한 줄을 넘어서는 재료가 여기서 나온다.
 *
 * 가장 조심할 것은 지어낸 칭찬이다. 그래서
 * - 발견마다 사용자가 실제로 한 말을 근거로 붙인다
 * - 새 사실을 만들지 않고, 이미 말한 사실에 이름을 붙이는 것만 한다
 * - 어느 작업에나 붙는 말은 금지하고, 걸리면 버린다
 * - 근거가 얇으면 "더 파 볼 질문" 으로 사용자에게 되묻는다 */

var GENERIC_WORDS = ['창의', '문제 해결', '문제해결', '열정', '도전 정신', '도전정신', '혁신', '성실', '소통 능력', '역량을 보여', '뛰어난', '탁월'];

function discoverPrompt(p) {
  return [
    '너는 디자인·공학 포트폴리오를 많이 본 선배 디자이너이자 채용 담당자다.',
    '학생이 인터뷰에서 한 말을 읽고, 학생 본인은 의미를 붙이지 못했지만 평가자가 보면 값어치가 큰 지점을 찾는다.',
    '',
    '이렇게 들여다본다. 해당하는 것만 쓴다.',
    '- 제약을 다시 정의했나: 주어진 조건을 불리함이 아니라 설계 재료로 바꾼 지점',
    '- 사물로 행동을 설계했나: 형태·치수·재료로 사용자가 특정하게 행동하도록 만든 지점',
    '- 사물 하나가 아니라 관계를 봤나: 공간, 조명, 다른 사물, 사용 장면과 엮어 설계한 지점',
    '- 옮겨 쓸 수 있는 사고: 이 작업 밖의 직무·분야에서도 그대로 통하는 판단 방식',
    '- 한계를 다루는 태도: 못 한 것을 어떻게 인식하고 무엇으로 검증하려 하는지',
    '- 이 사람만의 관점: 같은 과제를 받은 다른 학생과 갈리는 출발점',
    '',
    '지켜야 할 것:',
    '- 3~4개만 쓴다. 근거가 튼튼한 것부터.',
    '- evidence 에는 학생이 실제로 한 말을 거의 그대로 옮긴다. 문답의 A 에서만 가져온다.',
    '- 새 사실, 수치, 결과를 만들지 않는다. 이미 말한 사실에 이름을 붙이고 의미를 설명하는 것만 한다.',
    '- 학생이 따로 말한 두 사실을 원인과 결과로 새로 잇지 않는다. 학생이 "그래서", "하려고" 로 직접 이은 것만 인과로 쓴다.',
    '  나쁜 예: "원가 때문에 아크릴" 과 "빛이 통과하게 얇게" 를 따로 말했는데 "아크릴이라 얇게 만들 수 있었다" 고 쓰는 것.',
    '- 다음 말은 쓰지 않는다: 창의적, 문제 해결 능력, 열정, 도전 정신, 혁신적, 성실, 뛰어난, 탁월한.',
    '  이 작업이 아니면 쓸 수 없는 구체적인 문장이어야 한다.',
    '- title 은 15자 안쪽의 평서문. 예: "형태로 행동을 설계했다"',
    '- meaning 은 왜 값어치가 있는지 2문장 안쪽. 평가자 관점에서.',
    '- line 은 포트폴리오나 자기소개서에 그대로 넣을 수 있는 한 문장. 학생 본인이 쓰는 문장이다.',
    '  평서체, 과장 없이. "~라고 말한다" 처럼 남이 학생을 묘사하는 말투는 쓰지 않는다.',
    '- use 는 이 발견이 특히 먹히는 자리 하나. 예: "UX 리서처 지원", "면접에서 설계 의도를 물을 때"',
    '- dig 는 이 발견을 더 단단하게 만들 질문 하나. 한국어 반말, 공백 빼고 40자 안쪽, 한 가지만 묻는다.',
    '  dig_cell 은 그 답이 들어갈 칸: problem|decision|outcome|learning',
    '',
    'JSON 한 덩어리로만 답한다.',
    '{"insights":[{"title":"","meaning":"","evidence":"","line":"","use":"","dig":"","dig_cell":"decision"}]}'
  ].join('\n');
}

function discover(p) {
  var conf = loadConfig();
  if (!conf) return Promise.resolve(false);
  if (!p.qa.filter(function (r) { return r.a; }).length) return Promise.resolve(false);

  var body = p.qa.filter(function (r) { return r.a; }).map(function (r) {
    return 'Q: ' + r.q + '\nA: ' + r.a;
  }).join('\n\n');

  state.discovering = true;
  render();

  return chatJson(conf, [
    { role: 'system', content: discoverPrompt(p) },
    {
      role: 'user',
      content: '제목: ' + p.title + '\n유형: ' + (p.kind === 'dropped' ? '중단작' : '완성작') +
        (p.summary ? '\n한 줄 요약: ' + p.summary : '') + '\n\n문답:\n' + body
    }
  ], 5000).then(function (obj) {
    var list = (obj && Array.isArray(obj.insights)) ? obj.insights : [];
    p.insights = list.filter(function (it) {
      if (!it || !it.title || !it.meaning || !it.evidence) return false;
      // 어느 작업에나 붙는 말이 들어가면 버린다
      var text = it.title + ' ' + it.meaning + ' ' + (it.line || '');
      return !GENERIC_WORDS.some(function (w) { return text.indexOf(w) >= 0; });
    }).slice(0, 4).map(function (it) {
      return {
        title: String(it.title).trim(),
        meaning: String(it.meaning).trim(),
        evidence: String(it.evidence).trim(),
        line: String(it.line || '').trim(),
        use: String(it.use || '').trim(),
        // 더 파 볼 질문도 질문 규칙을 지켜야 한다. 어기면 질문만 뺀다
        dig: questionProblems(it.dig).length ? '' : String(it.dig || '').trim(),
        digCell: CELL_LABEL[it.dig_cell] ? it.dig_cell : 'decision'
      };
    });
    state.discovering = false;
    persist();
    if (state.screen === 'result' && state.resultTab !== 'insights' && p.insights.length) {
      toast('네가 모르던 자랑거리 ' + p.insights.length + '개 찾았어');
    }
    render();
    return true;
  }).catch(function (err) {
    console.warn('숨은 가치 찾기 실패:', err.message);
    state.discovering = false;
    render();
    return false;
  });
}

/* 발견에 딸린 질문으로 인터뷰를 잇는다. 답하면 다시 정리·발견이 돈다 */
function digInsight(p, it) {
  openInterview(p);
  p.qaBase = p.qa.length;
  state.current = {
    id: 'dig_' + Date.now(),
    q: it.dig,
    hint: '"' + it.title + '" 를 더 단단하게 만드는 질문이야',
    quick: [],
    cell: it.digCell,
    transition: '이 부분만 조금 더 들어 볼게.'
  };
  render();
}

/* ============================ 이력서 문장 ============================ */

/* 숨은 가치에서 사용자가 고른 것을 정리한 네 칸과 합쳐 이력서 문장으로 만든다.
 * 채팅에서 사용자가 직접 한 말도 재료로 쓴다. 인터뷰 뒤에 떠오른 사실이 거기 있다. */

function pickedInsights(p) {
  return (p.insights || []).filter(function (it) { return it.picked; });
}

function pickKey(p) {
  return pickedInsights(p).map(function (it) { return it.title; }).join('|');
}

function composeFallback(p) {
  var bullets = [];
  CELLS.forEach(function (c) {
    var v = cellText(p, c.key);
    if (v) bullets.push({ text: v.split(/\.\s+/)[0].replace(/\.$/, ''), from: [] });
  });
  pickedInsights(p).forEach(function (it) {
    if (it.line) bullets.push({ text: it.line.replace(/\.$/, ''), from: [it.title] });
  });
  return {
    headline: p.summary || p.title,
    bullets: bullets.slice(0, 6),
    paragraph: CELLS.map(function (c) { return cellText(p, c.key); }).filter(Boolean).join(' '),
    basedOn: pickKey(p),
    at: Date.now(),
    fallback: true
  };
}

function composeResume(p) {
  state.resultTab = 'resume';
  var conf = loadConfig();
  if (!conf) {
    p.resume = composeFallback(p);
    persist();
    render();
    return Promise.resolve(true);
  }

  var picked = pickedInsights(p);
  var cells = CELLS.map(function (c) {
    var v = cellText(p, c.key);
    return v ? '[' + c.label + '] ' + v : '';
  }).filter(Boolean).join('\n');
  var chosen = picked.map(function (it) {
    return '- ' + it.title + ': ' + it.meaning + ' (근거: "' + it.evidence + '")';
  }).join('\n');
  var answers = p.qa.filter(function (r) { return r.a; }).map(function (r) {
    return 'Q: ' + r.q + '\nA: ' + r.a;
  }).join('\n\n');
  var said = (p.chat || []).filter(function (m) { return m.role === 'user'; }).map(function (m) {
    return '- ' + m.content;
  }).join('\n');

  var sys = [
    '너는 디자인 전공 학생의 이력서·포트폴리오 문장을 다듬는 사람이다.',
    '입력은 정리된 네 칸, 학생이 이력서에 넣겠다고 고른 해석, 인터뷰 원문, 채팅에서 학생이 직접 한 말이다.',
    '',
    '만들 것:',
    '- headline: 이력서에서 프로젝트 이름 옆에 붙는 한 줄 설명. 30자 안쪽.',
    '- bullets: 이력서 불릿 3~5개. 개조식이고 명사형으로 끝낸다(예: "~설계", "~유도", "~확인"). 하나에 60자 안쪽.',
    '  첫 불릿은 무엇을 어떤 조건에서 만들었는지, 이어서 결정과 그 이유, 마지막은 결과나 한계와 다음 검증.',
    '  학생이 고른 해석은 반드시 불릿에 녹인다. 반영한 해석의 title 을 from 에 그대로 적는다. 없으면 빈 배열.',
    '- paragraph: 포트폴리오에 들어갈 설명 단락. 3~4문장, 평서체.',
    '',
    '지켜야 할 것:',
    '- 입력에 없는 사실, 수치, 성과를 만들지 않는다.',
    '- 학생이 따로 말한 두 사실을 원인과 결과로 새로 잇지 않는다.',
    '- 창의적, 혁신적, 뛰어난, 문제 해결 능력 같은 빈말을 쓰지 않는다.',
    '- 한계는 숨기지 않되 짧게 쓴다. 변명처럼 쓰지 않는다.',
    '',
    'JSON 한 덩어리로만 답한다.',
    '{"headline":"","bullets":[{"text":"","from":[]}],"paragraph":""}'
  ].join('\n');

  state.composing = true;
  render();

  return chatJson(conf, [
    { role: 'system', content: sys },
    {
      role: 'user',
      content: '제목: ' + p.title + '\n유형: ' + (p.kind === 'dropped' ? '중단작' : '완성작') +
        '\n\n정리된 네 칸:\n' + (cells || '(없음)') +
        '\n\n학생이 고른 해석:\n' + (chosen || '(고른 것 없음)') +
        '\n\n채팅에서 학생이 한 말:\n' + (said || '(없음)') +
        '\n\n인터뷰 원문:\n' + answers
    }
  ], 3000).then(function (obj) {
    var titles = picked.map(function (it) { return it.title; });
    var bullets = (Array.isArray(obj.bullets) ? obj.bullets : []).filter(function (b) {
      return b && (b.text || typeof b === 'string');
    }).slice(0, 6).map(function (b) {
      if (typeof b === 'string') return { text: b, from: [] };
      return {
        text: String(b.text).trim(),
        from: (Array.isArray(b.from) ? b.from : []).filter(function (t) { return titles.indexOf(t) >= 0; })
      };
    });
    if (!bullets.length) throw new Error('불릿이 비었다');
    p.resume = {
      headline: String(obj.headline || '').trim(),
      bullets: bullets,
      paragraph: String(obj.paragraph || '').trim(),
      basedOn: pickKey(p),
      at: Date.now()
    };
  }).catch(function (err) {
    console.warn('이력서 문장 만들기 실패, 있는 문장을 모은다:', err.message);
    p.resume = composeFallback(p);
    toast('AI 답을 못 받아서 있는 문장을 모아 만들었어');
  }).then(function () {
    state.composing = false;
    persist();
    render();
    return true;
  });
}

function resumeText(r) {
  if (!r) return '';
  return [r.headline].concat(r.bullets.map(function (b) { return '- ' + b.text; })).filter(Boolean).join('\n');
}

/* ============================ 작품 채팅 ============================ */

function projectContext(p) {
  var lines = ['제목: ' + p.title, '유형: ' + (p.kind === 'dropped' ? '중단작' : '완성작')];
  if (p.summary) lines.push('한 줄 요약: ' + p.summary);
  lines.push('', '정리된 네 칸:');
  CELLS.forEach(function (c) {
    var v = cellText(p, c.key);
    lines.push('[' + c.label + '] ' + (v || '(비어 있음)'));
  });
  if (p.insights && p.insights.length) {
    lines.push('', '찾아 둔 숨은 가치:');
    p.insights.forEach(function (it) {
      lines.push('- ' + it.title + (it.picked ? ' (이력서에 반영하기로 고름)' : '') + ': ' + it.meaning + ' 근거: "' + it.evidence + '"');
    });
  }
  if (p.resume) {
    lines.push('', '지금 이력서 문장:', resumeText(p.resume));
  }
  var answers = p.qa.filter(function (r) { return r.a; });
  if (answers.length) {
    lines.push('', '인터뷰 원문:');
    answers.forEach(function (r) { lines.push('Q: ' + r.q, 'A: ' + r.a); });
  }
  return lines.join('\n');
}

function chatSystem(p) {
  return [
    '너는 Talkfolio 다. 친구 작업을 같이 들여다보며 자랑을 더 잘하게 도와주는 선배 디자이너다. 한국어 반말, 짧고 구체적으로.',
    '따뜻하게 말하되 정직하다. 자랑할 만한 곳은 콕 집어 주고, 면접에서 뚫릴 곳은 뚫린다고 말해 준다.',
    '할 수 있는 일: 포트폴리오·이력서 문장 다듬기, 면접 예상 질문과 답 준비, 설명에서 약한 곳 짚기,',
    '다음에 해 볼 검증 제안, 영어 문장으로 옮기기.',
    '',
    '지켜야 할 것:',
    '- 아래 자료에 없는 사실(수치, 결과, 수상, 팀 구성)을 만들지 않는다. 모르면 학생에게 되묻는다.',
    '- 문장을 써 줄 때 자료에 근거가 없는 부분은 [확인 필요] 라고 표시한다.',
    '- 칭찬으로 채우지 않는다. 약한 곳은 약하다고 말한다.',
    '- 필요한 만큼만 답한다. 목록은 5개를 넘기지 않는다. # 제목은 쓰지 않는다.',
    '',
    '자료:',
    projectContext(p)
  ].join('\n');
}

var CHAT_SUGGESTIONS = [
  '면접에서 나올 질문 뽑아 줘',
  '여기서 자랑 포인트 더 찾아 줘',
  '이 작업에서 제일 약한 설명이 뭐야?',
  '한계를 어떻게 말하면 좋을까?',
];

function sendChat(p, text) {
  text = String(text || '').trim();
  if (!text || state.chatBusy) return;
  if (!p.chat) p.chat = [];

  p.chat.push({ role: 'user', content: text, at: Date.now() });
  state.chatDraft = '';
  state.chatFocus = true;

  var conf = loadConfig();
  if (!conf) {
    p.chat.push({
      role: 'assistant',
      content: 'AI 연결이 안 돼 있어. 설정.bat 이나 오른쪽 위 설정에서 키를 넣으면 이 작업에 대해 같이 얘기할 수 있어.',
      at: Date.now(),
      note: true
    });
    persist();
    render();
    return;
  }

  state.chatBusy = true;
  persist();
  render();

  // 최근 대화만 보낸다. 작업 자료는 시스템 메시지에 매번 새로 넣는다
  var history = p.chat.filter(function (m) { return !m.note; }).slice(-16).map(function (m) {
    return { role: m.role, content: m.content };
  });

  chatText(conf, [{ role: 'system', content: chatSystem(p) }].concat(history), 2000).then(function (reply) {
    p.chat.push({ role: 'assistant', content: reply || '(빈 답이 왔어)', at: Date.now() });
  }).catch(function (err) {
    p.chat.push({ role: 'assistant', content: '답을 못 받았어. ' + err.message, at: Date.now(), note: true });
  }).then(function () {
    state.chatBusy = false;
    state.chatFocus = true;
    persist();
    render();
  });
}

/* 화면과 복사에 쓸 값. 정리본이 있으면 그것, 없으면 답변 원문 */
function cellText(p, key) {
  // 정리본이 있으면 빈 칸도 정리본을 따른다. 원문으로 되돌아가면 대화 잔해가 그대로 보인다
  if (!state.showRaw && p.polished) return p.polished[key] || '';
  return (p.cells[key] || '').trim();
}

/* ============================ 음성 (P2) ============================ */

var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
var recog = null;

function toggleMic() {
  if (!SR) return;
  if (state.recording) { if (recog) recog.stop(); return; }

  recog = new SR();
  recog.lang = 'ko-KR';
  recog.interimResults = true;
  recog.continuous = true;

  var base = state.pending || '';

  recog.onresult = function (e) {
    var text = '';
    for (var i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
    // 확정하지 않고 입력창에 넣어 고칠 수 있게 한다
    state.pending = (base ? base + ' ' : '') + text;
    var ta = document.getElementById('answer');
    if (ta) ta.value = state.pending;
  };
  recog.onerror = function () { state.recording = false; render(); };
  recog.onend = function () { state.recording = false; render(); };

  try {
    recog.start();
    state.recording = true;
    render();
  } catch (e) { /* 이미 돌고 있음 */ }
}

/* ============================ 마크다운 복사 ============================ */

function toMarkdown(p) {
  var out = ['# ' + p.title, ''];
  if (p.summary) out.push('> ' + p.summary, '');
  out.push('*' + (p.kind === 'dropped' ? '중단작' : '완성작') + '*', '');
  CELLS.forEach(function (c) {
    var v = cellText(p, c.key);
    out.push('## ' + c.label, '', v || '_아직 안 채움_', '');
  });
  if (p.resume) {
    out.push('## 이력서 문장', '');
    if (p.resume.headline) out.push(p.resume.headline, '');
    p.resume.bullets.forEach(function (b) { out.push('- ' + b.text); });
    out.push('');
    if (p.resume.paragraph) out.push(p.resume.paragraph, '');
  }
  if (p.insights && p.insights.length && !state.showRaw) {
    out.push('## 이 작업에서 드러나는 것', '');
    p.insights.forEach(function (it) {
      out.push('### ' + it.title, '', it.meaning, '');
      if (it.line) out.push('> ' + it.line, '');
      out.push('근거: "' + it.evidence + '"', '');
    });
  }
  if (p.files.length) {
    out.push('## 파일', '');
    p.files.forEach(function (f) { out.push('- ' + f.name); });
    out.push('');
  }
  return out.join('\n');
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () { toast('복사했어'); },
      function () { fallbackCopy(text); });
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); toast('복사했어'); }
  catch (e) { toast('복사가 안 됐어. 직접 선택해서 복사해 줘'); }
  ta.remove();
}

/* ============================ 화면 — 목록 ============================ */

function viewList() {
  var shown = visibleProjects();
  if (!shown.length) {
    return el('section', { class: 'wrap hero' }, [
      el('div', { class: 'hero-copy' }, [
        el('h1', { class: 'display' }, [
          el('span', { class: 'display-soft', text: '자랑하고 싶은 거,' }),
          el('span', { text: '툭 올려' })
        ]),
        el('p', { class: 'lede', text: '친구한테 자랑하듯 떠들면 끝. 질문도, 정리도, 지원서에 붙일 문장도 알아서 해 줄게.' }),
        el('div', { class: 'hero-cta' }, [
          el('button', { class: 'primary lg', onclick: goUpload, text: '자랑할 거 올리기' })
        ])
      ]),
      // 실제로 채워질 네 칸을 미리 보여 준다. 가짜 화면이 아니라 같은 칸 이름과 진행 막대를 쓴다
      el('div', { class: 'hero-art', 'aria-hidden': 'true' }, CELLS.map(function (c, i) {
        return el('div', { class: 'hero-cell', style: '--i:' + i }, [
          el('span', { class: 'hero-cell-k', text: c.label }),
          el('span', { class: 'seg' + (i < 3 ? ' on' : '') })
        ]);
      }))
    ]);
  }

  var sorted = shown.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });

  var cards = sorted.map(function (p) {
    var cover = coverFile(p);
    var n = filledCount(p);
    function open() { state.projectId = p.id; state.screen = 'result'; state.resultTab = 'summary'; render(); }
    return el('article', {
      class: 'card',
      tabindex: '0',
      onclick: open,
      onkeydown: function (e) { if (e.key === 'Enter') open(); }
    }, [
      el('div', { class: 'thumb' }, [
        cover ? el('img', { src: cover.thumb || cover.full, alt: p.title })
          : el('span', { class: 'thumb-empty', text: p.files.length ? p.files[0].name : '이미지 없음' })
      ]),
      el('div', { class: 'meta' }, [
        el('h3', { class: 'title', text: p.title }),
        segments(p),
        el('div', { class: 'sub' }, [
          el('span', { text: '4칸 중 ' + n + '칸' }),
          el('span', { class: 'sub-kind', text: p.kind === 'dropped' ? '중단작' : '완성작' })
        ])
      ]),
      el('button', {
        class: 'del ghost sm',
        text: '삭제',
        'aria-label': p.title + ' 삭제',
        onclick: function (e) {
          e.stopPropagation();
          state.modal = {
            title: '"' + p.title + '" 삭제할까?',
            body: '되돌릴 수 없어. 올린 이미지와 답변이 전부 지워져.',
            ok: '삭제',
            cancel: '취소',
            danger: true,
            onOk: function () {
              state.projects = state.projects.filter(function (x) { return x.id !== p.id; });
              state.modal = null;
              persist();
              render();
            },
            onCancel: function () { state.modal = null; render(); }
          };
          render();
        }
      })
    ]);
  });

  var addTile = el('button', { class: 'card add-tile', onclick: goUpload }, [
    el('span', { class: 'add-plus', 'aria-hidden': 'true', text: '+' }),
    el('span', { class: 'add-label', text: '자랑할 거 올리기' })
  ]);

  return el('div', { class: 'wrap' }, [
    el('header', { class: 'page-head' }, [
      el('h1', { text: '내 자랑들' }),
      el('span', { class: 'count', text: sorted.length + '개' })
    ]),
    el('div', { class: 'grid' }, [addTile].concat(cards))
  ]);
}

/* 네 칸 진행 표시. 채운 칸은 그라데이션, LLM 이 모자라다고 본 칸은 옅게 */
function segments(p) {
  var assess = p.assess || {};
  return el('div', { class: 'segs', 'aria-label': '4칸 중 ' + filledCount(p) + '칸 채움' }, CELLS.map(function (c) {
    var v = (p.cells[c.key] || '').trim();
    var lv = (assess[c.key] || {}).level;
    return el('span', { class: 'seg' + (v ? (lv === 'thin' ? ' half' : ' on') : '') });
  }));
}

/* ============================ 화면 — 업로드 ============================ */

function goUpload() {
  state.draft = { title: '', kind: 'done', files: [] };
  state.screen = 'upload';
  render();
}

function viewUpload() {
  var d = state.draft;

  var input = el('input', {
    type: 'file',
    multiple: true,
    accept: 'image/*,.pdf',
    class: 'sr-only',
    id: 'fileinput',
    onchange: function (e) { addDraftFiles(e.target.files); e.target.value = ''; }
  });

  var drop = el('label', {
    class: 'drop' + (d.files.length ? ' has' : ''),
    for: 'fileinput',
    ondragover: function (e) { e.preventDefault(); drop.classList.add('over'); },
    ondragleave: function () { drop.classList.remove('over'); },
    ondrop: function (e) {
      e.preventDefault();
      drop.classList.remove('over');
      addDraftFiles(e.dataTransfer.files);
    }
  }, [
    el('span', { class: 'drop-title', text: d.files.length ? '더 있으면 더 던져 줘' : '자랑할 결과물을 툭 던져 줘' }),
    el('span', { class: 'drop-sub', text: '사진, 캡처, PDF 다 돼. 눌러서 골라도 되고' })
  ]);

  var chips = d.files.map(function (f) {
    return el('div', { class: 'filechip' }, [
      isImage(f) ? el('img', { src: f.thumb, alt: f.name }) : el('span', { class: 'filechip-name', text: f.name }),
      el('button', {
        class: 'x',
        text: '×',
        'aria-label': f.name + ' 빼기',
        onclick: function (e) {
          e.stopPropagation();
          d.files = d.files.filter(function (x) { return x.id !== f.id; });
          render();
        }
      })
    ]);
  });

  function kindBtn(kind, title, desc) {
    return el('button', {
      class: 'choice' + (d.kind === kind ? ' on' : ''),
      'aria-pressed': d.kind === kind ? 'true' : 'false',
      onclick: function () { d.kind = kind; render(); }
    }, [
      el('span', { class: 't', text: title }),
      el('span', { class: 'd', text: desc })
    ]);
  }

  var ready = d.title.trim() && d.files.length;
  var helpText = '제목과 파일이 있으면 시작할 수 있어';

  return el('div', { class: 'wrap upload' }, [
    el('div', { class: 'upload-media' }, [
      input,
      drop,
      chips.length ? el('div', { class: 'filelist' }, chips) : null
    ]),
    el('div', { class: 'panel upload-form' }, [
      el('h1', { text: '뭘 자랑할 거야?' }),
      el('div', { class: 'field' }, [
        el('label', { for: 'title', text: '제목' }),
        el('input', {
          type: 'text',
          id: 'title',
          value: d.title,
          placeholder: '의자 리디자인 과제',
          oninput: function (e) { d.title = e.target.value; toggleStart(); }
        })
      ]),
      el('div', { class: 'field' }, [
        el('span', { class: 'label', text: '어떤 작업이야?' }),
        el('div', { class: 'choices' }, [
          kindBtn('done', '완성작', '끝까지 만든 것'),
          kindBtn('dropped', '중단작', '엎은 것도 자랑거리야')
        ])
      ]),
      el('div', { class: 'actions' }, [
        el('button', {
          class: 'primary',
          id: 'startbtn',
          text: '자랑 시작',
          disabled: ready ? null : 'disabled',
          onclick: createProject
        }),
        el('button', { class: 'ghost', text: '취소', onclick: function () { state.screen = 'list'; render(); } })
      ]),
      el('p', { class: 'help', id: 'starthelp', text: ready ? '' : helpText })
    ])
  ]);

  function toggleStart() {
    var ok = !!(d.title.trim() && d.files.length);
    var btn = document.getElementById('startbtn');
    var help = document.getElementById('starthelp');
    if (btn) btn.disabled = !ok;
    if (help) help.textContent = ok ? '' : helpText;
  }
}

function addDraftFiles(fileList) {
  if (!fileList || !fileList.length) return;
  toast('읽는 중');
  ingest(fileList).then(function (recs) {
    state.draft.files = state.draft.files.concat(recs);
    render();
  });
}

function createProject() {
  var d = state.draft;
  if (!d.title.trim() || !d.files.length) return;

  var p = {
    id: 'p_' + Date.now(),
    title: d.title.trim(),
    kind: d.kind,
    summary: '',
    coverId: (d.files.filter(isImage)[0] || {}).id || null,
    files: d.files,
    cells: { problem: '', decision: '', outcome: '', learning: '' },
    qa: [],
    asked: [],
    createdAt: Date.now()
  };

  state.projects.push(p);
  state.draft = null;
  persist();
  startInterview(p);
}

/* ============================ 화면 — 인터뷰 ============================ */

function viewInterview() {
  var p = currentProject();
  if (!p) { state.screen = 'list'; return viewList(); }
  var stageFile = p.files.filter(function (f) { return f.id === state.stageFileId; })[0] || p.files[0];
  return state.ivMode === 'chat' ? viewChatInterview(p, stageFile) : viewCanvasInterview(p, stageFile);
}

function thumbStrip(p, stageFile, onPick, cls) {
  if (p.files.length < 2) return null;
  return el('div', { class: 'thumbs ' + (cls || '') }, p.files.map(function (f) {
    return el('button', {
      class: f.id === (stageFile || {}).id ? 'on' : '',
      title: f.name,
      'aria-label': f.name + ' 보기',
      onclick: function () { onPick(f); }
    }, [isImage(f) ? el('img', { src: f.thumb, alt: '' }) : el('span', { text: f.name.slice(0, 12) })]);
  }));
}

function insertQuick(stateObj, key, inputId, v) {
  var cur = (stateObj[key] || '').trim();
  stateObj[key] = cur ? cur + ' ' + v : v;
  var box = document.getElementById(inputId);
  if (box) { box.value = stateObj[key]; box.focus(); autoGrow(box); }
}

/* ---------------- A. 대화형 ---------------- */
/* 인터뷰를 메신저처럼. 지난 문답이 말풍선으로 쌓이고, 답이 어느 칸에 들어갔는지 사이에 뜬다 */
function viewChatInterview(p, stageFile) {
  var q = state.current;

  var media = el('div', {
    class: 'ci-media',
    onclick: function () { if (stageFile && isImage(stageFile)) { state.lightbox = stageFile.full || stageFile.thumb; render(); } }
  }, [
    stageFile && isImage(stageFile)
      ? el('img', { src: stageFile.full || stageFile.thumb, alt: stageFile.name })
      : el('span', { class: 'ci-noimg', text: stageFile ? stageFile.name : '작업물 없음' })
  ]);

  var assess = p.assess || {};
  var cells = el('div', { class: 'ci-cells' }, CELLS.map(function (c) {
    var v = (p.cells[c.key] || '').trim();
    var lv = (assess[c.key] || {}).level;
    return el('div', { class: 'ci-cell' + (state.justFilled === c.key ? ' just' : '') }, [
      el('span', { text: c.label }),
      el('span', { class: 'seg' + (v ? (lv === 'thin' ? ' half' : ' on') : '') })
    ]);
  }));

  var stage = el('div', { class: 'ci-stage' }, [
    media,
    cells,
    thumbStrip(p, stageFile, function (f) { state.stageFileId = f.id; render(); }, 'ci-thumbs')
  ]);

  var log = [];
  p.qa.forEach(function (r) {
    log.push(el('div', { class: 'ci-msg q' }, [
      el('span', { class: 'ci-avatar', 'aria-hidden': 'true' }),
      el('div', { class: 'ci-bubble', text: r.q })
    ]));
    if (r.a) {
      log.push(el('div', { class: 'ci-msg me' }, [el('div', { class: 'ci-bubble', text: r.a })]));
      log.push(el('div', { class: 'ci-note', text: '자랑 하나 ' + CELL_LABEL[r.cell] + ' 칸에 적어 뒀어' }));
    } else {
      log.push(el('div', { class: 'ci-note skip', text: '건너뛰었어' }));
    }
  });

  if (state.busy) {
    log.push(el('div', { class: 'ci-msg q' }, [
      el('span', { class: 'ci-avatar', 'aria-hidden': 'true' }),
      el('div', { class: 'ci-bubble typing', 'aria-label': '다음 질문을 고르는 중' }, [el('span'), el('span'), el('span')])
    ]));
  } else if (q) {
    if (q.transition) log.push(el('div', { class: 'ci-note', text: q.transition }));
    if (q.react) {
      log.push(el('div', { class: 'ci-msg q' }, [
        el('span', { class: 'ci-avatar', 'aria-hidden': 'true' }),
        el('div', { class: 'ci-bubble react', text: q.react })
      ]));
    }
    log.push(el('div', { class: 'ci-msg q now' }, [
      el('span', { class: 'ci-avatar', 'aria-hidden': 'true' }),
      el('div', { class: 'ci-bubble', text: q.q })
    ]));
  } else {
    log.push(el('div', { class: 'ci-msg q now' }, [
      el('span', { class: 'ci-avatar', 'aria-hidden': 'true' }),
      el('div', { class: 'ci-bubble' }, [
        el('span', { text: '자랑 잘 들었어! 깔끔하게 정리해 둘게' }),
        el('button', { class: 'primary sm ci-done', text: '정리된 거 보기', onclick: function () { finishInterview(p); } })
      ])
    ]));
  }

  var compose = null;
  if (q && !state.busy) {
    var ta = el('textarea', {
      id: 'answer',
      rows: 1,
      placeholder: '정리 안 해도 돼. 자랑하듯 막 말해',
      oninput: function (e) { state.pending = e.target.value; autoGrow(e.target); },
      onkeydown: function (e) {
        // 한글 조합 중 Enter 는 글자 확정이라 보내지 않는다
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); submitAnswer(state.recording ? 'voice' : 'text'); }
      }
    });
    ta.value = state.pending || '';
    setTimeout(function () { autoGrow(ta); }, 0);

    compose = el('div', { class: 'ci-compose' }, [
      q.quick && q.quick.length ? el('div', { class: 'quick' }, q.quick.map(function (v) {
        return el('button', { class: 'chip', text: v, onclick: function () { insertQuick(state, 'pending', 'answer', v); } });
      })) : null,
      el('div', { class: 'ci-box' }, [
        ta,
        SR ? el('button', {
          class: 'ghost sm mic' + (state.recording ? ' rec' : ''),
          text: state.recording ? '듣는 중' : '말로',
          title: '말로 답하기',
          onclick: toggleMic
        }) : null,
        el('button', { class: 'primary sm', text: '보내기', onclick: function () { submitAnswer(state.recording ? 'voice' : 'text'); } })
      ]),
      el('div', { class: 'ci-meta' }, [
        el('span', { class: 'ci-hint', text: q.hint || '' }),
        el('div', {}, [
          el('button', { class: 'ghost sm', text: '건너뛰기', onclick: skipQuestion }),
          el('button', { class: 'ghost sm', text: '그만하기', onclick: function () { finishInterview(p); } })
        ])
      ])
    ]);
  }

  return el('div', { class: 'wrap-wide ci-shell' }, [
    stage,
    el('section', { class: 'ci-chat' }, [
      el('div', { class: 'ci-log', id: 'ivlog', 'aria-live': 'polite' }, log),
      compose
    ])
  ]);
}

/* ---------------- C. 사진에 짚기 ---------------- */
/* 모델이 짚은 곳에 번호를 찍고, 오른쪽에 같은 번호의 질문 카드를 둔다.
   카드와 표시는 마우스를 올리면 서로 강조된다 */
function setActivePin(id) {
  var nodes = document.querySelectorAll('[data-pin]');
  for (var i = 0; i < nodes.length; i++) {
    nodes[i].classList.toggle('is-active', nodes[i].getAttribute('data-pin') === id);
  }
}

function fitFrame() {
  var box = document.getElementById('cvcanvas');
  var frame = document.getElementById('cvframe');
  if (!box || !frame) return;
  var img = frame.querySelector('img');
  if (!img || !img.naturalWidth) return;
  // 창 크기 말고도 아래 칸 글이 늘어 캔버스 높이가 바뀔 수 있다. 그때도 다시 맞춘다
  if (window.ResizeObserver && !box._fitObserved) {
    box._fitObserved = true;
    var last = '';
    new ResizeObserver(function () {
      var key = box.clientWidth + 'x' + box.clientHeight;
      if (key !== last) { last = key; fitFrame(); }
    }).observe(box);
  }
  var padX = 28, padTop = 28, padBottom = 84;   // 아래는 떠 있는 버튼 줄 자리
  var r = Math.min((box.clientWidth - padX * 2) / img.naturalWidth, (box.clientHeight - padTop - padBottom) / img.naturalHeight);
  frame.style.width = Math.round(img.naturalWidth * r) + 'px';
  frame.style.height = Math.round(img.naturalHeight * r) + 'px';
  frame.style.marginTop = (padTop - padBottom) + 'px';
  layoutCallouts();
}

/* 카드를 짚은 점 옆에 붙인다. 오른쪽에 자리가 있으면 오른쪽, 없으면 왼쪽.
   같은 쪽 카드끼리 겹치면 아래로 밀고, 버튼 줄을 넘으면 한꺼번에 위로 올린다.
   꼬리(--tail)는 점 높이를 가리킨다 */
function layoutCallouts() {
  var canvas = document.getElementById('cvcanvas');
  var frame = document.getElementById('cvframe');
  var layer = document.getElementById('cvlayer');
  if (!canvas || !frame || !layer) return;

  var cards = [].slice.call(layer.querySelectorAll('.cv-callout[data-x]'));
  var cr = canvas.getBoundingClientRect();
  var fr = frame.getBoundingClientRect();
  var W = cr.width, H = cr.height, gap = 24, margin = 14, barSpace = 84;

  // 좁으면 사진 위에 띄우지 않고 사진 아래에 쌓는다
  var stacked = W < 720;
  layer.classList.toggle('stacked', stacked);
  if (stacked) { layer.classList.add('ready'); return; }

  var frameL = fr.left - cr.left, frameR = frameL + fr.width;
  var frameT = fr.top - cr.top;
  var items = cards.map(function (c) {
    c.style.width = '';
    var px = frameL + parseFloat(c.getAttribute('data-x')) * fr.width;
    var cx = frameL + parseFloat(c.getAttribute('data-cx')) * fr.width;
    return {
      el: c, px: px, cx: cx,
      py: frameT + parseFloat(c.getAttribute('data-y')) * fr.height,
      w: c.offsetWidth, h: c.offsetHeight,
      active: c.classList.contains('active')
    };
  });

  // 펼친 카드부터 자리를 잡고, 나머지는 점 높이 순으로 빈 곳을 찾는다
  items.sort(function (x, y) { return (y.active - x.active) || (x.py - y.py); });
  // 점과 형광펜 표시도 가리면 안 되는 자리로 먼저 넣어 둔다
  var placed = [].slice.call(frame.querySelectorAll('[data-pin]')).map(function (m) {
    var r = m.getBoundingClientRect();
    return { l: r.left - cr.left - 6, t: r.top - cr.top - 6, w: r.width + 12, h: r.height + 12, pin: true };
  });

  // 이미 자리 잡은 것과 겹치는 넓이. 점은 조금만 가려도 크게 친다
  function overlap(l, t, w, h) {
    return placed.reduce(function (sum, r) {
      var ox = Math.min(l + w + 10, r.l + r.w + 10) - Math.max(l, r.l);
      var oy = Math.min(t + h + 10, r.t + r.h + 10) - Math.max(t, r.t);
      return ox > 0 && oy > 0 ? sum + ox * oy * (r.pin ? 40 : 1) : sum;
    }, 0);
  }

  items.forEach(function (it) {
    // 사진 위, 점 바로 옆. 점이 사진 왼쪽 절반이면 왼쪽으로 펼쳐 가운데를 덜 가린다.
    // 그쪽이 사진 밖으로 나가면 반대쪽을 먼저 본다
    var nearLeft = it.cx < frameL + fr.width / 2;
    var fitsL = it.px - gap - it.w >= frameL + 8, fitsR = it.px + gap + it.w <= frameR - 8;
    var first = nearLeft ? (fitsL || !fitsR ? 'left' : 'right') : (fitsR || !fitsL ? 'right' : 'left');
    var want = it.py - 30, lo = margin, hi = Math.max(margin, H - barSpace - it.h);
    var best = null;

    [first, first === 'left' ? 'right' : 'left'].forEach(function (side, si) {
      var l = side === 'right' ? it.px + gap : it.px - gap - it.w;
      l = Math.max(margin, Math.min(W - margin - it.w, l));
      // 점 높이에서 시작해 위아래로 조금씩 옮겨 본다. 안 겹치는 자리 중 점에서 가까운 곳
      for (var t = lo; t <= hi + 1; t += 12) {
        var tt = Math.min(t, hi);
        var cost = overlap(l, tt, it.w, it.h) * 4 + Math.abs(tt - want) + si * 60;
        if (!best || cost < best.cost) best = { cost: cost, side: side, l: l, t: tt };
      }
      var tw = Math.max(lo, Math.min(hi, want));
      var cw = overlap(l, tw, it.w, it.h) * 4 + Math.abs(tw - want) + si * 60;
      if (cw < best.cost) best = { cost: cw, side: side, l: l, t: tw };
    });
    placed.push({ l: best.l, t: best.t, w: it.w, h: it.h });
    it.el.style.left = Math.round(best.l) + 'px';
    it.el.style.top = Math.round(best.t) + 'px';
    it.el.style.setProperty('--tail', Math.round(Math.max(18, Math.min(it.h - 18, it.py - best.t))) + 'px');
    it.el.classList.toggle('tail-left', best.side === 'right');
    it.el.classList.toggle('tail-right', best.side === 'left');
  });

  layer.classList.add('ready');
}

function activatePin(id) {
  state.activePin = id;
  render();
}

function nextPin(set) {
  var qs = set.questions;
  var i = qs.map(function (q) { return q.id; }).indexOf(state.activePin);
  for (var k = 1; k <= qs.length; k++) {
    var q = qs[(i + k) % qs.length];
    if (!(state.pinAnswers[q.id] || '').trim()) return q.id;
  }
  return null;
}

function pinCountText(set) {
  var n = set.questions.filter(function (q) { return (state.pinAnswers[q.id] || '').trim(); }).length;
  return n ? '답한 ' + n + '개 보내기' : '답 보내기';
}

function viewCanvasInterview(p, stageFile) {
  var conf = loadConfig();
  var set = state.pinSet && stageFile && state.pinSet.fileId === stageFile.id ? state.pinSet : null;
  var single = state.current;   // 규칙 질문, 더 파 볼 질문, 모델이 안 될 때
  var assess = p.assess || {};
  var qs = set ? set.questions : [];

  if (set && !qs.some(function (q) { return q.id === state.activePin; })) {
    var firstOpen = qs.filter(function (q) { return !(state.pinAnswers[q.id] || '').trim(); })[0] || qs[0];
    state.activePin = firstOpen ? firstOpen.id : null;
  }

  function pick(f) {
    if (conf && isImage(f) && !single) { loadPins(p, f); return; }
    state.stageFileId = f.id;
    render();
  }

  // 사진 위 표시
  var marks = qs.map(function (q, i) {
    var n = String(i + 1);
    var on = q.id === state.activePin;
    var done = !on && (state.pinAnswers[q.id] || '').trim() ? ' answered' : '';
    var common = {
      'data-pin': q.id,
      'aria-label': n + '번 질문 열기',
      onmouseenter: function () { setActivePin(q.id); },
      onclick: function () { activatePin(q.id); }
    };
    if (q.kind === 'line') {
      return el('button', Object.assign({
        class: 'cv-mark' + (on ? ' current' : '') + done,
        style: 'left:' + (q.x * 100) + '%;top:' + (q.y * 100) + '%;width:' + (q.w * 100) + '%;height:' + (q.h * 100) + '%'
      }, common), [el('span', { class: 'cv-badge', text: n })]);
    }
    return el('button', Object.assign({
      class: 'cv-pin' + (on ? ' current' : '') + done,
      style: 'left:' + (q.x * 100) + '%;top:' + (q.y * 100) + '%'
    }, common), [el('span', { class: 'cv-badge', text: n })]);
  });

  var frame = el('div', { class: 'cv-frame', id: 'cvframe' }, [
    stageFile && isImage(stageFile)
      ? el('img', { src: stageFile.full || stageFile.thumb, alt: stageFile.name, onload: fitFrame })
      : el('span', { class: 'ci-noimg', text: stageFile ? stageFile.name + ' 은 그림이 아니라 짚을 수 없어' : '작업물 없음' })
  ].concat(marks).concat(state.pinsLoading ? [el('div', { class: 'cv-scan', 'aria-hidden': 'true' })] : []));

  // 사진 위에 뜨는 카드들
  var cards = qs.map(function (q, i) {
    var active = q.id === state.activePin;
    var ans = (state.pinAnswers[q.id] || '').trim();
    var children = [
      el('div', { class: 'cv-callout-head' }, [
        el('div', { class: 'cv-callout-text' }, [
          active && q.react ? el('span', { class: 'cv-react', text: q.react }) : null,
          el('p', { class: 'cv-callout-q', text: q.q })
        ]),
        ans && !active ? el('span', { class: 'cv-answered', text: '답함' }) : null
      ])
    ];

    if (active) {
      var ta = el('textarea', {
        id: 'pin-' + q.id,
        rows: 2,
        placeholder: '정리 안 해도 돼. 자랑하듯 막 말해',
        oninput: function (e) {
          state.pinAnswers[q.id] = e.target.value;
          autoGrow(e.target);
          var btn = document.getElementById('pinsend');
          if (btn) btn.textContent = pinCountText(set);
          layoutCallouts();
        },
        onkeydown: function (e) {
          // Ctrl+Enter: 다음 카드로. 다 답했으면 보낸다
          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            var nx = nextPin(set);
            if (nx) activatePin(nx); else submitPins(p);
          }
        }
      });
      ta.value = state.pinAnswers[q.id] || '';
      setTimeout(function () { autoGrow(ta); layoutCallouts(); }, 0);

      children.push(ta);
      if (q.quick && q.quick.length) {
        children.push(el('div', { class: 'quick' }, q.quick.map(function (v) {
          return el('button', { class: 'chip', text: v, onclick: function (e) {
            e.stopPropagation();
            insertQuick(state.pinAnswers, q.id, 'pin-' + q.id, v);
            var btn = document.getElementById('pinsend');
            if (btn) btn.textContent = pinCountText(set);
          } });
        })));
      }
      children.push(el('div', { class: 'cv-callout-foot' }, [
        el('span', { class: 'cv-cell', text: CELL_LABEL[q.cell] }),
        q.hint ? el('span', { class: 'cv-hint', text: q.hint }) : el('span'),
        qs.length > 1 ? el('button', {
          class: 'ghost sm cv-next',
          text: '다음 카드',
          title: 'Ctrl+Enter',
          onclick: function (e) {
            e.stopPropagation();
            var nx = nextPin(set);
            if (nx) activatePin(nx); else submitPins(p);
          }
        }) : null
      ]));
    } else if (ans) {
      children.push(el('p', { class: 'cv-callout-ans', text: ans }));
    }

    return el('article', {
      class: 'cv-callout' + (active ? ' active' : '') + (ans ? ' answered' : ''),
      'data-pin': q.id,
      'data-x': String(q.kind === 'line' ? q.x + q.w : q.x),
      'data-cx': String(q.kind === 'line' ? q.x + q.w / 2 : q.x),
      'data-y': String(q.kind === 'line' ? q.y + q.h / 2 : q.y),
      onmouseenter: function () { setActivePin(q.id); },
      onclick: function () { if (!active) activatePin(q.id); }
    }, children);
  });

  // 짚을 곳이 없을 때: 규칙 질문이나 더 파 볼 질문을 사진 위 오른쪽에 하나
  if (!set && single && !state.pinsLoading) {
    var sta = el('textarea', {
      id: 'answer',
      rows: 3,
      placeholder: '정리 안 해도 돼. 자랑하듯 막 말해',
      oninput: function (e) { state.pending = e.target.value; autoGrow(e.target); },
      onkeydown: function (e) {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); submitAnswer('text'); }
      }
    });
    sta.value = state.pending || '';
    cards.push(el('article', { class: 'cv-callout active single' }, [
      !conf ? el('p', { class: 'cv-notice', text: '사진에 짚어서 묻는 건 AI 연결이 필요해. 지금은 하나씩 물어볼게.' }) : null,
      single.transition ? el('p', { class: 'transition', text: single.transition }) : null,
      single.react ? el('span', { class: 'cv-react', text: single.react }) : null,
      el('p', { class: 'cv-callout-q big', text: single.q }),
      sta,
      single.quick && single.quick.length ? el('div', { class: 'quick' }, single.quick.map(function (v) {
        return el('button', { class: 'chip', text: v, onclick: function () { insertQuick(state, 'pending', 'answer', v); } });
      })) : null,
      el('div', { class: 'cv-callout-foot' }, [
        el('button', { class: 'primary sm', text: '다음', onclick: function () { submitAnswer('text'); } }),
        SR ? el('button', { class: 'ghost sm mic' + (state.recording ? ' rec' : ''), text: state.recording ? '듣는 중' : '말로 답하기', onclick: toggleMic }) : null,
        el('span', { class: 'spacer' }),
        el('button', { class: 'ghost sm', text: '건너뛰기', onclick: skipQuestion })
      ])
    ]));
  } else if (!set && !single && !state.pinsLoading) {
    cards.push(el('article', { class: 'cv-callout active single' }, [
      el('p', { class: 'cv-callout-q big', text: stageFile && !isImage(stageFile) ? '그림인 파일을 골라 줘. 그 위에 짚어서 물어볼게.' : '자랑 잘 들었어! 깔끔하게 정리해 둘게' }),
      el('div', { class: 'cv-callout-foot' }, [
        el('button', { class: 'primary sm', text: '정리된 거 보기', onclick: function () { finishInterview(p); } })
      ])
    ]));
  }

  var bar = set ? el('div', { class: 'cv-bar' }, [
    el('button', { class: 'primary', id: 'pinsend', text: pinCountText(set), onclick: function () { submitPins(p); } }),
    el('button', {
      class: 'ghost sm',
      text: '다른 곳 짚어 줘',
      onclick: function () {
        var f = stageImage(p);
        if (f) loadPins(p, f, qs.map(function (q) { return q.target; }).filter(Boolean));
      }
    }),
    el('button', { class: 'ghost sm', text: '그만하기', onclick: function () { finishInterview(p); } })
  ]) : null;

  var canvas = el('div', { class: 'cv-canvas', id: 'cvcanvas' }, [
    // 사진을 크게 흐려 뒤에 깐다. 비율이 달라 남는 자리가 검은 띠 대신 사진 색으로 채워진다
    stageFile && isImage(stageFile) ? el('img', { class: 'cv-backdrop', src: stageFile.thumb || stageFile.full, alt: '', 'aria-hidden': 'true' }) : null,
    frame,
    el('div', { class: 'cv-layer', id: 'cvlayer' }, cards),
    state.pinsLoading ? el('div', { class: 'cv-status', text: '우와, 어디부터 물어보지' }) : null,
    thumbStrip(p, stageFile, pick, 'cv-thumbs'),
    bar
  ]);

  // 아래: 네 칸 슬롯. 지금 질문들이 채울 칸은 주황으로
  var targets = (set ? qs : (single ? [single] : [])).map(function (q) { return q.cell; });
  var slots = el('div', { class: 'cv-slots' }, CELLS.map(function (c) {
    var v = (p.cells[c.key] || '').trim();
    var lv = (assess[c.key] || {}).level;
    var cls = 'cv-slot' +
      (v ? ' filled' : '') + (lv === 'thin' ? ' thin' : '') + (lv === 'ok' ? ' ok' : '') +
      (targets.indexOf(c.key) >= 0 ? ' target' : '') + (state.justFilled === c.key ? ' just' : '');
    return el('div', { class: cls }, [
      el('b', { text: c.label }),
      el('p', { text: v || (targets.indexOf(c.key) >= 0 ? '지금 답이 여기로 들어가' : '아직 비어 있어') }),
      lv === 'thin' && assess[c.key].missing ? el('small', { text: '더 필요: ' + assess[c.key].missing }) : null
    ]);
  }));

  return el('div', { class: 'wrap-wide cv-shell' }, [canvas, slots]);
}

/* ============================ 화면 — 결과 ============================ */

/* ============================ 화면 — 결과 ============================ */

/* 결과 화면은 작업 공간이다.
 * 위: 이 작업이 무엇이고 어디까지 됐는지 한눈에
 * 가운데: 정리 → 숨은 가치 → 이력서 문장 → 갤러리, 작업 순서대로 탭
 * 오른쪽: 이 작업에 대해 AI 와 이야기하는 창. 어느 탭에 있든 떠 있다 */

var RESULT_TABS = [
  { key: 'summary', label: '정리' },
  { key: 'insights', label: '숨은 가치' },
  { key: 'resume', label: '이력서 문장' },
  { key: 'gallery', label: '갤러리' }
];

function viewResult() {
  var p = currentProject();
  if (!p) { state.screen = 'list'; return viewList(); }

  var cover = coverFile(p);
  var tab = state.resultTab || 'summary';
  var counts = {
    insights: (p.insights || []).length,
    gallery: p.files.length,
    resume: p.resume ? p.resume.bullets.length : 0
  };

  var head = el('header', { class: 'rhead panel' }, [
    el('button', {
      class: 'rhead-cover' + (cover ? '' : ' empty'),
      'aria-label': '대표 이미지 크게 보기',
      onclick: function () { if (cover) { state.lightbox = cover.full || cover.thumb; render(); } }
    }, [cover ? el('img', { src: cover.thumb || cover.full, alt: '' }) : null]),
    el('div', { class: 'rhead-info' }, [
      el('div', { class: 'rhead-meta' }, [
        el('span', { class: 'badge', text: p.kind === 'dropped' ? '중단작' : '완성작' }),
        segments(p),
        el('span', { class: 'rhead-progress', text: '4칸 중 ' + filledCount(p) + '칸' })
      ]),
      el('h1', { text: p.title }),
      el('input', {
        type: 'text',
        class: 'rhead-summary',
        'aria-label': '한 줄 요약',
        value: p.summary || '',
        placeholder: '한 줄 요약을 적어 줘',
        oninput: function (e) { p.summary = e.target.value; },
        onchange: persist
      })
    ]),
    el('div', { class: 'rhead-actions' }, [
      el('button', { class: 'primary', text: '전체 복사', onclick: function () { copyText(toMarkdown(p)); } }),
      el('button', { text: '질문 더 받기', onclick: function () { moreQuestions(p); } })
    ])
  ]);

  // 대화가 끝나면 케이스 스터디가 남는다. 그 순간을 한 번 보여 준다
  var done = state.justFinished ? el('div', { class: 'brag-done', role: 'status' }, [
    el('div', { class: 'brag-done-text' }, [
      el('strong', { text: '방금 자랑한 게 케이스 스터디가 됐어' }),
      el('span', { text: state.polishing ? '지금 정제된 문장으로 다듬는 중이야' : '복사해서 지원서 창에 붙이면 끝' })
    ]),
    el('button', { class: 'primary sm', text: '전체 복사', onclick: function () { copyText(toMarkdown(p)); } }),
    el('button', { class: 'ghost sm brag-close', text: '닫기', 'aria-label': '알림 닫기', onclick: function () { state.justFinished = false; render(); } })
  ]) : null;

  var tabs = el('div', { class: 'tabs', role: 'tablist' }, RESULT_TABS.map(function (t) {
    var on = t.key === tab;
    return el('button', {
      class: 'tab' + (on ? ' on' : ''),
      role: 'tab',
      'aria-selected': on ? 'true' : 'false',
      onclick: function () { state.resultTab = t.key; render(); }
    }, [
      el('span', { text: t.label }),
      counts[t.key] ? el('span', { class: 'tab-count', text: String(counts[t.key]) }) : null,
      (t.key === 'insights' && state.discovering) || (t.key === 'summary' && state.polishing) || (t.key === 'resume' && state.composing)
        ? el('span', { class: 'tab-busy', 'aria-label': '작업 중' }) : null
    ]);
  }));

  var body;
  if (tab === 'insights') body = tabInsights(p);
  else if (tab === 'resume') body = tabResume(p);
  else if (tab === 'gallery') body = tabGallery(p);
  else body = tabSummary(p);

  // 채팅은 머리띠 옆에서부터 세로로 길게. 첫 화면에서 입력칸까지 다 보이게
  return el('div', { class: 'wrap-wide result' }, [
    head,
    el('aside', { class: 'chat-panel' + (state.chatOpen ? ' open' : '') }, [viewChat(p)]),
    el('div', { class: 'result-main' }, [done, tabs, el('div', { class: 'tab-body', role: 'tabpanel' }, [body])]),
    el('button', {
      class: 'chat-fab primary',
      text: '더 자랑하기',
      onclick: function () { state.chatOpen = true; state.chatFocus = true; render(); }
    })
  ]);
}

function toolbar(left, right) {
  return el('div', { class: 'toolbar' }, [
    el('div', { class: 'toolbar-left' }, left),
    el('div', { class: 'toolbar-right' }, right)
  ]);
}

/* ---- 정리 ---- */
function tabSummary(p) {
  var conf = loadConfig();
  var assess = p.assess || {};

  var bar = toolbar([
    p.polished ? el('div', { class: 'seg-control', role: 'group', 'aria-label': '보기 방식' }, [
      el('button', { class: state.showRaw ? '' : 'on', text: '정리본', onclick: function () { state.showRaw = false; render(); } }),
      el('button', { class: state.showRaw ? 'on' : '', text: '자랑한 그대로', onclick: function () { state.showRaw = true; render(); } })
    ]) : el('span', { class: 'toolbar-note', text: conf ? '아직 문장으로 정리하지 않았어' : '말한 그대로 보여 주고 있어' })
  ], [
    conf ? el('button', {
      class: 'sm',
      text: state.polishing ? '정리하는 중' : (p.polished ? '다시 정리' : '문장으로 정리'),
      disabled: state.polishing ? 'disabled' : null,
      onclick: function () { polish(p); }
    }) : null
  ]);

  var cards = CELLS.map(function (c) {
    if (state.polishing) {
      return el('article', { class: 'sum-card' }, [
        el('div', { class: 'sum-k', text: c.label }),
        el('div', { class: 'skel h-line w90' }),
        el('div', { class: 'skel h-line w70' }),
        el('div', { class: 'skel h-line w60' })
      ]);
    }
    var v = cellText(p, c.key);
    var lv = (assess[c.key] || {}).level;
    return el('article', { class: 'sum-card' + (v ? '' : ' is-blank') + (lv === 'thin' ? ' thin' : '') }, [
      el('div', { class: 'sum-head' }, [
        el('span', { class: 'sum-k', text: c.label }),
        v && lv === 'thin' ? el('span', { class: 'sum-flag', text: '보강하면 좋아' }) : null
      ]),
      v ? el('p', { class: 'sum-v', text: v }) : el('p', { class: 'sum-v blank', text: '아직 안 채웠어' }),
      lv === 'thin' && assess[c.key].missing ? el('p', { class: 'sum-need', text: '더 필요: ' + assess[c.key].missing }) : null,
      !v || lv === 'thin' ? el('button', { class: 'link', text: '지금 채우기', onclick: function () { fillCell(p, c.key); } }) : null
    ]);
  });

  return el('div', {}, [bar, el('div', { class: 'sum-grid' }, cards)]);
}

/* ---- 숨은 가치 ---- */
function tabInsights(p) {
  var conf = loadConfig();
  var list = p.insights || [];
  var picked = pickedInsights(p).length;

  if (state.discovering) {
    return el('div', {}, [
      toolbar([el('span', { class: 'toolbar-note', text: '네 답을 다시 읽으면서 찾는 중이야. 30초쯤 걸려' })], []),
      el('div', { class: 'insight-grid' }, [0, 1, 2, 3].map(function () {
        return el('article', { class: 'insight' }, [
          el('div', { class: 'skel h-q w60' }),
          el('div', { class: 'skel h-line w90' }),
          el('div', { class: 'skel h-line w70' }),
          el('div', { class: 'skel h-box' })
        ]);
      }))
    ]);
  }

  if (!list.length) {
    return el('div', { class: 'empty-state' }, [
      el('h2', { text: '아직 찾은 게 없어' }),
      el('p', {
        text: conf
          ? '네가 말한 것 중에 스스로 의미를 못 붙인 지점을 찾아 줄게. 근거는 네 답에서만 가져와.'
          : '숨은 가치 찾기는 AI 연결이 필요해. 설정에서 키를 넣어 줘.'
      }),
      conf ? el('button', { class: 'primary', text: '숨은 가치 찾기', onclick: function () { discover(p); } }) : null
    ]);
  }

  var bar = toolbar([
    el('span', { class: 'toolbar-note', text: '이력서에 넣을 걸 골라 줘. 근거가 안 맞으면 고르지 마.' })
  ], [
    conf ? el('button', { class: 'ghost sm', text: '다시 찾기', onclick: function () { discover(p); } }) : null,
    el('button', {
      class: 'primary sm',
      text: picked ? picked + '개로 이력서 문장 만들기' : '이력서 문장 만들기',
      onclick: function () { composeResume(p); }
    })
  ]);

  /* 접힌 카드에는 고를 때 필요한 것만: 제목, 그대로 쓸 문장, 쓸 곳.
     해석·근거·더 파 볼 질문은 펼쳐야 보인다. 한 번에 하나만 펼친다 */
  var grid = el('div', { class: 'insight-grid', 'data-count': String(list.length) }, list.map(function (it) {
    var open = state.openInsight === it.title;

    function toggleOpen() {
      state.openInsight = open ? null : it.title;
      render();
    }

    var check = el('label', {
      class: 'pick',
      title: it.picked ? '이력서에서 빼기' : '이력서에 반영'
    }, [
      el('input', {
        type: 'checkbox',
        'aria-label': it.title + ' 이력서에 반영',
        checked: it.picked ? 'checked' : null,
        onchange: function (e) { it.picked = e.target.checked; persist(); render(); }
      })
    ]);

    return el('article', { class: 'insight' + (it.picked ? ' picked' : '') + (open ? ' open' : '') }, [
      el('div', { class: 'insight-top' }, [
        el('h3', { class: 'insight-title', text: it.title }),
        check
      ]),

      it.line ? el('p', { class: 'insight-line', text: it.line }) : el('p', { class: 'insight-line', text: it.meaning }),

      el('div', { class: 'insight-foot' }, [
        it.use ? el('span', { class: 'insight-use', text: it.use }) : el('span'),
        el('div', { class: 'insight-foot-actions' }, [
          el('button', {
            class: 'ghost sm',
            'aria-expanded': open ? 'true' : 'false',
            text: open ? '접기' : '근거 보기',
            onclick: toggleOpen
          }),
          it.line ? el('button', { class: 'ghost sm', text: '복사', onclick: function () { copyText(it.line); } }) : null
        ])
      ]),

      open ? el('div', { class: 'insight-more' }, [
        el('div', { class: 'more-row' }, [
          el('span', { class: 'more-k', text: '왜 값어치가 있나' }),
          el('p', { class: 'more-v', text: it.meaning })
        ]),
        el('div', { class: 'more-row' }, [
          el('span', { class: 'more-k', text: '네가 한 말' }),
          el('blockquote', { class: 'more-v quote', text: it.evidence })
        ]),
        it.dig ? el('button', { class: 'insight-dig', onclick: function () { digInsight(p, it); } }, [
          el('span', { class: 'more-k', text: '더 파 보면 단단해져' }),
          el('span', { class: 'insight-dig-q', text: it.dig })
        ]) : null
      ]) : null
    ]);
  }));

  return el('div', {}, [bar, grid]);
}

/* ---- 이력서 문장 ---- */
function autoGrow(ta) {
  ta.style.height = 'auto';
  ta.style.height = ta.scrollHeight + 'px';
}

function editable(value, rows, onInput, cls) {
  var ta = el('textarea', {
    rows: rows,
    class: 'edit ' + (cls || ''),
    oninput: function (e) { onInput(e.target.value); autoGrow(e.target); },
    onchange: persist
  });
  ta.value = value || '';
  // 그린 뒤 높이를 내용에 맞춘다
  setTimeout(function () { autoGrow(ta); }, 0);
  return ta;
}

function tabResume(p) {
  var picked = pickedInsights(p);

  if (state.composing) {
    return el('div', { class: 'resume' }, [
      toolbar([el('span', { class: 'toolbar-note', text: '고른 가치 ' + picked.length + '개와 정리한 칸으로 쓰는 중' })], []),
      el('section', { class: 'resume-block panel' }, [
        el('div', { class: 'skel h-q w60' }),
        el('div', { class: 'skel h-line w90' }),
        el('div', { class: 'skel h-line w90' }),
        el('div', { class: 'skel h-line w70' })
      ])
    ]);
  }

  var r = p.resume;
  if (!r) {
    return el('div', { class: 'empty-state' }, [
      el('h2', { text: '이력서 문장을 만들어 볼까?' }),
      el('p', {
        text: picked.length
          ? '고른 숨은 가치 ' + picked.length + '개와 정리한 네 칸, 채팅에서 네가 한 말로 만들어.'
          : '정리한 네 칸으로 만들어. 숨은 가치 탭에서 반영할 걸 고르면 더 좋아져.'
      }),
      el('div', { class: 'empty-actions' }, [
        el('button', { class: 'primary', text: '이력서 문장 만들기', onclick: function () { composeResume(p); } }),
        !picked.length && (p.insights || []).length
          ? el('button', { text: '숨은 가치 고르러 가기', onclick: function () { state.resultTab = 'insights'; render(); } })
          : null
      ])
    ]);
  }

  var stale = r.basedOn !== pickKey(p);

  return el('div', { class: 'resume' }, [
    stale ? el('div', { class: 'notice' }, [
      el('span', { text: '고른 숨은 가치가 바뀌었어. 다시 만들면 반영돼.' }),
      el('button', { class: 'primary sm', text: '다시 만들기', onclick: function () { composeResume(p); } })
    ]) : toolbar([
      el('span', { class: 'toolbar-note', text: r.fallback ? 'AI 없이 있는 문장을 모았어. 고쳐서 써.' : '고쳐 쓸 수 있어. 고친 건 저장돼.' })
    ], [
      el('button', { class: 'ghost sm', text: '다시 만들기', onclick: function () { composeResume(p); } }),
      el('button', { class: 'primary sm', text: '이력서용 전부 복사', onclick: function () { copyText(resumeText(r)); } })
    ]),

    el('section', { class: 'resume-block panel' }, [
      el('div', { class: 'resume-head' }, [
        el('h2', { text: '한 줄 설명' }),
        el('button', { class: 'ghost sm', text: '복사', onclick: function () { copyText(r.headline); } })
      ]),
      editable(r.headline, 1, function (v) { r.headline = v; }, 'edit-headline')
    ]),

    el('section', { class: 'resume-block panel' }, [
      el('div', { class: 'resume-head' }, [
        el('h2', { text: '이력서 불릿' }),
        el('button', {
          class: 'ghost sm',
          text: '불릿 복사',
          onclick: function () { copyText(r.bullets.map(function (b) { return '- ' + b.text; }).join('\n')); }
        })
      ]),
      el('ul', { class: 'bullets' }, r.bullets.map(function (b) {
        return el('li', { class: 'bullet' + (b.from.length ? ' has-from' : '') }, [
          editable(b.text, 1, function (v) { b.text = v; }),
          b.from.length ? el('div', { class: 'bullet-from' }, b.from.map(function (t) {
            return el('span', { class: 'from-chip', text: t });
          })) : null
        ]);
      }))
    ]),

    el('section', { class: 'resume-block panel' }, [
      el('div', { class: 'resume-head' }, [
        el('h2', { text: '포트폴리오 설명' }),
        el('button', { class: 'ghost sm', text: '복사', onclick: function () { copyText(r.paragraph); } })
      ]),
      editable(r.paragraph, 4, function (v) { r.paragraph = v; }, 'edit-paragraph')
    ])
  ]);
}

/* ---- 갤러리 ---- */
function tabGallery(p) {
  var cover = coverFile(p);

  var addInput = el('input', {
    type: 'file',
    multiple: true,
    accept: 'image/*,.pdf',
    class: 'sr-only',
    id: 'addfiles',
    onchange: function (e) {
      var fl = e.target.files;
      e.target.value = '';
      if (!fl.length) return;
      toast('읽는 중');
      ingest(fl).then(function (recs) {
        p.files = p.files.concat(recs);
        if (!p.coverId) { var im = recs.filter(isImage)[0]; if (im) p.coverId = im.id; }
        persist();
        render();
      });
    }
  });

  var items = p.files.map(function (f) {
    var isCover = cover && f.id === cover.id;
    return el('figure', {
      class: 'gitem' + (isCover ? ' is-cover' : ''),
      onclick: function () { if (isImage(f)) { state.lightbox = f.full || f.thumb; render(); } }
    }, [
      isImage(f) ? el('img', { src: f.thumb || f.full, alt: f.name }) : el('span', { class: 'filechip-name', text: f.name }),
      isCover ? el('span', { class: 'cover-flag', text: '대표' }) : null,
      isImage(f) && !isCover ? el('button', {
        class: 'setcover',
        text: '대표로',
        onclick: function (e) { e.stopPropagation(); p.coverId = f.id; persist(); render(); toast('대표 이미지를 바꿨어'); }
      }) : null
    ]);
  });

  var addTile = el('label', { class: 'gitem add', for: 'addfiles' }, [
    el('span', { class: 'add-plus', 'aria-hidden': 'true', text: '+' }),
    el('span', { class: 'small', text: '이미지 추가' })
  ]);

  return el('div', {}, [
    toolbar([el('span', { class: 'toolbar-note', text: '과정 사진은 나중에 생각나. 언제든 더 올려.' })], []),
    addInput,
    el('div', { class: 'gallery' }, [addTile].concat(items))
  ]);
}

/* 모델이 **굵게** 를 섞어 보낸다. innerHTML 을 쓰지 않고 그 부분만 strong 으로 바꾼다 */
function richText(text) {
  return String(text || '').split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map(function (part) {
    var m = part.match(/^\*\*([^*]+)\*\*$/);
    return m ? el('strong', { text: m[1] }) : document.createTextNode(part);
  });
}

/* ---- 채팅 ---- */
function viewChat(p) {
  var msgs = p.chat || [];
  var conf = loadConfig();

  var logChildren = msgs.map(function (m) {
    return el('div', { class: 'msg ' + m.role + (m.note ? ' note' : '') }, [
      el('div', { class: 'bubble' }, richText(m.content)),
      m.role === 'assistant' && !m.note
        ? el('button', { class: 'msg-copy', text: '복사', onclick: function () { copyText(m.content); } })
        : null
    ]);
  });

  if (state.chatBusy) {
    logChildren.push(el('div', { class: 'msg assistant' }, [
      el('div', { class: 'bubble typing', 'aria-label': '답을 쓰는 중' }, [el('span'), el('span'), el('span')])
    ]));
  }

  if (!msgs.length && !state.chatBusy) {
    logChildren = [el('div', { class: 'chat-empty' }, [
      el('p', { class: 'chat-empty-title', text: '더 하고 싶은 자랑 있어?' }),
      el('p', { text: '네 칸, 숨은 가치, 인터뷰 답을 다 읽고 대답해. 없는 사실은 지어내지 않고 되물어.' }),
      el('div', { class: 'chat-suggest' }, CHAT_SUGGESTIONS.map(function (t) {
        return el('button', { class: 'chip', text: t, onclick: function () { sendChat(p, t); } });
      }))
    ])];
  }

  var input = el('textarea', {
    id: 'chatinput',
    rows: 2,
    placeholder: conf ? '물어볼 거나 더 말하고 싶은 걸 적어 줘' : 'AI 연결이 필요해',
    oninput: function (e) { state.chatDraft = e.target.value; },
    onkeydown: function (e) {
      // 한글 조합 중 Enter 는 글자 확정이라 보내지 않는다
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        sendChat(p, state.chatDraft);
      }
    }
  });
  input.value = state.chatDraft || '';

  return el('div', { class: 'chat' }, [
    el('div', { class: 'chat-head' }, [
      el('div', {}, [
        el('h2', { text: '더 자랑하기' }),
        el('p', { class: 'chat-sub', text: '채팅에서 네가 말한 사실도 이력서 문장에 쓰여' })
      ]),
      el('div', { class: 'chat-head-actions' }, [
        msgs.length ? el('button', {
          class: 'ghost sm',
          text: '비우기',
          onclick: function () {
            state.modal = {
              title: '대화를 비울까?',
              body: '이 작업의 채팅 기록이 지워져. 네 칸과 숨은 가치는 그대로야.',
              ok: '비우기',
              cancel: '취소',
              danger: true,
              onOk: function () { p.chat = []; state.modal = null; persist(); render(); },
              onCancel: function () { state.modal = null; render(); }
            };
            render();
          }
        }) : null,
        el('button', { class: 'ghost sm chat-close', text: '닫기', onclick: function () { state.chatOpen = false; render(); } })
      ])
    ]),
    el('div', { class: 'chat-log', id: 'chatlog', 'aria-live': 'polite' }, logChildren),
    el('div', { class: 'chat-input' }, [
      input,
      el('button', {
        class: 'primary sm',
        text: '보내기',
        disabled: state.chatBusy ? 'disabled' : null,
        onclick: function () { sendChat(p, state.chatDraft); }
      })
    ])
  ]);
}

function openInterview(p) {
  state.projectId = p.id;
  state.screen = 'interview';
  state.pending = '';
  state.pending2 = '';
  state.skipStreak = 0;
  var img = coverFile(p);
  state.stageFileId = img ? img.id : (p.files[0] ? p.files[0].id : null);
}

function fillCell(p, cellKey) {
  openInterview(p);
  // 키가 있으면 칸 판정을 보고 묻는 쪽이 낫다
  if (loadConfig()) { p.qaBase = p.qa.length; state.current = null; advance(p); return; }
  var q = L3[cellKey];
  state.current = Object.assign({ layer: 3 }, q, { id: q.id + '_' + Date.now() });
  render();
}

function moreQuestions(p) {
  // 답변 기록은 지우지 않는다. 정리와 칸 판정이 전체 기록을 읽는다.
  // 질문 수 상한만 지금부터 다시 센다.
  p.qaBase = p.qa.length;
  openInterview(p);

  if (loadConfig()) { state.current = null; advance(p); return; }

  var q = nextQuestion(p);
  if (!q) {
    var empties = emptyCells(p);
    if (empties.length) { fillCell(p, empties[0]); return; }
    state.screen = 'result';
    toast('네 칸이 다 찼어. 더 물어볼 게 없어');
    render();
    return;
  }
  state.current = q;
  render();
}

/* ====================== 측정 (핵클) ======================
 *
 * 2R 사업계획서가 답해야 하는 지표는 "MVP 구현 가능성 및 검증 로드맵의 현실성"이다.
 * 거기 답하는 건 아래 깔때기 4단의 숫자다.
 *
 *   ① 노출      landing_view      ← 랜딩 페이지 몫. 이 앱 밖이다
 *   ② 접속      app_open          ← 앱이 열렸다
 *   ③ 1회 완주  interview_complete ← 인터뷰 하나를 끝까지 했다
 *   ④ 2회차     return_use        ← 하루를 건너뛰고 다시 왔다
 *
 * 검증 기준은 "테스터 10명, 그중 50% 이상이 2회 이상 사용"이다.
 * ③ / ② 가 완주율, ④ / ② 가 재사용률이다.
 *
 * SDK 가 없거나 꺼져 있어도 앱은 그대로 돌아간다. 측정이 앱을 막지 않는다.
 * 핵클 JS SDK 는 index.html 에서 CDN 으로 불러온다.
 * 【확인 필요】 track() 의 정확한 인자 모양은 공식 문서에서 확인하지 못했다.
 *   객체형과 문자열형을 차례로 시도하고, 실패해도 삼킨다.
 *   11/19 블록에서 실제 대시보드에 이벤트가 꽂히는지 눈으로 확인한다. */

var FUNNEL = {
  open: 'app_open',
  complete: 'interview_complete',
  returnUse: 'return_use',
  projectNew: 'project_new'
};
var USE_KEY = 'talkfolio.use';
var hackleClient = null;

function initHackle() {
  if (hackleClient) return hackleClient;
  var conf = (window.TALKFOLIO_CONFIG && window.TALKFOLIO_CONFIG.hackle) || null;
  var key = conf && conf.browser;
  if (!key || !window.Hackle || typeof window.Hackle.createInstance !== 'function') return null;
  try {
    hackleClient = window.Hackle.createInstance(key);
  } catch (e) {
    console.warn('핵클 초기화 실패, 측정 없이 계속한다:', e && e.message);
    hackleClient = null;
  }
  return hackleClient;
}

function track(key, props) {
  var c = initHackle();
  if (!c || typeof c.track !== 'function') return;
  try {
    c.track({ key: key, properties: props || {} });
  } catch (e) {
    try { c.track(key); } catch (e2) { /* 측정은 앱을 막지 않는다 */ }
  }
}

/* 몇 번째 사용인지 센다. 같은 날 여러 번 열어도 1회로 본다 —
   "2회 이상 사용"은 하루에 두 번이 아니라 다시 찾아온 것을 뜻한다. */
function noteUse() {
  var today = new Date().toISOString().slice(0, 10);
  var rec = { days: [], count: 0 };
  try { rec = JSON.parse(localStorage.getItem(USE_KEY) || 'null') || rec; } catch (e) { /* 처음이다 */ }
  if (rec.days.indexOf(today) === -1) {
    rec.days.push(today);
    rec.count = rec.days.length;
    try { localStorage.setItem(USE_KEY, JSON.stringify(rec)); } catch (e) { /* 못 적어도 이번 집계는 보낸다 */ }
    if (rec.count === 2) track(FUNNEL.returnUse, { day_count: rec.count });
  }
  return rec.count;
}

/* ============================ 설정 (P2) ============================ */

function openSettings() {
  var file = window.TALKFOLIO_CONFIG || {};
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(CONF_KEY) || '{}') || {}; } catch (e) { saved = {}; }
  var cur = loadConfig();
  var curKu = cur && cur.providers.filter(function (x) { return x.id === 'ku'; })[0];
  var curRun = cur && cur.providers.filter(function (x) { return x.id === 'runyour'; })[0];
  var curGem = cur && cur.providers.filter(function (x) { return x.id === 'gemini'; })[0];

  function mask(k) { return k ? k.slice(0, 3) + '…' + k.slice(-4) : ''; }

  var url = el('input', { type: 'text', value: (curKu && curKu.baseUrl) || '', placeholder: 'https://.../v1' });
  var model = el('input', { type: 'text', value: (curKu && curKu.model) || 'claude-sonnet-5', placeholder: 'claude-sonnet-5' });
  var key = el('input', { type: 'password', value: '', placeholder: curKu ? mask(curKu.apiKey) + ' (그대로 두려면 비워 둬)' : 'API 키' });

  var runKey = el('input', { type: 'password', value: '', placeholder: curRun ? mask(curRun.apiKey) + ' (그대로 두려면 비워 둬)' : 'Runyour API 키' });
  var runModel = el('input', { type: 'text', value: (curRun && curRun.model) || '', placeholder: '비워 두면 쓸 수 있는 Claude 모델을 골라' });
  var runStatus = el('p', { class: 'hint', text: '' });

  var runCheck = el('button', {
    class: 'ghost sm',
    text: 'Runyour 연결 확인',
    onclick: function () {
      var k = runKey.value.trim() || (curRun && curRun.apiKey) || '';
      if (!k) { runStatus.textContent = '키를 먼저 넣어 줘'; return; }
      runStatus.textContent = '확인하는 중';
      listRunyourModels(k, RUNYOUR_BASE).then(function (ids) {
        var pick = runModel.value.trim() || pickRunyourModel(ids);
        var claude = ids.filter(function (id) { return /claude/i.test(id); }).length;
        runStatus.textContent = '연결됐어. 쓸 모델: ' + (pick || '없음') + ' (모델 ' + ids.length + '개, 그중 Claude ' + claude + '개)';
      }).catch(function (err) {
        runStatus.textContent = '연결 안 됐어: ' + err.message.slice(0, 90);
      });
    }
  });

  var gemKey = el('input', { type: 'password', value: '', placeholder: curGem ? mask(curGem.apiKey) + ' (그대로 두려면 비워 둬)' : 'AIza...' });
  var gemModel = el('input', { type: 'text', value: (curGem && curGem.model) || '', placeholder: '비워 두면 쓸 수 있는 flash 모델을 골라' });
  var gemStatus = el('p', { class: 'hint', text: '' });

  var check = el('button', {
    class: 'ghost sm',
    text: 'Gemini 연결 확인',
    onclick: function () {
      var k = gemKey.value.trim() || (curGem && curGem.apiKey) || '';
      if (!k) { gemStatus.textContent = '키를 먼저 넣어 줘'; return; }
      gemStatus.textContent = '확인하는 중';
      listGeminiModels(k).then(function (ids) {
        var pick = gemModel.value.trim() || pickGeminiModel(ids) || 'gemini-flash-latest';
        gemStatus.textContent = '연결됐어. 쓸 모델: ' + pick + ' (모델 ' + ids.length + '개 확인)';
      }).catch(function (err) {
        gemStatus.textContent = '연결 안 됐어: ' + err.message.slice(0, 90);
      });
    }
  });

  state.modal = {
    title: 'AI 설정 (없어도 돌아감)',
    node: el('div', { class: 'settings' }, [
      el('p', { class: 'small muted', text: (file.apiKey || (file.runyour && file.runyour.apiKey) || (file.gemini && file.gemini.apiKey)) ? 'config.local.js 값이 먼저 쓰여. 여기서 넣은 값은 파일에 없는 곳만 채워.' : '키는 이 브라우저에만 저장돼. 저장소에는 올라가지 않아.' }),

      el('h3', { class: 'settings-h', text: '1. 고려대 게이트웨이' }),
      el('div', { class: 'field' }, [el('label', { text: 'Base URL' }), url]),
      el('div', { class: 'field' }, [el('label', { text: '모델 이름' }), model]),
      el('div', { class: 'field' }, [el('label', { text: 'API 키' }), key]),

      el('h3', { class: 'settings-h', text: '2. Runyour AI (Claude)' }),
      el('p', { class: 'small muted', text: '고려대 한도가 다 되거나 오류가 나면 여기로 넘어가. 키는 console.runyour.ai 의 API Router 에서 발급받아. 모두의 창업 크레딧을 쓴다.' }),
      el('div', { class: 'field' }, [el('label', { text: 'Runyour 키' }), runKey]),
      el('div', { class: 'field' }, [el('label', { text: '모델 (선택)' }), runModel]),
      el('div', {}, [runCheck, runStatus]),

      el('h3', { class: 'settings-h', text: '3. Gemini 무료 API (개발용 막차)' }),
      el('p', { class: 'small muted', text: (((window.TALKFOLIO_CONFIG || {}).mode === 'tester')
        ? '지금은 테스터 모드라 Gemini 를 쓰지 않아. 테스터 답에 모델이 섞이면 완주율·재사용률 숫자가 오염되거든.'
        : '앞의 셋이 다 안 되면 여기로 넘어가. 키는 aistudio.google.com/apikey 에서 무료로 받아. 테스터 빌드에서는 config 에 mode: "tester" 를 넣어 끈다.') }),
      el('div', { class: 'field' }, [el('label', { text: 'Gemini 키' }), gemKey]),
      el('div', { class: 'field' }, [el('label', { text: '모델 (선택)' }), gemModel]),
      el('div', {}, [check, gemStatus]),

      el('h3', { class: 'settings-h', text: '4. 관리자' }),
      el('p', { class: 'small muted', text: shootFrom()
        ? '촬영 모드 켜져 있어. 켜기 전 기록 ' + (state.projects.length - visibleProjects().length) + '개를 숨기는 중. 지운 건 아니야.'
        : '촬영할 때 켜. 지금까지 만든 기록을 목록에서 숨기고 새로 올린 것만 보여 줘. 끄면 다 돌아와.' }),
      el('div', {}, [el('button', {
        class: 'ghost sm',
        text: shootFrom() ? '촬영 모드 끄기' : '촬영 모드 켜기',
        onclick: function () {
          var on = !shootFrom();
          try {
            if (on) localStorage.setItem(SHOOT_KEY, String(Date.now()));
            else localStorage.removeItem(SHOOT_KEY);
          } catch (e) { /* 저장이 안 되면 바뀌지 않는다 */ }
          state.modal = null;
          state.screen = 'list';
          state.projectId = null;
          toast(on ? '촬영 모드 켰어. 기존 기록은 숨겼어' : '촬영 모드 껐어. 숨긴 기록 다시 보여');
          render();
        }
      })])
    ]),
    ok: '저장',
    cancel: '닫기',
    extra: {
      text: '설정 지우기',
      onclick: function () {
        localStorage.removeItem(CONF_KEY);
        localStorage.removeItem(COOL_KEY);
        localStorage.removeItem(MODEL_COOL_KEY);
        localStorage.removeItem('talkfolio.geminiModel');
        localStorage.removeItem('talkfolio.runyourModel');
        geminiModelCache = null;
        runyourModelCache = null;
        state.aiSource = null;
        state.modal = null;
        toast('이 브라우저에 저장한 설정을 지웠어');
        render();
      }
    },
    onOk: function () {
      var next = {};
      var ku = {
        baseUrl: url.value.trim(),
        model: model.value.trim(),
        apiKey: key.value.trim() || saved.apiKey || ''
      };
      if (ku.baseUrl && ku.apiKey) { next.baseUrl = ku.baseUrl; next.model = ku.model; next.apiKey = ku.apiKey; }

      var rk = runKey.value.trim() || (saved.runyour && saved.runyour.apiKey) || '';
      if (rk) next.runyour = { apiKey: rk, model: runModel.value.trim() };

      var gk = gemKey.value.trim() || (saved.gemini && saved.gemini.apiKey) || '';
      if (gk) next.gemini = { apiKey: gk, model: gemModel.value.trim() };

      // 모델을 바꿨으면 자동으로 골라 둔 것은 잊는다
      localStorage.removeItem('talkfolio.geminiModel');
      localStorage.removeItem('talkfolio.runyourModel');
      geminiModelCache = null;
      runyourModelCache = null;
      localStorage.removeItem(COOL_KEY);
      localStorage.removeItem(MODEL_COOL_KEY);
      state.failoverNoted = false;

      localStorage.setItem(CONF_KEY, JSON.stringify(next));
      state.aiSource = null;
      state.modal = null;
      var now = loadConfig();
      toast(now ? '저장했어. 쓰는 순서: ' + now.providers.map(function (x) { return x.label; }).join(' → ') : '키가 없어서 규칙 기반으로 돌아가');
      render();
    },
    onCancel: function () { state.modal = null; render(); }
  };
  render();
}

/* ============================ 그리기 ============================ */

function topbar() {
  var showBack = state.screen !== 'list';
  var on = !!loadConfig();

  return el('nav', { class: 'topbar' }, [
    el('button', {
      class: 'brand',
      'aria-label': 'Talkfolio 목록으로',
      onclick: function () { state.screen = 'list'; state.projectId = null; render(); }
    }, [
      el('span', { class: 'brand-mark', 'aria-hidden': 'true' }),
      el('span', { class: 'brand-word', text: 'Talkfolio' })
    ]),
    showBack ? el('button', { class: 'ghost sm', text: '목록', onclick: function () { pinToken++; state.pinsLoading = false; state.justFinished = false; state.screen = 'list'; render(); } }) : null,
    el('span', { class: 'spacer' }),
    state.screen === 'interview' ? el('div', { class: 'seg-control mode-toggle', role: 'group', 'aria-label': '인터뷰 방식' }, [
      el('button', { class: state.ivMode === 'chat' ? 'on' : '', 'aria-pressed': state.ivMode === 'chat' ? 'true' : 'false', text: '대화형', onclick: function () { setIvMode('chat'); } }),
      el('button', { class: state.ivMode === 'canvas' ? 'on' : '', 'aria-pressed': state.ivMode === 'canvas' ? 'true' : 'false', text: '사진에 짚기', onclick: function () { setIvMode('canvas'); } })
    ]) : null,
    state.screen === 'interview' ? el('span', { class: 'spacer' }) : null,
    el('span', {
      class: 'llm-state' + (on ? ' on' : ''),
      title: on ? '쓰는 순서: ' + loadConfig().providers.map(function (x) { return x.label; }).join(' → ') : '',
      text: on ? (state.aiSource || loadConfig().providers[0].label) + ' 연결됨' : '규칙 기반'
    }),
    el('button', { class: 'ghost sm', text: '설정', onclick: openSettings })
  ]);
}

var lastScreen = null;

function render() {
  var root = document.getElementById('app');
  // 전부 다시 그리므로 스크롤 자리를 기억했다가 돌려놓는다. 안 그러면 체크 하나에 맨 위로 튄다
  var prevY = window.scrollY;
  var chatLog = document.getElementById('chatlog');
  var chatAtBottom = !chatLog || chatLog.scrollHeight - chatLog.scrollTop - chatLog.clientHeight < 40;
  root.innerHTML = '';
  root.appendChild(topbar());

  var body;
  if (state.screen === 'upload') body = viewUpload();
  else if (state.screen === 'interview') body = viewInterview();
  else if (state.screen === 'result') body = viewResult();
  else body = viewList();

  // 화면이 바뀔 때만 등장 모션을 준다. 답할 때마다 다시 그리므로 매번 주면 화면이 튄다
  var entering = state.screen !== lastScreen;
  lastScreen = state.screen;
  root.appendChild(el('main', { class: 'screen is-' + state.screen + (entering ? ' enter' : '') }, [body]));
  window.scrollTo(0, entering ? 0 : prevY);

  if (state.lightbox) {
    root.appendChild(el('div', {
      class: 'lightbox',
      onclick: function () { state.lightbox = null; render(); }
    }, [el('img', { src: state.lightbox, alt: '' })]));
  }

  if (state.modal) {
    var m = state.modal;
    root.appendChild(el('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' }, [
      el('div', { class: 'box' }, [
        el('h2', { text: m.title }),
        m.node ? m.node : el('p', { class: 'muted', text: m.body || '' }),
        el('div', { class: 'actions' }, [
          el('button', { class: m.danger ? 'danger' : 'primary', text: m.ok || '확인', onclick: m.onOk }),
          el('button', { class: 'ghost', text: m.cancel || '취소', onclick: m.onCancel }),
          m.extra ? el('button', { class: 'ghost', text: m.extra.text, onclick: m.extra.onclick }) : null
        ])
      ])
    ]));
  }

  var log = document.getElementById('chatlog');
  if (log && chatAtBottom) log.scrollTop = log.scrollHeight;

  var ivlog = document.getElementById('ivlog');
  if (ivlog) ivlog.scrollTop = ivlog.scrollHeight;

  fitFrame();

  if (state.chatFocus && !state.modal) {
    var ci = document.getElementById('chatinput');
    if (ci) { ci.focus(); ci.setSelectionRange(ci.value.length, ci.value.length); }
    state.chatFocus = false;
  }

  // 인터뷰 화면에서는 입력창에 바로 커서를 둔다. 사진에 짚기면 첫 질문 칸에
  var ta = document.getElementById('answer') || document.querySelector('.cv-callout.active textarea');
  if (ta && state.screen === 'interview' && !state.modal) {
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
  }
}

/* 앱이 열렸다 — 깔때기 2단. 렌더보다 먼저 세어 둔다 */
track(FUNNEL.open, { use_count: noteUse(), projects: state.projects.length });

window.addEventListener('resize', fitFrame);

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    if (state.lightbox) { state.lightbox = null; render(); }
    else if (state.chatOpen && !state.modal) { state.chatOpen = false; render(); }
    else if (state.modal && state.modal.onCancel) { state.modal.onCancel(); }
  }
});

render();
