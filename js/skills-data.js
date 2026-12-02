/* 스킬 데이터: skills.html과 index.html(#skills 폴더)이 같이 읽는다. file://에서도 돌게 전역 변수 하나, fetch·module 없음.

   숫자 센 방법 (2026-12-02, Git Bash):
     cd ~/.claude/skills
     find <스킬폴더> -type f -not -path '*__pycache__*' | wc -l   → 스킬마다 files
     wc -l < <스킬폴더>/SKILL.md                                    → 합계 4,164줄
   대상은 BRIEF 추가 요청 9의 "직접 만든 것" 36개 폴더. 남이 만든 스킬(anatomy, impeccable 등)은 넣지 않는다.
   합계: 스킬 36, 파일 245 (작업 방식 94 + 디자인·발표 110 + 대학봇 8 + 생활 도구 33).

   window.SKILLS = {
     skills:  항목 26개 (skills.html 카드 단위. 대학봇 8개, multi-session-team 2개, YouTube 2개는 한 항목으로 묶임)
     bundles: 묶음 4개 {id, en, ko, lead}
     cards:   스킬 36개를 한 장씩 편 것 {id, name, one, b, steps, href}  ← 메인 폴더는 이걸 쓴다
     total:   {skills:36, files:245, lines:4164}
   } */
(function () {
  'use strict';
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
    { id: 'work', en: 'How I work', ko: '작업 방식', lead: 'Claude와 길게 일하다 보면 중간에 멈추거나 세션이 끊기는 순간이 옵니다. 그런 순간을 규칙으로 막아 둔 것들입니다.' },
    { id: 'design', en: 'Design & decks', ko: '디자인·발표', lead: '레이아웃을 회색 와이어로 먼저 확정하고 그 위에 디자인을 입힙니다. 단계마다 렌더 스크린샷을 찍어 Claude가 먼저 점검합니다.' },
    { id: 'univ', en: 'University', ko: '대학봇', lead: '과목 하나를 카드로 진단해 두면, 과제 착수부터 시험 대비까지 같은 카드를 기준으로 움직입니다.' },
    { id: 'life', en: 'Tutoring & life', ko: '생활 도구', lead: '과외 준비와 생활에서 자주 하던 일을 한 줄 요청으로 끝내게 만든 것들입니다.' }
  ];

  // 한 항목에 묶인 스킬을 한 장씩 편다 (메인 폴더 카드 36장)
  var SUBS = {
    mst: [
      { name: 'multi-session-team', one: '세션 여럿을 팀처럼 나눠 한 프로젝트를 만듭니다.', files: 4 },
      { name: 'multi-session-team-v2', one: '같은 팀 방식에서 규칙을 훅으로 강제합니다.', files: 29, steps: 5 }
    ],
    yt: [
      { name: 'youtube_audio_download', one: '원하는 구간만 mp3로 받습니다.' },
      { name: 'youtube_video_download', one: '화질 우선으로 최대 4K까지 받습니다.' }
    ]
  };
  function first(t) { var m = String(t).match(/^.*?[.다]\s/); return m ? m[0].trim() : t; }
  var cards = [];
  S.forEach(function (s) {
    var href = 'skills.html#sk-' + s.id;
    if (s.id === 'univ') s.steps.forEach(function (t, i) { cards.push({ id: 'univ-' + i, name: '대학봇-' + t[0], one: t[1], b: s.b, steps: 0, files: 1, href: href }); });
    else if (SUBS[s.id]) SUBS[s.id].forEach(function (c, i) { cards.push({ id: s.id + '-' + i, name: c.name, one: c.one, b: s.b, steps: c.steps || 0, files: c.files || 0, href: href }); });
    else cards.push({ id: s.id, name: s.name, one: s.one || first(s.what), b: s.b, steps: s.steps ? s.steps.length : 0, files: s.files, href: href });
  });

  var total = { skills: cards.length, files: S.reduce(function (a, s) { return a + s.files; }, 0), lines: 4164 };
  if (total.skills !== 36 || total.files !== 245) console.warn('skills-data: 합계가 주석과 다릅니다', total);
  B.forEach(function (b) {
    b.n = cards.filter(function (c) { return c.b === b.id; }).length;
    b.files = S.filter(function (s) { return s.b === b.id; }).reduce(function (a, s) { return a + s.files; }, 0);
  });

  window.SKILLS = { skills: S, bundles: B, cards: cards, total: total };
})();
