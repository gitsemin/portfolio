/* 지난 버전 목록. ⚙ 설정 버튼이 읽는다(index.html은 js/versions-ui.js, skills.html은 js/skills.js, 보관 페이지는 _versions/nav.js).
   file://에서도 읽히게 JSON이 아니라 전역 변수. 경로는 이 파일이 있는 사이트 루트 기준이다.
   note는 방문자가 읽는 한 줄 제목이다(작업 메모를 쓰지 않는다).
   보관 폴더(_v*)는 git 태그·브랜치에서 내보낸 사본이고, 빠진 에셋을 복사해 넣는 것 말고는 고치지 않는다. 돌아올 때는 브라우저 뒤로가기. */
window.VERSIONS = [
  { id: 'v3.9', label: 'v3.9', href: 'index.html', date: '2026-12-03', note: '지금 보고 있는 버전', current: true },
  { id: 'v3.8', label: 'v3.8', href: '_v3.8/index.html', date: '2026-12-03', note: '영문 제목을 점 세리프로 바꾼 버전' },
  { id: 'v3.7', label: 'v3.7', href: '_v3.7/index.html', date: '2026-12-03', note: '3D 모니터를 처음 넣은 버전' },
  { id: 'v3.6', label: 'v3.6', href: '_v3.6/index.html', date: '2026-12-03', note: '디자인 작업을 늘린 버전' },
  { id: 'v3.5', label: 'v3.5', href: '_v3.5/index.html', date: '2026-12-03', note: '점검을 마친 버전' },
  { id: 'v3.4', label: 'v3.4', href: '_v3.4/index.html', date: '2026-12-03', note: '도구 무대와 스킬 폴더를 처음 넣은 버전' },
  { id: 'v3.3', label: 'v3.3', href: '_v3.3/index.html', date: '2026-12-03', note: '첫 화면을 크게 키운 버전' },
  { id: 'v3.2-wip', label: 'v3.2', href: '_v3.2-wip/index.html', date: '2026-12-03', note: '만드는 중에 남긴 사본' },
  { id: 'v3.1-wip', label: 'v3.1', href: '_v3.1-wip/index.html', date: '2026-12-03', note: '만드는 중에 남긴 사본' },
  { id: 'v3', label: 'v3', href: '_v3/index.html', date: '2026-12-03', note: '맥 모니터 버전' },
  { id: 'v2-final', label: 'v2', href: '_v2-final/index.html', date: '2026-12-02', note: '가상 데스크톱 버전' },
  { id: 'v2-snapshot', label: 'v2 사본', href: '_v2-snapshot-1202-1950/index.html', date: '2026-12-02', note: 'v2를 만드는 중에 남긴 사본' },
  { id: 'v1', label: 'v1', href: '_v1/index.html', date: '2026-12-02', note: '3D 모니터 첫 버전' },
  { id: 'v0', label: 'v0', href: '_v0/index.html', date: '2026-12-02', note: '한 장짜리 첫 시안' }
];
