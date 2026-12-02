/* 지난 버전 목록. ⚙ 설정 버튼이 읽는다(index.html은 js/versions-ui.js, skills.html은 js/skills.js).
   file://에서도 읽히게 JSON이 아니라 전역 변수. 경로는 이 파일이 있는 사이트 루트 기준이다.
   보관 폴더(_v*)는 git 태그·브랜치에서 내보낸 사본이고, 빠진 에셋을 복사해 넣는 것 말고는 고치지 않는다. 돌아올 때는 브라우저 뒤로가기. */
window.VERSIONS = [
  { id: 'v3.3', label: 'v3.3 (지금)', href: 'index.html', date: '2026-12-03', note: '위쪽을 압도적으로: 키네틱 제목, 장난감, TOOLS 무대', current: true },
  { id: 'v3.2-wip', label: 'v3.2-wip', href: '_v3.2-wip/index.html', date: '2026-12-03', note: '풍부함을 되살리던 중간본' },
  { id: 'v3.1-wip', label: 'v3.1-wip', href: '_v3.1-wip/index.html', date: '2026-12-03', note: '너무 깨끗해서 멈춘 중간본' },
  { id: 'v3', label: 'v3', href: '_v3/index.html', date: '2026-12-03', note: '맥 모니터, 살아 있는 미리보기, 세계 넷' },
  { id: 'v2-final', label: 'v2-final', href: '_v2-final/index.html', date: '2026-12-02', note: '가상 데스크톱 세계와 케이스 스터디' },
  { id: 'v2-snapshot', label: 'v2-snapshot 12.02 19:50', href: '_v2-snapshot-1202-1950/index.html', date: '2026-12-02', note: 'v2 작업 중 찍어 둔 사본' },
  { id: 'v1', label: 'v1', href: '_v1/index.html', date: '2026-12-02', note: '처음 만든 3D 모니터 사이트' },
  { id: 'v0', label: 'v0', href: '_v0/index.html', date: '2026-12-02', note: '한 장짜리 첫 시안' }
];
