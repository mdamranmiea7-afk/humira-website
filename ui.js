/* Shared helpers: icons, toast, formatting, chart, auth modal */
(function () {
  const P = {
    dashboard: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    apps: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    help: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="M4.9 4.9l4.3 4.3M14.8 14.8l4.3 4.3M14.8 9.2l4.3-4.3M4.9 19.1l4.3-4.3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    unlock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
    chart: '<path d="M18 20V10M12 20V4M6 20v-6"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    refresh: '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 15-3.4L23 10M1 14l4.5 4.4A9 9 0 0 0 20.5 15"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    bolt: '<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
    cloud: '<path d="M18 10h-1.3A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
    gem: '<path d="M6 3h12l4 6-10 13L2 9z"/><path d="M2 9h20M12 22L8 9l4-6 4 6z"/>',
    headset: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-7h3zM3 19a2 2 0 0 0 2 2h1v-7H3z"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10a7 7 0 0 1-14 0M12 17v5"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    crown: '<path d="M2 7l5 5 5-8 5 8 5-5-2 12H4z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>'
  };
  const icon = (n, cls) => `<svg class="ic ${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const fmtDate = t => { if (!t) return "—"; const d = new Date(t); return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); };
  const ago = t => { if (!t) return "—"; const s = Math.max(1, (Date.now() - t) / 1000); if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + " min ago"; if (s < 86400) return Math.floor(s / 3600) + " hr ago"; return Math.floor(s / 86400) + " days ago"; };
  const initials = n => (n || "?").trim().split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
  const avatar = u => u && u.photo ? `<img class="avatar" src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">` : `<span class="avatar">${esc(initials(u && u.name))}</span>`;
  const safeUrl = u => /^https?:\/\//i.test(u || "") ? u : "#";

  let tt;
  function toast(msg) { let e = $("#toast"); if (!e) { e = document.createElement("div"); e.id = "toast"; e.className = "toast"; document.body.appendChild(e); } e.textContent = msg; e.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("show"), 3200); }

  /* last-6-months line chart (SVG) from timestamps */
  function monthBuckets(times, n) {
    n = n || 6; const out = []; const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0);
    for (let i = n - 1; i >= 0; i--) { const s = new Date(d.getFullYear(), d.getMonth() - i, 1), e = new Date(d.getFullYear(), d.getMonth() - i + 1, 1); out.push({ label: s.toLocaleString("en", { month: "short" }), v: times.filter(t => t >= s && t < e).length }); }
    return out;
  }
  function lineChart(buckets) {
    const W = 520, H = 190, pl = 28, pb = 26, pt = 14, max = Math.max(4, ...buckets.map(b => b.v)), step = (W - pl - 12) / (buckets.length - 1 || 1);
    const pts = buckets.map((b, i) => [pl + i * step, pt + (H - pt - pb) * (1 - b.v / max)]);
    const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    const area = line + ` L${pts[pts.length - 1][0]} ${H - pb} L${pts[0][0]} ${H - pb} Z`;
    const grid = [0, .5, 1].map(f => { const y = pt + (H - pt - pb) * f; return `<line x1="${pl}" x2="${W - 8}" y1="${y}" y2="${y}" class="gl"/><text x="2" y="${y + 3}" class="gt">${Math.round(max * (1 - f))}</text>`; }).join("");
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Activity chart"><defs><linearGradient id="cg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#a45cff" stop-opacity=".55"/><stop offset="1" stop-color="#a45cff" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${area}" fill="url(#cg)"/><path d="${line}" class="cl"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" class="cd"><title>${buckets[i].label}: ${buckets[i].v}</title></circle>`).join("")}${buckets.map((b, i) => `<text x="${pl + i * step}" y="${H - 6}" text-anchor="middle" class="gt">${b.label}</text>`).join("")}</svg>`;
  }

  /* ---------- Auth modal (index + guards share it) ---------- */
  function authModal() {
    if ($("#authModal")) return;
    const m = document.createElement("div");
    m.className = "modal-backdrop"; m.id = "authModal"; m.setAttribute("aria-hidden", "true");
    m.innerHTML = `<section class="auth-modal" role="dialog" aria-modal="true" aria-labelledby="authTitle"><button class="modal-close" id="closeAuth" aria-label="Close">${icon("x")}</button>
      <div class="auth-brand"><span class="brand-mark">H</span> Humira<span class="violet">AI</span></div>
      <div class="auth-tabs"><button class="selected" data-auth-tab="login">Log in</button><button data-auth-tab="register">Create account</button></div>
      <h2 id="authTitle">Welcome back</h2><p class="auth-hint" id="authHint">Sign in to continue to your account.</p>
      <form id="authForm"><label id="nameWrap" hidden>Full name <input id="authName" autocomplete="name" placeholder="Your name"></label>
      <label>Email address <input id="authEmail" type="email" autocomplete="email" placeholder="you@gmail.com" required></label>
      <label>Password <input id="authPassword" type="password" autocomplete="current-password" placeholder="At least 6 characters" minlength="6" required></label>
      <button class="btn btn-primary auth-submit" type="submit" id="authSubmit">Log in</button></form>
      <div class="auth-divider"><span>OR CONTINUE WITH</span></div>
      <button class="google-btn" id="googleSignIn" type="button"><b>G</b> Continue with Google</button>
      <p class="auth-message" id="authMessage" role="status"></p>
      <p class="auth-legal" id="demoNote"></p></section>`;
    document.body.appendChild(m);
    let mode = "login";
    const set = md => { mode = md; $$("[data-auth-tab]", m).forEach(b => b.classList.toggle("selected", b.dataset.authTab === md)); $("#authTitle").textContent = md === "login" ? "Welcome back" : "Create your account"; $("#authHint").textContent = md === "login" ? "Sign in to continue to your account." : "Join HumiraAI and manage your assistant account."; $("#authSubmit").textContent = md === "login" ? "Log in" : "Create account"; $("#nameWrap").hidden = md === "login"; $("#authPassword").autocomplete = md === "login" ? "current-password" : "new-password"; $("#authMessage").textContent = ""; };
    const close = () => { m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); };
    const done = () => { location.href = HStore.user && HStore.user.isAdmin ? "admin.html" : "dashboard.html"; };
    window.openAuth = md => { set(md || "login"); m.classList.add("open"); m.setAttribute("aria-hidden", "false"); setTimeout(() => $("#authEmail").focus(), 50); };
    $("#demoNote").textContent = HStore.mode === "demo" ? "ডেমো মোড: ডাটা শুধু এই ব্রাউজারে সেভ হচ্ছে। রিয়েল লগইনের জন্য config.js এ Firebase বসান।" : "";
    $$("[data-auth-tab]", m).forEach(b => b.onclick = () => set(b.dataset.authTab));
    $("#closeAuth").onclick = close; m.addEventListener("click", e => { if (e.target === m) close(); }); document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    const msg = (t, bad = true) => { const e = $("#authMessage"); e.textContent = t; e.style.color = bad ? "#ff9ba9" : "#79f5c4"; };
    $("#authForm").onsubmit = async e => {
      e.preventDefault(); const b = $("#authSubmit"); b.disabled = true; b.textContent = "Please wait…";
      try {
        const em = $("#authEmail").value.trim(), pw = $("#authPassword").value;
        if (mode === "register") await HStore.register($("#authName").value.trim(), em, pw); else await HStore.login(em, pw);
        msg("Success! Redirecting…", false); setTimeout(done, 500);
      } catch (err) { msg(friendly(err)); b.disabled = false; b.textContent = mode === "login" ? "Log in" : "Create account"; }
    };
    $("#googleSignIn").onclick = async () => { try { await HStore.google(); msg("Success! Redirecting…", false); setTimeout(done, 500); } catch (err) { msg(friendly(err)); } };
  }
  function friendly(e) {
    const c = e && e.code || "";
    if (/user-not-found|wrong-password|invalid-credential|invalid-login/.test(c)) return "ইমেইল বা পাসওয়ার্ড ঠিক নেই।";
    if (/email-already/.test(c)) return "এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট আছে।";
    if (/weak-password/.test(c)) return "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।";
    if (/popup-closed/.test(c)) return "Google উইন্ডো বন্ধ করা হয়েছে।";
    if (/unauthorized-domain/.test(c)) return "Firebase → Authentication → Settings → Authorized domains এ আপনার সাইটের ডোমেইন যোগ করুন।";
    return (e && e.message) || "কিছু একটা সমস্যা হয়েছে।";
  }

  window.UI = { icon, esc, $, $$, fmtDate, ago, initials, avatar, safeUrl, toast, monthBuckets, lineChart, authModal, friendly, P };
})();
