/* HumiraAI — নরম হালকা সাউন্ড (ক্লিক + স্ক্রল) আর Sound On/Off বাটন। কোনো অডিও ফাইল নেই, ব্রাউজারেই তৈরি হয়। */
(function () {
  "use strict";
  var KEY = "humira_sound", ctx = null, master = null, noiseBuf = null, lastScroll = 0, lastPos = 0, lastAt = 0;
  var enabled = true;
  try { enabled = localStorage.getItem(KEY) !== "0"; } catch (e) {}
  var AC = window.AudioContext || window.webkitAudioContext;

  function ensure() {
    if (!AC) return null;
    try {
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = .8; master.connect(ctx.destination); }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  function tone(freq, t0, dur, peak, type, slide) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + .012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + .02);
  }
  var S = {
    get on() { return enabled; },
    unlock: function () { ensure(); },
    click: function () { if (!enabled || !ensure()) return; var t = ctx.currentTime; tone(660, t, .16, .05, "sine", 880); tone(1320, t, .1, .012, "sine"); },
    chime: function () { if (!enabled || !ensure()) return; var t = ctx.currentTime; tone(659, t + .05, .7, .035, "sine"); tone(988, t + .22, .9, .03, "sine"); tone(1318, t + .42, 1.1, .02, "sine"); },
    swish: function () {
      if (!enabled || !ensure()) return;
      var t = ctx.currentTime;
      if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuf; f.type = "bandpass"; f.Q.value = .8; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(1500, t + .22);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.022, t + .07); g.gain.exponentialRampToValueAtTime(0.0001, t + .26);
      s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + .3);
    },
    set: function (v) { enabled = !!v; try { localStorage.setItem(KEY, enabled ? "1" : "0"); } catch (e) {} paint(); if (enabled) { ensure(); S.click(); } }
  };
  window.HumiraSound = S;

  /* ব্যবহারকারীর প্রথম ট্যাপ/কী-তে অডিও আনলক (ব্রাউজারের নিয়ম) */
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) { addEventListener(ev, function () { if (enabled) ensure(); }, { passive: true, once: false }); });

  /* স্ক্রল: অনেকটা সরলে একটি নরম 'সুইশ' (সর্বোচ্চ ০.৭ সেকেন্ডে একবার) */
  addEventListener("scroll", function () {
    if (!enabled || !ctx) return;
    var y = scrollY, now = Date.now();
    if (Math.abs(y - lastPos) > 260 && now - lastAt > 700) { lastPos = y; lastAt = now; S.swish(); }
  }, { passive: true });

  /* বাটন */
  var btn = null;
  var ON = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12"/></svg>';
  var OFF = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6m0-6-5 6"/></svg>';
  function paint() { if (!btn) return; btn.innerHTML = enabled ? ON : OFF; btn.setAttribute("aria-pressed", enabled ? "true" : "false"); btn.title = enabled ? "Sound On" : "Sound Off"; btn.setAttribute("aria-label", btn.title); btn.classList.toggle("off", !enabled); }
  function mk() {
    if (btn || !document.body) return;
    btn = document.createElement("button"); btn.type = "button"; btn.id = "sndBtn"; btn.className = "snd-btn"; btn.hidden = true;
    btn.addEventListener("click", function () { S.set(!enabled); });
    document.body.appendChild(btn); paint();
    var site = document.getElementById("site");
    function sync() { btn.hidden = !site || site.hidden; }
    sync(); if (site && window.MutationObserver) new MutationObserver(sync).observe(site, { attributes: true, attributeFilter: ["hidden"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mk); else mk();
})();
