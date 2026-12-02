/* 히어로 셰이더 바탕 (V33 1.6). WebGL1 사각형 하나 + 프래그먼트 셰이더 하나, 라이브러리 없음.
   종이색 위에 아주 옅은 유체 빛 두 덩이(주황·코발트)가 fbm 노이즈로 흐르고, 커서 자리에 따뜻한 빛이 따라오며, 필름 그레인이 깔린다.
   스크롤(W.heroP)에 따라 빛이 내려가고 끝에서 잉크색으로 어두워져 다음 검은 무대로 이어진다.
   글자 쪽(왼쪽 절반)은 효과를 반으로 깎아 대비를 지킨다. 해상도 0.5배, DPR 상한 1.5, 화면 밖·탭 숨김이면 멈춘다.
   WebGL 없음·모션 줄이기·저사양 터치 기기면 아무것도 하지 않는다(CSS 바탕 + 그레인 그대로). */
'use strict';
(function () {
  var cv = document.getElementById('heroGL'), stage = document.getElementById('stage');
  if (!cv || !stage || W.reduce) return;
  var touch = matchMedia('(hover:none),(pointer:coarse)').matches;
  if (touch && (navigator.hardwareConcurrency || 8) <= 4) return;

  function start() {
    var gl = null;
    try { gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'low-power' }); } catch (e) {}
    if (!gl) return;
    var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var FS = [
      'precision mediump float;',
      'uniform vec2 R;uniform float T;uniform vec2 M;uniform float P;uniform float L;',
      'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
      'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}',
      'void main(){',
      ' vec2 uv=gl_FragCoord.xy/R;vec2 q=uv;q.x*=R.x/R.y;',
      ' float t=T*.05;',
      ' vec2 w=vec2(fbm(q*1.6+t),fbm(q*1.6-t+3.1));',
      ' vec2 mm=M;mm.x*=R.x/R.y;',
      ' vec2 c1=mix(vec2(.62*R.x/R.y,.62-P*.5),mm+vec2(.12,.06),.45)+.14*vec2(sin(t*2.),cos(t*1.7));',   /* 주황 한 점: 커서를 느리게 따라온다 */
      ' vec2 c2=mix(vec2(.95*R.x/R.y,.28-P*.4),mm+vec2(-.22,-.18),.3)+.16*vec2(cos(t*1.3),sin(t*2.2));',   /* 코발트 한 점: 더 느리게, 반대쪽 */
      ' float b1=smoothstep(.55,0.,length(q+(w-.5)*.35-c1));',
      ' float b2=smoothstep(.6,0.,length(q+(w-.5)*.4-c2));',
      ' vec3 paper=vec3(.933,.925,.906);',
      ' vec3 col=paper;',
      ' float side=L>.5?mix(.55,1.,smoothstep(.4,.62,uv.x)):.7;',
      ' col=mix(col,vec3(1.,.36,.06),.42*b1*side);',
      ' col=mix(col,vec3(.16,.26,.92),.35*b2*side);',
      ' vec2 m=M;m.x*=R.x/R.y;float g=smoothstep(.3*R.x/R.y,0.,length(q-m));',
      ' col=mix(col,vec3(1.,.55,.2),.24*g*side);',
      ' col+=(h(gl_FragCoord.xy+fract(T)*97.)-.5)*.045;',
      ' float dk=smoothstep(.82,1.,P);col=mix(col,vec3(.047,.047,.051),dk*smoothstep(.4,0.,uv.y)*1.2);',
      ' gl_FragColor=vec4(col,1.);',
      '}'
    ].join('\n');
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pr, 'R'), uT = gl.getUniformLocation(pr, 'T'), uM = gl.getUniformLocation(pr, 'M'), uP = gl.getUniformLocation(pr, 'P'), uL = gl.getUniformLocation(pr, 'L');

    var mx = .7, my = .5, tmx = .7, tmy = .5, visible = true, running = false, lost = false;
    function size() {
      var r = cv.getBoundingClientRect(), k = Math.min(1.5, window.devicePixelRatio || 1) * .5;
      cv.width = Math.max(2, Math.round(r.width * k)); cv.height = Math.max(2, Math.round(r.height * k));
      gl.viewport(0, 0, cv.width, cv.height);
    }
    size();
    window.addEventListener('resize', size);
    window.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect();
      tmx = (e.clientX - r.left) / r.width; tmy = 1 - (e.clientY - r.top) / r.height;
    }, { passive: true });
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; cv.classList.remove('on'); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; go(); }).observe(stage);
    document.addEventListener('visibilitychange', go);
    var t0 = performance.now();
    function frame(now) {
      if (!visible || document.hidden || lost) { running = false; return; }
      mx += (tmx - mx) * .025; my += (tmy - my) * .025;   /* 빛이 커서를 느리게 따라온다 */
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, (now - t0) / 1000); gl.uniform2f(uM, mx, my);
      gl.uniform1f(uP, W.heroP || 0); gl.uniform1f(uL, innerWidth >= 768 ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      requestAnimationFrame(frame);
    }
    function go() { if (!running && visible && !document.hidden && !lost) { running = true; requestAnimationFrame(frame); } }
    go();
    requestAnimationFrame(function () { cv.classList.add('on'); });
  }
  if (window.requestIdleCallback) requestIdleCallback(start, { timeout: 1500 }); else setTimeout(start, 600);
})();
