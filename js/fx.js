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
