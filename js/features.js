/* HumiraAI — যোগাযোগ (Inbox/WhatsApp/ইমেইল), মন্তব্য+রেটিং, ফুল-স্ক্রিন লক/মেইনটেন্যান্স।
   সব কিছু লগইনের পরে চলে (boot.js → HumiraStart)। কিছু ফেল করলে বাকি সাইট ঠিকই চলে। */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const C = window.HUMIRA_CONFIG || {}, D = window.HUMIRA || {};
  const WA = String(C.WHATSAPP || "").replace(/\D/g, ""), MAIL = C.SUPPORT_EMAIL || D.SUPPORT_EMAIL || "";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let tt; const toast = m => { const e = $("#toast"); if (!e) return; e.textContent = m; e.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("show"), 3200); };
  const ago = t => { const s = Math.max(1, (Date.now() - Date.parse(t)) / 1000); if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + " min ago"; if (s < 86400) return Math.floor(s / 3600) + " hr ago"; const d = Math.floor(s / 86400); if (d < 30) return d + (d === 1 ? " day" : " days") + " ago"; return new Date(t).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); };
  const init2 = n => (String(n || "?").match(/\p{L}|\p{N}/u) || ["?"])[0].toUpperCase();
  const star = (on, cls) => `<svg class="ic st${on ? " on" : ""} ${cls || ""}"><use href="#i-star"/></svg>`;
  const waLink = text => WA ? "https://wa.me/" + WA + (text ? "?text=" + encodeURIComponent(text) : "") : "#";

  /* ================= যোগাযোগ ================= */
  function setupContact() {
    const f = $("#contactForm"); if (!f) return;
    const u = window.HumiraUser || {};
    if (!$("#cName").value) $("#cName").value = u.name || "";
    if (!$("#cEmail").value) $("#cEmail").value = u.email || "";
    const wa = $("#ctWa"), ml = $("#ctMail"), note = $("#cNote");
    const text = () => { const m = $("#cMsg").value.trim(), n = $("#cName").value.trim(), e = $("#cEmail").value.trim(); return m ? `HumiraAI support: ${m}${n || e ? `\n— ${n}${e ? " (" + e + ")" : ""}` : ""}` : "Hello HumiraAI, I need help."; };
    const sync = () => { if (wa) wa.href = waLink(text()); if (ml) ml.href = "mailto:" + encodeURIComponent(MAIL).replace(/%40/g, "@") + "?subject=" + encodeURIComponent("HumiraAI support") + "&body=" + encodeURIComponent(text()); };
    if (wa) { if (WA) wa.addEventListener("click", sync); else wa.hidden = true; }
    if (ml) { if (MAIL) ml.addEventListener("click", sync); else ml.hidden = true; }
    f.addEventListener("input", sync); sync();
    f.onsubmit = async e => {
      e.preventDefault(); const b = $("#cBtn"); b.disabled = true; note.textContent = "Sending…";
      try {
        await HApi.post("/api/contact", { name: $("#cName").value.trim(), email: $("#cEmail").value.trim(), message: $("#cMsg").value.trim() });
        $("#cMsg").value = ""; sync(); note.textContent = "Sent ✓ Thank you — we have received your message."; toast("Message sent ✓");
      } catch (err) { note.textContent = err.message || "Could not send. Please try again or use WhatsApp."; toast(note.textContent); }
      finally { b.disabled = false; }
    };
  }

  /* ================= মন্তব্য + রেটিং ================= */
  let rating = 0, loaded = false;
  function setupReviews() {
    const box = $("#rvStars"); if (!box) return;
    const paint = () => { box.innerHTML = [1, 2, 3, 4, 5].map(i => `<button type="button" role="radio" aria-checked="${rating === i}" aria-label="${i} star${i > 1 ? "s" : ""}" data-s="${i}">${star(i <= rating)}</button>`).join(""); };
    paint();
    box.onclick = e => { const b = e.target.closest("[data-s]"); if (!b) return; const v = +b.dataset.s; rating = rating === v ? 0 : v; paint(); };
    const t = $("#rvText"); t.addEventListener("input", () => { $("#rvCnt").textContent = t.value.length; });
    $("#rvForm").onsubmit = async e => {
      e.preventDefault(); const btn = $("#rvBtn"); btn.disabled = true;
      try { await HApi.post("/api/comments", { rating: rating || undefined, body: t.value.trim() }); t.value = ""; $("#rvCnt").textContent = "0"; rating = 0; paint(); toast("Thanks for your comment ✓"); await loadComments(); }
      catch (err) { toast(err.message || "Could not post"); }
      finally { btn.disabled = false; }
    };
    $("#rvList").onclick = async e => {
      const b = e.target.closest("[data-del]"); if (!b) return;
      if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Sure? Tap again"; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = "Delete"; } }, 3000); return; }
      b.disabled = true;
      try { await HApi.del("/api/comments/" + encodeURIComponent(b.dataset.del)); toast("Deleted"); await loadComments(); } catch (err) { toast(err.message || "Could not delete"); b.disabled = false; }
    };
  }
  async function loadComments() {
    const list = $("#rvList"), sum = $("#rvSum"); if (!list) return;
    let d; try { d = await HApi.get("/api/comments"); } catch (e) { if (!loaded) list.innerHTML = `<p class="muted" style="text-align:center">Comments could not be loaded right now.</p>`; return; }
    loaded = true; d = d || {}; d.comments = Array.isArray(d.comments) ? d.comments : [];
    if (d.average) { sum.hidden = false; sum.innerHTML = `<div class="rv-avg">${d.average.toFixed(1)}</div><div><div class="rv-st">${[1, 2, 3, 4, 5].map(i => star(i <= Math.round(d.average))).join("")}</div><small class="muted">${d.ratings} rating${d.ratings === 1 ? "" : "s"} · ${d.count} comment${d.count === 1 ? "" : "s"}</small></div>`; } else sum.hidden = true;
    list.innerHTML = d.comments.length ? d.comments.map(c => `<article class="rv-item"><div class="rv-top">${c.photo ? `<img class="av" src="${esc(c.photo)}" alt="" width="38" height="38" referrerpolicy="no-referrer" loading="lazy">` : `<span class="av">${esc(init2(c.name))}</span>`}<div class="rv-who"><b>${esc(c.name)}</b><small>${ago(c.createdAt)}</small></div>${c.rating ? `<div class="rv-st sm">${[1, 2, 3, 4, 5].map(i => star(i <= c.rating)).join("")}</div>` : ""}</div><p>${esc(c.body)}</p>${c.mine ? `<button class="rv-del" data-del="${esc(c.id)}">Delete</button>` : ""}</article>`).join("") : `<p class="muted" style="text-align:center">No comments yet — be the first to share your thoughts.</p>`;
  }

  /* ================= লক / মেইনটেন্যান্স / ব্লক ================= */
  let locked = false, lastCheck = Date.now();
  function setLock(on, s) {
    const scr = $("#lockScreen"), site = $("#site"); if (!scr) return;
    if (on) {
      $("#lkTitle").textContent = s.locked ? "App temporarily locked" : "Maintenance in progress";
      $("#lkMsg").textContent = s.message || "We'll be back soon. Please check again in a little while.";
      $("#lkIc").firstElementChild.setAttribute("href", s.locked ? "#i-shield" : "#i-refresh");
      const w = $("#lkWa"); if (WA) w.href = waLink("Hello HumiraAI, I need help."); else w.hidden = true;
      scr.hidden = false; site.hidden = true; document.body.style.overflow = "hidden";
    } else if (locked) { scr.hidden = true; site.hidden = false; document.body.style.overflow = ""; }
    locked = on;
  }
  function kickBlocked() { try { sessionStorage.setItem("humira_blocked", "1"); } catch (e) {} Promise.resolve(HApi.signOut()).finally(() => location.reload()); }
  window.HumiraGate = function (s, d, err) {
    lastCheck = Date.now();
    if (err) { if (err.status === 403) kickBlocked(); else if (err.status === 401) Promise.resolve(HApi.signOut()).finally(() => location.reload()); return; }
    setLock(!!(s && (s.locked || s.maintenance)) && !window.HumiraIsAdmin, s || {});
  };
  const recheck = () => HApi.siteConfig().then(d => window.HumiraGate(d.status, d)).catch(e => window.HumiraGate(null, null, e));

  let started = false;
  function init() {
    if (started) return; started = true;
    try { setupContact(); } catch (e) { console.error(e); }
    try { setupReviews(); loadComments(); } catch (e) { console.error(e); }
    const out = $("#lkOut"); if (out) out.onclick = async () => { await HApi.signOut(); location.hash = ""; location.reload(); };
    const retry = $("#lkRetry"); if (retry) retry.onclick = async () => { retry.disabled = true; await recheck(); retry.disabled = false; if (locked) toast("Still unavailable — please try again soon."); };
    // लक চালু থাকলে প্রতি ২০ সেকেন্ডে, নইলে প্রতি ৯০ সেকেন্ডে চুপচাপ দেখে (ট্যাব খোলা থাকলে)
    setInterval(() => { if (document.hidden) return; if (locked || Date.now() - lastCheck > 90000) recheck(); }, 20000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - lastCheck > 15000) recheck(); });
  }
  const orig = window.HumiraStart;
  window.HumiraStart = function () { if (orig) orig(); init(); };
})();
