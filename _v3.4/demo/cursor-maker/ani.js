// 정지 커서 여러 장을 윈도우 .ani 로 묶는다.
//
// .ani 는 RIFF 컨테이너다. WAV 와 같은 골격이고, 안에 든 프레임 하나하나가
// 통째로 .cur 파일이다. 그래서 cur.js 만 있으면 여기는 껍데기 작업이다.
//
// 구조:
//   RIFF ....(크기) "ACON"
//     "anih" 36바이트  헤더
//     "LIST" .... "fram"
//       "icon" .... <.cur 파일 전체>
//       "icon" .... <.cur 파일 전체>
//       ...
//
// 모든 청크는 짝수 바이트로 맞춰야 한다. 홀수면 뒤에 0 하나를 덧댄다.

(function (global) {
  'use strict';

  var JIFFY_MS = 1000 / 60; // 윈도우는 애니 속도를 1/60초 단위로 센다

  function fourcc(text) {
    return [text.charCodeAt(0), text.charCodeAt(1), text.charCodeAt(2), text.charCodeAt(3)];
  }

  // 청크 하나 = 이름 4 + 길이 4 + 본문 + 홀수면 패딩 1
  function chunk(name, payload) {
    var padded = payload.length + (payload.length & 1);
    var out = new Uint8Array(8 + padded);
    out.set(fourcc(name), 0);
    new DataView(out.buffer).setUint32(4, payload.length, true);
    out.set(payload, 8);
    return out;
  }

  function concat(parts) {
    var total = parts.reduce(function (n, p) { return n + p.length; }, 0);
    var out = new Uint8Array(total);
    var at = 0;
    parts.forEach(function (p) { out.set(p, at); at += p.length; });
    return out;
  }

  function anihPayload(frameCount, jiffies) {
    var buf = new ArrayBuffer(36);
    var v = new DataView(buf);
    v.setUint32(0, 36, true);          // cbSize
    v.setUint32(4, frameCount, true);  // nFrames: 실제 이미지 장수
    v.setUint32(8, frameCount, true);  // nSteps: 재생 단계 수. seq 없으면 같다
    v.setUint32(12, 0, true);          // iWidth  - 0 이면 프레임에서 읽는다
    v.setUint32(16, 0, true);          // iHeight
    v.setUint32(20, 0, true);          // iBitCount
    v.setUint32(24, 0, true);          // nPlanes
    v.setUint32(28, jiffies, true);    // iDispRate: 프레임당 지속 시간
    v.setUint32(32, 1, true);          // bfAttributes bit0 = 프레임이 .cur 형식
    return new Uint8Array(buf);
  }

  // frames: .cur 바이트 배열들. delayMs: 프레임 하나가 머무는 시간(ms)
  function encodeAni(frames, delayMs) {
    if (!frames.length) throw new Error('프레임이 없다');

    var jiffies = Math.max(1, Math.round(delayMs / JIFFY_MS));

    var body = concat([
      chunk('anih', anihPayload(frames.length, jiffies)),
      chunk('LIST', concat([new Uint8Array(fourcc('fram'))].concat(
        frames.map(function (cur) { return chunk('icon', cur); })
      )))
    ]);

    return concat([
      chunk('RIFF', concat([new Uint8Array(fourcc('ACON')), body]))
    ]);
  }

  global.AniCodec = { encodeAni: encodeAni, JIFFY_MS: JIFFY_MS };
})(typeof globalThis !== "undefined" ? globalThis : this);
