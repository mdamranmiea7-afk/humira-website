/* HumiraAI Admin — শুধু অ্যাডমিনের জন্য। আসল নিরাপত্তা Worker-এ (ADMIN_EMAILS); এই পেজ শুধু UI। */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ic = n => `<svg class="ic"><use href="#i-${n}"/></svg>`;
  const num = n => Number(n || 0).toLocaleString("en");
  const date = t => t ? new Date(t).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—";
  const dtime = t => t ? new Date(t).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";
  const ago = t => { if (!t) return "never"; const s = Math.max(1, (Date.now() - Date.parse(t)) / 1000); if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + " min ago"; if (s < 86400) return Math.floor(s / 3600) + " hr ago"; const d = Math.floor(s / 86400); return d + (d === 1 ? " day" : " days") + " ago"; };
  const initials = n => (n || "?").trim().split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
  const avatar = u => u.photo ? `<img class="av" src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer" width="38" height="38">` : `<span class="av">${esc(initials(u.name || u.email))}</span>`;
  let tt; const toast = m => { const e = $("#toast"); e.textContent = m; e.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("show"), 3200); };
  const errText = e => e.status === 403 ? "Not allowed (403): " + e.message : e.message || "Something went wrong";

  /* ---------- ডায়ালগ ---------- */
  const dlg = $("#dlg"), dbox = $("#dlgBox");
  function openDlg(html, wide) { dbox.className = "dlg" + (wide ? " wide" : ""); dbox.innerHTML = html; dlg.hidden = false; const f = $("input,textarea,button.btn-primary", dbox); f && f.focus(); }
  const closeDlg = () => { dlg.hidden = true; dbox.innerHTML = ""; };
  dlg.addEventListener("click", e => { if (e.target === dlg) closeDlg(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { closeDlg(); closeDots(); closeSide(); } });
  function ask(title, msg, okText, danger) {
    return new Promise(res => {
      openDlg(`<h3>${esc(title)}</h3><p>${esc(msg)}</p><div class="dlg-foot"><button class="btn btn-glass" data-r="0">Cancel</button><button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-r="1">${esc(okText || "Confirm")}</button></div>`);
      dbox.onclick = e => { const b = e.target.closest("[data-r]"); if (b) { closeDlg(); res(b.dataset.r === "1"); } };
    });
  }

  /* ---------- সাইডবার (মোবাইল ড্রয়ার), ⋮ মেনু ---------- */
  const side = $("#side"), scrim = $("#scrim");
  const openSide = () => { side.classList.add("open"); scrim.hidden = false; };
  function closeSide() { side.classList.remove("open"); scrim.hidden = true; }
  $("#burger").onclick = openSide; scrim.onclick = closeSide;
  const closeDots = () => { $("#dotsMenu").hidden = true; $("#dotsBtn").setAttribute("aria-expanded", "false"); };
  $("#dotsBtn").onclick = e => { e.stopPropagation(); const show = $("#dotsMenu").hidden; closeDots(); if (show) { $("#dotsMenu").hidden = false; $("#dotsBtn").setAttribute("aria-expanded", "true"); } };
  document.addEventListener("click", e => { if (!e.target.closest(".menu-wrap")) closeDots(); });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-do]"); if (!b) return; closeDots();
    if (b.dataset.do === "signout") signOut();
    if (b.dataset.do === "reload") route();
  });
  $("#reload").onclick = () => route();

  /* ---------- সাইন-ইন (index-এর মতো একই নিয়ন লগইন UI) ---------- */
  const gate = $("#gate");
  function showGate(opts) {
    $("#app").hidden = true;
    Login.mount(gate, Object.assign({ onSuccess: verify, back: { href: "index.html", label: "← Back to website" } }, opts || {}));
  }
  async function verify() {
    try { await HApi.get("/api/admin/me"); }
    catch (e) {
      if (e.status === 403) {
        if (/blocked/.test(e.message)) { await HApi.signOut(); return showGate({ notice: { type: "error", text: Login.t("blocked") } }); }
        let who = ""; try { const r = await HApi.me(); who = r.user.email || r.user.phone || ""; } catch (_) {}
        await HApi.signOut();
        return showGate({ notice: { type: "error", text: (who ? who : "This account") + " is not the admin account. Sign in with the admin email using Google or GitHub." } });
      }
      if (e.status === 401) { await HApi.signOut(); return showGate({ notice: { type: "info", text: "Please sign in again." } }); }
      return showGate({ notice: { type: "error", text: errText(e), action: { label: "Retry", fn: verify } } });
    }
    gate.hidden = true; gate.innerHTML = ""; document.body.classList.remove("lg-locked"); $("#app").hidden = false;
    const u = HApi.user() || {};
    let me = {}; try { me = (await HApi.me()).user || {}; } catch (_) {}
    const email = me.email || u.email || "";
    $("#me").innerHTML = `<span class="av">${esc(initials(email))}</span><div><b>Admin</b><small>${esc(email)}</small></div>`;
    HApi.get("/api/admin/messages").then(r => { const n = r.messages.filter(m => m.status === "new").length, b = $("#inboxBadge"); if (b) { b.hidden = !n; b.textContent = n; } }).catch(() => {});
    route();
  }
  async function signOut() { await HApi.signOut(); location.hash = ""; location.reload(); }

  /* ---------- রাউটার ---------- */
  const host = $("#view"); let view = host;
  const PAGES = {
    dashboard: ["Dashboard", pDashboard], users: ["Users", pUsers], kernel: ["Kernel · App control", pKernel],
    apk: ["App & APK", pApk], inbox: ["Inbox", pInbox], reviews: ["Reviews", pReviews], news: ["Announcements", pNews], resources: ["Resources", pResources], logs: ["Activity log", pLogs],
  };
  let seq = 0;
  async function route() {
    const key = PAGES[location.hash.slice(1)] ? location.hash.slice(1) : "dashboard", [title, fn] = PAGES[key], my = ++seq;
    $("#pageTitle").textContent = title; document.title = title + " · HumiraAI Admin";
    $$("#nav a").forEach(a => a.classList.toggle("on", a.dataset.p === key)); closeSide();
    view = document.createElement("div"); host.replaceChildren(view); view.innerHTML = `<div class="loading">Loading…</div>`;
    const box = view;
    try { await fn(); }
    catch (e) {
      if (my !== seq) return;
      if (e.status === 401) return showGate({ notice: { type: "info", text: "Your session ended. Please sign in again." } });
      box.innerHTML = `<div class="errbox"><b>Could not load this page</b>${esc(errText(e))}<br><br><button class="btn btn-primary btn-sm" id="retry">Retry</button></div>`;
      $("#retry").onclick = route;
    }
  }
  addEventListener("hashchange", () => { if (!$("#app").hidden) route(); });
  const busy = async (btn, fn) => { btn.disabled = true; try { await fn(); } catch (e) { toast(errText(e)); } finally { btn.disabled = false; } };

  /* ============ ১) Dashboard ============ */
  async function pDashboard() {
    const v = view;
    const [o, st, rl] = await Promise.all([HApi.get("/api/admin/overview"), HApi.get("/api/admin/status"), HApi.get("/api/admin/releases")]);
    const t = o.totals, s = st.status || {}, live = (rl.releases || []).find(r => r.published);
    const cards = [["Total users", t.users, "#8b5cff", "all time"], ["Active · 24h", t.active1, "#4ee0a8", "last 24 hours"], ["Active · 7 days", t.active7, "#43dfff", "last 7 days"], ["New · 30 days", t.new30, "#e04cff", "joined recently"],
      ["Chats", t.chats, "#ffb84d", "saved in cloud"], ["Messages", t.messages, "#ff6bb5", "saved in cloud"], ["APK downloads", t.downloads, "#4ee0a8", "all releases"], ["Blocked", t.blocked, "#ff6b81", "users"]];
    const max = Math.max(1, ...o.signups.map(x => x.v)), umax = Math.max(1, ...o.usage.map(x => x.count));
    const mon = m => new Date(m + "-01T00:00:00Z").toLocaleString("en", { month: "short", timeZone: "UTC" });
    const state = s.locked ? ["bad", "LOCKED"] : s.maintenance ? ["warn", "MAINTENANCE"] : ["ok", "NORMAL"];
    v.innerHTML = `
      <div class="pg-head"><div><h2>Overview</h2><p>Live numbers from your backend.</p></div></div>
      <div class="stat-grid">${cards.map(c => `<div class="stat" style="--c:${c[2]}"><small>${c[0]}</small><strong>${num(c[1])}</strong><em>${c[3]}</em></div>`).join("")}</div>
      <div class="cols2">
        <div class="panel"><h2>New users per month</h2><div class="sub">Last 6 months (users who existed before Phase 2 are counted in the month they were first migrated).</div>
          <div class="bars">${o.signups.map(x => `<div class="bar"><b>${x.v}</b><i style="height:${Math.round(x.v / max * 100)}%"></i><span>${mon(x.m)}</span></div>`).join("")}</div></div>
        <div class="panel"><h2>System state</h2><div class="sub">What the app and website are told right now.</div>
          <div class="kv" style="margin-bottom:16px"><div><small>Kernel</small><b><span class="chip-s ${state[0]}">${state[1]}</span></b></div><div><small>Min version</small><b>${esc(s.minVersion || "—")}</b></div><div><small>Live APK</small><b>${live ? "v" + esc(live.version) : "none"}</b></div></div>
          <div class="row"><a class="btn btn-glass btn-sm" href="#kernel">${ic("kernel")} Kernel</a><a class="btn btn-glass btn-sm" href="#apk">${ic("apk")} APK</a></div></div>
      </div>
      <div class="cols2e">
        <div class="panel"><h2>Most used features</h2><div class="sub">Total uses across all users.</div>
          ${o.usage.length ? `<div class="hbar">${o.usage.map(u => `<div><span title="${esc(u.feature)}">${esc(u.feature)}</span><i style="width:${Math.max(3, Math.round(u.count / umax * 100))}%"></i><span>${num(u.count)}</span></div>`).join("")}</div>` : `<div class="empty-s">No usage recorded yet.</div>`}</div>
        <div class="panel"><h2>App versions in use</h2><div class="sub">Which version users run.</div>
          ${o.versions.length ? `<div class="hbar">${o.versions.map(v => `<div><span>v${esc(v.version)}</span><i style="width:${Math.max(3, Math.round(v.count / o.versions[0].count * 100))}%"></i><span>${num(v.count)}</span></div>`).join("")}</div>` : `<div class="empty-s">No version data yet.</div>`}</div>
      </div>`;
  }

  /* ============ ২) Users ============ */
  async function pUsers() {
    const v = view;
    const { users } = await HApi.get("/api/admin/users");
    let q = "", f = "all";
    const week = 7 * 864e5;
    const list = () => users.filter(u => (f === "all" || (f === "blocked" ? u.blocked : Date.now() - Date.parse(u.lastActive || 0) < week)) && (!q || ((u.name || "") + " " + (u.email || "")).toLowerCase().includes(q)))
      .sort((a, b) => (Date.parse(b.lastActive || 0) || 0) - (Date.parse(a.lastActive || 0) || 0));
    const body = () => { const l = list(); return l.length ? l.map(u => `<tr><td><div class="who">${avatar(u)}<div><b>${esc(u.name || "—")}</b><small>${esc(u.email || "")}</small></div></div></td><td>${esc(u.device || "—")}${u.android ? `<br><small class="muted">Android ${u.android}</small>` : ""}</td><td>${esc(u.appVersion || "—")}</td><td>${ago(u.lastActive)}</td><td>${date(u.createdAt)}</td><td>${u.blocked ? '<span class="chip-s bad">Blocked</span>' : '<span class="chip-s ok">Active</span>'}</td><td><div class="act"><button class="btn btn-xs ${u.blocked ? "btn-glass" : "btn-danger"}" data-blk="${esc(u.id)}">${u.blocked ? "Unblock" : "Block"}</button></div></td></tr>`).join("") : `<tr><td colspan="7"><div class="empty-s" style="text-align:center">No users match.</div></td></tr>`; };
    v.innerHTML = `<div class="pg-head"><div><h2>Users</h2><p><span id="uCount">${users.length}</span> accounts. Blocking stops sign-in and cloud sync (not the public AI gateway).</p></div><button class="btn btn-glass btn-sm" id="csv">${ic("download")} Export CSV</button></div>
      <div class="toolbar-a"><label class="filter-search">${ic("search")}<input id="uq" type="search" placeholder="Search name or email…"></label>
        <div class="chips"><button class="chip on" data-f="all">All</button><button class="chip" data-f="active">Active 7d</button><button class="chip" data-f="blocked">Blocked</button></div></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>User</th><th>Device</th><th>App</th><th>Last active</th><th>Joined</th><th>Status</th><th></th></tr></thead><tbody id="ub">${body()}</tbody></table></div>`;
    const redraw = () => { $("#ub").innerHTML = body(); $("#uCount").textContent = users.length; };
    v.oninput = e => { if (e.target.id === "uq") { q = e.target.value.trim().toLowerCase(); redraw(); } };
    v.onclick = async e => {
      const c = e.target.closest("[data-f]"); if (c) { f = c.dataset.f; $$(".chip", v).forEach(x => x.classList.toggle("on", x === c)); return redraw(); }
      if (e.target.closest("#csv")) {
        const cell = v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
        const rows = [["name", "email", "device", "android", "appVersion", "lastActive", "createdAt", "blocked"], ...users.map(u => [u.name, u.email, u.device, u.android, u.appVersion, u.lastActive, u.createdAt, u.blocked])];
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + rows.map(r => r.map(cell).join(",")).join("\n")], { type: "text/csv" })); a.download = "humira-users.csv"; a.click(); return;
      }
      const b = e.target.closest("[data-blk]"); if (!b) return;
      const u = users.find(x => x.id === b.dataset.blk), to = !u.blocked;
      if (!(await ask(to ? "Block this user?" : "Unblock this user?", `${u.email || u.name}` + (to ? " will no longer be able to sign in or sync chats." : " will be able to sign in again."), to ? "Block" : "Unblock", to))) return;
      busy(b, async () => { await HApi.put("/api/admin/users/" + encodeURIComponent(u.id) + "/block", { blocked: to }); u.blocked = to; redraw(); toast(to ? "User blocked" : "User unblocked"); });
    };
  }

  /* ============ ৩) Kernel (অ্যাপ কন্ট্রোল) ============ */
  async function pKernel() {
    const v = view;
    const { status: s0 } = await HApi.get("/api/admin/status"); let s = s0 || { locked: false, maintenance: false, message: "", minVersion: "" };
    const banner = () => { const k = s.locked ? ["bad", "lock", "App is LOCKED", "Apps that check the kernel will show the lock message and stop."] : s.maintenance ? ["warn", "kernel", "Maintenance mode", "Apps and the website show your message; the app should pause."] : ["ok", "shield", "Everything normal", "No restrictions are active."]; return `<div class="state-banner ${k[0]}">${ic(k[1])}<div><b>${k[2]}</b><small>${k[3]}</small></div></div>`; };
    v.innerHTML = `<div class="pg-head"><div><h2>Kernel · App control</h2><p>One switchboard for the Android app and the website. Last saved: ${s0 ? ago(s.updatedAt) : "never"}.</p></div></div>
      <div id="kb">${banner()}</div>
      <div class="panel"><div class="sw-row"><div><b>Lock the app</b><small>Emergency stop. The app shows your message and cannot be used until you unlock.</small></div><label class="switch"><input type="checkbox" id="kLock" ${s.locked ? "checked" : ""}><span></span></label></div>
        <div class="sw-row"><div><b>Maintenance mode</b><small>Planned downtime. Shows your message to everyone; the app should pause.</small></div><label class="switch"><input type="checkbox" id="kMaint" ${s.maintenance ? "checked" : ""}><span></span></label></div>
        <div class="field" style="margin-top:14px"><label for="kMsg">Message shown to users</label><textarea id="kMsg" maxlength="500" placeholder="e.g. We are upgrading. Back in 30 minutes.">${esc(s.message)}</textarea><small>Up to 500 characters.</small></div>
        <div class="field"><label for="kMin">Minimum allowed app version</label><input id="kMin" maxlength="50" value="${esc(s.minVersion)}" placeholder="e.g. 1.2 (leave empty for no minimum)"><small>Apps older than this should ask users to update. Leave empty to allow all versions.</small></div>
        <div class="row"><button class="btn btn-primary" id="kSave">Save changes</button><span class="muted" style="font-size:13.5px">Takes effect when apps/website next check.</span></div></div>
      <div class="help" style="margin-top:18px"><b>How the app uses this:</b> the app reads <code>GET /api/public/config</code> on start/resume → <code>status.locked</code>, <code>status.maintenance</code>, <code>status.message</code>, <code>status.minVersion</code>. <b>Website:</b> when Lock or Maintenance is ON, every signed-in visitor sees a full-screen message (only you, the admin, can still enter). While Lock is ON the cloud-sync routes also answer <code>423 app locked</code> for everyone except you. <b>Android app:</b> it must read this endpoint to stop itself.</div>`;
    v.onclick = async e => {
      const b = e.target.closest("#kSave"); if (!b) return;
      const want = { locked: $("#kLock").checked, maintenance: $("#kMaint").checked, message: $("#kMsg").value.trim(), minVersion: $("#kMin").value.trim() };
      if (want.locked && !s.locked && !(await ask("Lock the app?", "Every app that checks the kernel will be stopped until you unlock it.", "Lock now", true))) return;
      busy(b, async () => { s = (await HApi.put("/api/admin/status", want)).status; $("#kb").innerHTML = banner(); toast("Saved ✓"); });
    };
  }

  /* ============ ৪) App & APK ============ */
  async function pApk() {
    const v = view;
    let { releases } = await HApi.get("/api/admin/releases");
    const draw = () => {
      const live = releases.find(r => r.published);
      v.innerHTML = `<div class="pg-head"><div><h2>App &amp; APK</h2><p>The newest <b>visible</b> release is what the website's Download button and the app use.</p></div></div>
      <div class="panel" style="margin-bottom:18px"><h2>Live release</h2><div class="sub">Shown on your website right now.</div>
        ${live ? `<div class="live-card"><div><div class="big">v${esc(live.version)}</div><span class="chip-s ok">Live</span>${live.forceUpdate ? ' <span class="chip-s warn">Force update</span>' : ""}</div>
          <div class="kv"><div><small>Size</small><b>${esc(live.size || "—")}</b></div><div><small>Published</small><b>${date(live.createdAt)}</b></div><div><small>Downloads</small><b>${num(live.downloads)}</b></div></div>
          <div class="row"><a class="btn btn-glass btn-sm" href="${esc(live.url)}" target="_blank" rel="noopener">${ic("link")} Test link</a></div></div>` : `<div class="empty-s">No live release yet — the website shows "Coming soon". Publish one below.</div>`}</div>
      <div class="cols2e" style="margin-top:0"><div class="panel"><h2>Publish a new APK</h2><div class="sub">The new version becomes live immediately.</div>
        <form id="rel"><div class="f2"><div class="field"><label for="rV">Version *</label><input id="rV" required maxlength="50" placeholder="e.g. 1.1"></div><div class="field"><label for="rS">File size</label><input id="rS" maxlength="50" placeholder="e.g. 24 MB"></div></div>
        <div class="field"><label for="rU">Direct APK link (https) *</label><input id="rU" type="url" required placeholder="https://github.com/…/releases/download/v1.1/humira.apk"></div>
        <div class="field"><label for="rN">What's new</label><textarea id="rN" maxlength="2000" placeholder="Short release notes"></textarea></div>
        <label class="row" style="margin-bottom:16px;cursor:pointer"><input type="checkbox" id="rF"> <span>Force update (users must update)</span></label>
        <button class="btn btn-primary" type="submit">${ic("download")} Publish</button></form></div>
      <div class="help"><b>How to replace the APK (4 steps)</b><ol><li>GitHub repo → <b>Releases → Draft a new release</b> → upload the new <code>.apk</code> → Publish.</li><li>Right-click the APK file in the release → <b>Copy link address</b> (must start with <code>https://</code>).</li><li>Paste it here with the new version number → <b>Publish</b>.</li><li>The website Download button switches to the new link instantly. Old versions stay in history below.</li></ol><br>Wrong release? Click <b>Hide</b> on it — the previous version becomes live again.</div></div>
      <h2 style="font-size:18px;margin:26px 0 12px">Release history</h2>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Version</th><th>Published</th><th>Size</th><th class="num">Downloads</th><th>Status</th><th></th></tr></thead><tbody>${releases.length ? releases.map(r => `<tr><td><b>v${esc(r.version)}</b>${r.forceUpdate ? ' <span class="chip-s warn">force</span>' : ""}${r.notes ? `<br><small class="muted">${esc(r.notes.slice(0, 80))}</small>` : ""}</td><td>${date(r.createdAt)}</td><td>${esc(r.size || "—")}</td><td class="num">${num(r.downloads)}</td><td>${!r.published ? '<span class="chip-s off">Hidden</span>' : r === live ? '<span class="chip-s ok">Live</span>' : '<span class="chip-s off">Older</span>'}</td><td><div class="act"><button class="btn btn-xs btn-glass" data-copy="${esc(r.id)}">${ic("link")}</button><button class="btn btn-xs btn-glass" data-vis="${esc(r.id)}">${r.published ? "Hide" : "Show"}</button><button class="btn btn-xs btn-danger" data-del="${esc(r.id)}">${ic("trash")}</button></div></td></tr>`).join("") : `<tr><td colspan="6"><div class="empty-s" style="text-align:center">No releases yet.</div></td></tr>`}</tbody></table></div>`;
    };
    draw();
    const reload = async () => { releases = (await HApi.get("/api/admin/releases")).releases; draw(); };
    v.onsubmit = async e => {
      e.preventDefault(); const b = $("button[type=submit]", v);
      busy(b, async () => {
        await HApi.post("/api/admin/releases", { version: $("#rV").value.trim(), url: $("#rU").value.trim(), size: $("#rS").value.trim(), notes: $("#rN").value.trim(), forceUpdate: $("#rF").checked });
        toast("Published ✓ — website updated"); await reload();
      });
    };
    v.onclick = async e => {
      const c = e.target.closest("[data-copy]"), v = e.target.closest("[data-vis]"), d = e.target.closest("[data-del]");
      if (c) { const r = releases.find(x => x.id === c.dataset.copy); try { await navigator.clipboard.writeText(r.url); toast("APK link copied ✓"); } catch (_) { toast(r.url); } }
      if (v) { const r = releases.find(x => x.id === v.dataset.vis); busy(v, async () => { await HApi.put("/api/admin/releases/" + encodeURIComponent(r.id), { published: !r.published }); toast(r.published ? "Hidden" : "Visible"); await reload(); }); }
      if (d) { const r = releases.find(x => x.id === d.dataset.del); if (await ask("Delete v" + r.version + "?", "This removes it from history permanently.", "Delete", true)) busy(d, async () => { await HApi.del("/api/admin/releases/" + encodeURIComponent(r.id)); toast("Deleted"); await reload(); }); }
    };
  }

  /* ============ ৫) Announcements ============ */
  async function pNews() {
    const v = view;
    let { announcements } = await HApi.get("/api/admin/announcements");
    const lv = { info: "off", warning: "warn", critical: "bad" };
    const draw = () => {
      v.innerHTML = `<div class="pg-head"><div><h2>Announcements</h2><p>The newest <b>visible</b> announcement appears as a bar at the top of your website.</p></div></div>
      <div class="cols2e" style="margin-top:0"><div class="panel"><h2>New announcement</h2><div class="sub">Visible to every visitor right away.</div>
        <form id="nf"><div class="field"><label for="nT">Title *</label><input id="nT" required maxlength="200" placeholder="e.g. Version 1.1 is out"></div>
        <div class="field"><label for="nB">Message</label><textarea id="nB" maxlength="2000" placeholder="Optional details"></textarea></div>
        <div class="field"><label for="nL">Importance</label><select id="nL"><option value="info">Info (purple bar)</option><option value="warning">Warning (amber bar)</option><option value="critical">Critical (red bar)</option></select></div>
        <button class="btn btn-primary" type="submit">${ic("plus")} Post</button></form></div>
      <div class="panel"><h2>All announcements</h2><div class="sub">${announcements.length} total</div>
        ${announcements.length ? announcements.map(a => `<div class="news-item"><div><b>${esc(a.title)}</b> <span class="chip-s ${lv[a.level]}">${esc(a.level)}</span> ${a.active ? "" : '<span class="chip-s off">hidden</span>'}${a.body ? `<p>${esc(a.body)}</p>` : ""}<small>${dtime(a.createdAt)}</small></div><div class="act"><button class="btn btn-xs btn-glass" data-vis="${esc(a.id)}">${a.active ? "Hide" : "Show"}</button><button class="btn btn-xs btn-danger" data-del="${esc(a.id)}">${ic("trash")}</button></div></div>`).join("") : `<div class="empty-s">Nothing posted yet.</div>`}</div></div>`;
    };
    draw();
    const reload = async () => { announcements = (await HApi.get("/api/admin/announcements")).announcements; draw(); };
    v.onsubmit = e => { e.preventDefault(); busy($("button[type=submit]", v), async () => { await HApi.post("/api/admin/announcements", { title: $("#nT").value.trim(), body: $("#nB").value.trim(), level: $("#nL").value }); toast("Posted ✓"); await reload(); }); };
    v.onclick = async e => {
      const v = e.target.closest("[data-vis]"), d = e.target.closest("[data-del]");
      if (v) { const a = announcements.find(x => x.id === v.dataset.vis); busy(v, async () => { await HApi.put("/api/admin/announcements/" + encodeURIComponent(a.id), { active: !a.active }); await reload(); }); }
      if (d) { const a = announcements.find(x => x.id === d.dataset.del); if (await ask("Delete this announcement?", a.title, "Delete", true)) busy(d, async () => { await HApi.del("/api/admin/announcements/" + encodeURIComponent(a.id)); toast("Deleted"); await reload(); }); }
    };
  }

  /* ============ ৬) Resources (ওয়েবসাইটের গাইড) ============ */
  const parseBody = t => { const out = []; let ul = null; for (const raw of String(t).split("\n")) { const l = raw.trim(); if (!l) { ul = null; continue; } if (l.startsWith("# ")) { ul = null; out.push({ h: l.slice(2).trim() }); } else if (/^[-•*] /.test(l)) { if (!ul) { ul = []; out.push({ ul }); } ul.push(l.slice(2).trim()); } else { ul = null; out.push({ p: l }); } } return out; };
  const bodyText = b => (b || []).map(x => x.h !== undefined ? "# " + x.h : x.p !== undefined ? x.p : (x.ul || []).map(i => "- " + i).join("\n")).join("\n\n");
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50);

  async function pResources() {
    const v = view;
    let { resources } = await HApi.get("/api/admin/resources");
    const draw = () => {
      v.innerHTML = `<div class="pg-head"><div><h2>Resources</h2><p>Guides visitors can read and download on your website. Once you add one here, the website uses this list instead of the sample guides.</p></div><button class="btn btn-primary" id="newR">${ic("plus")} New resource</button></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Title</th><th>Category</th><th>Min</th><th>Status</th><th></th></tr></thead><tbody>${resources.length ? resources.map(r => `<tr><td><b>${esc(r.title)}</b><br><small class="muted">${esc(r.id)}</small></td><td>${esc(r.cat)}</td><td>${r.min}</td><td>${r.published ? '<span class="chip-s ok">Published</span>' : '<span class="chip-s off">Draft</span>'}</td><td><div class="act"><button class="btn btn-xs btn-glass" data-edit="${esc(r.id)}">${ic("edit")} Edit</button><button class="btn btn-xs btn-danger" data-del="${esc(r.id)}">${ic("trash")}</button></div></td></tr>`).join("") : `<tr><td colspan="5"><div class="empty-s" style="text-align:center">No resources in the database yet — the website currently shows its built-in samples.</div></td></tr>`}</tbody></table></div>`;
    };
    draw();
    const reload = async () => { resources = (await HApi.get("/api/admin/resources")).resources; draw(); };
    function editor(r) {
      const isNew = !r; r = r || { id: "", cat: "Guide", title: "", min: 3, summary: "", body: [], file: "", published: true };
      openDlg(`<h3>${isNew ? "New resource" : "Edit resource"}</h3><form id="rf">
        <div class="field"><label for="eT">Title *</label><input id="eT" required maxlength="200" value="${esc(r.title)}"></div>
        <div class="f2"><div class="field"><label for="eC">Category *</label><input id="eC" required maxlength="40" list="cats" value="${esc(r.cat)}"><datalist id="cats"><option>Guide</option><option>Tips</option><option>Install</option><option>Policy</option></datalist></div>
          <div class="field"><label for="eM">Read time (minutes)</label><input id="eM" type="number" min="1" max="600" value="${r.min}"></div></div>
        <div class="field"><label for="eI">ID (web address)</label><input id="eI" maxlength="60" value="${esc(r.id)}" ${isNew ? "" : "readonly"} placeholder="auto from title, e.g. getting-started"><small>Letters a–z, digits and “-” only. Cannot change later.</small></div>
        <div class="field"><label for="eS">Short summary</label><input id="eS" maxlength="500" value="${esc(r.summary)}"></div>
        <div class="field"><label for="eB">Content</label><textarea id="eB" rows="10" placeholder="# Heading&#10;A paragraph of text.&#10;&#10;- bullet one&#10;- bullet two">${esc(bodyText(r.body))}</textarea><small>Start a line with <b># </b> for a heading, <b>- </b> for a bullet; any other line is a paragraph.</small></div>
        <div class="field"><label for="eF">Download file link (optional, https)</label><input id="eF" type="url" value="${esc(r.file || "")}" placeholder="Leave empty to download the text as .txt"></div>
        <label class="row" style="margin-bottom:16px;cursor:pointer"><input type="checkbox" id="eP" ${r.published ? "checked" : ""}> <span>Published (visible on website)</span></label>
        <div class="dlg-foot"><button class="btn btn-glass" type="button" data-r="x">Cancel</button><button class="btn btn-primary" type="submit">Save</button></div></form>`, true);
      dbox.onclick = e => { if (e.target.closest("[data-r]")) closeDlg(); };
      $("#rf").onsubmit = e => {
        e.preventDefault(); const id = ($("#eI").value.trim() || slug($("#eT").value));
        if (!/^[a-z0-9][a-z0-9-]{1,59}$/.test(id)) return toast("Please type an ID (letters a–z, digits, “-”).");
        const body = parseBody($("#eB").value); if (!body.length) return toast("Content cannot be empty.");
        busy($("button[type=submit]", dbox), async () => {
          await HApi.put("/api/admin/resources/" + encodeURIComponent(id), { cat: $("#eC").value.trim(), title: $("#eT").value.trim(), min: Math.max(1, parseInt($("#eM").value, 10) || 3), summary: $("#eS").value.trim(), body, file: $("#eF").value.trim(), published: $("#eP").checked });
          closeDlg(); toast("Saved ✓"); await reload();
        });
      };
    }
    v.onclick = async e => {
      if (e.target.closest("#newR")) return editor();
      const ed = e.target.closest("[data-edit]"), d = e.target.closest("[data-del]");
      if (ed) editor(resources.find(x => x.id === ed.dataset.edit));
      if (d) { const r = resources.find(x => x.id === d.dataset.del); if (await ask("Delete “" + r.title + "”?", "It disappears from the website.", "Delete", true)) busy(d, async () => { await HApi.del("/api/admin/resources/" + encodeURIComponent(r.id)); toast("Deleted"); await reload(); }); }
    };
  }

  /* ============ ৭) Activity log ============ */
  /* ============ Inbox (ইউজারের মেসেজ) ============ */
  async function pInbox() {
    const v = view;
    const { messages } = await HApi.get("/api/admin/messages");
    let f = "all";
    const badge = () => { const n = messages.filter(m => m.status === "new").length, b = $("#inboxBadge"); if (b) { b.hidden = !n; b.textContent = n; } };
    const list = () => messages.filter(m => f === "all" || m.status === f);
    const chip = m => `<span class="chip-s ${m.status === "new" ? "bad" : m.status === "done" ? "ok" : ""}">${m.status === "new" ? "New" : m.status === "done" ? "Done" : "Read"}</span>`;
    const body = () => { const l = list(); return l.length ? l.map(m => `<div class="panel msg-card"><div class="msg-top"><div><b>${esc(m.name || "—")}</b> <small class="muted">${esc(m.email)}</small></div><div>${chip(m)} <small class="muted">${dtime(m.createdAt)}</small></div></div><p class="msg-body">${esc(m.message)}</p><div class="act"><a class="btn btn-xs btn-primary" href="mailto:${esc(m.email)}?subject=${encodeURIComponent("Re: HumiraAI support")}">${ic("mail")} Reply by email</a>${m.status !== "done" ? `<button class="btn btn-xs btn-glass" data-st="done" data-id="${esc(m.id)}">Mark done</button>` : `<button class="btn btn-xs btn-glass" data-st="new" data-id="${esc(m.id)}">Reopen</button>`}${m.status === "new" ? `<button class="btn btn-xs btn-glass" data-st="read" data-id="${esc(m.id)}">Mark read</button>` : ""}<button class="btn btn-xs btn-danger" data-rm="${esc(m.id)}">Delete</button></div></div>`).join("") : `<div class="empty-s" style="text-align:center">No messages here.</div>`; };
    v.innerHTML = `<div class="pg-head"><div><h2>Inbox</h2><p>${messages.length} message${messages.length === 1 ? "" : "s"} from the website contact form.</p></div></div>
      <div class="toolbar-a"><div class="chips"><button class="chip on" data-f="all">All</button><button class="chip" data-f="new">New</button><button class="chip" data-f="read">Read</button><button class="chip" data-f="done">Done</button></div></div><div id="ib" class="msg-list">${body()}</div>`;
    badge();
    const redraw = () => { $("#ib").innerHTML = body(); badge(); };
    v.onclick = async e => {
      const c = e.target.closest("[data-f]"); if (c) { f = c.dataset.f; $$(".chip", v).forEach(x => x.classList.toggle("on", x === c)); return redraw(); }
      const s = e.target.closest("[data-st]"); if (s) return busy(s, async () => { const m = messages.find(x => x.id === s.dataset.id); await HApi.put("/api/admin/messages/" + encodeURIComponent(m.id), { status: s.dataset.st }); m.status = s.dataset.st; redraw(); });
      const d = e.target.closest("[data-rm]"); if (d && await ask("Delete this message?", "This cannot be undone.", "Delete", true)) busy(d, async () => { await HApi.del("/api/admin/messages/" + encodeURIComponent(d.dataset.rm)); messages.splice(messages.findIndex(x => x.id === d.dataset.rm), 1); redraw(); toast("Deleted"); });
    };
  }

  /* ============ Reviews (মন্তব্য মডারেশন) ============ */
  async function pReviews() {
    const v = view;
    const { comments } = await HApi.get("/api/admin/comments");
    const stars = n => n ? "★".repeat(n) + "☆".repeat(5 - n) : "—";
    const body = () => comments.length ? comments.map(c => `<tr><td><b>${esc(c.name)}</b><br><small class="muted">${dtime(c.createdAt)}</small></td><td style="color:#ffb84d;white-space:nowrap">${stars(c.rating)}</td><td style="max-width:420px;overflow-wrap:anywhere;white-space:pre-wrap">${esc(c.body)}</td><td>${c.hidden ? '<span class="chip-s bad">Hidden</span>' : '<span class="chip-s ok">Visible</span>'}</td><td><div class="act"><button class="btn btn-xs btn-glass" data-hide="${esc(c.id)}">${c.hidden ? "Show" : "Hide"}</button><button class="btn btn-xs btn-danger" data-rm="${esc(c.id)}">Delete</button></div></td></tr>`).join("") : `<tr><td colspan="5"><div class="empty-s" style="text-align:center">No comments yet.</div></td></tr>`;
    v.innerHTML = `<div class="pg-head"><div><h2>Reviews</h2><p>${comments.length} comment${comments.length === 1 ? "" : "s"}. Hidden comments disappear from the website.</p></div></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>User</th><th>Rating</th><th>Comment</th><th>Status</th><th></th></tr></thead><tbody id="rb">${body()}</tbody></table></div>`;
    const redraw = () => { $("#rb").innerHTML = body(); };
    v.onclick = async e => {
      const h = e.target.closest("[data-hide]"); if (h) return busy(h, async () => { const c = comments.find(x => x.id === h.dataset.hide); await HApi.put("/api/admin/comments/" + encodeURIComponent(c.id), { hidden: !c.hidden }); c.hidden = !c.hidden; redraw(); toast(c.hidden ? "Hidden" : "Visible again"); });
      const d = e.target.closest("[data-rm]"); if (d && await ask("Delete this comment?", "It will be removed permanently.", "Delete", true)) busy(d, async () => { await HApi.del("/api/admin/comments/" + encodeURIComponent(d.dataset.rm)); comments.splice(comments.findIndex(x => x.id === d.dataset.rm), 1); redraw(); toast("Deleted"); });
    };
  }

  async function pLogs() {
    const v = view;
    const { logs } = await HApi.get("/api/admin/logs");
    const nice = a => ({ "user.block": "Blocked a user", "user.unblock": "Unblocked a user", "kernel.update": "Changed kernel settings", "release.publish": "Published APK", "release.show": "Showed release", "release.hide": "Hid release", "release.delete": "Deleted release", "announcement.create": "Posted announcement", "announcement.show": "Showed announcement", "announcement.hide": "Hid announcement", "announcement.delete": "Deleted announcement", "resource.save": "Saved resource", "resource.delete": "Deleted resource", "message.delete": "Deleted a message", "comment.hide": "Hid a comment", "comment.show": "Showed a comment", "comment.delete": "Deleted a comment" }[a] || a);
    v.innerHTML = `<div class="pg-head"><div><h2>Activity log</h2><p>Last ${logs.length} admin actions.</p></div></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>When</th><th>Admin</th><th>Action</th><th>Detail</th></tr></thead><tbody>${logs.length ? logs.map(l => `<tr><td>${dtime(l.at)}</td><td>${esc(l.actor)}</td><td><b>${esc(nice(l.action))}</b></td><td class="muted">${esc(l.detail)}</td></tr>`).join("") : `<tr><td colspan="4"><div class="empty-s" style="text-align:center">No actions yet.</div></td></tr>`}</tbody></table></div>`;
  }

  /* ---------- শুরু ---------- */
  const hh = Login.consumeHash();   // GitHub-লগইন থেকে ফেরা
  if (hh && hh.recovery) showGate({ startView: "newpass" });
  else if (hh && hh.error) showGate({ notice: { type: "error", text: hh.error } });
  else if (HApi.signedIn()) verify(); else { let i = null; try { i = sessionStorage.getItem("humira_idle"); sessionStorage.removeItem("humira_idle"); } catch (e) {} showGate(i ? { notice: { type: "info", text: "Signed out after inactivity. Please sign in again." } } : undefined); }
})();
