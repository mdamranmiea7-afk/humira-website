/* HumiraAI — স্ক্রল ডেপথ + স্প্রিং মোশন। স্ক্রিনের মাঝের কার্ড/সেকশন স্পষ্ট ও সামান্য বড় + নরম গ্লো,
   ওপর-নিচেরগুলো ঝাপসা/ফেড হয়ে পেছনের গভীরতায়। শুধু transform/opacity (ডেস্কটপে পাশের ২-৩টিতে হালকা blur)।
   ক্যাশ করা অবস্থান ব্যবহার হয়, তাই লুপ/ল্যাগ নেই। কিছু ফেল করলে সব কনটেন্ট সাধারণভাবেই দেখা যায়। */
(function () {
  "use strict";
  if (window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  if (!window.requestAnimationFrame) return;
  var SEL = ".sec-head,.card,.dl-card,.faq details,.fx-count .c,.about-box,.contact-box";
  var GLOW = ".card,.dl-card,.fx-count .c,.about-box,.contact-box";
  var touch = matchMedia("(pointer:coarse)").matches;
  var items = [], vh = innerHeight, on = false, running = false, lastT = 0, lastY = -1, site = document.getElementById("site");
  var K = 170, C = 22;   // স্প্রিং: সামান্য নরম ওভারশুট

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(x) { return x * x * (3 - 2 * x); }
  function clear(it) { var s = it.el.style; s.transform = ""; s.opacity = ""; s.filter = ""; s.willChange = ""; it.el.classList.remove("cv"); if (it.glow) it.glow.style.opacity = 0; it.hot = false; }

  function measure() {
    try {
      items.forEach(clear);
      vh = innerHeight; var sy = scrollY;
      items = Array.prototype.slice.call(document.querySelectorAll(SEL)).map(function (el) {
        var r = el.getBoundingClientRect(), glow = null;
        if (el.matches(GLOW)) { glow = el.querySelector(":scope > .cv-glow"); if (!glow) { glow = document.createElement("span"); glow.className = "cv-glow"; glow.setAttribute("aria-hidden", "true"); el.appendChild(glow); } }
        return { el: el, top: r.top + sy, h: r.height, glow: glow, s: 1, sv: 0, o: 1, ov: 0, y: 0, yv: 0, g: 0, b: 0, hot: false, init: false };
      });
      lastY = -1; kick();
    } catch (e) { off(); }
  }
  function off() { on = false; document.documentElement.classList.remove("curve-on"); items.forEach(clear); items = []; }

  function targets(it, cy, sy) {
    var ref = it.top + Math.min(it.h / 2, vh * .22) - sy, pos = (ref - cy) / vh, a = Math.abs(pos);
    var act = 1 - smooth(clamp((a - .14) / .5, 0, 1));
    var ts = .945 + .075 * act, to = .5 + .5 * act;
    var enter = clamp((pos - .42) / .4, 0, 1); to *= (1 - .55 * enter);
    var ty = pos > .3 ? (pos - .3) * (touch ? 52 : 74) : pos < -.3 ? (pos + .3) * 26 : 0;
    return { pos: pos, a: a, act: act, s: ts, o: to, y: ty, rx: clamp(pos, -1, 1) * -3.5, g: act * act * act, b: touch ? 0 : clamp((a - .3) / .4, 0, 1) * 1.8 };
  }

  function frame(t) {
    if (!on) { running = false; return; }
    var dt = lastT ? Math.min((t - lastT) / 1000, 1 / 30) : 1 / 60; lastT = t;
    var sy = scrollY, maxS = Math.max(0, document.documentElement.scrollHeight - vh), rem = maxS - sy;
    var cy = vh * .5 + (rem < vh * .5 ? (vh * .5 - rem) * .9 : 0);   // পেজের শেষে নিচের আইটেমও যেন মাঝে এসে স্পষ্ট হয়
    var moving = false;
    for (var i = 0; i < items.length; i++) {
      var it = items[i], T = targets(it, cy, sy), s = it.el.style;
      if (T.a > 1.5) { if (it.hot) { s.willChange = ""; it.hot = false; if (it.glow) it.glow.style.opacity = 0; } }
      else if (!it.hot) { s.willChange = "transform,opacity"; it.hot = true; }
      if (!it.init || T.a > 1.5) { it.s = T.s; it.o = T.o; it.y = T.y; it.sv = it.ov = it.yv = 0; it.g = T.g; it.b = T.b; it.init = true; }
      else {
        it.sv += (K * (T.s - it.s) - C * it.sv) * dt; it.s += it.sv * dt;
        it.ov += (K * (T.o - it.o) - C * it.ov) * dt; it.o += it.ov * dt;
        it.yv += (K * (T.y - it.y) - C * it.yv) * dt; it.y += it.yv * dt;
        it.g += (T.g - it.g) * .16; it.b += (T.b - it.b) * .2;
        if (Math.abs(T.s - it.s) > .0006 || Math.abs(it.sv) > .004 || Math.abs(T.o - it.o) > .004 || Math.abs(T.y - it.y) > .3 || Math.abs(it.yv) > .3) moving = true;
      }
      if (!it.hot && T.a > 1.5) { // ফোকাসের অনেক বাইরে: শুধু সঠিক অবস্থায় রাখা, লেখা-পরিবর্তন নেই
        it.el.classList.add("cv"); s.transform = "perspective(1000px) translate3d(0," + it.y.toFixed(1) + "px,0) scale(" + it.s.toFixed(3) + ")"; s.opacity = clamp(it.o, 0, 1).toFixed(2); s.filter = ""; continue;
      }
      it.el.classList.add("cv");
      s.transform = "perspective(1000px) translate3d(0," + it.y.toFixed(1) + "px,0) rotateX(" + T.rx.toFixed(2) + "deg) scale(" + it.s.toFixed(3) + ")";
      s.opacity = clamp(it.o, 0, 1).toFixed(3);
      s.filter = it.b > .2 ? "blur(" + it.b.toFixed(1) + "px)" : "";
      if (it.glow) it.glow.style.opacity = it.g > .02 ? it.g.toFixed(2) : 0;
    }
    if (moving || Math.abs(sy - lastY) > .5) { lastY = sy; requestAnimationFrame(frame); }
    else { running = false; lastT = 0; }
  }
  function kick() { if (on && !running) { running = true; requestAnimationFrame(frame); } }
  function debounce(f, ms) { var t; return function () { clearTimeout(t); t = setTimeout(f, ms); }; }
  function start() {
    if (on) return; on = true; document.documentElement.classList.add("curve-on");
    measure();
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", debounce(measure, 220));
    addEventListener("load", function () { setTimeout(measure, 300); });
    document.addEventListener("toggle", function () { setTimeout(measure, 60); }, true);   // FAQ খুললে
    if (window.ResizeObserver && site) new ResizeObserver(debounce(measure, 250)).observe(site);
    var H = document.documentElement.scrollHeight;
    setInterval(function () { if (on && !running) { var h = document.documentElement.scrollHeight; if (h !== H) { H = h; measure(); } } }, 1500);
  }
  window.HumiraCurve = { start: function () { try { start(); } catch (e) { off(); } }, refresh: function () { if (on) measure(); } };
})();
