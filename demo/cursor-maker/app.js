// 화면 조작과 내보내기. 실제 바이트 조립은 cur.js / ani.js / inf.js 가 한다.
//
// 중요: 그림 파일은 어디로도 올라가지 않는다. 브라우저 안에서만 처리하고
// 결과 zip 만 내려받는다.

(function () {
  'use strict';

  var PREVIEW_PX = 192;         // 확대 미리보기 한 변
  var DEFAULT_DELAY_MS = 100;   // 애니 프레임 기본 지속 시간

  // 고를 수 있는 커서 크기.
  //
  // 주의: 이건 화면에 뜨는 크기가 아니다. 윈도우는 설정의 포인터 크기
  // (레지스트리 CursorBaseSize, 기본 32) 로 무조건 다시 줄이거나 늘린다.
  // 핫스팟도 같이 비율로 옮겨준다. 그러니 여기서 고르는 값은
  // "원본을 얼마나 크게 품고 갈 것인가" 다. 사용자가 포인터 크기를
  // 키웠을 때 뭉개지느냐 마느냐가 여기서 갈린다.
  //
  // 256 은 .cur 포맷의 한계값이다. 폭/높이를 1바이트로 적고 0 을 256 으로
  // 해석하는 규칙이라 그 위는 없다.
  var SIZES = [32, 48, 64, 96, 128, 256];

  var state = {
    schemeName: '내 커서',
    pixelMode: false,   // true 면 확대/축소를 계단식(nearest)으로 한다
    fitBox: true,       // 그림 여백을 떼고 칸별 정답 비율에 맞춰 넣는다
    defaultSize: 32,
    slots: {},
    showAll: false
  };

  CURSOR_SLOTS.forEach(function (slot) {
    state.slots[slot.id] = {
      mode: 'static',
      frames: [],          // { bitmap, name }
      size: state.defaultSize,
      hotspot: { rx: slot.hotspot[0], ry: slot.hotspot[1] },
      delay: DEFAULT_DELAY_MS,
      animIndex: 0,
      timer: null
    };
  });

  // ---------- 이미지 처리 ----------

  // 그림에서 투명한 여백을 뺀 실제 외곽. 한 번 재면 프레임에 붙여둔다.
  function frameBounds(frame) {
    if (frame.bounds !== undefined) return frame.bounds;
    var probe = document.createElement('canvas');
    probe.width = frame.bitmap.width;
    probe.height = frame.bitmap.height;
    var pctx = probe.getContext('2d');
    pctx.drawImage(frame.bitmap, 0, 0);
    // 정사각형이 아닐 수도 있어서 가로세로를 따로 잰다
    var data = pctx.getImageData(0, 0, probe.width, probe.height).data;
    var minX = probe.width, minY = probe.height, maxX = -1, maxY = -1;
    for (var y = 0; y < probe.height; y++) {
      for (var x = 0; x < probe.width; x++) {
        if (data[(y * probe.width + x) * 4 + 3] > 8) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    frame.bounds = maxX < 0 ? null
      : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
    return frame.bounds;
  }

  // 화살표 + 표식 그림을 두 덩어리로 가른다.
  //
  // 제일 왼쪽 픽셀에 이어진 덩어리가 화살표다. 화살표 촉은 늘 왼쪽 위에
  // 있고 표식은 오른쪽에 붙으니, 이 기준이면 표식이 화살표 위나 아래에
  // 걸쳐 있어도 가를 수 있다. 세로로 빈 줄을 찾는 방식은 그런 그림에서 실패한다.
  //
  // 대각선으로만 닿아도 이어진 것으로 본다(8방향). 가는 선을 축소하면
  // 픽셀이 대각선으로만 이어지는 일이 흔해서, 4방향이면 화살표가 쪼개진다.
  function splitArrowAndBadge(frame) {
    if (frame.parts !== undefined) return frame.parts;

    var w = frame.bitmap.width;
    var h = frame.bitmap.height;
    var probe = document.createElement('canvas');
    probe.width = w;
    probe.height = h;
    var pctx = probe.getContext('2d');
    pctx.drawImage(frame.bitmap, 0, 0);
    var img = pctx.getImageData(0, 0, w, h);
    var data = img.data;

    var opaque = new Uint8Array(w * h);
    var seed = -1;
    for (var x = 0; x < w && seed < 0; x++) {
      for (var y = 0; y < h; y++) {
        if (data[(y * w + x) * 4 + 3] > 8) { seed = y * w + x; break; }
      }
    }
    for (var i = 0; i < w * h; i++) opaque[i] = data[i * 4 + 3] > 8 ? 1 : 0;
    if (seed < 0) { frame.parts = null; return null; }

    // 화살표 덩어리 칠하기
    var inArrow = new Uint8Array(w * h);
    var stack = [seed];
    inArrow[seed] = 1;
    while (stack.length) {
      var p = stack.pop();
      var px = p % w;
      var py = (p - px) / w;
      for (var dy = -1; dy <= 1; dy++) {
        for (var dx = -1; dx <= 1; dx++) {
          var nx = px + dx;
          var ny = py + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          var n = ny * w + nx;
          if (opaque[n] && !inArrow[n]) { inArrow[n] = 1; stack.push(n); }
        }
      }
    }

    function extract(keep) {
      var out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      var octx = out.getContext('2d');
      var part = octx.createImageData(w, h);
      var minX = w, minY = h, maxX = -1, maxY = -1;
      for (var j = 0; j < w * h; j++) {
        if (!opaque[j] || !keep(j)) continue;
        part.data[j * 4] = data[j * 4];
        part.data[j * 4 + 1] = data[j * 4 + 1];
        part.data[j * 4 + 2] = data[j * 4 + 2];
        part.data[j * 4 + 3] = data[j * 4 + 3];
        var jx = j % w;
        var jy = (j - jx) / w;
        if (jx < minX) minX = jx;
        if (jx > maxX) maxX = jx;
        if (jy < minY) minY = jy;
        if (jy > maxY) maxY = jy;
      }
      octx.putImageData(part, 0, 0);
      if (maxX < 0) return null;
      return { canvas: out, x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
    }

    frame.parts = {
      arrow: extract(function (j) { return inArrow[j]; }),
      badge: extract(function (j) { return !inArrow[j]; })
    };
    return frame.parts;
  }

  // 화살표 칸과 똑같은 계산으로 화살표를 놓는다. 같은 화살표를 그렸으면
  // 두 칸의 결과가 같아진다. 표식은 남는 자리에 들어가고, 모자라면 표식만 줄인다.
  function drawComposite(ctx, parts, size) {
    var at = TemplateMaker.TARGETS.arrow;
    var a = parts.arrow;
    var tw = at.w * size;
    var th = at.h * size;
    var sA = Math.min(tw / a.w, th / a.h);
    var aw = a.w * sA;
    var ah = a.h * sA;
    var ax = at.x * size + (tw - aw) / 2;
    var ay = at.y * size + (th - ah) / 2;
    ctx.drawImage(a.canvas, a.x, a.y, a.w, a.h, ax, ay, aw, ah);

    var b = parts.badge;
    if (!b) return;

    // 원래 그림에서 화살표 대비 표식 위치를 그대로 옮긴다.
    // 표식이 캔버스 끝을 넘어 시작하면 적어도 오른쪽 1/4 은 남겨둔다.
    var bx = Math.min(ax + (b.x - a.x) * sA, size * 0.75);
    var room = size - bx;
    if (room < 2) return;
    var sB = Math.min(sA, room / b.w, size / b.h);
    var bw = b.w * sB;
    var bh = b.h * sB;
    var by = ay + (b.y - a.y) * sA;
    by = Math.max(0, Math.min(size - bh, by));
    ctx.drawImage(b.canvas, b.x, b.y, b.w, b.h, bx, by, bw, bh);
  }

  // 원본 그림을 커서 한 장 크기로 옮긴다.
  //
  // 기본(여백 자동 맞추기)은 그림의 여백을 떼어내고, 그 칸이 차지해야 할
  // 자리에 맞춰 넣는다. 그 자리는 윈도우 기본 커서를 실측한 값이다.
  // 이게 없으면 칸마다 그림 여백이 제각각이라 화살표만 작고 I자만 큰
  // 식으로 크기가 어긋난다.
  //
  // 끄면 캔버스를 통째로 줄여 넣는다. 여백까지 의도해서 그린 경우다.
  function renderFrame(frame, slot, slotState) {
    var size = slotState.size;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = !state.pixelMode;
    if (ctx.imageSmoothingQuality) ctx.imageSmoothingQuality = 'high';

    var bitmap = frame.bitmap;
    var target = TemplateMaker.TARGETS[slot.id];
    var bounds = state.fitBox ? frameBounds(frame) : null;

    var parts = bounds && TemplateMaker.BADGES[slot.id] ? splitArrowAndBadge(frame) : null;

    if (parts && parts.arrow) {
      // 화살표 + 표식으로 된 칸. 전체를 상자에 맞추면 표식이 큰 만큼
      // 화살표가 쪼그라들어 화살표 칸과 어긋난다. 윈도우도 그렇게 안 한다.
      drawComposite(ctx, parts, size);
    } else if (bounds && target) {
      var tw = target.w * size;
      var th = target.h * size;
      var scale = Math.min(tw / bounds.w, th / bounds.h);
      var w = bounds.w * scale;
      var h = bounds.h * scale;
      ctx.drawImage(bitmap,
        bounds.x, bounds.y, bounds.w, bounds.h,
        target.x * size + (tw - w) / 2, target.y * size + (th - h) / 2, w, h);
    } else {
      var fit = Math.min(size / bitmap.width, size / bitmap.height);
      ctx.drawImage(bitmap, (size - bitmap.width * fit) / 2, (size - bitmap.height * fit) / 2,
        bitmap.width * fit, bitmap.height * fit);
    }
    return canvas;
  }

  function frameToCur(frame, slot, slotState) {
    var canvas = renderFrame(frame, slot, slotState);
    var data = canvas.getContext('2d').getImageData(0, 0, slotState.size, slotState.size);
    return CurCodec.encodeCur([{
      width: slotState.size,
      height: slotState.size,
      rgba: data.data,
      hotspotX: hotspotPx(slotState).x,
      hotspotY: hotspotPx(slotState).y
    }]);
  }

  // 핫스팟은 비율로 들고 있다가 내보낼 때만 픽셀로 바꾼다.
  // 크기를 32에서 64로 바꿔도 가리키는 지점이 그대로 유지된다.
  function hotspotPx(slotState) {
    return {
      x: Math.min(slotState.size - 1, Math.round(slotState.hotspot.rx * slotState.size)),
      y: Math.min(slotState.size - 1, Math.round(slotState.hotspot.ry * slotState.size))
    };
  }

  // ---------- 미리보기 ----------

  function drawChecker(ctx, size) {
    var cell = 8;
    for (var y = 0; y < size; y += cell) {
      for (var x = 0; x < size; x += cell) {
        ctx.fillStyle = ((x / cell + y / cell) % 2) ? '#eceff3' : '#f8fafc';
        ctx.fillRect(x, y, cell, cell);
      }
    }
  }

  function paintPreview(slot) {
    var s = state.slots[slot.id];
    var zoom = document.getElementById('zoom-' + slot.id);
    var actual = document.getElementById('actual-' + slot.id);
    if (!zoom) return;

    var zctx = zoom.getContext('2d');
    drawChecker(zctx, PREVIEW_PX);

    var actx = actual.getContext('2d');
    actx.clearRect(0, 0, actual.width, actual.height);

    var frame = s.frames[s.animIndex] || s.frames[0];
    if (frame) {
      var small = renderFrame(frame, slot, s);
      zctx.imageSmoothingEnabled = false; // 확대는 항상 계단식이어야 픽셀이 보인다
      zctx.drawImage(small, 0, 0, PREVIEW_PX, PREVIEW_PX);

      actual.width = s.size;
      actual.height = s.size;
      actual.getContext('2d').drawImage(small, 0, 0);
    }

    // 커서 픽셀 격자
    if (s.size <= 64) {
      var step = PREVIEW_PX / s.size;
      zctx.strokeStyle = 'rgba(0,0,0,0.07)';
      zctx.lineWidth = 1;
      for (var i = 1; i < s.size; i++) {
        var p = Math.round(i * step) + 0.5;
        zctx.beginPath(); zctx.moveTo(p, 0); zctx.lineTo(p, PREVIEW_PX); zctx.stroke();
        zctx.beginPath(); zctx.moveTo(0, p); zctx.lineTo(PREVIEW_PX, p); zctx.stroke();
      }
    }

    // 핫스팟 표시
    var hs = hotspotPx(s);
    var cell = PREVIEW_PX / s.size;
    var cx = (hs.x + 0.5) * cell;
    var cy = (hs.y + 0.5) * cell;
    zctx.strokeStyle = '#e23b3b';
    zctx.lineWidth = 1.5;
    zctx.beginPath(); zctx.moveTo(cx - 12, cy); zctx.lineTo(cx + 12, cy); zctx.stroke();
    zctx.beginPath(); zctx.moveTo(cx, cy - 12); zctx.lineTo(cx, cy + 12); zctx.stroke();
    zctx.strokeRect(hs.x * cell, hs.y * cell, cell, cell);
  }

  function restartTimer(slot) {
    var s = state.slots[slot.id];
    if (s.timer) { clearInterval(s.timer); s.timer = null; }
    if (s.mode === 'anim' && s.frames.length > 1) {
      s.timer = setInterval(function () {
        s.animIndex = (s.animIndex + 1) % s.frames.length;
        paintPreview(slot);
      }, s.delay);
    } else {
      s.animIndex = 0;
    }
    paintPreview(slot);
  }

  // ---------- 화면 만들기 ----------

  function element(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  async function acceptFiles(slot, fileList) {
    var s = state.slots[slot.id];
    var files = Array.prototype.slice.call(fileList)
      .filter(function (f) { return /image\//.test(f.type); })
      .sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true }); });

    if (!files.length) return;

    // createImageBitmap 을 쓰는 이유: 파일을 blob URL 로 만들어 img 에 넣으면
    // file:// 로 열었을 때 캔버스가 오염돼서 getImageData 가 막히는 브라우저가 있다.
    var bitmaps = await Promise.all(files.map(function (f) {
      return createImageBitmap(f).then(function (bmp) { return { bitmap: bmp, name: f.name }; });
    }));

    if (s.mode === 'anim') s.frames = s.frames.concat(bitmaps);
    else s.frames = [bitmaps[0]];

    s.animIndex = 0;
    renderCard(slot);
  }

  // ---------- 한 번에 넣기 ----------

  // 템플릿을 받아 그대로 그렸으면 파일명에 슬롯 id 가 남아 있다
  // (template-arrow.png). 그걸 보고 알아서 칸을 나눠 담는다.
  //
  // 한글로 저장했을 수도 있어서 흔한 말도 몇 개 받아준다.
  var ALIASES = {
    arrow: ['화살표', '기본'],
    help: ['도움말', '물음표'],
    appstarting: ['백그라운드'],
    wait: ['로딩', '대기', '모래시계'],
    crosshair: ['십자', '정밀'],
    ibeam: ['텍스트', '입력바'],
    nwpen: ['펜', '손글씨'],
    no: ['금지', '사용불가'],
    sizens: ['세로'],
    sizewe: ['가로'],
    sizeall: ['이동'],
    uparrow: ['위화살표', '대체'],
    hand: ['손가락', '링크', '손'],
    pin: ['위치'],
    person: ['사람']
  };

  // 긴 id 부터 본다. uparrow 를 arrow 로 잘못 넣지 않으려는 것이다.
  var MATCH_ORDER = CURSOR_SLOTS.slice().sort(function (a, b) {
    return b.id.length - a.id.length;
  });

  // id 가 낱말로 떨어져 있을 때만 인정한다. 이게 없으면 unknown.png 가
  // no 칸으로 빨려 들어간다.
  function hasToken(haystack, needle) {
    var at = haystack.indexOf(needle);
    while (at !== -1) {
      var before = haystack[at - 1];
      var after = haystack[at + needle.length];
      var open = before === undefined || !/[a-z0-9가-힣]/.test(before);
      var close = after === undefined || !/[a-z0-9가-힣]/.test(after);
      if (open && close) return true;
      at = haystack.indexOf(needle, at + 1);
    }
    return false;
  }

  function matchSlot(filename) {
    var name = filename.toLowerCase().replace(/\.[^.]+$/, '');
    for (var i = 0; i < MATCH_ORDER.length; i++) {
      var slot = MATCH_ORDER[i];
      if (hasToken(name, slot.id)) return slot;
      var aliases = ALIASES[slot.id] || [];
      for (var j = 0; j < aliases.length; j++) {
        if (hasToken(name, aliases[j])) return slot;
      }
    }
    return null;
  }

  async function acceptBulk(fileList) {
    var status = document.getElementById('status');
    var files = Array.prototype.slice.call(fileList)
      .filter(function (f) { return /image\//.test(f.type); });

    if (!files.length) {
      status.textContent = '이미지 파일이 하나도 없다.';
      return;
    }

    var grouped = {};
    var unknown = [];
    files.forEach(function (file) {
      var slot = matchSlot(file.name);
      if (!slot) { unknown.push(file.name); return; }
      (grouped[slot.id] = grouped[slot.id] || []).push(file);
    });

    var placed = [];
    var ids = Object.keys(grouped);

    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      var group = grouped[id].sort(function (a, b) {
        return a.name.localeCompare(b.name, undefined, { numeric: true });
      });

      var bitmaps = await Promise.all(group.map(function (f) {
        return createImageBitmap(f).then(function (bmp) { return { bitmap: bmp, name: f.name }; });
      }));

      var s = state.slots[id];
      // 한 칸에 여러 장이 걸렸으면 애니로 만들려는 것으로 본다
      s.mode = bitmaps.length > 1 ? 'anim' : 'static';
      s.frames = bitmaps;
      s.animIndex = 0;

      var slot = CURSOR_SLOTS.filter(function (c) { return c.id === id; })[0];
      placed.push(slot.ko + (bitmaps.length > 1 ? ' (' + bitmaps.length + '프레임)' : ''));
    }

    // 핵심 6칸 밖으로 들어간 게 있으면 안 보이니 전부 펼친다
    var hidden = ids.some(function (id) {
      return !CURSOR_SLOTS.filter(function (c) { return c.id === id; })[0].core;
    });
    if (hidden && !state.showAll) {
      state.showAll = true;
      document.getElementById('show-all').textContent = '핵심 6칸만 보기';
    }

    renderAll();

    var message = placed.length ? placed.length + '칸 채웠다: ' + placed.join(', ') : '알아본 파일이 없다.';
    if (unknown.length) {
      message += ' / 못 알아본 파일 ' + unknown.length + '개: ' + unknown.join(', ')
        + ' — 파일명에 칸 이름을 넣거나 아래 칸에 직접 놓아라.';
    }
    status.textContent = message;
  }

  function renderCard(slot) {
    var existing = document.getElementById('card-' + slot.id);
    var card = buildCard(slot);
    existing.replaceWith(card);
    restartTimer(slot);
  }

  function buildCard(slot) {
    var s = state.slots[slot.id];
    var card = element('section', 'card');
    card.id = 'card-' + slot.id;
    if (s.frames.length) card.classList.add('filled');

    var head = element('header', 'card-head');
    head.appendChild(element('h2', null, slot.ko));
    head.appendChild(element('code', 'reg', slot.reg));
    card.appendChild(head);

    var body = element('div', 'card-body');

    // 왼쪽: 확대 미리보기 (여기를 클릭해서 핫스팟을 찍는다)
    var zoom = element('canvas', 'zoom');
    zoom.id = 'zoom-' + slot.id;
    zoom.width = PREVIEW_PX;
    zoom.height = PREVIEW_PX;
    zoom.title = '클릭하면 그 지점이 핫스팟이 된다';
    zoom.addEventListener('click', function (event) {
      var rect = zoom.getBoundingClientRect();
      var px = (event.clientX - rect.left) / rect.width;
      var py = (event.clientY - rect.top) / rect.height;
      // 칸 한가운데를 찍게 맞춘다
      s.hotspot.rx = (Math.floor(px * s.size) + 0.5) / s.size;
      s.hotspot.ry = (Math.floor(py * s.size) + 0.5) / s.size;
      paintPreview(slot);
      card.querySelector('.hotspot-label').textContent = hotspotText(s);
    });
    body.appendChild(zoom);

    var side = element('div', 'side');

    // 파일 받는 곳
    var drop = element('label', 'drop');
    drop.innerHTML = '<strong>PNG 놓기</strong><span>또는 눌러서 고르기</span>';
    var input = element('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.addEventListener('change', function () { acceptFiles(slot, input.files); });
    drop.appendChild(input);
    ['dragenter', 'dragover'].forEach(function (name) {
      drop.addEventListener(name, function (e) { e.preventDefault(); drop.classList.add('over'); });
    });
    ['dragleave', 'drop'].forEach(function (name) {
      drop.addEventListener(name, function (e) { e.preventDefault(); drop.classList.remove('over'); });
    });
    drop.addEventListener('drop', function (e) { acceptFiles(slot, e.dataTransfer.files); });
    side.appendChild(drop);

    // 정지 / 애니
    var modes = element('div', 'modes');
    [['static', '정지 (.cur)'], ['anim', '애니 (.ani)']].forEach(function (pair) {
      var label = element('label', 'chip' + (s.mode === pair[0] ? ' on' : ''));
      var radio = element('input');
      radio.type = 'radio';
      radio.name = 'mode-' + slot.id;
      radio.checked = s.mode === pair[0];
      radio.addEventListener('change', function () {
        s.mode = pair[0];
        if (s.mode === 'static' && s.frames.length > 1) s.frames = [s.frames[0]];
        renderCard(slot);
      });
      label.appendChild(radio);
      label.appendChild(element('span', null, pair[1]));
      modes.appendChild(label);
    });
    side.appendChild(modes);

    // 크기
    var sizeRow = element('div', 'row');
    sizeRow.appendChild(element('span', 'row-label', '크기'));
    var sizeSelect = element('select');
    SIZES.forEach(function (n) {
      var option = element('option', null, n + ' px');
      option.value = n;
      option.selected = s.size === n;
      sizeSelect.appendChild(option);
    });
    sizeSelect.addEventListener('change', function () {
      s.size = parseInt(sizeSelect.value, 10);
      paintPreview(slot);
      card.querySelector('.hotspot-label').textContent = hotspotText(s);
    });
    sizeRow.appendChild(sizeSelect);
    side.appendChild(sizeRow);

    // 애니 속도
    if (s.mode === 'anim') {
      var delayRow = element('div', 'row');
      delayRow.appendChild(element('span', 'row-label', '속도'));
      var range = element('input');
      range.type = 'range';
      range.min = 20; range.max = 400; range.step = 10; range.value = s.delay;
      var out = element('span', 'row-value', s.delay + 'ms');
      range.addEventListener('input', function () {
        s.delay = parseInt(range.value, 10);
        out.textContent = s.delay + 'ms';
        restartTimer(slot);
      });
      delayRow.appendChild(range);
      delayRow.appendChild(out);
      side.appendChild(delayRow);

      side.appendChild(element('p', 'hint',
        s.frames.length ? '프레임 ' + s.frames.length + '장 (파일명 순서대로 재생)' : '여러 장을 한 번에 놓으면 프레임이 된다'));
    }

    var hotspot = element('p', 'hotspot-label', hotspotText(s));
    side.appendChild(hotspot);

    var actual = element('canvas', 'actual');
    actual.id = 'actual-' + slot.id;
    actual.width = s.size;
    actual.height = s.size;
    var actualRow = element('div', 'row');
    actualRow.appendChild(element('span', 'row-label', '실제 크기'));
    actualRow.appendChild(actual);
    side.appendChild(actualRow);

    if (s.frames.length) {
      var clear = element('button', 'ghost', '비우기');
      clear.addEventListener('click', function () {
        s.frames = [];
        s.animIndex = 0;
        renderCard(slot);
      });
      side.appendChild(clear);
    }

    var template = element('button', 'ghost', '이 칸 템플릿 받기');
    template.addEventListener('click', function () { downloadTemplate(slot); });
    side.appendChild(template);

    body.appendChild(side);
    card.appendChild(body);
    return card;
  }

  function hotspotText(s) {
    var hs = hotspotPx(s);
    return '핫스팟 ' + hs.x + ', ' + hs.y + '  (미리보기를 클릭해서 옮긴다)';
  }

  function renderAll() {
    var grid = document.getElementById('grid');
    grid.innerHTML = '';
    CURSOR_SLOTS
      .filter(function (slot) { return state.showAll || slot.core; })
      .forEach(function (slot) {
        grid.appendChild(buildCard(slot));
        restartTimer(slot);
      });
  }

  // ---------- 내려받기 ----------

  function download(blob, filename) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  async function downloadTemplate(slot) {
    var blob = await TemplateMaker.toBlob(TemplateMaker.draw(slot));
    download(blob, 'template-' + slot.id + '.png');
  }

  async function downloadAllTemplates() {
    var files = [];
    for (var i = 0; i < CURSOR_SLOTS.length; i++) {
      var slot = CURSOR_SLOTS[i];
      var blob = await TemplateMaker.toBlob(TemplateMaker.draw(slot));
      var bytes = new Uint8Array(await blob.arrayBuffer());
      files.push({ name: 'template-' + slot.id + '.png', data: bytes });
    }
    download(new Blob([ZipWriter.makeZip(files)], { type: 'application/zip' }), 'cursor-templates.zip');
  }

  function readmeText(schemeName, entries) {
    var made = CURSOR_SLOTS.filter(function (s) { return entries[s.id]; })
      .map(function (s) { return '  - ' + s.ko + '  ->  ' + entries[s.id]; });
    return [
      '[' + schemeName + '] 커서 설치 방법',
      '',
      '1. 이 zip 을 압축 푼다. 파일이 전부 한 폴더에 있어야 한다.',
      '2. install.inf 를 우클릭한다.',
      '   윈도우 11 이면 [추가 옵션 표시] 를 눌러야 [설치] 가 보인다.',
      '3. [설치] 를 누른다. 화면에 아무 창도 안 뜨는 게 정상이다.',
      '4. 설정 > Bluetooth 및 장치 > 마우스 > 마우스 추가 설정 > 포인터 탭을 연다.',
      '   (실행창에 main.cpl 을 쳐도 바로 열린다)',
      '5. 구성표 목록에서 "' + schemeName + '" 을 고르고 [적용] 을 누른다.',
      '',
      '되돌리려면 같은 화면에서 구성표를 [Windows 기본값] 으로 바꾸면 된다.',
      '',
      '',
      '=== 커서가 너무 작을 때 ===',
      '',
      '커서 파일 크기를 키워도 화면에서는 안 커진다. 윈도우가 어떤 크기를 주든',
      '설정의 포인터 크기로 다시 줄이기 때문이다. 화면에서 키우려면 이쪽을 바꿔야 한다.',
      '',
      '  설정 > 접근성 > 마우스 포인터 및 터치 > 마우스 포인터 크기 슬라이더',
      '',
      '파일 크기는 그 슬라이더를 올렸을 때 뭉개지느냐 마느냐만 정한다.',
      '슬라이더를 많이 올릴 생각이면 128px 로 내보내라.',
      '',
      '',
      '=== 다시 내보내 설치했는데 안 바뀔 때 ===',
      '',
      '제어판의 [적용] 이 회색이면 정상이다. 구성표 이름과 파일 경로가 지난번과',
      '똑같아서, 윈도우 눈에는 바뀐 게 없다. 파일 속 그림만 달라진 건 안 본다.',
      '게다가 커서는 한번 읽으면 메모리에 남아서 파일을 덮어써도 다시 안 읽는다.',
      '',
      '아래를 실행하면 커서를 파일에서 다시 읽는다. Win+R 에 붙여넣어도 된다.',
      '',
      '  rundll32.exe user32.dll,UpdatePerUserSystemParameters',
      '',
      '그래도 그대로면 로그아웃 후 다시 로그인하면 확실하다.',
      '',
      '',
      '이번에 만든 칸:',
      made.join('\r\n'),
      '',
      '비워둔 칸은 윈도우 기본 커서가 그대로 쓰인다. 다만 직전에 쓰던 커서가 아니라',
      '윈도우 표준 기본값으로 돌아간다. 특대 구성표를 쓰고 있었다면 안 그린 칸만',
      '보통 크기로 작아져 보인다. 그럴 땐 위의 포인터 크기 슬라이더로 맞춰라.',
      ''
    ].join('\r\n');
  }

  async function exportZip() {
    var status = document.getElementById('status');
    var entries = {};
    var files = [];

    try {
      for (var i = 0; i < CURSOR_SLOTS.length; i++) {
        var slot = CURSOR_SLOTS[i];
        var s = state.slots[slot.id];
        if (!s.frames.length) continue;

        if (s.mode === 'anim' && s.frames.length > 1) {
          var curs = s.frames.map(function (f) { return frameToCur(f, slot, s); });
          entries[slot.id] = slot.id + '.ani';
          files.push({ name: slot.id + '.ani', data: AniCodec.encodeAni(curs, s.delay) });
        } else {
          entries[slot.id] = slot.id + '.cur';
          files.push({ name: slot.id + '.cur', data: frameToCur(s.frames[0], slot, s) });
        }
      }

      if (!files.length) {
        status.textContent = '아직 그림을 하나도 안 넣었다.';
        return;
      }

      var schemeName = state.schemeName.trim() || '내 커서';
      var inf = InfBuilder.buildInf({ schemeName: schemeName, entries: entries });
      files.push({ name: 'install.inf', data: InfBuilder.toUtf16le(inf) });

      // 메모장이 한글을 제대로 열도록 UTF-8 BOM 을 붙인다.
      var readme = new TextEncoder().encode('﻿' + readmeText(schemeName, entries));
      files.push({ name: 'how-to-install.txt', data: readme });

      download(new Blob([ZipWriter.makeZip(files)], { type: 'application/zip' }),
        InfBuilder.safeFolderName(schemeName) + '-cursors.zip');
      status.textContent = '커서 ' + Object.keys(entries).length + '칸을 내보냈다. '
        + '안에 든 how-to-install.txt 를 먼저 읽어라. '
        + '전에 같은 이름으로 설치한 적이 있으면 제어판 [적용] 이 회색으로 죽어 있다. '
        + '그건 정상이고, Win+R 에 rundll32.exe user32.dll,UpdatePerUserSystemParameters 를 치면 다시 읽는다.';
    } catch (error) {
      status.textContent = '내보내기 실패: ' + error.message;
      throw error;
    }
  }

  // ---------- 시작 ----------

  // test.html 은 화면 없이 이 함수만 검사한다.
  window.SlotMatcher = { matchSlot: matchSlot };

  document.addEventListener('DOMContentLoaded', function () {
    // 검사 페이지에는 화면이 없다. 매칭 규칙만 빌려 쓰고 나머지는 건너뛴다.
    if (!document.getElementById('grid')) return;

    var nameInput = document.getElementById('scheme-name');
    nameInput.value = state.schemeName;
    nameInput.addEventListener('input', function () { state.schemeName = nameInput.value; });

    // 전체 크기: 이미 채운 칸까지 한 번에 바꾼다.
    // 핫스팟은 비율로 들고 있으니 크기를 바꿔도 가리키는 지점은 그대로다.
    var globalSize = document.getElementById('global-size');
    SIZES.forEach(function (n) {
      var option = element('option', null, n + ' px');
      option.value = n;
      option.selected = state.defaultSize === n;
      globalSize.appendChild(option);
    });
    globalSize.addEventListener('change', function () {
      state.defaultSize = parseInt(globalSize.value, 10);
      CURSOR_SLOTS.forEach(function (slot) { state.slots[slot.id].size = state.defaultSize; });
      renderAll();
      document.getElementById('status').textContent =
        '전체 크기를 ' + state.defaultSize + 'px 로 맞췄다.';
    });

    var pixel = document.getElementById('pixel-mode');
    pixel.addEventListener('change', function () {
      state.pixelMode = pixel.checked;
      CURSOR_SLOTS.forEach(paintPreview);
    });

    var fit = document.getElementById('fit-box');
    fit.checked = state.fitBox;
    fit.addEventListener('change', function () {
      state.fitBox = fit.checked;
      CURSOR_SLOTS.forEach(paintPreview);
      document.getElementById('status').textContent = state.fitBox
        ? '여백을 떼고 칸마다 정해진 비율로 맞춘다. 칸끼리 크기가 어긋나지 않는다.'
        : '그림을 여백째 그대로 넣는다. 칸마다 크기가 달라 보일 수 있다.';
    });

    var bulk = document.getElementById('bulk');
    var bulkInput = bulk.querySelector('input');
    bulkInput.addEventListener('change', function () { acceptBulk(bulkInput.files); });
    ['dragenter', 'dragover'].forEach(function (name) {
      bulk.addEventListener(name, function (e) { e.preventDefault(); bulk.classList.add('over'); });
    });
    ['dragleave', 'drop'].forEach(function (name) {
      bulk.addEventListener(name, function (e) { e.preventDefault(); bulk.classList.remove('over'); });
    });
    bulk.addEventListener('drop', function (e) { acceptBulk(e.dataTransfer.files); });

    document.getElementById('all-templates').addEventListener('click', downloadAllTemplates);
    document.getElementById('export').addEventListener('click', exportZip);

    var toggle = document.getElementById('show-all');
    toggle.addEventListener('click', function () {
      state.showAll = !state.showAll;
      toggle.textContent = state.showAll ? '핵심 6칸만 보기' : '나머지 11칸도 보기';
      renderAll();
    });

    renderAll();
  });
})();
