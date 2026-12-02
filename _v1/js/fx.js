/* 공용: DOM 도우미, 효과음, 날짜. 세계(worlds)들이 같이 쓴다. */
'use strict';
var W = window.W = { worlds: {}, order: [] };

W.h = function (tag, attrs, kids) {
  var e = document.createElement(tag);
  for (var k in (attrs || {})) {
    var v = attrs[k];
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  [].concat(kids || []).forEach(function (c) {
    if (c == null || c === false) return;
    e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  });
  return e;
};

W.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
W.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
W.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

/* 세계가 꺼질 때 같이 지울 타이머 */
W.timers = function () {
  var ids = [];
  return {
    t: function (fn, ms) { var id = setTimeout(fn, ms); ids.push(id); return id; },
    i: function (fn, ms) { var id = setInterval(fn, ms); ids.push(id); return id; },
    clear: function () { ids.forEach(function (id) { clearTimeout(id); clearInterval(id); }); ids = []; }
  };
};

/* ---------- 효과음 (합성음, 파일 없음) ---------- */
W.sound = (function () {
  var ctx = null, on = true;
  try { on = localStorage.getItem('semin.sound') !== 'off'; } catch (e) {}
  function ac() {
    if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, when, slide) {
    if (!on) return; var c = ac(); if (!c) return;
    var t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  return {
    get on() { return on; },
    toggle: function () { on = !on; try { localStorage.setItem('semin.sound', on ? 'on' : 'off'); } catch (e) {} return on; },
    blip: function () { tone(880, .08, 'triangle', .08); },
    pop: function () { tone(520, .09, 'sine', .1, 0, 980); },
    swoosh: function () { tone(300, .35, 'sine', .06, 0, 1400); },
    back: function () { tone(1200, .3, 'sine', .06, 0, 320); },
    ding: function () { tone(1046, .25, 'sine', .1); tone(1568, .4, 'sine', .08, .12); },
    bark: function () { tone(420, .12, 'sawtooth', .1, 0, 260); tone(460, .14, 'sawtooth', .1, .2, 250); },
    meow: function () { tone(700, .35, 'triangle', .08, 0, 1100); tone(1100, .25, 'triangle', .06, .3, 640); },
    chirp: function () { tone(2200, .06, 'sine', .07, 0, 3000); tone(2600, .07, 'sine', .07, .09, 3400); },
    alarm: function () { [0, .18, .36].forEach(function (d) { tone(988, .12, 'square', .05, d); }); }
  };
})();

/* ---------- 날짜 ---------- */
W.DAY = ['일', '월', '화', '수', '목', '금', '토'];
W.fmtDate = function (d) { return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + W.DAY[d.getDay()] + ')'; };
W.fmtTime = function (h, m) {
  if (h == null) return '하루 종일';
  var ap = h < 12 ? '오전' : '오후', hh = h % 12 || 12;
  return ap + ' ' + hh + ':' + String(m || 0).padStart(2, '0');
};
W.sameDay = function (a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); };
