// PNG 픽셀을 윈도우 .cur 바이트로 조립한다.
//
// .cur 파일은 .ico 와 같은 컨테이너다. 다른 점은 딱 두 가지다.
//   1) 헤더의 type 값이 1(아이콘) 이 아니라 2(커서) 다.
//   2) 아이콘에서 planes/bitCount 로 쓰이는 두 필드가
//      커서에서는 핫스팟 x, y 좌표로 재활용된다.
//
// 이미지 본문은 PNG 가 아니라 BMP DIB 다. 비스타 이후 .ico 는 PNG 를
// 품을 수 있지만 .cur 쪽 PNG 지원은 환경을 탄다. 그래서 여기서는
// 32비트 BGRA DIB 로만 쓴다.

(function (global) {
  'use strict';

  // DIB 는 행을 아래에서 위로 저장한다(bottom-up). 그리고 1비트 AND 마스크의
  // 행 길이는 4바이트 배수로 맞춰야 한다.
  function maskStride(width) {
    return Math.ceil(width / 8 / 4) * 4;
  }

  // 이미지 하나가 차지하는 본문 크기: DIB 헤더 40 + BGRA 픽셀 + AND 마스크.
  function imageByteLength(width, height) {
    return 40 + width * height * 4 + maskStride(width) * height;
  }

  // img: { width, height, rgba: Uint8ClampedArray, hotspotX, hotspotY }
  // 여러 장을 넘기면 한 .cur 안에 여러 크기가 들어간다.
  function encodeCur(images) {
    if (!images.length) throw new Error('이미지가 없다');

    var headerSize = 6 + 16 * images.length;
    var total = headerSize;
    images.forEach(function (img) {
      total += imageByteLength(img.width, img.height);
    });

    var buf = new ArrayBuffer(total);
    var view = new DataView(buf);
    var bytes = new Uint8Array(buf);

    // ICONDIR
    view.setUint16(0, 0, true);              // reserved
    view.setUint16(2, 2, true);              // type: 2 = 커서
    view.setUint16(4, images.length, true);  // 이미지 개수

    var entryPos = 6;
    var dataPos = headerSize;

    images.forEach(function (img) {
      var size = imageByteLength(img.width, img.height);

      // ICONDIRENTRY. 256px 는 0 으로 적는 규칙이라 & 0xff 로 접는다.
      view.setUint8(entryPos + 0, img.width & 0xff);
      view.setUint8(entryPos + 1, img.height & 0xff);
      view.setUint8(entryPos + 2, 0);        // 팔레트 색 수, 32비트라 0
      view.setUint8(entryPos + 3, 0);        // reserved
      view.setUint16(entryPos + 4, img.hotspotX, true); // 아이콘이면 planes
      view.setUint16(entryPos + 6, img.hotspotY, true); // 아이콘이면 bitCount
      view.setUint32(entryPos + 8, size, true);
      view.setUint32(entryPos + 12, dataPos, true);
      entryPos += 16;

      writeImage(view, bytes, dataPos, img);
      dataPos += size;
    });

    return bytes;
  }

  function writeImage(view, bytes, at, img) {
    var w = img.width;
    var h = img.height;
    var stride = maskStride(w);
    var xorSize = w * h * 4;

    // BITMAPINFOHEADER. height 를 두 배로 적는 게 아이콘/커서의 관례다.
    // XOR(색) 비트맵과 AND(마스크) 비트맵이 세로로 쌓여 있다고 보기 때문이다.
    view.setUint32(at + 0, 40, true);           // biSize
    view.setInt32(at + 4, w, true);             // biWidth
    view.setInt32(at + 8, h * 2, true);         // biHeight
    view.setUint16(at + 12, 1, true);           // biPlanes
    view.setUint16(at + 14, 32, true);          // biBitCount
    view.setUint32(at + 16, 0, true);           // biCompression = BI_RGB
    view.setUint32(at + 20, xorSize + stride * h, true); // biSizeImage
    view.setInt32(at + 24, 0, true);            // 해상도. 안 쓴다
    view.setInt32(at + 28, 0, true);
    view.setUint32(at + 32, 0, true);           // 팔레트
    view.setUint32(at + 36, 0, true);

    var xorAt = at + 40;
    var andAt = xorAt + xorSize;
    var rgba = img.rgba;

    for (var y = 0; y < h; y++) {
      var srcRow = (h - 1 - y) * w * 4;   // 위에서 아래로 온 원본
      var dstRow = xorAt + y * w * 4;     // 아래에서 위로 가는 DIB
      var maskRow = andAt + y * stride;

      for (var x = 0; x < w; x++) {
        var s = srcRow + x * 4;
        var d = dstRow + x * 4;
        bytes[d + 0] = rgba[s + 2]; // B
        bytes[d + 1] = rgba[s + 1]; // G
        bytes[d + 2] = rgba[s + 0]; // R
        bytes[d + 3] = rgba[s + 3]; // A

        // AND 마스크에서 1 은 "이 픽셀은 배경을 그대로 통과시킨다" 는 뜻이다.
        // 32비트에서는 알파가 실제 투명도를 맡지만, 마스크가 어긋나면
        // 일부 환경에서 커서 테두리가 검게 남는다. 그래서 같이 채운다.
        if (rgba[s + 3] === 0) {
          var bit = maskRow + (x >> 3);
          bytes[bit] |= 0x80 >> (x & 7);
        }
      }
    }
  }

  global.CurCodec = {
    encodeCur: encodeCur,
    imageByteLength: imageByteLength,
    maskStride: maskStride
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
