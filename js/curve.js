/* HumiraAI — দ্বিমুখী বাঁকা স্ক্রল। নিচে স্ক্রল করলে সেকশন নিচ থেকে হালকা বেঁকে উঠে আসে,
   উপরে স্ক্রল করলে উল্টো পথে ফিরে যায়। শুধু transform/opacity; ক্যাশ করা অবস্থান (লুপ/ল্যাগ নেই)।
   কিছু ফেল করলে সব কনটেন্ট সাধারণভাবেই দেখা যায়। */
(function () {
  "use strict";
  if (window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  if (!window.requestAnimationFrame) return;
  var SEL = ".sec-head,.card,.dl-card,.faq details,.fx-count .c,.about-box,.contact-box";
  var items = [], vh = innerHeight, sy = scrollY || 0, last = sy, dir = 0, ticking = false, on = false, site = document.getElementById("site");
  var touch = matchMedia("(pointer:coarse)").matches;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function measure() {
    try {
      items.forEach(function (it) { it.el.style.transform = ""; it.el.style.opacity = ""; it.el.classList.remove("cv"); it.on = false; });
      sy = scrollY; vh = innerHeight;
      items = Array.prototype.slice.call(document.querySelectorAll(SEL)).filter(function (e, i, a) { return !e.closest(".cv-skip"); }).map(function (el) {
        var r = el.getBoundingClientRect();
        return { el: el, top: r.top + sy, h: r.height, on: false };
      });
      tick();
    } catch (e) { off(); }
  }
  function off() {
    on = false; document.documentElement.classList.remove("curve-on");
    items.forEach(function (it) { it.el.style.transform = ""; it.el.style.opacity = ""; it.el.classList.remove("cv"); });
  }
  function tick() {
    ticking = false; if (!on) return;
    sy = scrollY; var dy = sy - last; last = sy;
    // স্ক্রলের দিক মসৃণভাবে বদলায় (হঠাৎ ঝাঁকুনি নেই)
    dir += (clamp(dy / 24, -1, 1) - dir) * .25;
    var moving = Math.abs(dir) > .02;
    for (var i = 0; i < items.length; i++) {
      var it = items[i], ref = it.top + Math.min(it.h / 2, vh * .22) - sy;     // ভিউপোর্টে এলিমেন্টের অবস্থান
      var d = clamp((ref - vh * .66) / (vh * .42), 0, 1);                      // নিচ থেকে ঢোকার ধাপ
      var u = clamp((vh * .12 - ref) / (vh * .3), 0, 1) * .35;                // উপর দিয়ে বেরোনোর হালকা ধাপ
      var k = d > 0 ? d : u;
      if (k < .004) { if (it.on) { it.el.style.transform = ""; it.el.style.opacity = ""; it.el.classList.remove("cv"); it.on = false; } continue; }
      var e = k * k * (3 - 2 * k);                                           // মসৃণ ease
      var sign = d > 0 ? 1 : -1;
      var curveX = Math.sin(e * Math.PI) * (touch ? 6 : 12) * (dir >= 0 ? 1 : -1) * (moving ? 1 : .4);  // হালকা বাঁক
      var tw = Math.sin(e * Math.PI) * 1.4 * dir;                            // হালকা কাত
      it.el.style.transform = "perspective(900px) translate3d(" + curveX.toFixed(2) + "px," + (sign * e * (touch ? 46 : 64)).toFixed(1) + "px,0) rotateX(" + (-sign * e * 12).toFixed(2) + "deg) rotateZ(" + tw.toFixed(2) + "deg)";
      it.el.style.opacity = (1 - e * (d > 0 ? .75 : .5)).toFixed(3);
      if (!it.on) { it.el.classList.add("cv"); it.on = true; }
    }
    if (moving) schedule();   // দিক শান্ত না হওয়া পর্যন্ত চলে
  }
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }
  function start() {
    if (on) return; on = true; document.documentElement.classList.add("curve-on");
    last = scrollY; measure();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", debounce(measure, 200));
    addEventListener("load", function () { setTimeout(measure, 300); });
    document.addEventListener("toggle", function () { setTimeout(measure, 60); }, true);   // FAQ খুললে
    if (window.ResizeObserver && site) { var ro = new ResizeObserver(debounce(measure, 250)); ro.observe(site); }
    setInterval(function () { if (on && Math.abs(dir) < .02) { var h = document.documentElement.scrollHeight; if (h !== start.h) { start.h = h; measure(); } } }, 1500);
    start.h = document.documentElement.scrollHeight;
  }
  function debounce(f, ms) { var t; return function () { clearTimeout(t); t = setTimeout(f, ms); }; }
  window.HumiraCurve = { start: function () { try { start(); } catch (e) { off(); } }, refresh: function () { if (on) measure(); } };
})();
