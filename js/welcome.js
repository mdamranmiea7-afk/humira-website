/* HumiraAI — লগইনের পর হুমায়রা একটু ঘুরে-দেখে সাইটে নিয়ে যায়। ফেল করলে সাইট সোজা খোলে। */
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  var canAnim = !!(document.createElement("div").animate);
  window.HumiraWelcome = {
    begin: function () {
      if (reduce || !canAnim || document.getElementById("wl")) return null;
      try {
        var el = document.createElement("div"); el.id = "wl"; el.className = "wl";
        var touch = matchMedia("(pointer:coarse)").matches, n = touch ? 14 : 26, st = "";
        for (var i = 0; i < n; i++) st += '<i class="wl-star" style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;animation-delay:' + (Math.random() * 2.4).toFixed(2) + 's"></i>';
        el.innerHTML = '<div class="wl-stars">' + st + '</div><div class="wl-stage"><div class="wl-glow"></div><div class="wl-ring"></div><div class="wl-head"><img src="assets/hero.webp" alt="" width="1320" height="760"></div></div><div class="wl-text"><span id="wlName">Welcome</span><small>হুমায়রা আপনাকে ভেতরে নিয়ে যাচ্ছে…</small></div>';
        document.body.appendChild(el);
        var stage = el.querySelector(".wl-stage"), head = el.querySelector(".wl-head");
        requestAnimationFrame(function () { el.classList.add("on"); });
        var anims = [];
        // ঘুরে বেড়ানো: ধীরে ডানে-বামে-উপরে ভেসে মাঝখানে ফেরে
        anims.push(stage.animate([
          { transform: "translate(0,0) scale(.85)" },
          { transform: "translate(-12vw,-4vh) scale(1)", offset: .25 },
          { transform: "translate(11vw,3vh) scale(1.04)", offset: .55 },
          { transform: "translate(-4vw,-3vh) scale(1)", offset: .8 },
          { transform: "translate(0,-2vh) scale(1.05)" }
        ], { duration: 2600, easing: "ease-in-out", fill: "forwards" }));
        // চারদিকে তাকানো: মাথা বাঁ-ডানে ঘোরে
        anims.push(head.animate([
          { transform: "perspective(600px) rotateY(0deg)" },
          { transform: "perspective(600px) rotateY(-16deg) rotateZ(-2deg)", offset: .3 },
          { transform: "perspective(600px) rotateY(16deg) rotateZ(2deg)", offset: .6 },
          { transform: "perspective(600px) rotateY(0deg)" }
        ], { duration: 2600, easing: "ease-in-out", fill: "forwards" }));
        var done = false, t0 = Date.now(), skip = false, fail;
        var w = {
          setName: function (nm) { var s = document.getElementById("wlName"); if (s && nm) s.textContent = "Welcome, " + nm; },
          // লগইন ঠিক হলে: ন্যূনতম সময় পর্যন্ত অপেক্ষা (ট্যাপ করলে এখনই)
          wait: function () { return new Promise(function (res) { (function chk() { if (skip || Date.now() - t0 >= 2300) res(); else setTimeout(chk, 80); })(); }); },
          end: function () {
            if (done) return; done = true; clearTimeout(fail);
            el.classList.add("out");
            setTimeout(function () { anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); el.remove(); }, 650);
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
