/* HumiraAI — লগইনের পর ব্র্যান্ড লোগো (পুরো স্ক্রিন) ২-৩ সেকেন্ড নড়েচড়ে সাইটে ঢোকায়। ফেল করলে সাইট সোজা খোলে। */
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  var canAnim = !!(document.createElement("div").animate);
  var IMG = "assets/logo.webp", pre = null;
  function preload() { if (pre) return; pre = new Image(); pre.src = IMG; }
  addEventListener("load", function () { setTimeout(preload, 1200); });   // লগইন পেজ দেখানোর পর চুপচাপ ছবি নামিয়ে রাখে

  function stars(n, mn, mx) {
    var h = "";
    for (var i = 0; i < n; i++) { var s = mn + Math.random() * (mx - mn);
      h += '<i class="wl-st" style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;width:' + s.toFixed(1) + 'px;height:' + s.toFixed(1) + 'px;animation-delay:' + (Math.random() * 2.6).toFixed(2) + 's;animation-duration:' + (1.8 + Math.random() * 2.4).toFixed(1) + 's"></i>'; }
    return h;
  }
  window.HumiraWelcome = {
    begin: function () {
      if (reduce || !canAnim || document.getElementById("wl")) return null;
      try {
        preload();
        var touch = matchMedia("(pointer:coarse)").matches;
        var el = document.createElement("div"); el.id = "wl"; el.className = "wl";
        var sp = [[10, 16], [72.6, 8], [94, 40], [60, 10], [95, 62], [7, 62], [33, 7], [88, 24]].map(function (p, i) {
          return '<i class="wl-sp" style="left:' + p[0] + '%;top:' + p[1] + '%;animation-delay:' + (i * .27).toFixed(2) + 's"></i>'; }).join("");
        el.innerHTML = '<div class="wl-bgstars">' + stars(touch ? 22 : 40, 1, 2.6) + '</div><div class="wl-bgstars2">' + stars(touch ? 14 : 26, 1, 1.8) + '</div><div class="wl-shoot"></div>' +
          '<div class="wl-art"><div class="wl-r wl-base"></div><div class="wl-r wl-hair1"></div><div class="wl-r wl-hair2"></div><div class="wl-r wl-hand"></div>' +
          '<div class="wl-r wl-logo"></div><div class="wl-r wl-logog"></div><div class="wl-r wl-txt"></div><div class="wl-r wl-txtg"></div>' +
          '<div class="wl-r wl-ic wl-ic1"></div><div class="wl-r wl-ic wl-ic2"></div><div class="wl-r wl-ic wl-ic3"></div><div class="wl-r wl-ic wl-ic4"></div><div class="wl-r wl-ic wl-ic5"></div>' + sp + '</div><div class="wl-dim"></div>';
        document.body.appendChild(el);
        var done = false, t0 = 0, skip = false, started = false, fail, loadWait;
        function go() { if (started || done) return; started = true; t0 = Date.now(); el.classList.add("on"); try { window.HumiraSound && HumiraSound.chime(); } catch (e) {} }
        if (pre.complete && pre.naturalWidth) requestAnimationFrame(function () { requestAnimationFrame(go); });
        else { pre.addEventListener("load", go); pre.addEventListener("error", function () { skip = true; started = true; t0 = 0; }); }
        var w = {
          setName: function () {},
          wait: function () { return new Promise(function (res) { (function chk() { if (skip || (started && t0 && Date.now() - t0 >= 2700)) res(); else setTimeout(chk, 80); })(); }); },
          end: function () {
            if (done) return; done = true; clearTimeout(fail);
            el.classList.add("out");
            setTimeout(function () { el.remove(); }, 700);
          },
          cancel: function () { if (done) return; done = true; clearTimeout(fail); el.remove(); }
        };
        el.addEventListener("click", function () { skip = true; });
        fail = setTimeout(w.end, 9000);   // কিছু আটকালেও ৯ সেকেন্ডে বেরিয়ে যায়
        return w;
      } catch (e) { var x = document.getElementById("wl"); if (x) x.remove(); return null; }
    }
  };
})();
