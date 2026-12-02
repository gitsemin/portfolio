/* 01 제비서 · 제비: 디스코드에 말로 쓴 일정 → 구글 캘린더, 밤 브리핑, 바탕화면에 사는 새 위젯 */
'use strict';
(function () {
  var h = W.h;

  /* ================= 진짜 새 그림 =================
     jebiseo 위젯 저장소(widget/app/src)의 bird-art.ts, snack-art.ts, motion.ts를 esbuild로 묶은 것(읽기만 하고 사본을 실음).
     새는 그림 파일이 아니라 이 캔버스 코드로 그려진다. prop-art.ts에서는 간식이 쓰는 도토리 그림(seed)만 옮겼다. */
  var JBART=(()=>{var W=Object.defineProperty,bt=Object.defineProperties,mt=Object.getOwnPropertyDescriptor,ft=Object.getOwnPropertyDescriptors,dt=Object.getOwnPropertyNames,X=Object.getOwnPropertySymbols;var j=Object.prototype.hasOwnProperty,xt=Object.prototype.propertyIsEnumerable;var J=(t,e,n)=>e in t?W(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n,x=(t,e)=>{for(var n in e||(e={}))j.call(e,n)&&J(t,n,e[n]);if(X)for(var n of X(e))xt.call(e,n)&&J(t,n,e[n]);return t},y=(t,e)=>bt(t,ft(e));var yt=(t,e)=>{for(var n in e)W(t,n,{get:e[n],enumerable:!0})},Mt=(t,e,n,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let a of dt(e))!j.call(t,a)&&a!==n&&W(t,a,{get:()=>e[a],enumerable:!(r=mt(e,a))||r.enumerable});return t};var pt=t=>Mt(W({},"__esModule",{value:!0}),t);var Ht={};yt(Ht,{SNACKS:()=>_,birdAnchors:()=>tt,breathSq:()=>ut,drawBirdArt:()=>et,drawSnack:()=>ot,easeIn:()=>it,easeInOut:()=>z,easeOut:()=>G,seg:()=>st,squash:()=>ct,withBirdHead:()=>nt});function m(t){if(typeof t.getTransform!="function"){t.stroke();return}let e=t.getTransform(),n=Math.sqrt(Math.abs(e.a*e.d-e.b*e.c))||1;t.save(),t.setTransform(n,0,0,n,0,0),t.stroke(),t.restore()}var Q=1,vt=.3,$=.2,E=.2,g=1.6,k={line:"#3b322b",body:"#f8f5ef",mouth:"#9c5140",beak:"#f5b273",feet:"#f5b273",blush:"#f08c78"},l={line:{lw:.02,outer:.033},body:{cx:0,cy:-.35,rx:.37,ry:.3,rot:0},head:{cx:0,cy:-.616,rx:.29,ry:.268,rot:0},wing:{cx:.263,cy:-.345,rx:.125,ry:.207,rot:.061},tail:{cx:-.335,cy:-.086,rx:.138,ry:.075,rot:-.59},feet:{cx:.129,cy:-.033,rx:.064,ry:.022,rot:0},eye:{cx:.13,cy:-.685,rx:.036,ry:.036,rot:0},beak:{cx:0,cy:-.66,rx:.035,ry:.028,rot:0},wmark:{cx:0,cy:-.37,rx:.145,ry:.1,rot:0}};function R(t,e,n){return{x:n*t.cx*e.w,y:t.cy*e.h,rx:t.rx*e.w,ry:t.ry*e.h,rot:n*t.rot}}function V(t,e,n){t.save(),t.translate(e.x,e.y),t.rotate(e.rot),n(),t.restore()}function U(t,e){t.beginPath(),t.save(),t.translate(e.x,e.y),t.rotate(e.rot),t.ellipse(0,0,e.rx,e.ry,0,0,Math.PI*2),t.restore()}function Z(t,e,n,r){let a=Math.max(0,r),o=n*e.rx*(1+.06*a),s=e.ry*(1+.1*a);t.beginPath(),t.save(),t.translate(e.x-n*a*e.rx*.25,e.y),t.rotate(e.rot);let u=-s*(1-.32*Math.min(1,a));t.translate(0,u),t.rotate(-n*a*.6),t.translate(0,-u);let i=.1;t.moveTo(-o*i*.6,-s*(1-i*.5)),t.quadraticCurveTo(0,-s,o*i,-s*(1-i*.45)),t.bezierCurveTo(o*1.35,-s*.5,o*1.5,s*.45,o*.5,s*.96),t.quadraticCurveTo(o*.42,s*1.07,o*.3,s*.95),t.bezierCurveTo(o*.18,s*.7,o*.12,-s*.3,-o*i*.6,-s*(1-i*.5)),t.closePath(),t.restore()}function Pt(t,e){return y(x({},t),{cx:t.cx-.1*e,cy:t.cy-.16*e,rot:t.rot-.5*e})}function wt(t,e,n){let r=n*e.rx,a=e.ry;t.beginPath(),t.save(),t.translate(e.x*n,e.y),t.rotate(n*e.rot),t.moveTo(0,-a),t.quadraticCurveTo(r*.9,-a*.2,r,a*.5),t.quadraticCurveTo(r*.35,a*.1,0,a*.2),t.closePath(),t.restore()}function kt(t,e,n,r=0){let a=Math.max(0,Math.min(1,n)),o=Math.max(0,Math.min(1,r)),s=e.ry*(-1.33+1.56*a),u=Math.max(s+e.ry*.7,e.ry*(1.33-.33*a-1.6*o)),i=e.rx*(1+.28*a+.25*o);t.beginPath(),t.save(),t.translate(e.x,e.y),t.rotate(e.rot),t.moveTo(-i,0),t.bezierCurveTo(-i,u,i,u,i,0),t.bezierCurveTo(i,s,-i,s,-i,0),t.closePath(),t.restore()}function O(t,e,n,r,a,o=0){let s=(n.head.cy+n.head.ry*.8)*e.h;t.save(),t.translate(0,o*e.h),t.translate(0,s),t.rotate(r),t.translate(0,-s),a(),t.restore()}function H(t){let e=Math.max(0,Math.min(1,t));return{body:y(x({},l.body),{cy:l.body.cy+.015*e,rx:l.body.rx*(1+.04*e)}),head:y(x({},l.head),{cy:l.head.cy+.16*e,rx:l.head.rx/(1+.16*e),ry:l.head.ry/(1-.5*e)}),wing:y(x({},l.wing),{cy:l.wing.cy+.035*e}),tail:y(x({},l.tail),{cy:l.tail.cy+.02*e}),feet:y(x({},l.feet),{cy:l.feet.cy-.06*Math.max(0,Math.min(1,(e-$)*2.5))}),eye:y(x({},l.eye),{cy:l.eye.cy+.16*e,rx:l.eye.rx/(1+.16*e),ry:l.eye.ry/(1-.5*e)}),beak:y(x({},l.beak),{cy:l.beak.cy+.16*e,rx:l.beak.rx/(1+.16*e),ry:l.beak.ry/(1-.5*e)}),wmark:y(x({},l.wmark),{cy:l.wmark.cy+.03*e})}}function tt(t,e){let n=H(t.loaf),r=H(0),a=t.h/(1-.5*Math.max(0,Math.min(1,t.loaf))),o=t.w/(1+.16*Math.max(0,Math.min(1,t.loaf))),s=(d,p)=>d+(p-d)*vt,u=(n.wing.cy+n.wing.ry*.85)*t.h,i=(r.wing.cy+r.wing.ry*.85)*a,f=n.head.cy*t.h+n.head.rx*t.w*1.5,b=r.head.cy*a+r.head.rx*o*1.5;return{headCy:n.head.cy*t.h,headR:n.head.rx*t.w,eyeR:n.eye.rx*t.w,eyeDx:n.eye.cx*t.w,eyeY:n.eye.cy*t.h,handY:s(u,i),topY:(n.head.cy-n.head.ry)*t.h,holdY:s(f,b),pocketY:(n.body.cy+n.body.ry*.45)*t.h,wingTip:{front:N(n,t,e,t.facing),back:N(n,t,e,t.facing===1?-1:1)},hand:Ct(n,t,e,s(u,i)),beak:{x:n.beak.cx*t.w,y:n.beak.cy*t.h,rx:n.beak.rx*t.w,ry:n.beak.ry*t.h}}}function Ct(t,e,n,r){let a=y(x({},n),{wing:0,wingFront:0,wingBack:0}),o=N(t,e,n,e.facing),s=N(t,e,a,e.facing),u=t.head.rx*e.w,i=e.facing*u*.72;return{x:i+(o.x-s.x)+Q*(s.x-i),y:r+(o.y-s.y)+Q*(s.y-r)}}function N(t,e,n,r){var S,w;let a=R(t.wing,e,r),o=Math.max(0,r===e.facing?(S=n.wingFront)!=null?S:n.wing:(w=n.wingBack)!=null?w:n.wing),s=r*a.rx*(1+.06*o),u=a.ry*(1+.1*o),i=s*.5,f=u*.96,b=-u*(1-.32*Math.min(1,o)),d=-r*o*.6,p=f-b,P=i*Math.cos(d)-p*Math.sin(d),C=i*Math.sin(d)+p*Math.cos(d);i=P,f=C+b;let v=Math.cos(a.rot),M=Math.sin(a.rot),T=i*v-f*M,A=i*M+f*v;return{x:a.x-r*o*a.rx*.25+T,y:a.y+A}}function Tt(t,e,n,r,a,o,s){var d,p,P;let u=n.facing,i=Math.max(0,Math.min(1,(d=e.footUp)!=null?d:0)),f=Math.max(0,Math.min(1,(p=e.feet)!=null?p:0))*.1*n.h,b=Math.max(0,Math.min(1,(P=e.feetBack)!=null?P:0));t.strokeStyle=k.line,t.lineWidth=a*2,t.save(),t.rotate(o),t.translate(-u*b*.14*n.w,f);for(let C of[-1,1]){let v=i>0&&C===-u;if(s==="stand"&&v||s==="raised"&&!v)continue;let M=R(r.feet,n,C),T=v?y(x({},M),{x:M.x*(1-.25*i),y:M.y-i*.1*n.h,rx:M.rx*(1-.25*i),ry:M.ry*(1-.25*i)}):M;U(t,y(x({},T),{rot:T.rot-u*b*.12})),m(t),t.fillStyle=k.feet,t.fill()}t.restore()}function et(t,e,n){var M,T,A,S,w;let r=n.facing,a=H(n.loaf);t.save(),t.lineJoin="round",t.lineCap="round";let o=Math.max(1.3,l.line.lw*n.w),s=Math.max(1.8,l.line.outer*n.w);t.rotate(-e.lean*(1-E));let u=e.tilt+e.lean*(g-E),i=(M=e.headDy)!=null?M:0,f=c=>{var h,I;return c===r?(h=e.wingFront)!=null?h:e.wing:(I=e.wingBack)!=null?I:e.wing},b=Math.max(0,Math.min(1,(T=e.chest)!=null?T:0)),d=(()=>{let c=R(a.body,n,1),h=b*.055*n.h;return y(x({},c),{x:c.x+r*b*.04*n.w,y:c.y-h,ry:c.ry+h,rx:c.rx*(1+.1*b)})})(),p=c=>Tt(t,e,n,a,s,-e.lean*E,c),P=n.loaf>=$,C=((A=e.footUp)!=null?A:0)>0&&!P;P?p():C&&p("raised");let v=[()=>wt(t,R(Pt(a.tail,e.lean*r),n,1),r),()=>Z(t,R(a.wing,n,-1),-1,f(-1)),()=>Z(t,R(a.wing,n,1),1,f(1)),()=>U(t,d),()=>O(t,n,a,u,()=>U(t,R(a.head,n,1)),i)];t.strokeStyle=k.line,t.lineWidth=s*2;for(let c of v)c(),m(t);t.fillStyle=k.body;for(let c of v)c(),t.fill();{let c=R(a.wmark,n,1),h=y(x({},c),{x:c.x+r*b*.04*n.w,y:c.y-b*.045*n.h,rx:c.rx*(1+.2*b)});t.strokeStyle=k.line,t.lineWidth=o,V(t,h,()=>{t.beginPath(),t.moveTo(-h.rx,-h.ry*.35),t.quadraticCurveTo(-h.rx*.62,h.ry,0,-h.ry*.05),t.quadraticCurveTo(h.rx*.62,h.ry,h.rx,-h.ry*.35),m(t)})}P||p(C?"stand":void 0);{let c=Math.max(0,Math.min(1,(S=e.blush)!=null?S:0));if(c>0){t.save(),t.fillStyle=k.blush,t.globalAlpha*=.35*c;let h=a.eye.rx*n.w;for(let I of[-1,1])O(t,n,a,u,()=>{t.beginPath(),t.ellipse(I*a.eye.cx*n.w,a.eye.cy*n.h+1.6*h,1.7*h,1.7*h,0,0,Math.PI*2)},i),t.fill();t.restore()}}t.fillStyle=k.line;for(let c of[-1,1])O(t,n,a,u,()=>{var h;return kt(t,R(a.eye,n,c),e.lid,(h=e.smile)!=null?h:0)},i),t.fill();{let c=R(a.beak,n,1),h=Math.max(0,Math.min(1,(w=e.beak)!=null?w:0))*c.ry*2.6;O(t,n,a,u,()=>V(t,c,()=>{if(t.lineWidth=o,t.strokeStyle=k.line,h<=0){t.beginPath(),t.moveTo(0,-c.ry),t.lineTo(c.rx,0),t.lineTo(0,c.ry),t.lineTo(-c.rx,0),t.closePath(),t.fillStyle=k.beak,t.fill(),m(t);return}let I=1.25,ht=.55,q=c.rx*I,lt=c.ry*I;t.beginPath(),t.moveTo(-q,0),t.lineTo(q,0),t.lineTo(q*.8,h),t.lineTo(-q*.8,h),t.closePath(),t.fillStyle=k.mouth,t.fill(),t.lineWidth=Math.max(.8,o*ht);for(let K of[-1,1]){let L=K===1?h:0;t.beginPath(),t.moveTo(-q,L),t.lineTo(0,L+K*lt),t.lineTo(q,L),t.closePath(),t.fillStyle=k.beak,t.fill(),m(t)}}),i)}t.restore()}function nt(t,e,n,r){var o;let a=H(e.loaf);t.save(),t.rotate(-n.lean*(1-E)),O(t,e,a,n.tilt+n.lean*(g-E),r,(o=n.headDy)!=null?o:0),t.restore()}var Rt="#3b322b";function rt(t){return Math.max(1.1,t)}var F={nut:"#e8c99a",cap:"#9a6b3f",capDark:"#7c5430"};function at(t,e,n,r){t.save(),t.translate(e,n),t.lineJoin="round",t.lineCap="round",t.strokeStyle=Rt;let a=()=>{t.beginPath(),t.moveTo(-r*.78,-r*.05),t.bezierCurveTo(-r*.9,r*.55,-r*.5,r*1.05,0,r*1.05),t.bezierCurveTo(r*.5,r*1.05,r*.9,r*.55,r*.78,-r*.05),t.closePath()};t.lineWidth=rt(r*.22),a(),t.fillStyle=F.nut,t.fill(),m(t);let o=-r*.05,s=r*.62;if((()=>{t.beginPath(),t.moveTo(-r*.85,o),t.quadraticCurveTo(-r*.85,o-s,0,o-s*1.08),t.quadraticCurveTo(r*.85,o-s,r*.85,o),t.quadraticCurveTo(0,o+r*.16,-r*.85,o),t.closePath()})(),t.fillStyle=F.cap,t.fill(),m(t),t.beginPath(),t.moveTo(0,o-s*1.02),t.lineTo(0,o-s*1.35),t.lineWidth=rt(r*.16),m(t),r>=12){t.strokeStyle=F.capDark,t.lineWidth=Math.max(.8,r*.06);for(let i of[-.5,-.15,.2,.55])t.beginPath(),t.moveTo(i*r*.8,o-s*.15),t.lineTo(i*r*.65,o-s*.75),m(t)}t.restore()}var St="#3b322b",D=t=>Math.max(1.3,Math.min(2.2,t*.2));function B(t,e,n){t.save(),t.translate(e,n),t.lineJoin="round",t.lineCap="round",t.strokeStyle=St}var It=(t,e,n,r)=>{B(t,e,n),t.lineWidth=D(r),t.beginPath(),t.moveTo(-.2*r,.4*r),t.quadraticCurveTo(-.6*r,.8*r,-.85*r,1*r),m(t),t.rotate(-.55),t.beginPath(),t.ellipse(0,-.12*r,.52*r,1.12*r,0,0,Math.PI*2),t.fillStyle="#e8c35a",t.fill(),m(t),t.lineWidth=Math.max(1,D(r)*.6);for(let a of[-.45,.02,.5])t.beginPath(),t.moveTo(-.38*r,(a+.2)*r),t.lineTo(0,(a-.1)*r),t.lineTo(.38*r,(a+.2)*r),m(t);t.restore()},At=(t,e,n,r)=>{B(t,e,n),t.lineWidth=D(r),t.beginPath(),t.arc(0,.08*r,.88*r,0,Math.PI*2),t.fillStyle="#5f72b8",t.fill(),m(t);let a=0,o=-.35*r;t.beginPath();for(let s=0;s<10;s++){let u=-Math.PI/2+s*Math.PI/5,i=(s%2===0?.36:.15)*r;t.lineTo(a+Math.cos(u)*i,o+Math.sin(u)*i)}t.closePath(),t.fillStyle="#3d4a7a",t.fill(),t.beginPath(),t.arc(-.42*r,.1*r,.14*r,0,Math.PI*2),t.fillStyle="#b7c3ee",t.fill(),t.restore()},qt=(t,e,n,r)=>{B(t,e,n),t.lineWidth=D(r);let a=-.3*r;t.beginPath(),t.moveTo(-1*r,a),t.arc(0,a,1*r,Math.PI,0,!0),t.closePath(),t.fillStyle="#d9544d",t.fill(),m(t),t.beginPath(),t.moveTo(-.74*r,a),t.arc(0,a,.74*r,Math.PI,0,!0),t.closePath(),t.fillStyle="#fbf1d3",t.fill(),t.beginPath(),t.ellipse(0,a+.28*r,.1*r,.16*r,0,0,Math.PI*2),t.fillStyle="#7c5430",t.fill(),t.restore()},Dt=(t,e,n,r)=>{B(t,e,n),t.rotate(-.45);let a=[[-.5,0,.62],[.5,0,.56]];t.lineWidth=D(r)*2;for(let[o,s,u]of a)t.beginPath(),t.arc(o*r,s*r,u*r,0,Math.PI*2),m(t);t.fillStyle="#e6c590";for(let[o,s,u]of a)t.beginPath(),t.arc(o*r,s*r,u*r,0,Math.PI*2),t.fill();t.fillStyle="#b98e55";for(let[o,s]of[[-.62,-.18],[-.4,.2],[.42,-.2],[.62,.15]])t.beginPath(),t.arc(o*r,s*r,.07*r,0,Math.PI*2),t.fill();t.restore()},Ot=(t,e,n,r)=>{B(t,e,n),t.lineWidth=D(r);let a=.95*r,o=.8*r,s=-.55*r,u=.42*r,i=Math.hypot(o,s),f=Math.atan2(s,o),b=Math.acos((a*a+i*i-u*u)/(2*a*i)),d=f+b,p=f-b+Math.PI*2,P={x:a*Math.cos(d),y:a*Math.sin(d)},C={x:a*Math.cos(f-b),y:a*Math.sin(f-b)},v=Math.atan2(C.y-s,C.x-o),M=Math.atan2(P.y-s,P.x-o),T=S=>{let w=v,c=M;if(S)for(;c>w;)c-=Math.PI*2;else for(;c<w;)c+=Math.PI*2;let h=(w+c)/2;return Math.hypot(o+u*Math.cos(h),s+u*Math.sin(h))},A=T(!0)<T(!1);t.beginPath(),t.arc(0,0,a,d,p),t.arc(o,s,u,v,M,A),t.closePath(),t.fillStyle="#d9a066",t.fill(),m(t),t.fillStyle="#6b4a35";for(let[S,w,c]of[[-.4,-.2,.16],[.05,.4,.15],[-.35,.45,.12]])t.beginPath(),t.ellipse(S*r,w*r,c*r,c*r*.8,.4,0,Math.PI*2),t.fill();t.restore()},_=[{id:"acorn",name:"\uB3C4\uD1A0\uB9AC",art:at,weight:"medium"},{id:"millet",name:"\uC881\uC300 \uC774\uC0AD",art:It,weight:"light"},{id:"blueberry",name:"\uBE14\uB8E8\uBCA0\uB9AC",art:At,weight:"light"},{id:"apple",name:"\uC0AC\uACFC \uC870\uAC01",art:qt,weight:"medium"},{id:"peanut",name:"\uB545\uCF69",art:Dt,weight:"heavy"},{id:"cookie",name:"\uCFE0\uD0A4 \uC870\uAC01",art:Ot,weight:"heavy"}];function Et(t){return _.find(e=>e.id===t)}function ot(t,e,n,r,a){var o;((o=Et(e))!=null?o:_[0]).art(t,n,r,a)}function Y(t){return t<0?0:t>1?1:t}function st(t,e,n){return n>e?Y((t-e)/(n-e)):t>=n?1:0}function z(t){let e=Y(t);return e*e*(3-2*e)}function G(t){let e=Y(t);return 1-(1-e)*(1-e)*(1-e)}function it(t){let e=Y(t);return e*e*e}function ct(t){let n=1-Math.max(-.6,Math.min(.6,t));return{scaleX:1/n,scaleY:n}}function Bt(t,e=2600){let n=t%e/e;return n<.4?G(n/.4):1-z((n-.4)/.6)}var Wt={land:.18,crouch:.12,stretch:.14,breath:.03,hopHeight:.14};function ut(t,e=2900,n=Wt.breath){return-n*Bt(t,e)}return pt(Ht);})();
  var A = JBART;
  var BW = 71, BH = 68;   // draw.ts BIRD_W, BIRD_H

  /* ================= 말 → 일정 (v1 파서 그대로) ================= */
  function parse(text, now) {
    var t = ' ' + text.trim() + ' ', date = null, hour = null, min = 0, hit = false;
    var base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    function cut(re) { t = t.replace(re, ' '); }

    var rel = { '오늘': 0, '내일': 1, '모레': 2, '글피': 3 };
    var m = t.match(/(오늘|내일|모레|글피)/);
    if (m) { date = new Date(base); date.setDate(date.getDate() + rel[m[1]]); cut(m[0]); hit = true; }
    m = t.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/);
    if (m) {
      date = new Date(now.getFullYear(), +m[1] - 1, +m[2]);
      if (date < base) date.setFullYear(date.getFullYear() + 1);
      cut(m[0]); hit = true;
    } else {
      m = t.match(/(다음\s*주|이번\s*주)?\s*([월화수목금토일])요일/);
      if (m) {
        var want = W.DAY.indexOf(m[2]), d = new Date(base), diff = (want - d.getDay() + 7) % 7;
        if (m[1] && /다음/.test(m[1])) diff = (((8 - d.getDay()) % 7) || 7) + (want + 6) % 7;   // 다음 주 월요일부터 센다
        else if (diff === 0 && !m[1]) diff = 7;
        d.setDate(d.getDate() + diff); date = d; cut(m[0]); hit = true;
      } else {
        m = t.match(/\s(\d{1,2})\s*일(?![요정])/);
        if (m) { date = new Date(now.getFullYear(), now.getMonth(), +m[1]); if (date < base) date.setMonth(date.getMonth() + 1); cut(m[0]); hit = true; }
      }
    }
    m = t.match(/(오전|오후|아침|저녁|밤|낮)?\s*(\d{1,2})\s*시\s*(반|(\d{1,2})\s*분)?/) || t.match(/(오전|오후)?\s*(\d{1,2}):(\d{2})/);
    if (m) {
      hour = +m[2]; min = m[3] === '반' ? 30 : +(m[4] || (m[3] && /^\d+$/.test(m[3]) ? m[3] : 0)) || 0;
      var ap = m[1];
      if ((ap === '오후' || ap === '저녁' || ap === '밤' || ap === '낮') && hour < 12) hour += 12;
      if (!ap && hour >= 1 && hour <= 7) hour += 12;          // "3시 회의" = 오후 3시
      if (ap === '오전' && hour === 12) hour = 0;
      cut(m[0]); hit = true;
    }
    var todo = /(할\s*일|해야|까지|마감|제출)/.test(text);
    var title = t.replace(/(에|에는|엔|부터|까지는?)\s/g, ' ')
      .replace(/(일정\s*)?(좀\s*)?(잡아\s*줘|넣어\s*줘|추가해\s*줘|등록해\s*줘|추가|등록|넣어|잡아|해야\s*해|해야\s*돼|할\s*일)/g, ' ')
      .replace(/[.!~?]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!hit) return null;
    if (!date) { date = new Date(base); if (hour != null && hour * 60 + min < now.getHours() * 60 + now.getMinutes()) date.setDate(date.getDate() + 1); }
    return { date: date, hour: hour, min: min, title: title || (todo ? '할 일' : '일정'), todo: todo && hour == null };
  }
  W.parseSchedule = parse;   // 검사용

  /* ================= 대사 (위젯 저장소와 제비-비하인드.md 6장의 실제 문장) ================= */
  var L = {
    mutter: ['그렇구마', '배고프네', '여가 내 자리', '오늘 단어, 아직이라예'],          // chatter.ts 고정 혼잣말, remind-mutter
    ai: ['입체 도안을 묵묵히 빚어가는 솜씨가 참 야무지디예', '반듯한 도안을 묵묵히 매만지는 모양새가 참 보기 좋더라꼬예', '다 함께 모일 시간이니까 자료들 단디 챙겨두이소'],   // AI 혼잣말 로그 원문
    startle: ['깜짝!', '와 그라노!'], flap: ['(푸드덕)', '와예~'],
    watch: ['(꼴깍)', '빨리 던지이소!'], eat: ['아싹아싹~', '맛있다!', '(오독오독)'],
    first: '이거 처음 묵어 보네예!', full: '(킁킁) 배불러서 지금은 안 먹을래예',
    dance: ['둠칫둠칫', '신난데이', '몸이 절로 가네'], danceEnd: ['잘 들었심더', '좋았다 아이가', '한 곡 더 없나'],
    fortune0: '쪽지 물어 오는 중이라예…', fortune1: '오늘 운세 쪽지 물어 왔십니더', diary: '어제 일기 썼십니더'
  };

  /* 운세 쪽지. 칸마다 한 줄씩, 정해진 순서로 뽑는다(위젯의 fortune-slip.ts가 쓰는 네 칸 그대로) */
  var F_ITEMS = ['재물', '애정', '일·공부', '건강'];
  var F_COLOR = { '재물': '#fbeaa8', '애정': '#f9cfd9', '일·공부': '#cfe3f5', '건강': '#d3eac1' };          // fortuneItemColor
  var F_GRADE = [['★★★★★', '대길', '#f2cf55'], ['★★★★☆', '길', '#bfe3a0'], ['★★★☆☆', '소길', '#bfe0f2'], ['★★★☆☆', '평', '#e6dccb']];   // fortuneGradeColor
  var FORTUNE = {
    '재물': ['지갑 열기 전에 세 번 생각하면 푼돈이 굳는 날이라예.', '작은 할인보다 안 사는 쪽이 이득인 날입니더.', '미뤄 둔 정산 하나 끝내면 속이 시원해집니더.'],
    '애정': ['오래된 인연에게 먼저 툭 던진 한마디가 웃음을 가져다줍니더.', '고마운 사람한테 보낸 짧은 문자가 생각보다 크게 닿습니더.', '말 한마디 고르는 데 시간을 쓰면 다 좋게 풀리예.'],
    '일·공부': ['개미의 뚝심으로 밀어붙이면 막힌 곳이 뻥 뚫리니예.', '미뤄 둔 메일 하나를 먼저 치우면 하루가 가벼워집니더.', '오전에 제일 어려운 일부터 손대 보이소.'],
    '건강': ['몸이 움츠러드는 날, 따뜻하게 지내이소.', '오래 앉아 있으면 허리가 뻐근하니 스트레칭을 자주 하이소.', '물 한 잔 하이소. 머리가 맑아집니더.']
  };
  var F_SUM = ['행님, 오늘은 마음이 척척 맞는데 일터에서는 살짝 눈치 볼 일이 생기니 슬기롭게 넘겨 보시데이.', '급한 거 하나, 중요한 거 하나만 챙겨도 충분한 날이라예.', '어제 못 한 일은 어제에 두고, 오늘 할 일부터 보이소.'];
  var F_CAUTION = ['급하게 보낸 메시지는 한 번 더 읽고 보내이소.', '말끝을 흐리면 오해가 생기니 또박또박 말하이소.', '밤늦게 산 물건은 내일 아침에 다시 보이소.'];
  var F_PLACE = ['볕 잘 드는 창가 자리', '조용한 도서관 구석', '늘 가던 카페 안쪽 자리'];
  var F_TIME = ['오후 2시에서 4시 사이', '아침 9시에서 11시 사이', '해 질 녘'];
  var F_TIP = ['너무 앞서가지 말고 오늘 하루는 내 발걸음 속도에 맞추이소.', '하나 끝낼 때마다 물 한 잔 하이소.', '잘한 거 하나는 꼭 적어 두이소.'];

  /* 제비 일기 (swallow-diary.json 발췌, 비하인드 6장 D. 문서 이름은 가렸다) */
  var DIARY = [
    ['2026', '10월 5일', '할 일을 다섯 개나 끝냈데이. 행님 어깨가 한 뼘 넓어 보였심더'],
    ['2026', '10월 28일', '발표 자료 이름이 진짜최종에서 또 바뀌는 꼴이 어찌나 우습던지 콧등이 간질거렸어예. … 내 눈에는 그저 코미디 같았십니더.'],
    ['2026', '11월 10일', '끝낸 일 칸에 이불빨기가 올라 있는 걸 보고 나는 괜히 웃음이 났심더. 큰일들 사이에 이불이 슬쩍 끼어 있는 게 귀엽더라꼬예.'],
    ['2026', '11월 11일', '안 내기로 한 일까지 끝낸 일 칸에 올라와 있는 걸 보고 … 하는 것만큼 접는 것도 일이라는 걸 그 칸이 슬쩍 알려 주는 것 같았어예. … 날개를 한 번 퍼덕이며 속으로 박수를 쳤심더.'],
    ['2026', '11월 13일', '일정 칸 맨 위에 오후 다섯 시 마감이라는 붉은 글씨가 떡하니 앉아 있었거든예. 그런데 행님은 그 앞에서 허둥대기는커녕 … 차분히 열어 두고 계셨네예. 나는 그 모습이 뜻밖에 든든해서 날개를 접고 얌전히 구경했어예.']
  ];

  var SUGG = ['내일 3시 팀 회의', '12월 10일 오후 7시 저녁 약속', '모레 2시 치과'];

  var IC = {
    discord: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="3" width="14" height="10" rx="3" fill="#5865F2"/><circle cx="5.8" cy="8" r="1.2" fill="#fff"/><circle cx="10.2" cy="8" r="1.2" fill="#fff"/></svg>',
    cal: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="12" rx="2" fill="#fff" stroke="#1A73E8"/><rect x="1.5" y="2.5" width="13" height="3.5" rx="1.5" fill="#1A73E8"/><rect x="4" y="8" width="3" height="2.5" fill="#1A73E8"/></svg>',
    pin: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 1.5 14.5 6l-2 .5-3 3 .5 3.5-1 1-3-3-3.5 3.5-.5-.5L5.5 9.5l-3-3 1-1L7 6l3-3z" fill="currentColor"/></svg>',
    at: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 4.5 16.8l-.9-1.6A7.2 7.2 0 1 1 19.2 12v1.2a1.8 1.8 0 0 1-3.6 0V7.5h-1.8v.8A4.5 4.5 0 1 0 15 15.6a3.6 3.6 0 0 0 6-2.4V12a9 9 0 0 0-9-9Zm0 11.7a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4Z" fill="currentColor"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#B5BAC1"/><path d="M12 7v10M7 12h10" stroke="#383A40" stroke-width="2"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5l2.5 8.5L3 20.5Zm2.5-8.5H13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    chev: function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (d < 0 ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6') + '" fill="none" stroke="currentColor" stroke-width="2"/></svg>'; }
  };
  /* 위젯 단추 아이콘 (패널 icons.ts의 선 굵기 결: 18px, 1.6 선) */
  function ico(d) { return '<svg class="ico" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
  var ACT_IC = {
    feed: ico('<path d="M4 8.2C4 5.6 6.2 3.8 9 3.8s5 1.8 5 4.4"/><path d="M3.6 8.2h10.8"/><path d="M4.6 8.2c.3 3.6 2 6 4.4 6s4.1-2.4 4.4-6"/><path d="M9 3.8V2.2"/>'),
    pet: ico('<path d="M6 9.5V4.2a1.2 1.2 0 0 1 2.4 0V8"/><path d="M8.4 7.6V3.4a1.2 1.2 0 0 1 2.4 0V8"/><path d="M10.8 7.8V4.4a1.2 1.2 0 0 1 2.4 0v5.4c0 3-2 5-4.6 5-2 0-3.2-1-4.3-2.6L2.6 9.6a1.1 1.1 0 0 1 1.7-1.4L6 9.6"/>'),
    dance: ico('<path d="M7 13.6V4.4l7-1.6v9"/><circle cx="5.2" cy="13.6" r="1.8"/><circle cx="12.2" cy="11.8" r="1.8"/>'),
    fortune: ico('<path d="M4 2.8h10v12.4l-2-1.2-2 1.2-2-1.2-2 1.2-2-1.2z"/><path d="M6.6 6.4h4.8M6.6 9.2h3.2"/>'),
    diary: ico('<path d="M3.4 3.4c1.8-.9 3.8-.9 5.6.4v11c-1.8-1.3-3.8-1.3-5.6-.4z"/><path d="M14.6 3.4c-1.8-.9-3.8-.9-5.6.4v11c1.8-1.3 3.8-1.3 5.6-.4z"/>')
  };

  /* ================= 새 움직임 (원본 동작 파일의 값 그대로 옮김) ================= */
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function strike(f) { var k = clamp(f); return k < .4 ? Math.sin(k / .4 * Math.PI / 2) : Math.cos((k - .4) / .6 * Math.PI / 2); }   // eat-snack.ts
  function lidCurve(k) { return k < .4 ? A.easeIn(k / .4) : 1 - A.easeOut((k - .4) / .6); }                                       // idle/blink.ts
  var KEYS = ['bob', 'lean', 'lid', 'wing', 'wf', 'wb', 'tilt', 'feet', 'smile', 'headDy', 'beak', 'chest', 'blush', 'sx', 'sy', 'skew'];

  var MOVES = {
    /* reaction/items/poke-startle.ts, 650ms */
    startle: function (ms, p, v, k) {
      var away = v.side, fl = p < .14 ? A.easeOut(p / .14) : 1 - A.easeIn(A.seg(p, .14, .26));
      var up = Math.sin(Math.PI * A.seg(p, .2, .55)), land = Math.sin(Math.PI * A.seg(p, .55, 1)) * .08, s = A.squash(.22 * fl - .1 * up + land);
      return { sx: s.scaleX, sy: s.scaleY, skew: away * .16 * fl, bob: -.06 * up * BH * k, feet: Math.min(1, .3 * up), wing: .5 * up + .2 * fl, lid: fl > .5 ? .9 : 0, tilt: away * .1 * fl,
        mark: { kind: '!', k: A.seg(p, .14, .85) } };
    },
    /* reaction/items/poke-flap.ts, 800ms */
    flap: function (ms, p, v, k) {
      var wing = p < .35 ? 1.6 * A.easeInOut(p / .35) : p < .5 ? 1.6 - 1.5 * A.easeIn(A.seg(p, .35, .5)) : .1 * (1 - A.easeOut(A.seg(p, .5, 1)));
      var lift = Math.sin(Math.PI * A.seg(p, .45, .85)), stretch = A.easeInOut(Math.min(1, p / .35)) * (1 - A.seg(p, .35, .5));
      var s = A.squash(-.08 * stretch + Math.sin(Math.PI * A.seg(p, .85, 1)) * .07);
      return { wing: wing, bob: -.05 * lift * BH * k, feet: Math.min(1, .25 * lift), sx: s.scaleX, sy: s.scaleY, lid: .3 * stretch, headDy: -.015 * stretch };
    },
    /* draw.ts pose() "petted" (#25). 오래 쓰다듬으면 털이 부푼다. 볼터치는 #226 */
    pet: function (ms, p, v) {
      var dx = v.auto ? Math.sin(ms / 260) * 34 : v.dx, lean = Math.max(-1, Math.min(1, dx / 40));
      var settle = A.easeInOut(A.seg(ms, 0, 900)), at = ms > 2400 ? (ms - 2400) % 2600 : -1, fluff = at >= 0 && at < 500 ? Math.sin(Math.PI * at / 500) : 0;
      var s = A.squash(-.05 * settle - .07 * fluff);
      return { sx: s.scaleX, sy: s.scaleY, skew: -lean * .05 * settle, lid: .82 * settle, smile: .55 * settle, tilt: lean * .22 * settle,
        headDy: .03 * settle - .015 * fluff, wing: .08 * settle, blush: settle };
    },
    /* rare/behaviors/show-dance.ts, 박 500~620ms × 5~6 */
    dance: function (ms, p, v, k) {
      var beat = v.beat, beats = v.beats, side = v.side, hopPx = v.hop * k, end = 260 + beat * beats;
      var env = A.easeInOut(A.seg(ms, 0, 260)) * (1 - A.easeInOut(A.seg(ms, end, end + 420)));
      var dancing = Math.max(0, Math.min(ms - 260, beat * beats)), idx = Math.floor(dancing / beat), u = (dancing - idx * beat) / beat;
      var air = Math.sin(Math.PI * Math.min(1, u * 1.7)), hop = -hopPx * air * air * env;
      var dir = (idx % 2 === 0 ? 1 : -1) * side, prev = ((idx - 1) % 2 === 0 ? 1 : -1) * side;
      var sway = (prev + (dir - prev) * A.easeInOut(A.seg(u, 0, .5))) * env;
      var press = Math.max(0, Math.sin(Math.PI * A.seg(u, .55, .95))) * env, sq = A.squash(.045 * press + .012 * env);
      var up = A.easeOut(A.seg(u, 0, .45)) * (1 - A.easeInOut(A.seg(u, .7, 1))), last = (beats - 1) * beat;
      var fin = A.easeInOut(A.seg(dancing, last, last + beat * .4)) * env;
      return { bob: hop, skew: .08 * sway, lean: .02 * sway, tilt: .1 * sway, headDy: .025 * Math.sin(Math.PI * u) * env - .03 * fin, chest: (.25 + .4 * fin) * env,
        smile: .85 * env, wing: 0, wf: ((idx % 2 === 0 ? 1.15 : .2) * up + fin) * env, wb: ((idx % 2 === 0 ? .2 : 1.15) * up + fin) * env, sx: sq.scaleX, sy: sq.scaleY, lid: 0,
        mark: env > .2 ? { kind: 'notes', k: ms / 1000 } : null };
    },
    /* rare/behaviors/eat-snack.ts: 떨어지는 간식을 보고 → 세 번 쪼고(380ms) → 꿀꺽(280ms). 배부르면 고개를 젓는다(550ms) */
    eat: function (ms, p, v) {
      var f = v.facing, t1 = v.fall, t2 = t1 + 160, t3 = t2 + v.eatMs, t4 = t3 + (v.reject ? 550 : 280);
      v.snack.a = 1; v.snack.s = 1;
      if (ms < t1) {
        var q = ms / t1, fallK = A.easeIn(q);
        v.snack.y = v.y0 + (v.y1 - v.y0) * fallK; v.snack.rot = q * 5;
        return { tilt: f * .27 * (1 - q * .5), headDy: -.03 + .07 * fallK, wing: .18 * Math.abs(Math.sin(ms / 70)), smile: .25, lid: 0 };
      }
      v.snack.y = v.y1; v.snack.rot = 0;
      if (ms < t2) return { tilt: f * .12, headDy: .03, smile: .25, lid: 0 };
      if (ms < t3) {
        if (v.reject) return { lean: f * .1, headDy: .04, tilt: -.06, lid: .3, smile: 0 };
        var m = ms - t2, i = Math.min(v.pecks - 1, Math.floor(m / v.peck)), s = strike((m - i * v.peck) / v.peck);
        return { bob: 3.5 * s, lean: f * .22 * s, tilt: -.1 * s, headDy: .045 * s, smile: v.first ? .6 : .3, wing: v.first ? .2 : .06 };
      }
      if (ms < t4) {
        var r = (ms - t3) / (t4 - t3);
        if (v.reject) { v.snack.a = 1 - r; var sh = Math.sin(Math.PI * 3 * r) * (1 - r); return { tilt: sh * .35, headDy: -.02 + .02 * Math.sin(Math.PI * Math.min(1, r * 2)), lid: .3 * r, smile: 0, wing: .15 }; }
        var lift = Math.min(1, r / .3), gulp = Math.sin(Math.PI * Math.min(1, r * 1.6));
        v.snack.y = v.y1 + (v.beakY - v.y1) * A.easeInOut(lift); v.snack.x = v.x1 + (v.beakX - v.x1) * A.easeInOut(lift);
        v.snack.s = r < .3 ? 1 : Math.max(0, 1 - A.easeIn((r - .3) / .7));
        return { headDy: -.03 * gulp, chest: (v.first ? .5 : .3) * gulp, smile: v.first ? .9 : .4, wing: v.first ? .35 * (.5 + .5 * gulp) : .05 };
      }
      v.snack.a = 0;
      return { smile: v.reject ? 0 : .5, wing: .05, blush: v.reject ? 0 : .6 * (1 - p) };
    },
    /* 썸네일의 "짹": 고개를 갸웃하며 부리를 연다 */
    chirp: function (ms, p) { var e = Math.sin(Math.PI * p); return { tilt: .26 * e, headDy: -.02 * e, beak: .5 * Math.max(0, Math.sin(ms / 90)) * e, smile: .3 * e }; }
  };

  /* 새 한 마리. 캔버스 하나에 그린다. o: {k(크기 배율), fx(발 x 비율), facing, size:[w,h] 고정 논리 크기, still(한 장만)} */
  function makeBird(cv, o) {
    o = o || {};
    var g = cv.getContext('2d'), k = o.k || 1.2, bw = BW * k, bh = BH * k, facing = o.facing || -1;
    var act = null, last = null, from = null, blendT = 0, raf = 0, alive = true, vis = true, nextBlink = 0, blinkAt = -1e9, io = null, cw = 0, ch = 0;
    function dims() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      cw = o.size ? o.size[0] : cv.clientWidth; ch = o.size ? o.size[1] : cv.clientHeight;
      var w2 = Math.round(cw * dpr), h2 = Math.round(ch * dpr);
      if (w2 && (cv.width !== w2 || cv.height !== h2)) { cv.width = w2; cv.height = h2; }
      return dpr;
    }
    function foot() { return { x: cw * (o.fx != null ? o.fx : .62), y: ch - 3 }; }
    function base(t) {
      var still = W.reduce || o.still, s = A.squash(still ? 0 : A.breathSq(t, 2900)), P = {};
      KEYS.forEach(function (key) { P[key] = 0; });
      P.sx = s.scaleX; P.sy = s.scaleY; P.wf = P.wb = null;
      if (!still) {
        P.tilt = Math.sin(t / 2600) * .05 + Math.sin(t / 4100) * .03;
        if (t > nextBlink) { blinkAt = t; nextBlink = t + 2200 + Math.random() * 4200; }
        var b = (t - blinkAt) / 240; if (b >= 0 && b < 1) P.lid = lidCurve(b);
      }
      return P;
    }
    function compute(t) {
      var P = base(t), mark = null, snack = null;
      if (act) {
        var ms = t - act.t0, p = act.dur ? ms / act.dur : 0;
        if (act.dur && p >= 1) { var done = act; act = null; startBlend(t); if (done.end) done.end(); }
        else {
          var r = MOVES[act.name](ms, Math.min(1, p), act.v, k);
          for (var key in r) if (key !== 'mark') P[key] = r[key];
          mark = r.mark; snack = act.v.snack || null;
        }
      }
      if (P.wf == null) P.wf = P.wing; if (P.wb == null) P.wb = P.wing;
      if (from) {
        var e = A.easeInOut(clamp((t - blendT) / 220));
        KEYS.forEach(function (key) { P[key] = from[key] + (P[key] - from[key]) * e; });
        if (e >= 1) from = null;
      }
      last = P;
      return { P: P, mark: mark, snack: snack };
    }
    function startBlend(t) { if (last) { from = {}; KEYS.forEach(function (key) { from[key] = last[key]; }); blendT = t; } }
    function draw(t) {
      var dpr = dims(); if (!cw) return;
      var R = compute(t), P = R.P, F = foot();
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cw, ch);
      g.save(); g.translate(F.x, F.y);
      var lift = Math.min(0, P.bob), feet = P.feet || 0;
      if (lift < 0 && !feet) feet = Math.min(1, -lift / (.1 * bh));
      var sink = A.squash(Math.max(0, P.bob) / bh);
      g.translate(0, lift); g.rotate(P.lean);
      if (P.skew) g.transform(1, 0, -P.skew, 1, 0, 0);
      g.scale(P.sx * sink.scaleX, P.sy * sink.scaleY);
      A.drawBirdArt(g, { bob: P.bob, lean: P.lean, lid: P.lid, wing: P.wing, tilt: P.tilt, feet: feet, smile: P.smile, headDy: P.headDy, beak: P.beak, chest: P.chest,
        wingFront: P.wf, wingBack: P.wb, blush: P.blush > .01 ? P.blush : undefined }, { w: bw, h: bh, loaf: 0, facing: facing, action: 'idle', t: t });
      g.restore();
      if (R.snack && R.snack.a > 0 && R.snack.s > 0) {
        var S = R.snack; g.save(); g.globalAlpha = S.a; g.translate(S.x, S.y); g.rotate(S.rot || 0); g.scale(S.s, S.s);
        A.drawSnack(g, S.id, 0, 0, 8.5 * k); g.restore();
      }
      if (R.mark) {
        g.save(); g.textAlign = 'center';
        if (R.mark.kind === '!' && R.mark.k > 0 && R.mark.k < 1) {
          g.globalAlpha = Math.min(1, Math.sin(Math.PI * R.mark.k) * 1.6); g.fillStyle = '#f0a050'; g.strokeStyle = '#3b322b'; g.lineWidth = 2.4;
          g.font = '800 ' + Math.round(20 * k) + 'px Pretendard, sans-serif';
          var ex = F.x + facing * bw * .34, ey = F.y - bh * (1.02 + .08 * A.easeOut(R.mark.k));
          g.strokeText('!', ex, ey); g.fillText('!', ex, ey);
        } else if (R.mark.kind === 'notes') {
          g.font = '700 ' + Math.round(15 * k) + 'px Pretendard, sans-serif'; g.fillStyle = '#a9764f';
          for (var i = 0; i < 3; i++) {
            var ph = (R.mark.k * .7 + i / 3) % 1;
            g.globalAlpha = Math.sin(Math.PI * ph) * .9;
            g.fillText(i % 2 ? '♫' : '♪', F.x + (i - 1) * bw * .5 + Math.sin(ph * 6 + i) * 4, F.y - bh * (.9 + ph * .5));
          }
        }
        g.restore();
      }
    }
    function loop(t) { raf = 0; if (!alive) return; draw(t); if (vis && !o.still) raf = requestAnimationFrame(loop); }
    function wake() { if (!raf && alive && vis) raf = requestAnimationFrame(loop); }
    if (window.IntersectionObserver && !o.still) {
      io = new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; wake(); });
      io.observe(cv);
    }
    wake();
    function play(name, dur, v) {
      var t = performance.now();
      startBlend(t);
      if (act && act.end) { var e = act.end; act = null; e(true); }
      act = { name: name, t0: t, dur: dur, v: v || {}, end: v && v.end };
      wake();
      return act;
    }
    return {
      k: k, foot: function () { dims(); return foot(); }, size: function () { return { w: bw, h: bh }; },
      busy: function () { return !!act; },
      play: play,
      poke: function () { var s = Math.random() < .5; return play(s ? 'startle' : 'flap', s ? 650 : 800, { side: Math.random() < .5 ? -1 : 1 }); },
      draw: function () { draw(performance.now()); },
      stop: function () { if (act) { var t = performance.now(); act.dur = Math.max(1, t - act.t0); } },
      destroy: function () { alive = false; if (raf) cancelAnimationFrame(raf); if (io) io.disconnect(); }
    };
  }

  /* ================= 운세 쪽지 (fortune-slip.ts의 DOM과 CSS를 그대로 다시 엮음) ================= */
  var LUCK_SVG = {
    pin: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.3a4.2 4.2 0 0 0-4.2 4.2C2.8 8.8 7 12.8 7 12.8s4.2-4 4.2-7.3A4.2 4.2 0 0 0 7 1.3z" fill="#f4a6a0" stroke="#3b322b" stroke-width="1.5" stroke-linejoin="round"/><circle cx="7" cy="5.4" r="1.5" fill="#fffaf0" stroke="#3b322b" stroke-width="1.2"/></svg>',
    clock: '<svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.6" fill="#fffaf0" stroke="#3b322b" stroke-width="1.5"/><path d="M7 3.9v3.3l2.1 1.3" fill="none" stroke="#3b322b" stroke-width="1.5" stroke-linecap="round"/></svg>'
  };
  function slip(onClose) {
    var gr = Math.random() < .45 ? F_GRADE[1] : W.pick(F_GRADE);
    var stars = h('span', { class: 'stars' }, gr[0].split('').map(function (c) { return h('span', { class: c === '★' ? 'on' : 'off' }, c); }));
    var root = h('div', { class: 'jebi-slip', role: 'group', 'aria-label': '오늘의 운세 쪽지' }, [
      h('i', { class: 'tape', 'aria-hidden': 'true' }),
      h('div', { class: 'head' }, [h('div', { class: 'seal', 'aria-hidden': 'true' }, '운'), h('h3', {}, '오늘의 운세 쪽지')]),
      onClose ? h('button', { type: 'button', class: 'x', 'aria-label': '쪽지 닫기', onclick: onClose }, '×') : null,
      h('div', { class: 'sep' }),
      h('div', { class: 'scroll' }, [
        h('div', { class: 'grade' }, [h('span', { class: 'lab' }, '총운'), stars, h('span', { class: 'gchip', style: 'background:' + gr[2] }, gr[1])]),
        h('p', { class: 'summary' }, W.pick(F_SUM)),
        h('div', { class: 'items' }, F_ITEMS.map(function (it) {
          return h('div', { class: 'item' }, [h('span', { class: 'tag', style: 'background:' + F_COLOR[it] }, it), h('span', { class: 'txt' }, W.pick(FORTUNE[it]))]);
        })),
        h('div', { class: 'caution' }, [h('b', {}, '조심할 것'), h('span', {}, W.pick(F_CAUTION))]),
        h('div', { class: 'chips luck' }, [
          h('span', { class: 'chip' }, [h('i', { html: LUCK_SVG.pin }), h('span', {}, [h('b', {}, '행운의 장소'), W.pick(F_PLACE)])]),
          h('span', { class: 'chip' }, [h('i', { html: LUCK_SVG.clock }), h('span', {}, [h('b', {}, '행운의 시간대'), W.pick(F_TIME)])])
        ]),
        h('div', { class: 'tip' }, [h('b', {}, '오늘의 한마디'), h('span', {}, W.pick(F_TIP))])
      ])
    ]);
    return root;
  }

  /* 제비 일기장 (diary-book.ts의 양장 일기장 모양) */
  function diaryBook(onClose) {
    var i = DIARY.length - 1, md, yr, entry, no, prev, next;
    function show() {
      var e = DIARY[i]; yr.textContent = e[0]; md.textContent = e[1]; entry.textContent = e[2]; no.textContent = (i + 1) + ' / ' + DIARY.length;
      prev.disabled = i === 0; next.disabled = i === DIARY.length - 1;
    }
    var el = h('div', { class: 'jebi-diary', role: 'group', 'aria-label': '제비 일기' }, h('div', { class: 'cover' }, [
      h('div', { class: 'spine', 'aria-hidden': 'true' }),
      h('div', { class: 'pg' }, [
        h('span', { class: 'ribbon', 'aria-hidden': 'true' }),
        onClose ? h('button', { type: 'button', class: 'x', 'aria-label': '일기장 닫기', onclick: onClose }, '×') : null,
        h('div', { class: 'date' }, [md = h('div', { class: 'md' }), yr = h('div', { class: 'yr' })]),
        h('div', { class: 'sep' }),
        entry = h('div', { class: 'entry' }),
        h('div', { class: 'foot' }, [
          prev = h('button', { type: 'button', class: 'nav', onclick: function () { i--; show(); } }, '← 앞'),
          no = h('span', { class: 'no' }),
          next = h('button', { type: 'button', class: 'nav', onclick: function () { i++; show(); } }, '뒤 →')
        ])
      ]),
      h('div', { class: 'edge', 'aria-hidden': 'true' })
    ]));
    show();
    return el;
  }

  /* ================= 바탕화면 위젯 (features/panel/css.ts의 새 패널 토큰) =================
     o: {todos(), dday(), onToggle(e), stack:bool(쪽지를 아래로 펼침)} */
  function makeWidget(T, o) {
    o = o || {};
    var cv, say, pop = null, popKind = '', bird, sayT = 0, fed = [], seen = {}, lastSnack = '';
    var head = h('div', { class: 'hd' }, [h('div', { class: 'hd-t' }, [h('span', { class: 'hd-n' }, '오늘'), h('span', { class: 'hd-m' }, W.fmtDate(new Date()))])]);
    var todoBox = h('ul', { class: 'jb-w-todo' }), ddBox = h('ul', { class: 'jb-w-dd' });
    var acts = h('div', { class: 'jb-acts', role: 'toolbar', 'aria-label': '제비와 놀기' }, [
      ['feed', '밥 주기', function () { feed(); }], ['pet', '쓰다듬기', function () { pet(); }], ['dance', '같이 춤', function () { dance(); }],
      ['fortune', '운세', function () { toggle('fortune'); }], ['diary', '일기', function () { toggle('diary'); }]
    ].map(function (a) { return h('button', { type: 'button', class: 'jb-act jb-act-' + a[0], onclick: a[2], html: ACT_IC[a[0]] + '<span>' + a[1] + '</span>' }); }));
    var perch = h('div', { class: 'jb-perch' }, [
      cv = h('canvas', { class: 'jb-bird', role: 'img', 'aria-label': '제비. 누르면 반응하고, 누른 채 문지르면 쓰다듬어집니다', tabindex: 0 }),
      say = h('div', { class: 'jb-say', 'aria-live': 'polite' })
    ]);
    var card = h('div', { class: 'jebi-pn' }, [head,
      h('div', { class: 'ro' }, [h('div', { class: 'rhw' }, [h('span', { class: 'sl' }, '할 일')]), todoBox]),
      h('div', { class: 'ro' }, [h('div', { class: 'rhw' }, [h('span', { class: 'sl' }, '디데이')]), ddBox]),
      acts]);
    var el = h('div', { class: 'jb-widget' + (o.stack ? ' stack' : ''), 'data-mobile-order': '3' }, [perch, card]);

    function render() {
      if (!o.todos) return;
      todoBox.innerHTML = ''; ddBox.innerHTML = '';
      var td = o.todos();
      if (!td.length) todoBox.appendChild(h('li', { class: 'empty' }, '오늘 할 일은 다 했십니더'));
      td.forEach(function (e, j) {
        var id = 'jbt' + (o.uid || '') + j + Math.round(e.date / 1e5);
        todoBox.appendChild(h('li', { class: e.done ? 'done' : '' }, [
          h('input', { type: 'checkbox', id: id, checked: e.done || false, onchange: function () { e.done = this.checked; if (o.onToggle) o.onToggle(e); render(); if (e.done) speak(W.pick(['잘했십니더!', '하나 끝냈네예'])); } }),
          h('label', { for: id }, e.title)
        ]));
      });
      var dd = o.dday();
      if (!dd.length) ddBox.appendChild(h('li', { class: 'empty' }, '다가오는 마감이 없심더'));
      dd.forEach(function (x) { ddBox.appendChild(h('li', {}, [h('b', { class: 'dd' }, 'D-' + x.n), h('span', {}, x.e.title)])); });
    }

    var kindOf = function (s, ai) { return ai ? 'ai' : /^\s*\([^()]{1,24}\)\s*$/.test(s) ? 'sfx' : 'pill'; };   // mutter-draw.ts #224
    function speak(s, ai, ms) {
      say.className = 'jb-say ' + kindOf(s, ai); say.textContent = s;
      void say.offsetWidth; say.classList.add('on');
      clearTimeout(sayT); sayT = T.t(function () { say.classList.remove('on'); }, ms || (ai ? 4200 : 2800));
    }
    function maybe(lines, chance) { if (Math.random() < (chance == null ? .5 : chance)) speak(W.pick(lines)); }

    function feed() {
      var now = Date.now();
      fed = fed.filter(function (t) { return now - t < 45000; });
      var ids = A.SNACKS.map(function (s) { return s.id; }).filter(function (id) { return id !== lastSnack; }), id = W.pick(ids);
      lastSnack = id;
      var full = fed.length >= 4, first = !full && !seen[id];
      if (!full) { fed.push(now); seen[id] = 1; }
      var F = bird.foot(), f = -1, x1 = F.x + f * 20 * bird.k, y1 = F.y - 8 * bird.k;
      var v = { facing: f, fall: 560, y0: -12, y1: y1, x1: x1, beakX: F.x, beakY: F.y - BH * bird.k * .66, reject: full, first: first,
        pecks: full ? 0 : first ? 4 : 3, peck: first ? 470 : 380, snack: { id: id, x: x1, y: -12, s: 1, a: 1, rot: 0 } };
      v.eatMs = full ? 500 : v.pecks * v.peck;
      bird.play('eat', v.fall + 160 + v.eatMs + (full ? 550 : 280) + 520, v);
      speak(W.pick(L.watch));
      T.t(function () { speak(full ? L.full : first ? L.first : W.pick(L.eat), false, full ? 3200 : 2400); W.sound.chirp(); }, v.fall + 220);
      if (o.onAct) o.onAct('feed');
    }
    function pet() { bird.play('pet', 2600, { auto: true }); if (o.onAct) o.onAct('pet'); }
    function dance() {
      var v = { beat: 500 + Math.random() * 120, beats: 6, side: Math.random() < .5 ? -1 : 1, hop: 6 + Math.random() * 3 };
      v.end = function (cut) { if (!cut) maybe(L.danceEnd, .8); };
      bird.play('dance', 260 + v.beat * v.beats + 420, v);
      speak(W.pick(L.dance));
      for (var i = 0; i < v.beats; i++) T.t(function () { W.sound.chirp(); }, 260 + i * v.beat);
      if (o.onAct) o.onAct('dance');
    }
    function close() {
      if (!pop) return;
      pop.remove(); pop = null; popKind = '';
      [].forEach.call(acts.children, function (b) { b.classList.remove('on'); b.removeAttribute('aria-pressed'); });
      el.classList.remove('open');
    }
    function toggle(kind) {
      var was = popKind; close();
      if (was === kind) return;
      var btn = acts.querySelector('.jb-act-' + kind);
      btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true');
      el.classList.add('open');
      if (kind === 'fortune') {
        speak(L.fortune0); bird.play('flap', 800, {});
        T.t(function () {
          if (popKind !== 'fortune') return;
          pop.appendChild(slip(close)); pop.classList.remove('wait');
          speak(L.fortune1);
          if (el.classList.contains('stack')) pop.scrollIntoView({ block: 'nearest', behavior: W.reduce ? 'auto' : 'smooth' });
        }, W.reduce ? 0 : 650);
        pop = h('div', { class: 'jb-pop wait' });
      } else {
        pop = h('div', { class: 'jb-pop' }, diaryBook(close));
        speak(L.diary);
        if (el.classList.contains('stack')) T.t(function () { pop && pop.scrollIntoView({ block: 'nearest', behavior: W.reduce ? 'auto' : 'smooth' }); }, 60);
      }
      popKind = kind;
      el.appendChild(pop);
      if (o.onAct) o.onAct(kind);
    }

    /* 새 직접 만지기: 톡 누르면 반응(poke-*), 누른 채 문지르면 쓰다듬기(petted). input.ts처럼 5px 넘게 움직이면 문지르기로 본다 */
    var down = null;
    cv.addEventListener('pointerdown', function (e) {
      down = { x: e.clientX, moved: false, id: e.pointerId };
      try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    });
    cv.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - down.x;
      if (!down.moved && Math.abs(dx) > 5) { down.moved = true; down.a = bird.play('pet', 0, { dx: 0 }); }
      if (down.a) down.a.v.dx = Math.max(-40, Math.min(40, dx));
    });
    function up() {
      if (!down) return;
      if (down.moved) bird.stop();
      else { bird.poke(); var r = Math.random(); if (r < .5) speak(W.pick(r < .25 ? L.startle : L.flap)); }
      down = null;
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bird.poke(); } });

    T.t(function () { bird = makeBird(cv, { k: o.k || 1.25, fx: .7 }); }, 0);
    var idle = T.i(function () {
      if (!bird || bird.busy() || pop || document.hidden) return;
      if (Math.random() < .5) { var ai = Math.random() < .35; speak(W.pick(ai ? L.ai : L.mutter), ai); }
    }, 9000);
    render();
    return {
      el: el, render: render, speak: speak, toggle: toggle, feed: feed, close: close,
      bird: function () { return bird; },
      destroy: function () { clearInterval(idle); if (bird) bird.destroy(); }
    };
  }

  /* ================= 케이스 스터디 시각화 (DESIGN 2.6) =================
     넓은 화면용(vz-wide)과 좁은 화면용 세로 배치(vz-tall)를 같이 넣고 CSS로 하나만 보인다. */
  function node(x, y, w, label, sub, hh) {
    hh = hh || 56;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1"/>' +
      '<text class="vz-t" x="' + (x + 12) + '" y="' + (y + hh / 2 - 5) + '">' + label + '</text>' +
      '<text class="vz-s" x="' + (x + 12) + '" y="' + (y + hh / 2 + 14) + '">' + sub + '</text>';
  }
  function viz(cls, label, wide, wideBox, tall, tallBox) {
    return '<div class="viz ' + cls + '" role="img" aria-label="' + label + '">' +
      '<svg class="vz-wide" aria-hidden="true" viewBox="' + wideBox + '" width="100%">' + wide + '</svg>' +
      '<svg class="vz-tall" aria-hidden="true" viewBox="' + tallBox + '" width="100%">' + tall + '</svg></div>';
  }
  var LN = ' fill="none" stroke="var(--ink)" stroke-width="1"';
  var VIZ_FLOW = viz('jb-viz-flow', '디스코드 메시지가 Cloudflare Workers를 거쳐 구글 캘린더에 들어가고, 캘린더에서 밤 브리핑과 바탕화면 위젯으로 이어지는 흐름',
    '<path id="jb-flow-path" d="M150 112 H214 M364 112 H428 M578 112 H600 V48 H612"' + LN + ' data-draw/>' +
    '<path d="M600 112 V180 H612"' + LN + ' data-draw/>' +
    '<path d="M206 108 l8 4 -8 4 M420 108 l8 4 -8 4 M604 44 l8 4 -8 4 M604 176 l8 4 -8 4"' + LN + '/>' +
    node(0, 84, 150, 'DISCORD', '말로 쓴 메시지') + node(214, 84, 150, 'WORKERS', '날짜·시간 읽기') +
    node(428, 84, 150, 'GOOGLE CALENDAR', '일정 / 할 일') + node(612, 20, 148, 'NIGHT BRIEF', '밤마다 다음 날') +
    node(612, 152, 148, 'DESKTOP WIDGET', '할 일 · 마감 · 쪽지') +
    '<circle r="4" fill="var(--signal)" data-orbit data-orbit-path="jb-flow-path" cx="150" cy="112"/>', '0 0 760 236',
    '<path id="jb-flow-path-m" d="M170 48 V74 M170 122 V148 M170 196 V212 H80 V228"' + LN + ' data-draw/>' +
    '<path d="M170 212 H260 V228"' + LN + ' data-draw/>' +
    '<path d="M166 66 l4 8 4 -8 M166 140 l4 8 4 -8 M76 220 l4 8 4 -8 M256 220 l4 8 4 -8"' + LN + '/>' +
    node(70, 0, 200, 'DISCORD', '말로 쓴 메시지', 48) + node(70, 74, 200, 'WORKERS', '날짜·시간 읽기', 48) +
    node(70, 148, 200, 'GOOGLE CALENDAR', '일정 / 할 일', 48) + node(0, 228, 160, 'NIGHT BRIEF', '밤마다 다음 날', 48) +
    node(180, 228, 160, 'DESKTOP WIDGET', '할 일 · 마감 · 쪽지', 48) +
    '<circle r="4" fill="var(--signal)" data-orbit data-orbit-path="jb-flow-path-m" cx="170" cy="48"/>', '0 0 340 277');
  var VIZ_ALERT = viz('jb-viz-alert', '디스코드 연결이 끊기면 제비서가 구글 캘린더에 경고 일정을 만드는 구조',
    node(0, 46, 170, 'DISCORD', '연결 끊김') +
    '<path d="M170 74 H300"' + LN + ' stroke-dasharray="4 5"/>' +
    '<path d="M228 66 l16 16 M244 66 l-16 16" stroke="var(--signal)" stroke-width="2"/>' +
    node(300, 46, 160, 'BOT', '제비서가 끊김 감지') +
    '<path d="M460 74 H560"' + LN + ' data-draw/><path d="M552 70 l8 4 -8 4"' + LN + '/>' +
    '<rect x="560" y="30" width="200" height="88" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1"/>' +
    '<rect x="572" y="62" width="176" height="40" fill="none" stroke="var(--signal)" stroke-width="1"/>' +
    '<rect x="572" y="62" width="3" height="40" fill="var(--signal)"/>' +
    '<text class="vz-t" x="572" y="52">GOOGLE CALENDAR</text><text class="vz-s" x="584" y="87">경고 일정 생성</text>', '0 0 760 150',
    node(70, 0, 200, 'DISCORD', '연결 끊김', 48) +
    '<path d="M170 48 V96"' + LN + ' stroke-dasharray="4 5"/>' +
    '<path d="M162 64 l16 16 M178 64 l-16 16" stroke="var(--signal)" stroke-width="2"/>' +
    node(70, 96, 200, 'BOT', '제비서가 끊김 감지', 48) +
    '<path d="M170 144 V170"' + LN + ' data-draw/><path d="M166 162 l4 8 4 -8"' + LN + '/>' +
    '<rect x="40" y="170" width="260" height="96" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1"/>' +
    '<rect x="52" y="206" width="236" height="44" fill="none" stroke="var(--signal)" stroke-width="1"/>' +
    '<rect x="52" y="206" width="3" height="44" fill="var(--signal)"/>' +
    '<text class="vz-t" x="52" y="194">GOOGLE CALENDAR</text><text class="vz-s" x="64" y="233">경고 일정 생성</text>', '0 0 340 267');
  var VIZ_TESTS = (function () {
    var s = '', n = 235, cols = 20, c = 12, g = 5;
    for (var k = 0; k < n; k++) s += '<rect data-fill x="' + (k % cols) * (c + g) + '" y="' + (Math.floor(k / cols) * (c + g) + 26) + '" width="' + c + '" height="' + c + '" fill="var(--ink)"/>';
    var head = '<text class="vz-t" x="0" y="12">TEST FILES · 235 · ALL PASSING</text>';
    return viz('jb-viz-tests', '테스트 파일 235개에 들어 있는 자동 테스트 2,486개가 모두 통과하고, 단독 저장소 커밋은 4,291개',
      head + s +
      '<line x1="380" y1="0" x2="380" y2="232" stroke="var(--line)" stroke-width="1"/>' +
      '<text class="vz-t" x="412" y="12">AUTOMATED TESTS</text>' +
      '<text class="vz-n" x="412" y="88" data-count="2486">2,486</text>' +
      '<line x1="412" y1="118" x2="760" y2="118" stroke="var(--line)" stroke-width="1"/>' +
      '<text class="vz-t" x="412" y="146">COMMITS · SOLO REPO</text>' +
      '<text class="vz-n" x="412" y="222" data-count="4291">4,291</text>', '0 0 760 232',
      head + s + '<text class="vz-t" x="0" y="258">2,486 TESTS · 4,291 COMMITS</text>', '0 0 340 264');
  })();

  /* 살아 있는 조각들: 아래 자리표시를 jebi.js가 찾아 채운다(케이스는 site-cases.js가 HTML로 그리므로) */
  var VIZ_SLIP = '<figure class="jb-specimen jb-spec-slip">' +
    '<div class="jb-spec-stage" data-jb-live="slip"><p class="jb-spec-ph">운세 쪽지</p></div>' +
    '<figcaption class="mono"><span>FIG. 01.1 운세 쪽지 · fortune-slip.ts의 CSS 그대로</span><span>눌러서 다시 뽑기</span></figcaption></figure>';

  var REP = [
    ['밥 주기', '간식 여섯 가지 중 하나를 던지면 떨어지는 걸 보다가 세 번 쪼고 삼킨다. 처음 먹는 간식에는 따로 반응하고, 배부르면 고개를 젓는다.', '"아싹아싹~" "이거 처음 묵어 보네예!"'],
    ['쓰다듬기', '머리를 누른 채 문지르면 눈을 감고 그쪽으로 고개를 기울인다. 오래 쓰다듬으면 털이 부푼다.', '볼터치는 8안 중에서 골랐다'],
    ['같이 춤', '스피커로 나가는 소리에서 박자를 잡아 몸을 흔든다. 신이 나면 날개를 번갈아 들고, 노래가 끝나면 고개 숙여 인사한다.', '"둠칫둠칫" "잘 들었심더"'],
    ['운세 · 일기', '하루 한 번 운세 쪽지를 물어 온다. 매일 아침 6시에는 AI가 어제 하루를 돌아보는 일기를 쓴다.', '"어제 일기 썼십니더"'],
    ['습관 · 공부', '정한 시각에 습관을 묻고, 다 채우면 날아올라 만세를 한다. 뽀모도로와 영어 단어 쪽지, 냥교수와 같이 공부하는 모드가 있다.', '"오늘 거 다 했심더!"'],
    ['계절 · 날씨', '크리스마스에는 산타 모자, 추석에는 송편, 비가 오면 우산, 첫눈 오는 날에는 눈송이를 물려다 놓친다.', '"눈 오네예"'],
    ['혼잣말', '앞에 띄운 창을 보고 AI가 한마디 할지 말지 정한다. 전체화면이거나 집중 중일 때는 참는다.', '"입체 도안을 묵묵히 빚어가는 솜씨가 참 야무지디예"']
  ];
  var VIZ_WIDGET = '<div class="jb-specimen jb-spec-widget">' +
    '<div class="jb-spec-stage dark" data-jb-live="widget"><p class="jb-spec-ph">바탕화면 위젯</p></div>' +
    '<p class="jb-spec-cap mono"><span>FIG. 01.2 위젯 저장소의 bird-art.ts · motion.ts를 그대로 실어 그린 새</span><span>단추를 누르거나 새를 문질러 보세요</span></p></div>';
  var REP_HTML = '<dl class="jb-rep">' + REP.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '<small>' + r[2] + '</small></dd></div>'; }).join('') + '</dl>';

  var VIZ_VOICE = '<div class="jb-voice">' +
    '<figure class="jb-vc"><figcaption class="mono">AI 혼잣말 · 위젯 로그 원문</figcaption>' +
    '<p class="jb-bub">입체 도안을 묵묵히 빚어가는 솜씨가 참 야무지디예</p>' +
        '<p class="jb-bub bad">한참 동안 도구 창을 붙잡고 코드를 짜고 계시네예 행님아파트 다 지어간다이거지예~<small>말끝이 늘어지다 잘린 답. 이 뒤로 잘린 답은 앞쪽의 온전한 문장만 건진다</small></p></figure>' +
    '<figure class="jb-vc"><figcaption class="mono">제비 일기 · 11월 27일과 28일</figcaption>' +
    '<blockquote>한글 창에 <span class="jb-redact" title="가림">문서 이름</span> 파일이 최종v2에서 최종v4로 넘어가는 걸 나는 책상 모서리에서 하나하나 봤어예. 최종이라 해 놓고 또 최종이 붙는 게 웃기면서도 안쓰러웠네예.</blockquote>' +
    '<blockquote>(다음 날) …최종v7이라고 붙어 있는 걸 보고 나는 속으로 웃음이 났어예.</blockquote></figure>' +
    '<figure class="jb-vc owner"><figcaption class="mono">만든 사람의 반응 · 2026.10.29</figcaption>' +
    '<blockquote>하아아 넘 귀여워 ㅠㅠㅠㅠㅠ 이런 깜짝이벤트 자주해줘 내가 컨펌도 안한거라 첨봤는데 넘 놀랐구 넘 귀여워서 힐링함 이벤트받은기분</blockquote>' +
    '<p class="jb-vc-n">이 말이 요청 #179가 되어 빼빼로데이, 동지 팥죽, 무지개 같은 깜짝 이벤트가 생겼습니다.</p></figure>' +
    '</div>';

  /* ================= 썸네일: 6초 루프 (.home.is-active에서만 돈다) =================
     마지막 장면 = 들어갔을 때 첫 화면(보낸 "금요일까지 과제 제출", 할 일 블록, 밤 브리핑 카드). */
  var HOME =
    '<div class="home jebi">' +
      '<div class="jh-area">' +
        '<div class="jh-win jh-dc"><div class="jh-bar"><i></i>제비서 · Discord</div>' +
          '<div class="jh-dc-body"><div class="jh-log">' +
            '<div class="jh-msg"><span class="jh-av me">나</span><p>10분뒤에 리마인드로 물마시라고 알려줘</p></div>' +
            '<div class="jh-msg"><img class="jh-av" src="assets/jebi.png" alt=""><p>알겠심더 행님! 10분 뒤에 물 마시라고 딱 챙겨드리겠심더.</p></div>' +
            '<div class="jh-msg"><span class="jh-av me">나</span><p>야 이거 (블프) 태그 붙여서 내 캘린더에 <span class="jh-redact">쇼핑몰</span> 세 곳 넣어주라</p></div>' +
            '<div class="jh-msg"><img class="jh-av" src="assets/jebi.png" alt=""><p>일부만 됐심더. 안 된 건 아래 영수증에 까닭이 있심더</p></div>' +
            '<div class="jh-msg jh-a1"><span class="jh-av me">나</span><p>금요일까지 과제 제출</p></div>' +
            '<div class="jh-msg jh-a2"><img class="jh-av" src="assets/jebi.png" alt=""><div class="jh-embed"><b>할 일에 넣었십니더</b><span>과제 제출 · 금요일까지</span></div></div>' +
            '<div class="jh-msg jh-a3"><img class="jh-av" src="assets/jebi.png" alt=""><div class="jh-embed brief"><b>내일 브리핑</b><span>오전 10:30 스터디 모임</span><span>할 일 · 디생 과제 제출</span></div></div>' +
          '</div>' +
          '<div class="jh-input"><span class="jh-ph">@제비서에게 메시지 보내기</span><span class="jh-type">금요일까지 과제 제출</span></div>' +
        '</div></div>' +
        '<div class="jh-win jh-cal"><div class="jh-bar light"><i></i>Google Calendar</div>' +
          '<div class="jh-cal-body"><div class="jh-days"><span>일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span>토</span></div>' +
            '<div class="jh-grid"></div>' +
            '<span class="jh-ev" style="left:42.86%;top:42%;height:13%"></span>' +
            '<span class="jh-ev" style="left:57.14%;top:28%;height:13%"></span>' +
            '<span class="jh-ev" style="left:71.43%;top:70%;height:13%"></span>' +
            '<span class="jh-new"><b>과제 제출</b></span>' +
          '</div></div>' +
        '<div class="jh-widget"><canvas class="jh-bird" data-jb-live="thumb" width="180" height="140" aria-hidden="true"></canvas>' +
          '<span class="jh-say">내일 3시 팀 회의 있어요 짹</span>' +
          '<div class="jh-pn"><b>오늘</b><p><i></i>레퍼런스 정리</p><p class="d"><em>D-1</em>디생 과제 제출</p><div class="jh-acts"><i></i><i></i><i></i><i></i><i></i></div></div></div>' +
      '</div>' +
      '<div class="jh-task"><span class="jh-ti"></span><span class="jh-ti"></span><span class="clock"></span></div>' +
      '<span class="home-strip">01 · 제비서 · CLICK TO ENTER</span>' +
    '</div>';

  /* ================= 살아 있는 조각 채우기 (썸네일 새, 케이스의 쪽지와 위젯) ================= */
  function hydrate(el) {
    el.setAttribute('data-on', '');
    var kind = el.getAttribute('data-jb-live');
    if (kind === 'thumb') {
      var draw = function () { makeBird(el, { k: 1.45, fx: .5, still: true, size: [180, 140] }).draw(); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw); else draw();
      return;
    }
    el.innerHTML = '';
    if (kind === 'slip') {
      var put = function () {
        var s = slip(null); s.setAttribute('tabindex', '0'); s.setAttribute('role', 'button'); s.setAttribute('aria-label', '운세 쪽지. 누르면 다시 뽑습니다');
        s.addEventListener('click', put);
        s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); put(); el.firstChild.focus(); } });
        el.innerHTML = ''; el.appendChild(s);
      };
      put();
    } else if (kind === 'widget') {
      var T = W.timers(), sample = [{ title: '레퍼런스 정리', date: new Date() }, { title: '포트폴리오 사이트 점검', date: new Date(), done: true }];
      var wg = makeWidget(T, { uid: 'c', k: 1.3, stack: el.clientWidth < 700,
        todos: function () { return sample; }, dday: function () { return [{ n: 1, e: { title: '디생 과제 제출' } }, { n: 2, e: { title: '과제 제출' } }]; } });
      el.appendChild(wg.el);
    }
  }
  function scan() { [].forEach.call(document.querySelectorAll('[data-jb-live]:not([data-on])'), hydrate); }
  /* 썸네일 루프는 화면에 보이는 슬라이드에서만 돈다(.is-active). 무대가 따로 붙여 주면 그것도 같이 받는다 */
  var homeIO = window.IntersectionObserver ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle('is-active', e.intersectionRatio > .3); });
  }, { threshold: [0, .3, .6, 1] }) : null;
  function watchHomes() {
    [].forEach.call(document.querySelectorAll('.slide .home.jebi:not([data-io])'), function (el) {
      el.setAttribute('data-io', ''); if (homeIO) homeIO.observe(el); else el.classList.add('is-active');
    });
  }
  function boot() {
    scan(); watchHomes();
    if (window.MutationObserver) new MutationObserver(function () { scan(); watchHomes(); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  /* ================= 세계 ================= */
  W.worlds.jebi = {
    no: '01',
    title: '제비서 · 제비',
    line: '디스코드에 말로 쓰면 캘린더에 들어가고, 바탕화면에는 밥 먹고 춤추는 새 위젯이 삽니다.',
    status: 'LIVE · DISCORD + WINDOWS · DAILY SINCE 2026.09',
    live: true,
    name: '제비서 <small>개인 비서 봇 + 바탕화면 새 위젯</small>',
    home: HOME,
    case: {
      headline: '말로 넣은 일정은 캘린더로 가고, 바탕화면에는 같이 사는 새가 있습니다',
      meta: [
        ['ROLE', '기획 · 디자인 · 개발 단독'],
        ['PERIOD', '매일 사용 2026.09–'],
        ['STACK', 'TypeScript · Cloudflare Workers · Google Calendar · Discord · Vitest'],
        ['STATUS', 'LIVE']
      ],
      what: '디스코드에 말로 쓰면 구글 캘린더에 일정이 들어가고, 밤마다 다음 날 브리핑이 오는 개인 비서 봇입니다. Windows 바탕화면에는 제비가 앉아서 할 일과 마감을 보여 주고, 밥을 먹고 춤을 추고 운세 쪽지를 물어 옵니다.',
      chapters: [
        { id: 'what', label: '무엇을 하나', crit: ['BUILD'],
          body: '<p>디스코드에서 제비서에게 "내일 3시 팀 회의"처럼 말로 쓰면 구글 캘린더에 일정이나 할 일로 들어갑니다. 밤마다 다음 날 일정을 정리한 브리핑이 오고, 바탕화면 구석의 제비 위젯은 오늘 할 일과 다가오는 마감을 보여 줍니다.</p>' +
            '<p>아래 쪽지는 위젯이 하루 한 번 물어 오는 운세 쪽지입니다. 캡처를 붙이는 대신 위젯 저장소의 쪽지 코드(fortune-slip.ts)에서 CSS를 그대로 가져와 다시 엮었습니다. 처음에는 덕담에 가까웠는데 "저건 운세가 아니라 그냥 덕담"이라는 말에 재물·애정·일·건강 칸이 생겼고, 가독성만 보완해 달라는 말에 총운 별과 등급 알약이 붙었습니다.</p>',
          viz: VIZ_SLIP },
        { id: 'widget', label: '같이 사는 위젯', crit: ['BUILD', 'VALIDATE'],
          body: '<p>위젯은 할 일 목록으로 시작했지만 매일 같이 지내면서 원하는 걸 하나씩 붙였습니다. 지금은 밥을 먹고, 쓰다듬으면 눈을 감고, 스피커에서 노래가 나오면 박자에 맞춰 춤을 춥니다. 대기 동작 11가지, 가끔 하는 동작 29가지, 반응 37가지, 걸치는 소품 34가지가 있습니다.</p>' +
            '<p>새는 그림 파일이 아니라 캔버스 코드로 그려집니다. 처음에는 타원 몇 개였고, 디자인과 모션 요청만 46번 넣어 가며 고쳤습니다. 볼터치는 8안, 혼잣말 말풍선은 5안을 놓고 골랐습니다. 아래 새는 그 그림 코드와 움직임 값을 사이트로 그대로 옮겨 온 것이라 실제 위젯과 똑같이 움직입니다.</p>' + REP_HTML,
          viz: VIZ_WIDGET },
        { id: 'voice', label: '말투', crit: ['AI-NATIVE'],
          body: '<p>초기 말풍선은 "~하다" 투였습니다. "경상도투로 통일하자"고 정한 뒤로 위젯과 봇이 같은 사투리로 말합니다. 앞에 띄운 창을 보고 AI가 혼잣말을 짓고, 매일 아침에는 어제 하루를 돌아보는 일기를 씁니다.</p>' +
            '<p>AI가 지은 말이라 사고도 났습니다. 말끝이 늘어지다 글자 수 상한에서 잘린 답이 그대로 말풍선에 나간 적이 있어서, 지금은 잘린 답에서 앞쪽의 온전한 문장만 건져 내보냅니다.</p>',
          viz: VIZ_VOICE },
        { id: 'move', label: '옮길 때의 판단', crit: ['BUILD'],
          body: '<p>처음에는 슬랙에서 돌던 봇이었습니다. 디스코드로 옮길 때 기능을 하나씩 다시 만들기 전에 운영 입구 전체를 자동 테스트로 먼저 묶었습니다.</p><p>지금 동작을 테스트가 붙잡고 있는 상태에서 입구만 바꿨기 때문에, 매일 쓰는 도구를 멈추지 않고 옮길 수 있었습니다.</p>',
          viz: VIZ_FLOW },
        { id: 'alert', label: '끊겼을 때', crit: ['PUBLISH'],
          body: '<p>비서가 조용하면 일이 없는 건지 고장 난 건지 알 수 없습니다. 그래서 디스코드 연결이 끊기면 제비서가 구글 캘린더에 경고 일정을 직접 만들게 했습니다. 알림 채널이 죽어도 매일 보는 캘린더에서 알 수 있습니다.</p>',
          viz: VIZ_ALERT },
        { id: 'numbers', label: '숫자', crit: ['VALIDATE'],
          body: '<p>2026년 9월부터 매일 이걸로 일정을 관리합니다. 단독 저장소 커밋은 4,291개이고, 235개 파일에 있는 자동 테스트 2,486개가 모두 통과하는 상태를 유지합니다.</p>',
          viz: VIZ_TESTS },
        { id: 'ai', label: 'AI와 일한 방식', crit: ['AI-NATIVE'],
          body: '<p>설계 문서와 인수인계 문서를 먼저 쓰고, Claude Code 세션이 그 문서를 읽고 이어서 작업합니다. 디자인 요청도 같은 요청 표에 번호를 붙여 넣고, 시안을 여러 장 받아 고른 뒤 반영합니다.</p><p>큰 변경은 리더 세션과 담당 세션으로 나누어 git worktree로 갈라 동시에 진행하고, 테스트와 실제 화면 스크린샷으로 확인한 뒤 합칩니다.</p>' }
      ],
      metrics: [
        { value: 4291, label: '단독 저장소 커밋' },
        { value: 2486, label: '자동 테스트 통과 (235개 파일)' },
        { text: '2026.09–', label: '매일 사용' }
      ],
      bpv: {
        build: ['TypeScript로 혼자 설계·개발', '자동 테스트 2,486개(235개 파일), 커밋 4,291개', '새 그림과 움직임을 캔버스 코드로 직접 다듬음'],
        publish: ['Cloudflare Workers', '바탕화면 위젯은 Windows에서 상주', '디스코드가 끊기면 캘린더에 경고 일정'],
        validate: ['2026년 9월부터 매일 직접 사용'],
        ai: ['슬랙에서 디스코드로 옮길 때 운영 입구 전체를 테스트로 묶음', 'AI가 짓는 혼잣말과 일기, 잘린 답은 온전한 문장만 건짐', '리더 세션과 담당 세션을 worktree로 나눠 개발']
      },
      note: '이 체험판은 브라우저 안에서만 돌아갑니다. 진짜 제비서는 디스코드와 구글 캘린더에 붙어 있고, 위젯은 Windows 바탕화면에 삽니다.'
    },

    mount: function (root) {
      var T = W.timers(), now = new Date(), events = [], latest = null, onAdd = [], coach = null, offs = [];
      var d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      function day(n) { var d = new Date(d0); d.setDate(d.getDate() + n); return d; }
      function add(e) { events.push(e); return e; }
      add({ date: day(0), hour: 14, min: 0, title: '디자인 크리틱' });
      add({ date: day(0), hour: null, title: '레퍼런스 정리', todo: true });
      add({ date: day(1), hour: 10, min: 30, title: '스터디 모임' });
      add({ date: day(1), hour: null, title: '디생 과제 제출', todo: true });
      add({ date: day(3), hour: null, title: '포트폴리오 사이트 점검', todo: true });
      add({ date: day(2), hour: 19, min: 0, title: '저녁 약속' });
      var first = parse('금요일까지 과제 제출', now); first.mine = true; add(first);   // 썸네일 루프가 끝난 장면과 같은 상태로 연다

      /* ---------- 데스크톱 ---------- */
      var d = W.desk(root, {
        os: 'win',
        wallpaper: 'radial-gradient(120% 90% at 85% 100%,#4A5460 0%,#2B3138 55%,#1F2428 100%)',
        task: [{ id: 'discord', label: 'Discord', icon: IC.discord }, { id: 'cal', label: 'Calendar', icon: IC.cal }]
      });
      d.el.classList.add('jb-desk');

      /* ---------- 창 1: 디스코드 DM ---------- */
      var log, input, typingRow;
      var dc = h('div', { class: 'jb-dc' }, [
        h('div', { class: 'jb-dc-head' }, [
          h('span', { class: 'jb-at', html: IC.at }), h('b', {}, '제비서'), h('span', { class: 'jb-app' }, 'APP'),
          h('span', { class: 'jb-dc-sub' }, '개인 비서 · DM')
        ]),
        h('div', { class: 'jb-pinbar' }, [
          h('span', { class: 'jb-pin-ic', html: IC.pin }),
          h('span', { class: 'jb-pin-t' }, '실제로 주고받은 말도 남겨 뒀어요. 이름과 가게는 가렸습니다'),
          h('button', { type: 'button', class: 'chipbtn jb-hist', onclick: function () { log.scrollTo({ top: 0, behavior: W.reduce ? 'auto' : 'smooth' }); } }, '실제 대화 보기 ↑'),
          h('button', { type: 'button', class: 'chipbtn jb-brief', onclick: function () { briefing(); } }, '밤 브리핑 미리 받기')
        ]),
        log = h('div', { class: 'jb-log', role: 'log', 'aria-live': 'polite' }),
        h('div', { class: 'jb-sugg' }, [h('span', { class: 'jb-sugg-l' }, '예시')].concat(SUGG.map(function (s) {
          return h('button', { type: 'button', class: 'chipbtn jb-chip', onclick: function () { send(s); } }, s);
        }))),
        h('form', { class: 'jb-in', onsubmit: function (e) { e.preventDefault(); send(input.value); } }, [
          h('span', { class: 'jb-plus', html: IC.plus }),
          input = h('input', { placeholder: '@제비서에게 메시지 보내기', 'aria-label': '제비서에게 메시지 보내기', autocomplete: 'off', enterkeyhint: 'send' }),
          h('button', { type: 'submit', class: 'jb-send', 'aria-label': '보내기', html: IC.send })
        ]),
        typingRow = h('div', { class: 'jb-typing', 'aria-hidden': 'true' })
      ]);
      W.win(d, { id: 'discord', title: '제비서 · Discord', icon: IC.discord, theme: 'dark', x: '3%', y: '5%', w: '46%', h: '82%', cls: 'jb-discord', body: dc });

      /* ---------- 창 2: 구글 캘린더 주간 보기 ---------- */
      var weekStart = new Date(d0); weekStart.setDate(d0.getDate() - d0.getDay());
      var monthLbl, headRow, allRow, cols, scroller;
      var HOUR0 = 7, HOUR1 = 24, ROW = 40;
      var gc = h('div', { class: 'jb-gc' }, [
        h('div', { class: 'gc-tool' }, [
          h('button', { type: 'button', class: 'gc-today', onclick: function () { setWeek(d0); } }, '오늘'),
          h('button', { type: 'button', class: 'gc-arw', 'aria-label': '이전 주', html: IC.chev(-1), onclick: function () { shiftWeek(-1); } }),
          h('button', { type: 'button', class: 'gc-arw', 'aria-label': '다음 주', html: IC.chev(1), onclick: function () { shiftWeek(1); } }),
          monthLbl = h('span', { class: 'gc-month' }),
          h('span', { class: 'gc-view' }, '주')
        ]),
        headRow = h('div', { class: 'gc-head' }),
        allRow = h('div', { class: 'gc-all' }),
        scroller = h('div', { class: 'gc-scroll' }, [
          h('div', { class: 'gc-body', style: 'height:' + (HOUR1 - HOUR0) * ROW + 'px' }, [
            h('div', { class: 'gc-times' }, range(HOUR0 + 1, HOUR1).map(function (hr) {
              return h('span', { style: 'top:' + (hr - HOUR0) * ROW + 'px' }, (hr < 12 ? '오전 ' : '오후 ') + (hr % 12 || 12) + '시');
            })),
            cols = h('div', { class: 'gc-cols' })
          ])
        ])
      ]);
      W.win(d, { id: 'cal', title: 'Google Calendar', icon: IC.cal, theme: 'light', x: '51%', y: '5%', w: '46%', h: '54%', cls: 'jb-cal', body: gc });

      function range(a, b) { var r = []; for (var i = a; i < b; i++) r.push(i); return r; }
      /* 넓으면 일~토 주간 보기, 좁으면(모바일) 구글 캘린더 앱처럼 3일 보기 */
      var nDays = 7;
      function viewDays() { return d.el.classList.contains('compact') ? 3 : 7; }
      function shiftWeek(dir) { weekStart.setDate(weekStart.getDate() + dir * nDays); renderCal(); }
      function setWeek(dt) {
        nDays = viewDays();
        weekStart = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() - (nDays === 7 ? dt.getDay() : 0));
        renderCal();
      }
      function inWeek(e) { var diff = Math.round((e.date - weekStart) / 864e5); return diff >= 0 && diff < nDays ? diff : -1; }
      function scrollToHour(hr, smooth) { scroller.scrollTo({ top: Math.max(0, (hr - HOUR0) * ROW - 12), behavior: smooth && !W.reduce ? 'smooth' : 'auto' }); }

      function renderCal() {
        gc.style.setProperty('--gc-n', nDays);
        var end = new Date(weekStart); end.setDate(end.getDate() + nDays - 1);
        monthLbl.textContent = weekStart.getFullYear() + '년 ' + (weekStart.getMonth() + 1) + '월' +
          (end.getMonth() !== weekStart.getMonth() ? ' – ' + (end.getMonth() + 1) + '월' : '');
        headRow.innerHTML = ''; allRow.innerHTML = ''; cols.innerHTML = '';
        headRow.appendChild(h('span', { class: 'gc-gmt' }, 'GMT+09'));
        allRow.appendChild(h('span', { class: 'gc-all-l' }, '할 일'));
        var colEls = [], allEls = [];
        for (var i = 0; i < nDays; i++) {
          var dt = new Date(weekStart); dt.setDate(dt.getDate() + i);
          var isToday = W.sameDay(dt, now);
          headRow.appendChild(h('div', { class: 'gc-day' + (isToday ? ' today' : '') }, [h('small', {}, W.DAY[dt.getDay()]), h('b', {}, String(dt.getDate()))]));
          allEls.push(allRow.appendChild(h('div', { class: 'gc-all-c' })));
          colEls.push(cols.appendChild(h('div', { class: 'gc-col' + (isToday ? ' today' : '') })));
        }
        events.forEach(function (e) {
          var i = inWeek(e); if (i < 0) return;
          var isNew = e === latest && e.fresh;
          if (e.todo) {
            allEls[i].appendChild(h('div', { class: 'gc-task' + (e.done ? ' done' : '') + (isNew ? ' is-new' : '') + (e === latest ? ' is-latest' : ''), title: e.title }, [h('i'), e.title]));
          } else {
            var top = Math.max(0, (e.hour + e.min / 60 - HOUR0) * ROW);
            colEls[i].appendChild(h('div', { class: 'gc-ev' + (isNew ? ' is-new' : '') + (e === latest ? ' is-latest' : ''), style: 'top:' + top + 'px;height:' + (ROW - 2) + 'px' }, [
              h('b', {}, e.title), h('span', {}, W.fmtTime(e.hour, e.min))
            ]));
          }
          e.fresh = false;
        });
        var ti = inWeek({ date: d0 }), mins = now.getHours() * 60 + now.getMinutes();
        if (ti >= 0 && now.getHours() >= HOUR0) colEls[ti].appendChild(h('div', { class: 'gc-now', style: 'top:' + (mins / 60 - HOUR0) * ROW + 'px' }));
      }

      /* ---------- 바탕화면 위젯 + 제비 ---------- */
      function todosToday() {
        return events.filter(function (e) { return e.todo && (W.sameDay(e.date, d0) || (e.date < d0 && !e.done)); });
      }
      function ddays() {
        return events.filter(function (e) { return e.todo && !e.done && e.date > d0; })
          .sort(function (a, b) { return a.date - b.date; }).slice(0, 2)
          .map(function (e) { return { n: Math.round((e.date - d0) / 864e5), e: e }; });
      }
      var acted = [];
      var wg = makeWidget(T, { uid: 'w', todos: todosToday, dday: ddays, onToggle: function () { renderCal(); },
        onAct: function (k) { acted.slice().forEach(function (f) { f(k); }); } });
      d.area.appendChild(wg.el);
      offs.push(function () { wg.destroy(); });
      var onResize = function () {
        d.el.classList.toggle('jb-narrow', d.el.clientWidth < 1100);
        wg.el.classList.toggle('stack', d.el.classList.contains('compact'));
        if (viewDays() !== nDays) setWeek(d0);
      };

      /* ---------- 디스코드 메시지 ---------- */
      function stamp() { var t = new Date(); return '오늘 ' + W.fmtTime(t.getHours(), t.getMinutes()); }
      var lastWho = null;
      function msg(who, content, when) {
        var me = who === 'me', grouped = lastWho === who;
        lastWho = who;
        var m = h('div', { class: 'jb-m' + (grouped ? ' grouped' : '') }, [
          grouped ? null : (me ? h('span', { class: 'jb-av me', 'aria-hidden': 'true' }, '나') : h('img', { class: 'jb-av', src: 'assets/jebi.png', alt: '' })),
          h('div', { class: 'jb-m-c' }, [
            grouped ? null : h('div', { class: 'jb-m-h' }, [h('b', {}, me ? '나' : '제비서'), me ? null : h('span', { class: 'jb-app' }, 'APP'), h('time', {}, when || stamp())]),
            content
          ])
        ]);
        log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
      }
      function divider(s) { lastWho = null; log.appendChild(h('div', { class: 'jb-div', role: 'separator' }, h('span', {}, s))); }
      function note(s) { lastWho = null; log.appendChild(h('p', { class: 'jb-note' }, [h('b', {}, '버그 기록'), s])); }
      function text(s) { return h('p', { class: 'jb-m-t' }, s); }
      function embed(color, title, rows, foot) {
        return h('div', { class: 'jb-embed', style: 'border-left-color:' + color }, [
          h('b', { class: 'jb-e-t' }, title),
          rows.length ? h('div', { class: 'jb-e-rows' }, rows.map(function (r) { return h('div', { class: 'jb-e-row' }, [h('span', {}, r[0]), h('p', {}, r[1])]); })) : null,
          foot ? h('small', { class: 'jb-e-f' }, foot) : null
        ]);
      }
      function typing(on) { typingRow.innerHTML = on ? '<i></i><i></i><i></i><span><b>제비서</b> 님이 입력하고 있어요</span>' : ''; }
      function briefEmbed() {
        var tm = day(1);
        var list = events.filter(function (e) { return W.sameDay(e.date, tm); })
          .sort(function (a, b) { return (a.hour == null ? -1 : a.hour * 60 + a.min) - (b.hour == null ? -1 : b.hour * 60 + b.min); });
        return embed('#5865F2', '내일 브리핑 · ' + W.fmtDate(tm),
          list.length ? list.map(function (e) { return [e.todo ? '할 일' : W.fmtTime(e.hour, e.min), e.title]; }) : [['', '내일은 비어 있심더.']],
          '매일 밤 이 시간에 오는 브리핑');
      }
      function addedEmbed(p) {
        return embed('#1A73E8', p.todo ? '할 일에 넣었십니더' : '캘린더에 넣었십니더', [
          ['제목', p.title], [p.todo ? '마감' : '날짜', W.fmtDate(p.date) + (p.todo ? '까지' : ' ' + W.fmtTime(p.hour, p.min))]
        ], '틀렸으면 "취소"라고 보내 주이소');
      }
      function briefing() { reply(function () { msg('bot', text('행님, 내일 브리핑 왔심더. 눌러 보이소')); log.lastChild.querySelector('.jb-m-c').appendChild(briefEmbed()); log.scrollTop = log.scrollHeight; }); }
      function reply(fn) { typing(true); T.t(function () { typing(false); fn(); }, 700); }

      function send(raw) {
        var s = (raw || '').trim(); if (!s) return;
        input.value = ''; msg('me', text(s)); W.sound.pop();
        if (/브리핑|내일\s*일정\s*(알려|뭐|보여)|뭐\s*있/.test(s)) return briefing();
        reply(function () {
          if (/운세|쪽지/.test(s)) { msg('bot', text('바탕화면 위젯에 오늘 운세 쪽지 펼쳐 놨심더.')); wg.toggle('fortune'); return; }
          if (/(취소|지워|삭제)/.test(s)) {
            var mine = events.filter(function (e) { return e.mine; }).pop();
            if (!mine) { msg('bot', text('지울 일정이 없심더. 방금 넣은 일정만 지울 수 있어예.')); return; }
            events = events.filter(function (e) { return e !== mine; }); renderCal(); wg.render();
            msg('bot', embed('#949BA4', '일정을 지웠십니더', [['제목', mine.title]])); return;
          }
          var p = parse(s, new Date());
          if (!p) {
            msg('bot', text('언제인지 못 알아들었심더. "내일 3시", "금요일까지", "12월 10일 저녁 7시"처럼 날짜나 시간을 같이 써 주이소.'));
            return;
          }
          p.mine = true; p.fresh = true; latest = p; add(p);
          setWeek(p.date); wg.render();
          if (!p.todo) scrollToHour(Math.max(HOUR0, p.hour - 1), true);
          msg('bot', addedEmbed(p));
          W.sound.ding();
          onAdd.slice().forEach(function (f) { f(p); });
        });
      }

      /* ---------- 시작 상태: 실제로 주고받은 말(가린 것) + 썸네일이 끝난 장면 ---------- */
      divider('2026년 9월 11일 · 슬랙 시절');
      msg('me', text('10분뒤에 리마인드로 물마시라고 알려줘'), '2026. 9. 11.');
      msg('bot', text('알겠심더 행님! 10분 뒤에 물 마시라고 딱 챙겨드리겠심더. 건강 생각해서 보리차 텀블러 한 잔 하이소!'), '2026. 9. 11.');
      note('"10분 뒤"라고 했는데 1시 10분으로 예약했다.');
      divider('2026년 10월 6일');
      msg('bot', h('div', { class: 'jb-embed jb-pick', style: 'border-left-color:#5865F2' }, [h('b', { class: 'jb-e-t' }, '빼기'), h('p', { class: 'jb-m-t' }, '뺄 항목을 고르이소'), h('span', { class: 'jb-select', 'aria-hidden': 'true' }, '항목 고르기')]), '2026. 10. 6. 오후 10:00');
      divider('2026년 10월 25일');
      msg('me', h('p', { class: 'jb-m-t' }, ['야 이거 (블프) 태그 붙여서 내 캘린더에 ', h('span', { class: 'jb-redact', title: '가림' }, '쇼핑몰'), ' 세 곳 넣어주라']), '2026. 10. 25.');
      msg('bot', text('일부만 됐심더. 안 된 건 아래 영수증에 까닭이 있심더'), '2026. 10. 25.');
      log.lastChild.querySelector('.jb-m-c').appendChild(text('말보다 영수증을 믿어 주이소'));
      divider('오늘');
      msg('me', text('금요일까지 과제 제출'));
      msg('bot', addedEmbed(first));
      log.lastChild.querySelector('.jb-m-c').appendChild(text('행님, 내일 브리핑 왔심더. 눌러 보이소'));
      log.lastChild.querySelector('.jb-m-c').appendChild(briefEmbed());
      setWeek(d0); wg.render();
      scrollToHour(9);
      T.t(function () { log.scrollTop = log.scrollHeight; }, 0);

      /* 튜토리얼 (DESIGN 4.1) */
      function waitAdd(next) { var f = function () { T.t(next, 60); }; onAdd.push(f); return function () { onAdd.splice(onAdd.indexOf(f), 1); }; }
      function waitAct(kind) {
        return function (next) { var f = function (k) { if (k === kind) T.t(next, kind === 'feed' ? 2600 : 900); }; acted.push(f); return function () { acted.splice(acted.indexOf(f), 1); }; };
      }
      T.t(function () {
        coach = W.coach(root, [
          { target: '[data-win=discord] .jb-chip', text: '예시 문장을 눌러 제비서에게 보내 보세요', placement: 'top', until: waitAdd },
          { target: '[data-win=cal] .is-latest', text: '방금 말한 일정이 캘린더에 들어갔어요. 직접 써서 보내도 됩니다', placement: 'left',
            until: function (next) { var id = T.t(next, 2600), off = waitAdd(next); return function () { clearTimeout(id); off(); }; } },
          { target: '.jb-widget .jb-act-feed', text: '바탕화면 구석에는 제비가 삽니다. 간식을 줘 보세요', placement: 'top', until: waitAct('feed') },
          { target: '.jb-widget .jb-act-fortune', text: '하루 한 번 물어 오는 운세 쪽지도 열어 보세요. 새를 누르거나 문질러도 반응합니다', placement: 'top', until: waitAct('fortune') }
        ], { key: 'jebi', intro: '체험판 · 말로 쓴 일정이 캘린더에 들어가고, 바탕화면의 제비가 반응하는 과정을 따라가 봅니다', done: '이제 자유롭게 일정을 넣고 제비와 놀아 보세요' });
      }, 600);

      onResize(); window.addEventListener('resize', onResize); offs.push(function () { window.removeEventListener('resize', onResize); });

      return function () {
        T.clear();
        if (coach && coach.stop) coach.stop();
        offs.forEach(function (f) { f(); });
        if (d.destroy) d.destroy();
        onAdd = []; acted = [];
      };
    }
  };
  W.order.push('jebi');
})();
