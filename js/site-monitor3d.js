/* v3.7 55-1·55-2·55-4: 히어로 ~ Tools 무대의 모니터 하나 = three.js로 그린 실물 모델(assets/monitor3d/studio-display.glb, CC0, 직접 만든 것).
   - 모델 화면(약 4:3, 예전 CSS 모니터의 화면+재생 막대 비율) 네 모서리를 매 프레임 화면 좌표로 투영하고, 살아 있는 DOM 화면(.face: 미리보기 + 재생 막대 + 누르기)을
     그 사각형에 matrix3d(호모그래피)로 얹는다. 그래서 미리보기·재생 막대·'눌러서 써 보기'가 그대로 동작한다.
   - 캔버스는 #scene 안(예전 CSS 모니터와 같은 층)에 깔린다: 조각들의 앞/뒤 깊이, 무대 끝 물러남, 세계로 들어가는 줌이 그대로 따라온다.
   - 넓은 화면(duo): 히어로에서 Tools 무대로 내려가는 동안 모니터가 한 바퀴 돌며(뒷면 로고가 지나간다) 기울고 물러났다가 정면으로 앉는다.
   - 모델을 못 불러오면(오프라인·WebGL 없음) html.mon3d를 걷고 v3.6 CSS 모니터로 돌아간다.
   stage.js가 커서·줌 값을 W.mon3d.input으로 넘긴다. file://에서도 되도록 GLB는 base64 스크립트(.glb.js)로 읽는다. */
