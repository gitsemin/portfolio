// 커서 구성표를 등록하는 install.inf 를 만든다.
//
// 윈도우는 .inf 를 우클릭 - 설치 하면 setupapi 가 읽어서
//   1) 커서 파일들을 C:\Windows\Cursors\<폴더> 로 복사하고
//   2) HKCU\Control Panel\Cursors\Schemes 에 구성표 한 줄을 추가한다.
// 그 뒤 설정 - 마우스 - 포인터 에서 구성표를 고르면 적용된다.
//
// 구성표 값은 경로 17개를 쉼표로 이어 붙인 한 줄이다. 순서는 slots.js 의
// 배열 순서와 같고, 안 만든 칸은 빈 칸으로 둬서 기본 커서를 남긴다.

(function (global) {
  'use strict';

  // %10% 는 setupapi 가 윈도우 폴더로 바꿔주는 예약 토큰이다.
  var WINDOWS_DIR_TOKEN = '%10%';

  // INF 에서 % 는 문자열 치환 기호라, 진짜 % 를 쓰려면 두 번 적어야 한다.
  // 따옴표도 값 안에서는 두 번 적는다.
  function escapeInf(text) {
    return String(text).replace(/%/g, '%%').replace(/"/g, '""');
  }

  // 윈도우 폴더 이름으로 쓸 수 있게 다듬는다. 한글은 그대로 둔다.
  function safeFolderName(name) {
    var cleaned = String(name).replace(/[\\/:*?"<>|]/g, '').trim();
    return cleaned || 'MyCursors';
  }

  // options.entries: { <슬롯 id>: '<파일 이름>' } — 만든 칸만 들어 있다
  function buildInf(options) {
    var schemeName = options.schemeName || '내 커서';
    var folder = safeFolderName(options.folderName || schemeName);
    var files = CURSOR_SLOTS
      .filter(function (slot) { return options.entries[slot.id]; })
      .map(function (slot) { return options.entries[slot.id]; });

    if (!files.length) throw new Error('내보낼 커서가 하나도 없다');

    var schemeValue = CURSOR_SLOTS.map(function (slot) {
      var file = options.entries[slot.id];
      return file ? WINDOWS_DIR_TOKEN + '\\%CUR_DIR%\\' + file : '';
    }).join(',');

    var lines = [];
    lines.push('; ' + schemeName + ' - 커서 구성표 설치 파일');
    lines.push('; 이 파일을 우클릭해서 [설치] 를 누른 뒤,');
    lines.push('; 설정 > Bluetooth 및 장치 > 마우스 > 마우스 추가 설정 > 포인터 탭에서');
    lines.push('; 구성표 목록에서 "' + schemeName + '" 을 고르고 적용하면 된다.');
    lines.push('');
    lines.push('[Version]');
    lines.push('signature="$CHICAGO$"');
    lines.push('');
    lines.push('[DefaultInstall]');
    lines.push('CopyFiles = Scheme.Cur');
    lines.push('AddReg    = Scheme.Reg');
    lines.push('');
    lines.push('[DestinationDirs]');
    lines.push('Scheme.Cur = 10,"%CUR_DIR%"');
    lines.push('');
    lines.push('[Scheme.Cur]');
    files.forEach(function (file) { lines.push(file); });
    lines.push('');
    lines.push('[Scheme.Reg]');
    lines.push('HKCU,"Control Panel\\Cursors\\Schemes","%SCHEME_NAME%",,"' + schemeValue + '"');
    lines.push('');
    // 이 두 절이 없으면 설치 중에 원본 위치를 묻는 창이 뜨는 환경이 있다.
    lines.push('[SourceDisksNames]');
    lines.push('1 = %DISK_NAME%,,,');
    lines.push('');
    lines.push('[SourceDisksFiles]');
    files.forEach(function (file) { lines.push(file + ' = 1'); });
    lines.push('');
    lines.push('[Strings]');
    lines.push('CUR_DIR     = "Cursors\\' + escapeInf(folder) + '"');
    lines.push('SCHEME_NAME = "' + escapeInf(schemeName) + '"');
    lines.push('DISK_NAME   = "' + escapeInf(schemeName) + ' 커서 파일"');
    lines.push('');

    return lines.join('\r\n');
  }

  // setupapi 는 UTF-16LE + BOM 인 .inf 를 읽는다. 한글 구성표 이름을
  // 쓰려면 이 인코딩이어야 한다. UTF-8 로 저장하면 이름이 깨진다.
  function toUtf16le(text) {
    var out = new Uint8Array(2 + text.length * 2);
    out[0] = 0xFF; out[1] = 0xFE; // BOM
    var view = new DataView(out.buffer);
    for (var i = 0; i < text.length; i++) {
      view.setUint16(2 + i * 2, text.charCodeAt(i), true);
    }
    return out;
  }

  global.InfBuilder = {
    buildInf: buildInf,
    toUtf16le: toUtf16le,
    safeFolderName: safeFolderName
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
