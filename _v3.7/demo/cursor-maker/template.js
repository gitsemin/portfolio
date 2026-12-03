// 대고 그릴 템플릿 PNG 를 코드로 그린다.
//
// 이미지 파일을 따로 들고 다니지 않으려고 캔버스에 직접 그린다.
// 128px 로 그리는 이유: 커서 한 칸(32px)의 4배라서, 격자 한 칸이
// 정확히 4px 로 떨어진다. 나중에 32px 로 줄일 때 경계가 흐려지지 않는다.

(function (global) {
  'use strict';

  var TEMPLATE_SIZE = 128;
  var UNIT = TEMPLATE_SIZE / 32; // 커서 픽셀 1칸이 템플릿에서 차지하는 크기

  var GUIDE_FILL = '#ccd2db';
  var GUIDE_LINE = '#8d97a6';

  // 각 커서가 캔버스에서 차지해야 할 자리. 비율(0~1)이다.
  //
  // 눈대중이 아니라 윈도우 기본 커서(C:\Windows\Cursors\*_l.cur)를
  // DrawIconEx 로 128px 에 그린 뒤 불투명 영역을 실측한 값이다.
  // 이게 없으면 칸마다 실루엣 크기가 제각각이 되고, 그 비율이 그대로
  // 결과 커서 크기 차이로 나온다. 화살표만 작고 I자만 커 보이는 식이다.
  //
  // 윈도우가 어느 파일을 어느 칸에 쓰는지는 레지스트리를 그대로 따랐다.
  // 헷갈리는 두 개: AppStarting=wait_l.cur, Wait=busy_l.cur 이다.
  var TARGETS = {
    arrow:       { x: 0.00, y: 0.02, w: 0.60, h: 0.93 }, // arrow_l
    help:        { x: 0.00, y: 0.02, w: 0.96, h: 0.93 }, // help_l
    appstarting: { x: 0.00, y: 0.02, w: 0.97, h: 0.93 }, // wait_l
    wait:        { x: 0.18, y: 0.00, w: 0.64, h: 1.00 }, // busy_l
    crosshair:   { x: 0.12, y: 0.12, w: 0.72, h: 0.72 }, // cross_l
    ibeam:       { x: 0.37, y: 0.12, w: 0.27, h: 0.75 }, // beam_l
    nwpen:       { x: 0.08, y: 0.10, w: 0.82, h: 0.79 }, // pen_l
    no:          { x: 0.03, y: 0.03, w: 0.92, h: 0.92 }, // no_l
    sizens:      { x: 0.33, y: 0.06, w: 0.31, h: 0.87 }, // size4_l
    sizewe:      { x: 0.06, y: 0.33, w: 0.87, h: 0.31 }, // size3_l
    sizenwse:    { x: 0.18, y: 0.18, w: 0.62, h: 0.62 }, // size2_l
    sizenesw:    { x: 0.18, y: 0.18, w: 0.62, h: 0.62 }, // size1_l
    sizeall:     { x: 0.03, y: 0.03, w: 0.89, h: 0.89 }, // move_l
    uparrow:     { x: 0.25, y: 0.08, w: 0.47, h: 0.81 }, // up_l
    hand:        { x: 0.00, y: 0.00, w: 0.71, h: 0.91 }, // aero_link_l
    // pin_l 과 person_l 은 그림자가 캔버스 끝까지 번져서 실측이 안 된다.
    // 둘 다 화살표에 표식만 붙인 모양이라 화살표 자리를 그대로 쓴다.
    pin:         { x: 0.00, y: 0.02, w: 0.60, h: 0.93 },
    person:      { x: 0.00, y: 0.02, w: 0.60, h: 0.93 }
  };

  // 그려놓은 실루엣의 실제 외곽을 재서, 그 칸이 차지해야 할 자리에 맞춘다.
  // 손으로 좌표를 맞추는 것보다 이쪽이 틀릴 여지가 적다.
  function opaqueBounds(ctx, size) {
    var data = ctx.getImageData(0, 0, size, size).data;
    var minX = size, minY = size, maxX = -1, maxY = -1;
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        if (data[(y * size + x) * 4 + 3] > 8) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < 0) return null;
    return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
  }

  // 비율은 지킨 채로 목표 상자 안에 채우고 가운데 정렬한다.
  // 늘려서 맞추면 화살표가 뚱뚱해지므로 균등 배율만 쓴다.
  function fitTransform(bounds, target, size) {
    var tw = target.w * size;
    var th = target.h * size;
    var scale = Math.min(tw / bounds.w, th / bounds.h);
    return {
      scale: scale,
      dx: target.x * size + (tw - bounds.w * scale) / 2 - bounds.x * scale,
      dy: target.y * size + (th - bounds.h * scale) / 2 - bounds.y * scale
    };
  }

  function drawGrid(ctx) {
    ctx.save();
    // 잔 격자: 커서 픽셀 한 칸
    ctx.strokeStyle = 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1;
    for (var i = 1; i < 32; i++) {
      var p = i * UNIT + 0.5;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, TEMPLATE_SIZE); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(TEMPLATE_SIZE, p); ctx.stroke();
    }
    // 굵은 격자: 8칸마다. 눈대중 기준선
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    for (var j = 8; j < 32; j += 8) {
      var q = j * UNIT + 0.5;
      ctx.beginPath(); ctx.moveTo(q, 0); ctx.lineTo(q, TEMPLATE_SIZE); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, q); ctx.lineTo(TEMPLATE_SIZE, q); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.strokeRect(0.5, 0.5, TEMPLATE_SIZE - 1, TEMPLATE_SIZE - 1);
    ctx.restore();
  }

  // 커서 좌표(0~32)를 템플릿 좌표(0~128)로 옮긴다.
  function u(n) { return n * UNIT; }

  function shape(ctx, points, close) {
    ctx.beginPath();
    points.forEach(function (p, i) {
      if (i === 0) ctx.moveTo(u(p[0]), u(p[1]));
      else ctx.lineTo(u(p[0]), u(p[1]));
    });
    if (close !== false) ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function arrowBody(ctx) {
    shape(ctx, [[1, 1], [1, 21], [6, 16.5], [9, 23], [12, 21.5], [9, 15.5], [15, 15]]);
  }

  // 한 방향 화살촉 하나. cx,cy 에서 각도 rad 쪽을 향한다.
  function head(ctx, cx, cy, rad, len) {
    ctx.save();
    ctx.translate(u(cx), u(cy));
    ctx.rotate(rad);
    ctx.beginPath();
    ctx.moveTo(0, -u(len));
    ctx.lineTo(u(3.5), -u(len - 4));
    ctx.lineTo(-u(3.5), -u(len - 4));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function bar(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.rect(u(x), u(y), u(w), u(h));
    ctx.fill();
    ctx.stroke();
  }

  function ring(ctx, cx, cy, r, thickness) {
    ctx.beginPath();
    ctx.arc(u(cx), u(cy), u(r), 0, Math.PI * 2);
    ctx.arc(u(cx), u(cy), u(r - thickness), 0, Math.PI * 2, true);
    ctx.fill();
    ctx.stroke();
  }

  // 슬롯별 실루엣. 정답이 아니라 "이 정도 크기와 위치" 를 잡아주는 안내선이다.
  var GUIDES = {
    arrow: arrowBody,

    wait: function (ctx) { ring(ctx, 16, 16, 11, 3.5); },

    crosshair: function (ctx) {
      bar(ctx, 15, 2, 2, 28);
      bar(ctx, 2, 15, 28, 2);
    },

    ibeam: function (ctx) {
      bar(ctx, 15, 4, 2, 24);   // 세로 획
      bar(ctx, 11, 3, 10, 2);   // 위 삐침
      bar(ctx, 11, 27, 10, 2);  // 아래 삐침
    },

    nwpen: function (ctx) {
      shape(ctx, [[4, 28], [7, 20], [24, 3], [29, 8], [12, 25]]);
    },

    no: function (ctx) {
      ring(ctx, 16, 16, 13, 3.5);
      ctx.save();
      ctx.translate(u(16), u(16));
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.rect(-u(1.8), -u(11), u(3.6), u(22));
      ctx.fill(); ctx.stroke();
      ctx.restore();
    },

    sizens: function (ctx) {
      bar(ctx, 14.5, 7, 3, 18);
      head(ctx, 16, 6, 0, 4);
      head(ctx, 16, 26, Math.PI, 4);
    },

    sizewe: function (ctx) {
      bar(ctx, 7, 14.5, 18, 3);
      head(ctx, 6, 16, -Math.PI / 2, 4);
      head(ctx, 26, 16, Math.PI / 2, 4);
    },

    sizenwse: function (ctx) {
      ctx.save();
      ctx.translate(u(16), u(16)); ctx.rotate(Math.PI / 4); ctx.translate(-u(16), -u(16));
      GUIDES.sizens(ctx);
      ctx.restore();
    },

    sizenesw: function (ctx) {
      ctx.save();
      ctx.translate(u(16), u(16)); ctx.rotate(-Math.PI / 4); ctx.translate(-u(16), -u(16));
      GUIDES.sizens(ctx);
      ctx.restore();
    },

    sizeall: function (ctx) {
      bar(ctx, 14.5, 8, 3, 16);
      bar(ctx, 8, 14.5, 16, 3);
      head(ctx, 16, 6, 0, 4);
      head(ctx, 16, 26, Math.PI, 4);
      head(ctx, 6, 16, -Math.PI / 2, 4);
      head(ctx, 26, 16, Math.PI / 2, 4);
    },

    uparrow: function (ctx) {
      bar(ctx, 13.5, 12, 5, 17);
      shape(ctx, [[16, 2], [26, 14], [6, 14]]);
    },

    hand: function (ctx) {
      shape(ctx, [[11, 3], [14, 3], [14, 14], [22, 14], [26, 17], [26, 26], [22, 30], [13, 30], [7, 22], [7, 18], [11, 18]]);
      bar(ctx, 16, 15.5, 1.5, 6);
      bar(ctx, 19, 15.5, 1.5, 6);
      bar(ctx, 22, 15.5, 1.5, 6);
    }
  };

  // 화살표 + 표식으로 된 칸들.
  //
  // 윈도우는 이 칸에서도 화살표를 기본 화살표와 똑같은 크기로 둔다.
  // 실측이 그렇게 말한다: arrow_l 세로 93%, wait_l(백그라운드) 93%,
  // help_l(도움말) 93%. 셋 다 같다. 가로만 60% -> 97% 로 늘어난다.
  // 표식이 오른쪽으로 붙을 뿐 화살표는 줄지 않는다는 뜻이다.
  //
  // 그래서 이 칸들은 합성 그림 전체를 상자에 맞추지 않는다. 그렇게 하면
  // 표식이 큰 만큼 화살표가 쪼그라들어, 화살표 칸과 크기가 어긋난다.
  // 화살표를 먼저 제자리에 놓고, 표식은 그 오른쪽 빈자리에 그린다.
  var BADGE_BOX = { x: 0.60, y: 0.02, w: 0.36, h: 0.36 };

  function badgeRing(ctx, box) {
    var r = Math.min(box.w, box.h) / 2;
    ctx.beginPath();
    ctx.arc(box.x + box.w / 2, box.y + box.h / 2, r, 0, Math.PI * 2);
    ctx.arc(box.x + box.w / 2, box.y + box.h / 2, r * 0.62, 0, Math.PI * 2, true);
    ctx.fill();
    ctx.stroke();
  }

  var BADGES = {
    appstarting: badgeRing,

    help: function (ctx, box) {
      ctx.font = 'bold ' + box.h + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', box.x + box.w / 2, box.y + box.h / 2);
      ctx.strokeText('?', box.x + box.w / 2, box.y + box.h / 2);
    },

    pin: function (ctx, box) {
      // 압정: 머리 원 + 아래로 뻗은 침
      var cx = box.x + box.w / 2;
      ctx.beginPath();
      ctx.arc(cx, box.y + box.h * 0.35, box.h * 0.3, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, box.y + box.h * 0.6);
      ctx.lineTo(cx, box.y + box.h);
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.lineWidth = 1.5;
    },

    person: function (ctx, box) {
      var cx = box.x + box.w / 2;
      ctx.beginPath();
      ctx.arc(cx, box.y + box.h * 0.28, box.h * 0.25, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(box.x + box.w * 0.12, box.y + box.h);
      ctx.quadraticCurveTo(cx, box.y + box.h * 0.5, box.x + box.w * 0.88, box.y + box.h);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  };

  // 실루엣만 따로 그린다. 격자 없이 그려야 외곽을 잴 수 있다.
  function drawGuideOnly(slot) {
    var canvas = document.createElement('canvas');
    canvas.width = TEMPLATE_SIZE;
    canvas.height = TEMPLATE_SIZE;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = GUIDE_FILL;
    ctx.strokeStyle = GUIDE_LINE;
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    var guide = GUIDES[slot.id];
    if (guide) guide(ctx);
    return canvas;
  }

  function draw(slot) {
    var canvas = document.createElement('canvas');
    canvas.width = TEMPLATE_SIZE;
    canvas.height = TEMPLATE_SIZE;
    var ctx = canvas.getContext('2d');

    drawGrid(ctx);

    var badge = BADGES[slot.id];
    // 합성 칸은 화살표를 기본 화살표와 같은 자리에 놓고, 표식만 옆에 붙인다.
    var guideCanvas = drawGuideOnly(badge ? { id: 'arrow' } : slot);
    var bounds = opaqueBounds(guideCanvas.getContext('2d'), TEMPLATE_SIZE);
    var target = badge ? TARGETS.arrow : TARGETS[slot.id];

    if (bounds && target) {
      var fit = fitTransform(bounds, target, TEMPLATE_SIZE);
      ctx.drawImage(guideCanvas,
        bounds.x, bounds.y, bounds.w, bounds.h,
        bounds.x * fit.scale + fit.dx, bounds.y * fit.scale + fit.dy,
        bounds.w * fit.scale, bounds.h * fit.scale);
    } else {
      ctx.drawImage(guideCanvas, 0, 0);
    }

    if (badge) {
      ctx.fillStyle = GUIDE_FILL;
      ctx.strokeStyle = GUIDE_LINE;
      ctx.lineWidth = 1.5;
      badge(ctx, {
        x: BADGE_BOX.x * TEMPLATE_SIZE,
        y: BADGE_BOX.y * TEMPLATE_SIZE,
        w: BADGE_BOX.w * TEMPLATE_SIZE,
        h: BADGE_BOX.h * TEMPLATE_SIZE
      });
    }

    // 이 칸이 차지해야 할 범위를 옅게 표시한다. 여기에 꽉 채워 그리면 된다.
    target = TARGETS[slot.id];
    if (target) {
      ctx.save();
      ctx.strokeStyle = 'rgba(47,107,255,0.45)';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1;
      ctx.strokeRect(target.x * TEMPLATE_SIZE + 0.5, target.y * TEMPLATE_SIZE + 0.5,
        target.w * TEMPLATE_SIZE - 1, target.h * TEMPLATE_SIZE - 1);
      ctx.restore();
    }

    // 권장 핫스팟 자리. 실제로 클릭이 먹는 점이라 눈에 띄게 찍는다.
    var hx = slot.hotspot[0] * TEMPLATE_SIZE;
    var hy = slot.hotspot[1] * TEMPLATE_SIZE;
    ctx.strokeStyle = '#e23b3b';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(hx - 7, hy); ctx.lineTo(hx + 7, hy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx, hy - 7); ctx.lineTo(hx, hy + 7); ctx.stroke();
    ctx.fillStyle = '#e23b3b';
    ctx.beginPath(); ctx.arc(hx, hy, 2, 0, Math.PI * 2); ctx.fill();

    return canvas;
  }

  function toBlob(canvas) {
    return new Promise(function (resolve) { canvas.toBlob(resolve, 'image/png'); });
  }

  global.TemplateMaker = {
    draw: draw,
    toBlob: toBlob,
    TEMPLATE_SIZE: TEMPLATE_SIZE,
    TARGETS: TARGETS,
    BADGES: BADGES,
    opaqueBounds: opaqueBounds,
    fitTransform: fitTransform
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
