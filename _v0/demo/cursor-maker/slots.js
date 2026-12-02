// 윈도우 커서 구성표(scheme)가 쓰는 17칸 정의.
//
// 레지스트리의 구성표 값은 경로 17개를 쉼표로 이어붙인 한 줄이다.
// 순서가 곧 의미라서, 이 배열의 순서를 절대 바꾸면 안 된다.
// 칸을 비워두면(빈 문자열) 그 자리는 윈도우 기본 커서가 그대로 남는다.
//
// hotspot 은 0~1 비율로 적는다. 32px 로 내보내든 64px 로 내보내든
// 같은 지점을 가리키게 하려는 것이다.
// core: true 인 6개만 화면에 먼저 보여준다. 나머지는 사용자가 필요할 때 연다.

var CURSOR_SLOTS = [
  { id: 'arrow',       reg: 'Arrow',       ko: '기본 화살표',        hotspot: [0.05, 0.05], core: true },
  { id: 'help',        reg: 'Help',        ko: '도움말 (물음표)',     hotspot: [0.05, 0.05] },
  { id: 'appstarting', reg: 'AppStarting', ko: '백그라운드 작업',     hotspot: [0.05, 0.05], core: true },
  { id: 'wait',        reg: 'Wait',        ko: '로딩 (대기)',        hotspot: [0.50, 0.50], core: true },
  { id: 'crosshair',   reg: 'Crosshair',   ko: '십자 (정밀 선택)',    hotspot: [0.50, 0.50], core: true },
  { id: 'ibeam',       reg: 'IBeam',       ko: '텍스트 (I자 입력바)', hotspot: [0.50, 0.50], core: true },
  { id: 'nwpen',       reg: 'NWPen',       ko: '손글씨 (펜)',        hotspot: [0.05, 0.95] },
  { id: 'no',          reg: 'No',          ko: '사용 불가 (금지)',    hotspot: [0.50, 0.50] },
  { id: 'sizens',      reg: 'SizeNS',      ko: '세로 크기 조절',      hotspot: [0.50, 0.50] },
  { id: 'sizewe',      reg: 'SizeWE',      ko: '가로 크기 조절',      hotspot: [0.50, 0.50] },
  { id: 'sizenwse',    reg: 'SizeNWSE',    ko: '대각 크기 조절 ↖↘',  hotspot: [0.50, 0.50] },
  { id: 'sizenesw',    reg: 'SizeNESW',    ko: '대각 크기 조절 ↗↙',  hotspot: [0.50, 0.50] },
  { id: 'sizeall',     reg: 'SizeAll',     ko: '이동 (사방 화살표)',  hotspot: [0.50, 0.50] },
  { id: 'uparrow',     reg: 'UpArrow',     ko: '위 화살표 (대체 선택)', hotspot: [0.50, 0.05] },
  { id: 'hand',        reg: 'Hand',        ko: '손가락 (링크)',      hotspot: [0.30, 0.05], core: true },
  { id: 'pin',         reg: 'Pin',         ko: '위치 선택',          hotspot: [0.05, 0.05] },
  { id: 'person',      reg: 'Person',      ko: '사람 선택',          hotspot: [0.05, 0.05] }
];

if (typeof module !== 'undefined') module.exports = CURSOR_SLOTS;
