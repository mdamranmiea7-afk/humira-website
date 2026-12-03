/* index.html: বাধ্যতামূলক লগইন গেট। লগইন + (ব্যাকএন্ডে) সেশন যাচাই না হলে সাইট খোলেই না। */
(function () {
  const $ = s => document.querySelector(s), gate = $("#gate"), site = $("#site");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let started = false;

  function showLogin(opts) {
    site.hidden = true;
    Login.mount(gate, Object.assign({ onSuccess: function () { enter(true); } }, opts || {}));
  }
  function reveal(r) {
    const u = r.user || {}, label = u.name || u.email || u.phone || "Signed in", init = (label.match(/\p{L}|\p{N}/u) || ["?"])[0].toUpperCase();
    window.HumiraUser = u; window.HumiraIsAdmin = !!r.isAdmin;
    gate.hidden = true; gate.innerHTML = ""; document.body.classList.remove("lg-locked"); site.hidden = false; scrollTo(0, 0);
    $("#dmUser").innerHTML = (u.photo ? `<img class="av" src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer" width="38" height="38">` : `<span class="av">${esc(init)}</span>`) + `<div><b>${esc(label)}</b><small>${esc(u.email || u.phone || "")}</small></div>`;
    // অ্যাডমিন প্যানেলের লিংক শুধু অ্যাডমিন ইমেইলে সাইন-ইন করা ব্যক্তি দেখে (সার্ভার যাচাই করে isAdmin পাঠায়)
    ["#dmAdmin", "#dmAdminSep", "#drAdmin"].forEach(s => { const e = $(s); if (e) e.hidden = !r.isAdmin; });
    if (!started) { started = true; HumiraStart(); }
    if (window.HumiraCurve) setTimeout(function () { HumiraCurve.start(); HumiraCurve.refresh(); }, 120);
  }
  async function enter(fresh) {
    const w = fresh === true && window.HumiraWelcome ? HumiraWelcome.begin() : null;   // লগইনের পর হুমায়রার স্বাগত অ্যানিমেশন
    try {
      const r = await HApi.me();
      if (w) { w.setName((r.user && (r.user.name || "").split(" ")[0]) || ""); await w.wait(); }
      reveal(r); if (w) w.end();
    }
    catch (e) {
      if (w) w.cancel();
      if (e.status === 403) { await HApi.signOut(); return showLogin({ notice: { type: "error", text: Login.t("blocked") } }); }
      if (e.status === 401) { await HApi.signOut(); return showLogin(); }
      showLogin({ notice: { type: "error", text: Login.t("offline"), action: { label: Login.t("retry"), fn: enter } } });
    }
  }
  $("#drOut").onclick = async () => { await HApi.signOut(); location.hash = ""; location.reload(); };

  const h = Login.consumeHash();   // GitHub-লগইন বা পাসওয়ার্ড-রিসেট লিংক থেকে ফেরা
  if (h && h.recovery) showLogin({ startView: "newpass" });
  else if (h && h.error) showLogin({ notice: { type: "error", text: h.error } });
  else if (HApi.signedIn()) enter();
  else { let b = null, i = null; try { b = sessionStorage.getItem("humira_blocked"); sessionStorage.removeItem("humira_blocked"); i = sessionStorage.getItem("humira_idle"); sessionStorage.removeItem("humira_idle"); } catch (e) {}
    showLogin(b ? { notice: { type: "error", text: Login.t("blocked") } } : i ? { notice: { type: "info", text: "You were signed out after a period of inactivity. Please sign in again. · নিষ্ক্রিয় থাকায় লগআউট হয়েছে, আবার লগইন করুন।" } } : undefined); }
})();
