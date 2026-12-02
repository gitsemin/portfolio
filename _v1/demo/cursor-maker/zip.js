// 압축 없는 ZIP 을 직접 만든다.
//
// 커서 파일은 다 합쳐도 수십 KB라 압축할 이유가 없다. 압축을 포기하면
// deflate 구현도, 외부 라이브러리도 필요 없어진다. ZIP 규격에서
// 무압축(store, method 0)은 정식 방식이라 탐색기가 그냥 연다.

(function (global) {
  'use strict';

  var CRC_TABLE = (function () {
    var table = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  // ZIP 은 1980년 기준 MS-DOS 날짜 형식을 쓴다.
  function dosTime(d) {
    return ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF;
  }
  function dosDate(d) {
    return (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
  }

  // files: [{ name, data: Uint8Array }]
  function makeZip(files) {
    var now = new Date();
    var time = dosTime(now);
    var date = dosDate(now);
    var encoder = new TextEncoder();

    var locals = [];
    var centrals = [];
    var offset = 0;

    files.forEach(function (file) {
      var name = encoder.encode(file.name);
      var data = file.data;
      var crc = crc32(data);

      var local = new Uint8Array(30 + name.length + data.length);
      var lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true); // 로컬 헤더 표식
      lv.setUint16(4, 20, true);         // 필요 버전 2.0
      lv.setUint16(6, 0x0800, true);     // 파일명이 UTF-8 이라는 표시
      lv.setUint16(8, 0, true);          // 압축 방식 0 = 무압축
      lv.setUint16(10, time, true);
      lv.setUint16(12, date, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true); // 압축 후 크기
      lv.setUint32(22, data.length, true); // 원본 크기
      lv.setUint16(26, name.length, true);
      lv.setUint16(28, 0, true);           // 추가 필드 없음
      local.set(name, 30);
      local.set(data, 30 + name.length);
      locals.push(local);

      var central = new Uint8Array(46 + name.length);
      var cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true); // 중앙 목록 표식
      cv.setUint16(4, 20, true);         // 만든 버전
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, time, true);
      cv.setUint16(14, date, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true);
      cv.setUint32(42, offset, true);    // 이 파일의 로컬 헤더 위치
      central.set(name, 46);
      centrals.push(central);

      offset += local.length;
    });

    var centralSize = centrals.reduce(function (n, c) { return n + c.length; }, 0);
    var end = new Uint8Array(22);
    var ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);       // 끝 표식
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);          // 중앙 목록 시작 위치

    var total = offset + centralSize + 22;
    var out = new Uint8Array(total);
    var at = 0;
    locals.concat(centrals, [end]).forEach(function (part) {
      out.set(part, at);
      at += part.length;
    });
    return out;
  }

  global.ZipWriter = { makeZip: makeZip, crc32: crc32 };
})(typeof globalThis !== "undefined" ? globalThis : this);
