/* skills.html: 데이터 + 그리기 + 커서 반응. file://에서 돌도록 IIFE, fetch·module 없음.

   숫자 센 방법 (2026-12-02, Git Bash):
     cd ~/.claude/skills
     find <스킬폴더> -type f -not -path '*__pycache__*' | wc -l   → 스킬마다 files
     wc -l < <스킬폴더>/SKILL.md                                    → 합계 4,164줄
   대상은 BRIEF 추가 요청 9의 "직접 만든 것" 36개 폴더. 남이 만든 스킬(anatomy, impeccable 등)은 넣지 않는다.
   합계: 스킬 36, 파일 245 (작업 방식 94 + 디자인·발표 110 + 대학 생활 8 + 과외·생활 33). */
(function () {
  'use strict';
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fine = matchMedia('(pointer:fine)').matches;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 데이터 ---------- */
  // n: 이 카드가 대표하는 스킬 폴더 수, files: 폴더 안 파일 수(합), steps가 있으면 "단계 보기"로 대화상자가 열린다.
  var S = [
    // 작업 방식 (9)
    { id: 'kkut', one: '여러 단계 작업을 검증까지 끝내고 보고하게 합니다.', b: 'work', name: '끝까지', cat: 'RULE', n: 1, files: 1,
      what: '여러 단계 작업을 중간에 멈추거나 저에게 떠넘기지 않고, 검증까지 마친 뒤에 보고하게 합니다.',
      when: ['끝까지', '대충 하지 마', '다 해줘'] },
    { id: 'gijun', b: 'work', name: '기준점검', cat: 'RULE', n: 1, files: 1,
      what: '리더 세션이 담당 세션의 결과물을 너무 쉽게 받아 줄 때, 앞으로 더 빡빡하게 보라고 짧게 상기시킵니다.',
      when: ['/기준점검'] },
    { id: 'away', b: 'work', name: '자리비움-자율진행', cat: 'RULE', n: 1, files: 1,
      what: '제가 자리를 비운 동안 질문으로 멈추지 않고 끝까지 진행하고, 돌아오면 한 번에 보고합니다.',
      when: ['자고 올게', '다녀올게', '막힘없이 해놔'] },
    { id: 'wiim', b: 'work', name: '작업-위임', cat: 'PROCEDURE', n: 1, files: 1,
      what: '무거운 작업을 다른 Claude 계정이나 클라우드 세션으로 넘기는 방법입니다. 넘기기 전 승인 절차와 보안 규칙이 같이 들어 있습니다.',
      when: ['클라우드로 넘겨'] },
    { id: 'wake', b: 'work', name: '세션-예약깨우기', cat: 'PROCEDURE', n: 1, files: 1,
      what: '예약 작업이 새 세션이 아니라 지금 대화에서 돌게 해서, 정해진 시각에 Claude가 먼저 말을 걸고 하던 일을 이어 갑니다.',
      when: ['매일 아침 먼저 말 걸어줘', '깨워줘'] },
    { id: 'handoff', b: 'work', name: 'handoff', cat: 'PROCEDURE', n: 1, files: 1,
      what: '세션이 자동 압축되기 전에 인수인계 문서(HANDOFF.md)를 쓰거나 고쳐 두어서, 압축된 뒤에도 바로 이어 갑니다.',
      when: ['인수인계', '정리해두고 가자'] },
    { id: 'mst', one: '세션 여럿을 팀처럼 나눠 한 프로젝트를 만듭니다.', b: 'work', name: 'multi-session-team', cat: 'TEAM · GIT WORKTREE', n: 2, files: 33, filesNote: 'v1 4 + v2 29',
      t1: '세션 여럿을', t2: '팀처럼 굴립니다', tone: 'white',
      what: '한 프로젝트를 Claude 세션 여럿으로 나눠 만듭니다. 만들고 싶은 것을 한두 줄로 말하면 리더 세션이 역할을 정하고, git worktree로 세션마다 브랜치를 가르고, 각 세션의 시작 메시지를 써서 새 세션을 직접 엽니다. v2는 규칙을 훅으로 강제합니다.',
      when: ['팀 짜자', '세션 나누자', '세션 교대'],
      steps: [
        ['팀 뽑기', '만들 것을 듣고 리더 하나와 담당 세션들의 역할을 정합니다.'],
        ['세우기', '스크립트로 worktree, 의존성 링크, 훅을 한 번에 세웁니다.'],
        ['소통', '주인과 말하는 창구는 리더 하나입니다. 새 세션도 리더가 엽니다.'],
        ['일 주고받기', '세션보드와 인수인계 문서로 일을 넘기고 받습니다.'],
        ['통합과 관문', '관문 검사와 스모크를 통과한 것만 통합 브랜치로 들어갑니다.']
      ],
      extra: '훅이 막는 것: git add -A나 push --force 같은 위험 명령, 남의 브랜치 건드리기, 증거 없는 완료 보고(깨끗한 작업 트리와 관문 통과 도장, 최신 인수인계가 있어야 "끝났다"는 말이 나갑니다), 커밋하지 않은 변경을 남긴 채 턴 끝내기.',
      parts: [['v2 scripts·hooks', 10], ['v2 templates', 8], ['v2 references', 7], ['v2 문서·tests', 4], ['v1', 4]],
      out: { href: 'index.html', label: '이 사이트도 리더 세션 하나와 담당 세션 여럿이 파일을 나눠 맡아 만들었습니다' } },
    { id: 'exp', one: 'AI가 틀리는 비율을 숫자로 재고 줄여 갑니다.', b: 'work', name: '실험', cat: 'BENCHMARK', n: 1, files: 55,
      t1: 'AI가 틀리는 비율을', t2: '숫자로 잽니다', tone: 'ink',
      what: '프롬프트나 AI 기능을 고친 뒤 정말 나아졌는지 숫자로 확인합니다. 맥락 없는 claude -p로 같은 일을 20번 돌려 실패율을 재고, 고친 다음 다시 재서 목표치 아래로 끌어내립니다.',
      when: ['실패율 재 줘', '몇 퍼센트나 틀려?', '보완하고 다시 재'],
      steps: [
        ['원문 저장', '제가 적은 개선점을 원문 그대로 저장합니다.'],
        ['기준선 20회', '맥락 없는 claude -p로 20번 돌립니다.'],
        ['판정', '규칙으로 먼저 거르고, 남은 것은 LLM이 판정해 실패율을 기록합니다.'],
        ['보완 후 다시', '무엇을 왜 바꿨는지 적고 다시 20번 돌립니다.'],
        ['확인 50회', '20회에서 목표 아래로 내려가면 50번으로 한 번 더 확인합니다.']
      ],
      extra: '시도마다 토큰, 비용, 걸린 시간을 로그로 남깁니다. 실행기는 의존성 없는 Node 스크립트 하나이고, 폴더에는 시도 다섯 번을 거친 예시 실험이 들어 있습니다.',
      parts: [['예시 실험', 46], ['템플릿', 6], ['실행기와 설계', 3]] },
    // 디자인·발표 (8)
    { id: 'dsys', one: '발표 덱의 색과 서체 시안을 띄워 고르게 합니다.', b: 'design', name: '덱-디자인시스템', cat: 'DECK', n: 1, files: 20,
      what: '발표 장소와 청중에 맞춘 색, 서체, 모서리, 면 처리 시안을 한 화면 HTML에 여러 벌 띄우고, 고른 것을 tokens.css와 DESIGN.md로 내보냅니다.',
      when: ['덱 스타일 정하자', '색이랑 폰트 정해줘'] },
    { id: 'dtpl', b: 'design', name: '덱-템플릿', cat: 'DECK', n: 1, files: 9,
      what: '장 역할별 레이아웃을 회색 와이어로 여러 안 보여 주고, 구성 고르기와 역할별로 바꿔 보기 두 라운드로 고르게 합니다. 결과 template.json을 발표덱 스킬이 읽습니다.',
      when: ['템플릿 정하자', '레이아웃 시안'] },
    { id: 'deck', one: '발표 덱을 여섯 단계 관문으로 만듭니다.', b: 'design', name: '보고만드는_발표덱', cat: 'DECK · 단계 6개', n: 1, files: 30,
      t1: '발표 덱을', t2: '여섯 관문으로', tone: 'al',
      what: '16:9 발표 덱을 여섯 단계 관문으로 만듭니다. 레이아웃을 회색 와이어와 기본 서체로 먼저 확정하고, 그 위에만 디자인을 입힙니다. 넘기기 전에 Claude가 렌더 스크린샷과 DOM 감사로 스스로 먼저 점검합니다.',
      when: ['발표 자료 만들어줘', 'PPT 만들자', '발표 대본'],
      steps: [
        ['받기', '자료와 발표 조건을 받습니다.'],
        ['구조와 레이아웃', '회색 상자 리뷰 페이지로 장마다 의견을 받습니다.'],
        ['레이아웃 확정', '확정되기 전에는 색과 서체를 입히지 않습니다.'],
        ['디자인', '확정된 레이아웃 위에 디자인 시스템을 입힙니다.'],
        ['제출', '인쇄 PDF를 뽑고 검사하고 용량을 줄입니다.'],
        ['대본', '글자 수로 발표 시간을 계산해 대본을 맞춥니다.']
      ],
      parts: [['scripts', 11], ['references', 15], ['assets', 3], ['SKILL.md', 1]] },
    { id: 'deckf', b: 'design', name: '보고만드는_발표덱_피그마', cat: 'FIGMA', n: 1, files: 7,
      what: '같은 흐름을 피그마 슬라이드 안에서 진행합니다. 슬라이드마다 검토 카드를 얹어 장별로 피드백을 받고, 발표자 노트 대본과 PDF 내보내기까지 합니다.',
      when: ['피그마 슬라이드로 덱', '팀이 피그마에서 볼 거야'] },
    { id: 'fedit', b: 'design', name: '피그마-덱-수정', cat: 'FIGMA', n: 1, files: 1,
      what: '이미 있는 피그마 덱을 원본은 남긴 채 복제해서 다음 버전으로 고치고, 스크린샷으로 스스로 검수합니다.',
      when: ['AI 티 빼줘', '복제해서 다음 버전으로'] },
    { id: 'fcmt', b: 'design', name: '피그마-댓글확인', cat: 'FIGMA', n: 1, files: 1,
      what: '피그마 댓글이 화면의 어느 요소에 달렸는지 브라우저로 직접 열어 확인한 다음에 디자인을 고칩니다.',
      when: ['댓글 확인해'] },
    { id: 'flat', b: 'design', name: 'pdf-flatten', cat: 'PDF', n: 1, files: 2,
      what: '벡터와 투명 효과 때문에 무겁고 버벅이는 PDF를 고해상도 이미지로 구워 가볍게 만듭니다.',
      when: ['PDF 렉 걸려', 'PDF 굽기'] },
    { id: 'video', one: '코드로 모션그래픽 영상을 만듭니다.', b: 'design', name: 'seminvideo', cat: 'MOTION · CODE', n: 1, files: 40,
      t1: '코드로 짜는', t2: '모션그래픽 영상', tone: 'white',
      what: 'HTML 장면과 시간 함수 render(t)로 모션그래픽을 짜고, Playwright로 프레임을 한 장씩 찍어 ffmpeg로 MP4를 만든 뒤 AI 나레이션과 자막을 입힙니다.',
      when: ['데모 영상 만들어줘', '모션그래픽', '키네틱 타이포'],
      steps: [
        ['브리프', '목적, 길이, 화면비, 나레이션 여부를 정합니다.'],
        ['레퍼런스 분석', '참고 영상이 있으면 색, 타이포, 모션 수치를 잽니다.'],
        ['대본과 스토리보드', '장면 순서와 대사를 제가 확인합니다.'],
        ['목소리 먼저', '목소리, 속도, 피치를 먼저 고르고 길이를 잽니다.'],
        ['장면 제작', '장면마다 컨택트 시트로 Claude가 확인합니다.'],
        ['드래프트 검수', '화면은 제가 눈으로 확인합니다.'],
        ['렌더와 믹스', '그림은 한 번만 렌더하고 목소리마다 오디오만 바꿉니다.'],
        ['전달', '결과 파일과 결정 기록, 못 한 것을 남깁니다.']
      ],
      parts: [['예시 프로젝트', 18], ['scripts', 9], ['references', 7], ['템플릿', 4], ['문서', 2]] },
    // 대학 생활 (8): 묶음 카드 한 장
    { id: 'univ', one: '과목을 진단해 과제 착수부터 시험 대비까지 돕습니다.', b: 'univ', name: '대학봇', cat: 'UNIVERSITY', n: 8, files: 8, filesNote: '스킬 8개 × SKILL.md 1개',
      t1: '과목마다', t2: '카드 한 장에서 시작', tone: 'ink',
      what: '대학봇-세팅이 과목 자료를 읽어 그 과목이 어떤 성격인지 진단하고 과목 카드를 만듭니다. 나머지 일곱 스킬은 그 카드를 기준으로 움직입니다.',
      when: ['이 과목 파악해줘', '시작을 못 하겠다', '이거 뻔해?'],
      steps: [
        ['세팅', '과목 자료를 읽고 평가 구조와 과제 성격을 담은 과목 카드를 만듭니다.'],
        ['교수기준', '수업 녹음과 크리틱 기록에서 교수가 반복하는 말을 모아 판단축을 쌓습니다.'],
        ['레퍼', '과제에 맞는 사례와 레퍼런스를 출처와 함께 찾아옵니다.'],
        ['착수', '과제 하나를 골라 첫 30분에 할 일까지 담은 착수 브리프를 만듭니다.'],
        ['리포트', '글 과제의 논지 후보와 목차, 절마다 들어갈 근거를 잡습니다.'],
        ['뻔함', '아이디어나 논지가 뻔한지 판정하고, 비트는 방향을 냅니다.'],
        ['언급사전', '수업에서 나온 작가, 작품, 개념을 과목별 사전으로 쌓습니다.'],
        ['평가대비', '시험이나 크리틱 전에 범위 정리와 예상 문제, 예상 지적을 만듭니다.']
      ] },
    // 과외·생활 (11)
    { id: 'danchu', b: 'life', name: '단추-시험지', cat: 'TUTORING', n: 1, files: 7,
      what: 'EBS AI 단추에서 작품별 기출과 EBS 문항을 모아 수능 시험지 같은 A4 2단 PDF로 묶고 과외 폴더에 저장합니다.',
      when: ['이 작품 나온 문제 다 뽑아줘'] },
    { id: 'pilgi', b: 'life', name: '국어본문-필기지', cat: 'TUTORING', n: 1, files: 3,
      what: '국어 지문을 행간이 넓은 A4 필기용 PDF로 만듭니다. 텍스트를 붙여 넣어도 되고 PDF나 교과서 사진에서 시작해도 됩니다.',
      when: ['본문 필기지 뽑아줘'] },
    { id: 'aas', b: 'life', name: '학습상담 리포트', dir: 'aas-report-orange', cat: 'TUTORING', n: 1, files: 6,
      what: '상담 원문을 받아 정해 둔 배색과 서체의 학습상담 리포트로 정리합니다.',
      when: ['오렌지 리포트'] },
    { id: 'notion', b: 'life', name: '노션-PDF', cat: 'PDF', n: 1, files: 3,
      what: '공개 노션 페이지 여러 개를 접힌 토글까지 펼쳐서, 링크가 살아 있는 PDF 하나로 순서대로 묶습니다.',
      when: ['노션 PDF로 뽑아줘'] },
    { id: 'pin', b: 'life', name: '핀터레스트-보드', cat: 'DOWNLOAD', n: 1, files: 2,
      what: '보드의 핀 원본 이미지를 스크립트 한 번으로 받고, 다시 돌리면 새 핀만 받습니다.',
      when: ['이 보드 다 받아줘'] },
    { id: 'yt', b: 'life', name: 'YouTube 오디오 · 영상', dir: 'youtube_audio_download, youtube_video_download', cat: 'DOWNLOAD', n: 2, files: 4,
      what: '오디오는 "1:07:00~1:37:00"처럼 원하는 구간만 mp3로, 영상은 화질 우선으로 최대 4K까지 받습니다.',
      when: ['이 구간만 mp3로', '4K로 받아줘'] },
    { id: 'icloud', b: 'life', name: '아이클라우드-비우기', cat: 'STORAGE', n: 1, files: 4,
      what: '큰 동영상을 PC로 옮기고 재생되는지 확인한 뒤, 옮긴 것만 아이클라우드에서 지워 공간을 비웁니다.',
      when: ['아이클라우드 꽉 찼어'] },
    { id: 'cal', b: 'life', name: '일정-비서', cat: 'CALENDAR', n: 1, files: 2,
      what: '일정을 넣거나 다시 짤 때 빈칸을 기계적으로 채우지 않고, 주간 격자를 그려 보여 준 뒤 비서처럼 판단해서 배치합니다.',
      when: ['이번 주 일정 다시 짜줘', '밀렸어 뒤로 옮겨줘'] },
    { id: 'tone', b: 'life', name: '내말투-보존-정리', cat: 'WRITING', n: 1, files: 1,
      what: '제가 쓴 대본이나 글을 줄일 때 말투와 호흡, 줄바꿈, 핵심 단어는 그대로 남깁니다.',
      when: ['내 말투 유지해줘', '문체 바꾸지 말고 줄여줘'] },
    { id: 'emb', b: 'life', name: '임베디드-학습모드', cat: 'LEARNING', n: 1, files: 1,
      what: '아두이노나 ESP32 작업에서 설명모드, 뼈대모드, 작업모드 중 하나로 코드를 내놓게 해서 만들면서 배웁니다.',
      when: ['ESP32로 센서 읽자'] }
  ];
  var B = [
    { id: 'work', no: '01', en: 'How I work', ko: '작업 방식', lead: 'Claude와 길게 일하다 보면 중간에 멈추거나 세션이 끊기는 순간이 옵니다. 그런 순간을 규칙으로 막아 둔 것들입니다.', pop: ['multi-session-team', '끝까지', 'handoff'] },
    { id: 'design', no: '02', en: 'Design & decks', ko: '디자인과 발표', lead: '레이아웃을 회색 와이어로 먼저 확정하고 그 위에 디자인을 입힙니다. 단계마다 렌더 스크린샷을 찍어 Claude가 먼저 점검합니다.', pop: ['덱-디자인시스템', '보고만드는_발표덱', 'seminvideo'] },
    { id: 'univ', no: '03', en: 'University', ko: '대학 생활', lead: '과목 하나를 카드로 진단해 두면, 과제 착수부터 시험 대비까지 같은 카드를 기준으로 움직입니다.', pop: ['대학봇-세팅', '대학봇-착수', '대학봇-평가대비'] },
    { id: 'life', no: '04', en: 'Tutoring & life', ko: '과외와 생활', lead: '과외 준비와 생활에서 자주 하던 일을 한 줄 요청으로 끝내게 만든 것들입니다.', pop: ['단추-시험지', '노션-PDF', '일정-비서'] }
  ];
  var FEAT = ['mst', 'deck', 'exp', 'video', 'univ'];
  var FAN = ['dsys', 'video', 'deck', 'mst', 'univ', 'exp', 'kkut']; // 가운데(mst)와 양옆이 폰에서 보이는 3장
  var byId = {}; S.forEach(function (s) { byId[s.id] = s; });

  // 합계를 데이터에서 다시 계산해 화면 숫자와 맞는지 본다 (주석의 수치와 다르면 콘솔 경고)
  var tot = S.reduce(function (a, s) { a.n += s.n; a.f += s.files; return a; }, { n: 0, f: 0 });
  if (tot.n !== 36 || tot.f !== 245) console.warn('skills: 합계가 주석과 다릅니다', tot);
  function bundleStat(b) { return S.filter(function (s) { return s.b === b; }).reduce(function (a, s) { a.n += s.n; a.f += s.files; return a; }, { n: 0, f: 0 }); }

  var arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
  var chip = '<svg class="chipg" viewBox="0 0 28 22" aria-hidden="true"><rect x=".5" y=".5" width="27" height="21" rx="4"/><path d="M0 7.5h9v7H0M28 7.5h-9v7h9M9 0v22M19 0v22"/></svg>';
  function files(s) { return (s.n > 1 ? '스킬\u00a0' + s.n + '개\u00a0· ' : '') + '파일\u00a0' + s.files + '개'; } // 줄바꿈은 · 에서만
  function when(s) { return '<ul class="when" aria-label="이렇게 말하면 씁니다">' + s.when.map(function (w) { return '<li>' + (w.charAt(0) === '/' ? esc(w) : '“' + esc(w) + '”') + '</li>'; }).join('') + '</ul>'; }

  /* ---------- 히어로 부채 ---------- */
  var fan = $('#fan'), fanCards = [];
  FAN.forEach(function (id, k) {
    var s = byId[id], i = k - (FAN.length - 1) / 2;
    var el = d.createElement('button');
    el.type = 'button';
    el.className = 'sfc t-' + (k % 4) + (Math.abs(i) >= 2 ? ' far' : '') + (i > 0 ? ' r' : i < 0 ? ' l' : '');
    el.style.setProperty('--i', i);
    el.style.zIndex = 10 - Math.abs(i) * 2;
    el.setAttribute('data-cursor', s.steps ? 'OPEN' : 'FIND ↓');
    el.setAttribute('aria-label', s.name + (s.steps ? ' 자세히 보기' : ' 카드로 이동'));
    el.innerHTML = '<span class="sfc-top"><span class="mono">' + esc(s.cat) + '</span>' + chip + '</span>' +
      '<span class="sfc-one">' + esc(s.one) + '</span>' +
      '<b class="sfc-name">' + esc(s.name).replace(/([_-])/g, '$1<wbr>') + '</b>' +
      '<span class="sfc-band"><span class="mono">' + files(s) + '</span><span class="sfc-q">“' + esc(s.when[0]) + '”</span></span>';
    el.addEventListener('click', function () {
      // 터치: 첫 탭은 카드를 바로 세워 크게 보여 주고, 두 번째 탭에서 연다
      if (!fine && !el.classList.contains('up')) { fanUp(el); return; }
      if (s.steps) openDlg(s, el); else jump(s.id);
    });
    fan.appendChild(el);
    fanCards.push({ el: el, i: i, z: 10 - Math.abs(i) * 2, lift: 0 });
  });

  function fanUp(el) {
    fanCards.forEach(function (c) { var on = c.el === el; c.el.classList.toggle('up', on); c.el.style.zIndex = on ? 30 : c.z; });
  }
  d.addEventListener('click', function (e) { if (!fine && !fan.contains(e.target)) fanUp(null); });

  /* ---------- 캐러셀 ---------- */
  var track = $('#carTrack');
  FEAT.forEach(function (id, k) {
    var s = byId[id];
    var c = d.createElement('button');
    c.type = 'button';
    c.className = 'fcard tone-' + s.tone;
    c.setAttribute('data-cursor', 'OPEN');
    c.setAttribute('aria-label', s.name + ', ' + s.t1 + ' ' + s.t2 + '. 단계 보기');
    c.innerHTML = '<span class="fcard-cat mono">' + esc(s.cat) + '</span>' +
      '<span class="fcard-t"><span>' + esc(s.t1) + '</span><span>' + esc(s.t2) + '</span></span>' +
      '<span class="fcard-foot"><span class="fcard-more"><i>' + arrow + '</i><span class="mono">Learn more</span></span>' +
      '<span class="fcard-meta mono"><span>' + esc(s.name) + '</span><span>' + files(s) + '</span></span></span>' +
      '<span class="fcard-no mono">0' + (k + 1) + '</span>';
    c.addEventListener('click', function (e) { if (dragMoved) { e.preventDefault(); return; } openDlg(s, c); });
    track.appendChild(c);
  });

  /* ---------- 묶음 폴더 ---------- */
  var host = $('#bundles');
  B.forEach(function (b) {
    var st = bundleStat(b.id), list = S.filter(function (s) { return s.b === b.id; });
    var sec = d.createElement('section');
    sec.className = 'bundle';
    sec.id = 'b-' + b.id;
    sec.setAttribute('aria-labelledby', 'bt-' + b.id);
    var pops = b.pop.map(function (p, j) {
      return '<span class="fd-card" style="--j:' + (j - 1) + '"><span class="mono">SKILL.md</span><b>' + esc(p).replace(/-/g, '-<wbr>').replace(/_/g, '_<wbr>') + '</b><i></i><i></i><i></i></span>';
    }).join('');
    sec.innerHTML =
      '<div class="b-head">' +
        '<div class="fd"><span class="fd-back"></span>' + pops +
          '<span class="fd-front"><span class="mono">' + b.no + ' / 04</span><span class="fd-n"><b>' + st.n + '</b><span class="mono">개 스킬</span></span></span></div>' +
        '<h3 class="b-title" id="bt-' + b.id + '"><span lang="en">' + esc(b.en) + '</span><small>' + esc(b.ko) + '</small></h3>' +
        '<p class="b-pill mono">스킬 ' + st.n + '개 · 파일 ' + st.f + '개</p>' +
        '<p class="b-lead">' + esc(b.lead) + '</p>' +
      '</div>' +
      '<div class="b-cards">' + list.map(card).join('') + '</div>';
    host.appendChild(sec);
  });
  function card(s) {
    var wide = s.id === 'univ';
    var h = '<article class="sk-card' + (wide ? ' wide' : '') + (s.steps ? ' has-steps' : '') + '" id="sk-' + s.id + '">' +
      '<div class="sk-top mono"><span>' + esc(s.cat) + '</span><span>' + files(s) + '</span></div>' +
      '<h4>' + esc(s.name) + '</h4>' +
      (s.dir ? '<p class="sk-dir mono">' + esc(s.dir) + '</p>' : '') +
      '<p class="sk-what">' + esc(s.what) + '</p>';
    if (wide) h += '<ol class="sk-pack">' + s.steps.map(function (t) { return '<li><b>' + esc(t[0]) + '</b>' + esc(t[1]) + '</li>'; }).join('') + '</ol>';
    h += '<div class="sk-bot"><span class="sk-wl mono">WHEN</span>' + when(s) + '</div>';
    if (s.out) h += '<a class="sk-out" href="' + s.out.href + '" data-cursor="OPEN ↗">' + esc(s.out.label) + ' <span aria-hidden="true">↗</span></a>';
    if (s.steps && !wide) h += '<button type="button" class="sk-more" data-open="' + s.id + '" data-cursor="OPEN"><i>' + arrow + '</i>' + s.steps.length + '단계 보기</button>';
    return h + '</article>';
  }
  host.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open]');
    if (b) openDlg(byId[b.getAttribute('data-open')], b);
  });

  /* ---------- 대화상자 ---------- */
  var dlg = $('#dlg'), dlgBody = $('#dlgBody'), lastFocus = null;
  function openDlg(s, from) {
    lastFocus = from || null;
    var h = '<div class="dlg-top"><span class="mono">' + esc(s.cat) + '</span><button type="button" class="dlg-x" data-close aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<h3 id="dlgT">' + esc(s.name) + '</h3>' +
      (s.t1 ? '<p class="dlg-sub">' + esc(s.t1 + ' ' + s.t2) + '</p>' : '') +
      '<p class="dlg-what">' + esc(s.what) + '</p>';
    if (s.steps) h += '<ol class="dlg-steps">' + s.steps.map(function (t, i) { return '<li><span class="mono">' + (i < 9 ? '0' : '') + (i + 1) + '</span><b>' + esc(t[0]) + '</b><span>' + esc(t[1]) + '</span></li>'; }).join('') + '</ol>';
    if (s.extra) h += '<p class="dlg-extra">' + esc(s.extra) + '</p>';
    h += '<dl class="dlg-meta"><div><dt class="mono">WHEN</dt><dd>' + when(s) + '</dd></div>' +
      '<div><dt class="mono">SCALE</dt><dd>' + files(s) + (s.filesNote ? ' (' + esc(s.filesNote) + ')' : '') +
      (s.parts ? '<span class="dlg-parts">' + s.parts.map(function (p) { return '<span><i style="--w:' + (p[1] / s.files) + '"></i>' + esc(p[0]) + ' ' + p[1] + '</span>'; }).join('') + '</span>' : '') + '</dd></div></dl>';
    if (s.out) h += '<a class="btn" href="' + s.out.href + '">' + esc(s.out.label) + ' <span class="arr" aria-hidden="true">↗</span></a>';
    dlgBody.innerHTML = h;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    d.documentElement.classList.add('dlg-open');
  }
  function closeDlg() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  dlg.addEventListener('close', function () {
    d.documentElement.classList.remove('dlg-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-close]')) closeDlg(); });

  function jump(id) {
    var el = d.getElementById('sk-' + id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }

  /* ---------- 캐러셀 움직임: 드래그, 가로 휠, 화살표. 자동 흐름 없음 ---------- */
  var car = $('#car'), cards = [].slice.call(track.querySelectorAll('.fcard'));
  var x = 0, tx = 0, minX = 0, dragMoved = false, drag = null;
  function bounds() {
    var last = cards[cards.length - 1];
    // 마지막 카드도 왼쪽 첫 자리까지 올 수 있게 오른쪽 여백을 둔다 → 카드 하나 = 한 칸, 카운터가 01..05로 고르게 넘어간다
    var pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    track.style.paddingRight = Math.max(pad, car.clientWidth - last.offsetWidth - pad) + 'px';
    minX = -(last.offsetLeft - cards[0].offsetLeft);
    tx = clamp(tx); x = clamp(x);
  }
  function clamp(v) { return Math.max(minX, Math.min(0, v)); }
  function idx() {
    var best = 0, bd = 1e9;
    cards.forEach(function (c, i) { var dd = Math.abs(c.offsetLeft - cards[0].offsetLeft + tx); if (dd < bd) { bd = dd; best = i; } });
    return best;
  }
  function go(i) { i = Math.max(0, Math.min(cards.length - 1, i)); tx = clamp(-(cards[i].offsetLeft - cards[0].offsetLeft)); }
  $('#carPrev').addEventListener('click', function () { go(idx() - 1); });
  $('#carNext').addEventListener('click', function () { go(idx() + 1); });
  track.addEventListener('focusin', function (e) { var i = cards.indexOf(e.target.closest('.fcard')); if (i > -1) go(i); });
  car.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // 세로 휠은 페이지 스크롤 그대로
    var nt = clamp(tx - e.deltaX);
    if (nt !== tx) { e.preventDefault(); tx = nt; }
  }, { passive: false });
  track.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    drag = { x0: e.clientX, y0: e.clientY, t0: tx, v: 0, lx: e.clientX, lt: performance.now(), id: e.pointerId, on: false };
    dragMoved = false;
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x0;
    if (!drag.on) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(e.clientY - drag.y0) > Math.abs(dx)) { drag = null; return; } // 세로로 끌면 스크롤
      drag.on = true; dragMoved = true; car.classList.add('dragging');
      try { track.setPointerCapture(e.pointerId); } catch (_) {}
    }
    var now = performance.now();
    drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.lt) * 16;
    drag.lx = e.clientX; drag.lt = now;
    tx = x = clamp(drag.t0 + dx * 1.15);
  });
  function endDrag() {
    if (!drag) return;
    if (drag.on && !reduce) tx = clamp(tx + drag.v * 14);
    drag = null; car.classList.remove('dragging');
    setTimeout(function () { dragMoved = false; }, 0);
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  track.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* ---------- 헤더: 지금 구역 알약, 진행 막대 ---------- */
  var nav = [].slice.call(d.querySelectorAll('.skh-nav a')), pill = $('.skh-pill'), prog = $('#skProg');
  function setPill(a) {
    nav.forEach(function (n) { n.classList.toggle('on', n === a); });
    if (!a) { pill.style.opacity = 0; return; }
    pill.style.opacity = 1;
    pill.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    pill.style.width = a.offsetWidth + 'px';
  }
  var secs = nav.map(function (a) { return d.getElementById(a.getAttribute('data-sec')); });
  function onScroll() {
    var y = window.scrollY, h = d.documentElement.scrollHeight - innerHeight;
    prog.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    var cur = null;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .45) cur = nav[i]; });
    if (cur !== setPill.cur) { setPill.cur = cur; setPill(cur); }
  }
  window.addEventListener('scroll', function () {
    onScroll();
    if (curT) { curT = null; cur.classList.remove('on'); } // 스크롤하면 커서 밑 대상이 바뀌므로 라벨을 거둔다
  }, { passive: true });

  /* ---------- 폴더: 화면 가운데 오면 카드가 튀어나온다 (한 번) ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('seen'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -35% 0px' });
    [].forEach.call(d.querySelectorAll('.fd'), function (f) { io.observe(f); });
  } else [].forEach.call(d.querySelectorAll('.fd'), function (f) { f.classList.add('seen'); });

  /* ---------- 커서 반응 (마우스일 때만). 포인터는 저장만, 그리기는 rAF 하나 ---------- */
  var mx = -1e4, my = -1e4, cur = $('#cur'), curL = cur.firstChild, cx = mx, cy = my, curT = null;
  var mags = [].slice.call(d.querySelectorAll('[data-mag]'));
  var lifts = [].slice.call(d.querySelectorAll('.sk-card'));
  var folders = [].slice.call(d.querySelectorAll('.fd'));
  var spread = 0, fanHover = -1;
  if (fine) {
    d.documentElement.classList.add('fine');
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      var t = e.target.closest && e.target.closest('[data-cursor]');
      if (t !== curT) {
        curT = t;
        cur.classList.toggle('on', !!t);
        if (t) curL.textContent = t.getAttribute('data-cursor');
      }
    }, { passive: true });
    d.addEventListener('pointerleave', function () { mx = my = -1e4; cur.classList.remove('on'); curT = null; });
  }

  function frame() {
    // 캐러셀
    if (!drag || !drag.on) x += (tx - x) * (reduce ? 1 : .14);
    if (Math.abs(tx - x) < .1) x = tx;
    track.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    var i = idx();
    $('#carNo').textContent = '0' + (i + 1);
    $('#carBar').style.transform = 'scaleX(' + (minX ? x / minX : 1) + ')';

    if (fine) {
      cx += (mx - cx) * .22; cy += (my - cy) * .22;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';

      // 부채: 커서가 가까울수록 펴지고, 커서 아래 카드가 들린다
      var fr = fan.getBoundingClientRect(), inFan = my > fr.top - 80 && my < fr.bottom + 40 && mx > fr.left - 60 && mx < fr.right + 60;
      spread += ((inFan ? 1 : 0) - spread) * (reduce ? 1 : .1);
      fan.style.setProperty('--sp', spread.toFixed(3));
      var nx = (mx - (fr.left + fr.width / 2)) / (fr.width / 2);
      fan.style.setProperty('--px', inFan ? Math.max(-1, Math.min(1, nx)).toFixed(3) : 0);
      fanCards.forEach(function (c) {
        var on = c.el.matches(':hover') || c.el.matches(':focus-visible');
        c.lift += ((on ? 1 : 0) - c.lift) * (reduce ? 1 : .18);
        c.el.style.setProperty('--lift', c.lift.toFixed(3));
        c.el.style.zIndex = on ? 30 : c.z;
      });

      // 자석 버튼
      mags.forEach(function (m) {
        var r = m.getBoundingClientRect(), dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2), dd = Math.hypot(dx, dy), R = 80 + r.width / 2;
        var k = dd < R ? (1 - dd / R) : 0;
        m.style.translate = (dx * k * .18).toFixed(1) + 'px ' + (dy * k * .25).toFixed(1) + 'px';
      });

      // 스킬 카드: 가까우면 들리고, 바로 위면 커서 쪽으로 기운다
      lifts.forEach(function (c) {
        var r = c.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        var dx = Math.max(r.left - mx, 0, mx - r.right), dy = Math.max(r.top - my, 0, my - r.bottom), dd = Math.hypot(dx, dy);
        var l = dd < 160 ? 1 - dd / 160 : 0, over = dd === 0;
        c.style.setProperty('--lift', (-6 * l).toFixed(2) + 'px');
        c.style.setProperty('--rx', over ? (((my - r.top) / r.height - .5) * -4).toFixed(2) + 'deg' : '0deg');
        c.style.setProperty('--ry', over ? (((mx - r.left) / r.width - .5) * 4).toFixed(2) + 'deg' : '0deg');
      });

      // 폴더: 커서가 올라오면 카드가 더 튀어나오고 커서 쪽으로 기운다
      folders.forEach(function (f) {
        var r = f.getBoundingClientRect(), on = mx > r.left && mx < r.right && my > r.top && my < r.bottom;
        f.classList.toggle('hot', on);
        f.style.setProperty('--fx', on ? ((mx - r.left) / r.width - .5).toFixed(3) : 0);
      });

      // 캐러셀 카드 기울기
      cards.forEach(function (c) {
        var r = c.getBoundingClientRect(), on = !drag && mx > r.left && mx < r.right && my > r.top && my < r.bottom;
        c.style.setProperty('--tx', on ? (((mx - r.left) / r.width - .5) * 8).toFixed(2) + 'deg' : '0deg');
        c.style.setProperty('--ty', on ? (((my - r.top) / r.height - .5) * -8).toFixed(2) + 'deg' : '0deg');
      });
    }
    requestAnimationFrame(frame);
  }

  bounds();
  window.addEventListener('resize', function () { bounds(); onScroll(); setPill(setPill.cur); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { bounds(); setPill(setPill.cur); });
  onScroll();
  requestAnimationFrame(frame);
  window.SK = { data: S, bundles: B, total: tot }; // QA용
})();
