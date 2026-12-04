/* HumiraAI — হালকা ইফেক্ট: বাটনে গ্লো-রিপল + কাউন্টার অ্যানিমেশন। কিছু ফেল করলে সাইট ঠিকই চলে। */
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* ১) ক্লিক/টাচ করলে যেখানে ছুঁয়েছেন সেখান থেকে গ্লো ছড়ায় */
  document.addEventListener("pointerdown", function (e) {
    if (reduce) return;
    var b = e.target.closest && e.target.closest(".btn");
    if (!b || b.disabled) return;
    var r = b.getBoundingClientRect(), s = document.createElement("span");
    s.className = "fx-rip";
    s.style.left = (e.clientX - r.left) + "px";
    s.style.top = (e.clientY - r.top) + "px";
    s.style.setProperty("--s", Math.ceil(Math.max(r.width, r.height) / 5));
    b.appendChild(s);
    setTimeout(function () { s.remove(); }, 700);
  }, { passive: true });

  /* ৩) গ্যালাক্সি স্পার্কল: যেকোনো বাটন ক্লিকে ছোট আলোর তারা ছড়ায় */
  var layer = null, alive = 0, COLORS = ["#ffffff", "#ff6fe0", "#b57bff", "#5ee7ff", "#7aa2ff"];
  var coarse = window.matchMedia && matchMedia("(pointer:coarse)").matches;
  function spark(x, y) {
    if (reduce || !document.body.animate) return;
    if (!layer) { layer = document.createElement("div"); layer.className = "fx-sparks"; document.body.appendChild(layer); }
    var n = coarse ? 10 : 14;
    for (var i = 0; i < n && alive < 60; i++) {
      var p = document.createElement("i"), a = Math.random() * Math.PI * 2, dist = 28 + Math.random() * 44, sw = (Math.random() - .5) * 1.4;
      var mx = Math.cos(a + sw * .5) * dist * .55, my = Math.sin(a + sw * .5) * dist * .55;   // বাঁকা পথ: মাঝপথে ঘুরে যায়
      var ex = Math.cos(a + sw) * dist, ey = Math.sin(a + sw) * dist + 8;
      var c = COLORS[(Math.random() * COLORS.length) | 0], sz = 3 + Math.random() * 4;
      p.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + sz + "px;height:" + sz + "px;background:" + c + ";box-shadow:0 0 " + (sz * 2) + "px " + c;
      layer.appendChild(p); alive++;
      var an = p.animate([
        { transform: "translate(-50%,-50%) scale(.2)", opacity: 1 },
        { transform: "translate(" + mx + "px," + my + "px) scale(1.2) rotate(90deg)", opacity: 1, offset: .45 },
        { transform: "translate(" + ex + "px," + ey + "px) scale(0) rotate(200deg)", opacity: 0 }
      ], { duration: 520 + Math.random() * 380, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" });
      (function (el) { var done = function () { el.remove(); alive--; }; an.onfinish = done; an.oncancel = done; })(p);
    }
  }
  document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest && e.target.closest("button,.btn,a.btn,[role=button],.lg-btn");
    if (!b || b.disabled) return;
    spark(e.clientX, e.clientY);
    try { window.HumiraSound && HumiraSound.click(); } catch (x) {}
  }, { passive: true });

  /* ২) কাউন্টার: স্ক্রিনে আসলে 0 থেকে গুনে ওঠে */
  function run(el) {
    var to = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduce || to < 1) { el.textContent = to; return; }
    var t0 = null, dur = 900;
    (function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  function fill() { // সংখ্যাগুলো পেজ থেকেই গোনা — বানানো সংখ্যা নেই
    var res = document.querySelectorAll("#resGrid .card").length;
    var faq = document.querySelectorAll("#faqList details").length;
    var map = { res: res, faq: faq };
    document.querySelectorAll("[data-from]").forEach(function (el) {
      var v = map[el.getAttribute("data-from")];
      if (v) el.setAttribute("data-count", v);
    });
  }
  function watch() {
    var els = document.querySelectorAll("[data-count],[data-from]");
    if (!els.length) return;
    var done = false;
    function go() { if (done) return; done = true; fill(); document.querySelectorAll("[data-count]").forEach(run); }
    if (!("IntersectionObserver" in window)) return go();
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (x) { return x.isIntersecting; })) { setTimeout(go, 400); io.disconnect(); }
    }, { threshold: .3 });
    var box = document.querySelector(".fx-count");
    if (box) io.observe(box);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
})();