'use strict';
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var html = document.documentElement;
  var scene = $('scene'), bezel = $('bezel'), scr = $('screen'), face = scr && scr.parentNode, tap = $('monTap'), glare = scr && scr.querySelector('.glare i');
  if (!scene || !bezel || !face || !window.Promise) return;
  var probe = document.createElement('canvas'), ok = false;
  try { ok = !!(probe.getContext('webgl2') || probe.getContext('webgl')); } catch (e) {}
  if (!ok) return;

  var reduce = !!(window.W && W.reduce) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = matchMedia('(max-width:767px)'), fine = matchMedia('(hover:hover) and (pointer:fine)');
  var cv = document.createElement('canvas'); cv.className = 'mon3d-gl'; cv.setAttribute('aria-hidden', 'true');
  if (!window.W) return;
  var api = W.mon3d = { ready: false, input: function () {}, wake: function () {} };
  html.classList.add('mon3d');   /* 처음부터 새 자리로 잡는다. 실패하면 걷는다 */

  var BASE = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
  function fail(err) {
    if (err) console.warn('[monitor3d] CSS 모니터로 돌아갑니다:', err && err.message || err);
    api.ready = false;
    html.classList.remove('mon3d', 'mon3d-on'); scene.classList.remove('m3-back');
    face.style.transform = face.style.visibility = ''; if (tap) tap.style.translate = '';
    if (cv.parentNode) cv.remove();
    window.dispatchEvent(new Event('resize'));
  }
  function loadGLB() {
    return new Promise(function (res, rej) {
      if (window.MONITOR_GLB) return res();
      var s = document.createElement('script');
      s.src = 'assets/monitor3d/studio-display.glb.js'; s.async = true;
      s.onload = function () { window.MONITOR_GLB ? res() : rej(new Error('glb empty')); };
      s.onerror = function () { rej(new Error('glb load')); };
      document.head.appendChild(s);
    });
  }
  Promise.all([import(BASE + '+esm'), import(BASE + 'examples/jsm/loaders/GLTFLoader.js/+esm'), loadGLB()]).then(init).catch(fail);

  /* 부드러운 조명 상자 스튜디오: 알루미늄에 긴 그라데이션과 모서리 하이라이트가 생긴다(평평한 회색이 아니게) */
  function studio(T) {
    var s = new T.Scene(), g = new T.SphereGeometry(10, 48, 24), pos = g.attributes.position, col = [];
    for (var i = 0; i < pos.count; i++) { var y = pos.getY(i) / 10, v = y > 0 ? .22 + .78 * y : .22 + .15 * y; col.push(v, v * .995, v * .985); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    function panel(c, k, x, y, z, w, h, ry, rx) {
      var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
      m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); s.add(m);
    }
    panel(0xffffff, 6, 0, 3.9, 0, 7, 3, 0, Math.PI / 2);          /* 위 큰 소프트박스 */
    panel(0xffffff, 9, -5.9, 1.2, 1, 1.2, 5, Math.PI / 2);        /* 왼쪽 띠 */
    panel(0xfff4ea, 7, 5.9, .8, -1, 1.6, 5, -Math.PI / 2);        /* 오른쪽 띠(따뜻하게) */
    /* 앞 채움: 위는 밝고 아래로 어두워지는 판. 뒷면·받침이 이걸 비춰 긴 그라데이션이 생긴다 */
    var fg = new T.PlaneGeometry(9, 2.6, 1, 8), fp = fg.attributes.position, fc = [];
    for (var j = 0; j < fp.count; j++) { var t = (fp.getY(j) + 1.3) / 2.6, k = .5 + 3 * t * t; fc.push(k, k, k); }
    fg.setAttribute('color', new T.Float32BufferAttribute(fc, 3));
    var ff = new T.Mesh(fg, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })); ff.position.set(0, 2.1, 5.9); ff.rotation.y = Math.PI; s.add(ff);
    panel(0xffffff, 10, 2.6, .6, 5.6, .35, 6, Math.PI);          /* 앞 세로 띠: 돌 때 뒷면을 쓸고 지나가는 하이라이트 */
    panel(0xffe6d6, .8, 0, -3.9, 0, 8, 6, 0, -Math.PI / 2);       /* 바닥 반사 */
    return s;
  }

  /* 단위 사각형 → 사각형(Heckbert) 호모그래피를 W×H 요소의 CSS matrix3d로 */
  function quadMatrix(Wd, Hd, p0, p1, p2, p3) {
    var x0 = p0[0], y0 = p0[1], x1 = p1[0], y1 = p1[1], x2 = p2[0], y2 = p2[1], x3 = p3[0], y3 = p3[1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    var det = dx1 * dy2 - dx2 * dy1; if (Math.abs(det) < 1e-9) return null;
    var g = (dx3 * dy2 - dx2 * dy3) / det, h = (dx1 * dy3 - dx3 * dy1) / det;
    var a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
    return 'matrix3d(' + [a / Wd, d / Wd, 0, g / Wd, b / Hd, e / Hd, 0, h / Hd, 0, 0, 1, 0, x0, y0, 0, 1].map(function (n) { return +n.toFixed(7); }).join(',') + ')';
  }
  function offs(el) { var x = 0, y = 0, n = el; while (n && n !== scene) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function wrap(a) { a = ((a + 180) % 360 + 360) % 360 - 180; return a; }

  var MW = .6235, MH = .4392, CY = .3386, SW = .5977, SH = .4132, SZ = .0006, CAMD = 2000, DEG = Math.PI / 180;

  function init(mods) {
    var T = mods[0], GLTFLoader = mods[1].GLTFLoader;
    var renderer;
    try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return fail(e); }
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
    renderer.setClearColor(0x000000, 0);
    var sc = new T.Scene(), pm = new T.PMREMGenerator(renderer);
    sc.environment = pm.fromScene(studio(T), .02).texture; pm.dispose();
    var cam = new T.PerspectiveCamera(30, 1, 50, 8000);
    var pivot = new T.Group(); pivot.rotation.order = 'YXZ'; sc.add(pivot);
    /* 가까운 점광 하나(세계에 고정): 평평한 뒷면·받침에 반점 그라데이션이 생기고, 모니터가 돌면 그 빛이 표면을 쓸고 지나간다 */
    var rim = new T.PointLight(0xffffff, 25, 0, 0); sc.add(rim);
    var model = null, scrMesh = null, ready = false;

    var bin;
    try { bin = Uint8Array.from(atob(window.MONITOR_GLB), function (c) { return c.charCodeAt(0); }); } catch (e) { return fail(e); }
    new GLTFLoader().parse(bin.buffer, '', function (gltf) {
      model = gltf.scene; pivot.add(model);
      scrMesh = model.getObjectByName('Screen');
      model.traverse(function (o) {
        if (!o.isMesh) return;
        var m = o.material;
        if (m.name === 'Aluminium') { m.color.setHex(0xc9cbcf); m.metalness = 1; m.roughness = .2; }
        if (m.name === 'LogoMat') { m.roughness = .1; m.side = T.DoubleSide; }
      });
      /* 받침 발 밑 부드러운 그림자(밝은 히어로 종이 위에서 모니터를 세운다). 검정 + 알파만: 검은 Tools 시트 위에서 밝게 뜨지 않는다 */
      var sh = document.createElement('canvas'); sh.width = sh.height = 128;
      var sx = sh.getContext('2d'), gr = sx.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(0,0,0,.42)'); gr.addColorStop(.55, 'rgba(0,0,0,.13)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
      var blob = new T.Mesh(new T.PlaneGeometry(.5, .26), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sh), transparent: true, depthWrite: false, toneMapped: false }));
      blob.rotation.x = -Math.PI / 2; blob.position.set(0, .0004, -.03); blob.renderOrder = -1; model.add(blob);
      scene.insertBefore(cv, scene.firstChild);
      ready = api.ready = true;
      measure(); wake();
      requestAnimationFrame(function () { html.classList.add('mon3d-on'); });
      window.dispatchEvent(new Event('resize'));   /* 조각·티커가 새 자리를 다시 잰다 */
    }, fail);

    /* ---------- 자리 재기: #scene 안 좌표(px). 월드 1 = CSS 1px, 카메라는 캔버스 가운데에서 2000px(예전 CSS perspective) ---------- */
    var L = { ok: false };
    function measure() {
      var sw = scene.offsetWidth, shh = scene.offsetHeight, b = offs(bezel), f = offs(face), mw = b.w;
      if (!mw || !sw) { L.ok = false; return; }
      var bl = Math.round(mw * .62), br = Math.round(mw * .3), bt = Math.round(mw * .34), bb = Math.round(mw * .26);
      var prev = L;
      L = { ok: true, mw: mw, b: b, f: f, cl: -bl, ct: -bt, cw: sw + bl + br, ch: shh + bt + bb };
      var dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4.5e6 / (L.cw * L.ch)));
      if (prev.cw !== L.cw || prev.ch !== L.ch || prev.dpr !== dpr) { renderer.setPixelRatio(dpr); renderer.setSize(L.cw, L.ch, true); }
      L.dpr = dpr;
      cv.style.left = L.cl + 'px'; cv.style.top = L.ct + 'px';
      cam.aspect = L.cw / L.ch; cam.fov = 2 * Math.atan(L.ch / 2 / CAMD) / DEG; cam.position.set(0, 0, CAMD); cam.updateProjectionMatrix();
      /* 베젤 상자 가운데 = 피벗(회전 중심 = 화면 가운데) */
      L.ox = b.x + b.w / 2 - (L.cl + L.cw / 2); L.oy = -(b.y + b.h / 2 - (L.ct + L.ch / 2));
      var s = mw / MW; model.scale.setScalar(s); model.position.set(0, -CY * s, 0);
      dirty = true;
    }

    /* ---------- 자세 ---------- */
    var inp = { mx: 0, my: 0, zoom: 0, on: 0 }, hov = 0, hovT = 0, dirty = true;
    var cur = { ry: 0, rx: 0, rz: 0, x: 0, y: 0, s: 1 }, last = 0;
    api.input = function (mx, my, zoom, on) { inp.mx = mx; inp.my = my; inp.zoom = zoom; inp.on = on || 0; wake(); };
    scr.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hovT = 1; wake(); } });
    scr.addEventListener('pointerleave', function () { hovT = 0; wake(); });
    if (tap) { tap.addEventListener('pointerenter', function () { hovT = 1; wake(); }); tap.addEventListener('pointerleave', function () { hovT = 0; wake(); }); }
    var toolsEl = $('tools');
    function travel() {
      /* 히어로 → Tools 무대: 화면 1/4을 내려간 뒤부터 검은 Tools 시트가 화면을 다 덮을 때까지 0→1.
         다 돌고 나서 01 도구 줄이 올라온다(목록이 '이 화면'을 가리킬 땐 정면) */
      var y = window.scrollY || 0, y0 = innerHeight * .25, y1 = toolsEl ? toolsEl.getBoundingClientRect().top + y : y0 + innerHeight;
      if (y1 - y0 < 240) y1 = y0 + 240;
      return clamp((y - y0) / (y1 - y0), 0, 1);
    }
    function target() {
      var duo = html.classList.contains('duo-on'), still = reduce || mobile.matches || !fine.matches, edit = !!W.heroEdit;
      var o = { ry: still ? -6 : -13, rx: -5, rz: 0, x: 0, y: 0, s: 1 };   /* 살짝 위에서 내려다본 책상 위 모니터 */
      if (!still && !edit) { o.ry += inp.mx * 5; o.rx -= inp.my * 2.5; }
      if (duo && !reduce && !edit) {
        /* 한 바퀴(뒷면 로고가 지나간다) + 기울고 물러났다 왼쪽으로 비켜 섰다가 정면으로 앉는다. 스크롤에 묶여 되감긴다 */
        var t = travel(), e = ease(t), b = Math.sin(Math.PI * t);
        o.ry = o.ry + 3 * e + 360 * e;
        o.rx += -9 * b; o.rz = 3.5 * b;
        o.s = 1 - .2 * b; o.x = -L.mw * .3 * b; o.y = -L.mw * .05 * b;
      } else if (duo && reduce) o.ry = 0;
      else if (!reduce && !edit) {
        var p = W.heroP || 0;
        o.ry += -16 * p; o.rx += 5 * p; o.y += -.06 * innerHeight * p; o.s *= 1 - .08 * p;
      }
      o.y -= 8 * hov;
      var k = 1 - inp.zoom;
      o.ry *= k; o.rx *= k; o.rz *= k; o.x *= k; o.y *= k; o.s = 1 + (o.s - 1) * k;
      return o;
    }

    var v = new T.Vector3(), nrm = new T.Vector3(), cpos = new T.Vector3(), bk = false;
    function proj(x, y, z) {
      v.set(x, y, z).applyMatrix4(model.matrixWorld).project(cam);
      return [(v.x + 1) / 2 * L.cw + L.cl, (1 - v.y) / 2 * L.ch + L.ct];   /* #scene 좌표 */
    }
    function draw() {
      pivot.position.set(L.ox + cur.x, L.oy - cur.y, 0);
      rim.position.set(L.ox - .25 * L.mw, L.oy + .3 * L.mw, 1.1 * L.mw);
      pivot.rotation.set(-cur.rx * DEG, cur.ry * DEG, -cur.rz * DEG);
      pivot.scale.setScalar(cur.s);
      sc.updateMatrixWorld();
      renderer.render(sc, cam);
      /* 화면이 카메라를 등지면(뒷면·옆면) DOM 화면을 감춘다 */
      nrm.set(0, 0, 1).transformDirection(model.matrixWorld);
      cpos.copy(cam.position).sub(v.set(0, CY, SZ).applyMatrix4(model.matrixWorld)).normalize();
      var facing = nrm.dot(cpos), back = facing < .08;
      if (back !== bk) { bk = back; face.style.visibility = back ? 'hidden' : ''; scene.classList.toggle('m3-back', back); }
      if (!back) {
        var e = .0004, x0 = -SW / 2 - e, x1 = SW / 2 + e, ya = CY + SH / 2 + e, yb = CY - SH / 2 - e;
        var q = [proj(x0, ya, SZ), proj(x1, ya, SZ), proj(x1, yb, SZ), proj(x0, yb, SZ)];
        for (var i = 0; i < 4; i++) { q[i][0] -= L.f.x; q[i][1] -= L.f.y; }
        var m = quadMatrix(L.f.w, L.f.h, q[0], q[1], q[2], q[3]);
        if (m) face.style.transform = m;
      }
      if (tap) {
        var c = proj(-MW / 2, CY + MH / 2, 0);
        tap.style.translate = (c[0] - L.b.x).toFixed(1) + 'px ' + (c[1] - L.b.y).toFixed(1) + 'px';
      }
      if (glare) glare.style.transform = 'translateX(' + clamp(wrap(cur.ry) * -1.4 + inp.mx * inp.on * 10, -60, 60).toFixed(1) + '%)';
    }

    var running = false, vis = true;
    /* 성능(2026-12-04): 프레임 루프를 W.frame에 맞춘다. 읽기 단계에서 scrollY·Tools 위치를 읽어 자세를 계산하고,
       그리기(WebGL + .face matrix3d·탭·반사 스타일 쓰기)는 같은 프레임 쓰기 단계로 미룬다. 다른 파일의 쓰기 뒤에 읽어 강제 레이아웃이 나지 않게 */
    function wake() { if (ready && !running) { running = true; last = 0; W.frame.read(frame); } }
    api.wake = wake;
    function frame(now) {
      if (!vis || document.hidden || html.classList.contains('in-world') || !L.ok) { running = false; return; }
      var dt = last ? Math.min(.1, (now - last) / 1000) : 1 / 60; last = now;
      hov += (hovT - hov) * (1 - Math.pow(.85, dt * 60));
      var t = target(), moved = Math.abs(hovT - hov) > .002;
      var kk = reduce ? 1 : 1 - Math.pow(inp.zoom > .001 ? .7 : .86, dt * 60);
      for (var n in cur) {
        var d = t[n] - cur[n];
        if (Math.abs(d) > (n === 's' ? 1e-4 : .004)) { cur[n] += d * kk; moved = true; } else cur[n] = t[n];
      }
      if (moved || dirty) { dirty = false; W.frame.write(draw); W.frame.read(frame); } else running = false;
    }

    window.addEventListener('scroll', wake, { passive: true });
    var rT = 0;
    function relayout() { clearTimeout(rT); rT = setTimeout(function () { measure(); wake(); }, 60); }
    window.addEventListener('resize', relayout);
    if ('ResizeObserver' in window) { var ro = new ResizeObserver(relayout); ro.observe(scene); ro.observe(bezel); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    window.addEventListener('load', relayout);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; if (vis) wake(); }, { rootMargin: '200px 0px' }).observe(scene);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { dirty = true; wake(); } });
    /* 세계에서 나오거나 넓은/좁은 화면이 바뀌면(장면이 다른 칸으로 옮겨진다) 다시 잰다 */
    var wasDuo = html.classList.contains('duo-on'), wasIn = html.classList.contains('in-world');
    new MutationObserver(function () {
      var d = html.classList.contains('duo-on'), w = html.classList.contains('in-world');
      if (d !== wasDuo || w !== wasIn) { wasDuo = d; wasIn = w; relayout(); dirty = true; wake(); }
    }).observe(html, { attributes: true, attributeFilter: ['class'] });
  }
})();
