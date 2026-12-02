/* 지난 버전 목록. ⚙ 설정 버튼이 읽는다(index.html은 js/versions-ui.js, skills.html은 js/skills.js).
   file://에서도 읽히게 JSON이 아니라 전역 변수. 경로는 이 파일이 있는 사이트 루트 기준이다.
   보관 폴더(_v0 _v1 _v2-final _v3)는 고치지 않는다. 돌아올 때는 브라우저 뒤로가기. _v2-snapshot은 넣지 않는다. */
window.VERSIONS = [
  { id: 'v3.1', label: 'v3.1 (지금)', href: 'index.html', date: '2026-12-03', current: true },
  { id: 'v3', label: 'v3', href: '_v3/index.html', date: '2026-12-03' },
  { id: 'v2-final', label: 'v2-final', href: '_v2-final/index.html', date: '2026-12-02' },
  { id: 'v1', label: 'v1', href: '_v1/index.html', date: '2026-12-02' },
  { id: 'v0', label: 'v0', href: '_v0/index.html', date: '2026-12-02' }
];
