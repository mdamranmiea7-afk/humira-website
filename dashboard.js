(async function () {
  const { $, $$, icon, esc, toast, fmtDate, ago, avatar, safeUrl, monthBuckets, lineChart } = UI, C = HStore.config;
  try { await HStore.init(); } catch (e) { $("#boot").textContent = UI.friendly(e); return; }
  const me = HStore.user;
  if (!me) { location.replace("index.html?login"); return; }
  $("#boot").hidden = true; $("#app").hidden = false;

  const NAV = [["dashboard", "Dashboard", "dashboard"], ["apps", "My Apps", "apps"], ["downloads", "Downloads", "download"], ["updates", "Update History", "history"], ["profile", "Profile", "user"], ["settings", "Settings", "settings"], ["support", "Support", "help"]];
  $("#nav").innerHTML = NAV.map(n => `<button class="nav-item" data-v="${n[0]}">${icon(n[2])}${n[1]}</button>`).join("") + (me.isAdmin ? `<a class="nav-item" href="admin.html">${icon("crown")}Admin Panel</a>` : "");
  $("#siteLink").innerHTML = icon("globe") + "Website"; $("#logout").innerHTML = icon("logout") + "Logout"; $("#sbBtn").innerHTML = icon("menu");
  $("#who").innerHTML = `${avatar(me)}<div><b>${esc(me.name)}</b><small>${esc(me.email)}</small></div>`;
  $("#logout").onclick = async () => { await HStore.logout(); location.href = "index.html"; };
  const sb = $("#sidebar"), sc = $("#scrim"); const tgl = o => { sb.classList.toggle("open", o); sc.classList.toggle("open", o); };
  $("#sbBtn").onclick = () => tgl(true); sc.onclick = () => tgl(false);

  let status = {}, releases = [], dls = [], ann = [];
  async function loadAll() {
    [status, releases, dls, ann] = await Promise.all([HStore.getStatus().catch(() => ({})), HStore.listReleases().catch(() => []), HStore.myDownloads().catch(() => []), HStore.listAnnouncements().catch(() => [])]);
    const n = [];
    if (status.locked) n.push(`<div class="notice bad">${icon("lock")}<span><b>App is locked by the administrator</b><br>${esc(status.message || "")}</span></div>`);
    else if (status.maintenance) n.push(`<div class="notice">${icon("wrench")}<span><b>Maintenance mode</b><br>${esc(status.message || "We'll be back soon.")}</span></div>`);
    ann.slice(0, 2).forEach(a => n.push(`<div class="notice info">${icon("bell")}<span><b>${esc(a.title)}</b><br>${esc(a.body || "")}</span></div>`));
    $("#notices").innerHTML = n.join("");
  }
  const latest = () => releases[0];
  const dlBtn = (cls = "btn-primary") => { const r = latest(); return r && safeUrl(r.url) !== "#" ? `<a class="btn ${cls}" data-dl target="_blank" rel="noopener" href="${esc(safeUrl(r.url))}">${icon("download")} Download Latest APK</a>` : (C.APK_DOWNLOAD_URL ? `<a class="btn ${cls}" data-dl target="_blank" rel="noopener" href="${esc(C.APK_DOWNLOAD_URL)}">${icon("download")} Download Latest APK</a>` : `<button class="btn ${cls}" disabled>${icon("download")} No APK published yet</button>`); };
  const stat = (i, c, l, v) => `<div class="stat"><span class="si ${c}">${icon(i)}</span><div><small>${l}</small><strong>${v}</strong></div></div>`;

  const V = {
    dashboard() {
      const r = latest();
      return `<div class="panel welcome"><div class="left">${avatar(me)}<div><h2>Welcome back, ${esc(me.name)}!</h2><p>Here's your account overview.</p></div></div><span class="badge">${icon("crown")} ${me.isAdmin ? "Administrator" : "Member"}</span></div>
      <div class="stats">${stat("apps", "", "Total Apps", 1)}${stat("download", "g", "My Downloads", dls.length)}${stat("tag", "a", "Latest Version", r ? esc(r.version) : "—")}${stat("check", "c", "Account Status", me.blocked ? "Blocked" : "Active")}</div>
      <div class="grid2"><div class="panel"><h3>Your Activity <small style="color:var(--muted);font-weight:400">· downloads, last 6 months</small></h3>${lineChart(monthBuckets(dls.map(d => d.at)))}</div>
      <div class="panel"><h3>Quick Actions</h3><div class="stack">${dlBtn()}<button class="btn btn-glass" id="chk">${icon("refresh")} Check for Updates</button></div></div></div>`;
    },
    apps() {
      const r = latest();
      return `<div class="panel"><div class="row"><div class="tn"><span class="brand-mark">H</span><div><b>${esc(status.appName || "HumiraAI")} ${r ? "v" + esc(r.version) : ""}</b><small>${esc(status.appDesc || "")}</small></div></div><div class="acts">${r ? '<span class="badge ok">Latest Version</span>' : ""}${dlBtn("btn-sm btn-primary")}</div></div></div>`;
    },
    downloads() {
      return `<div class="panel"><h3>My Downloads</h3><div class="list">${dls.length ? dls.map(d => `<div class="row"><div class="tn">${icon("download")}<div><b>HumiraAI ${d.version && d.version !== "latest" ? "v" + esc(d.version) : ""}</b><small>${fmtDate(d.at)} · ${ago(d.at)}</small></div></div></div>`).join("") : '<div class="empty">No downloads yet. Press “Download APK” on the website while logged in.</div>'}</div><div style="margin-top:14px">${dlBtn()}</div></div>`;
    },
    updates() {
      return `<div class="panel"><h3>Update History</h3><div class="list">${releases.length ? releases.map((r, i) => `<div class="row"><div class="grow"><b>Version ${esc(r.version)} ${i === 0 ? '<span class="badge ok" style="padding:2px 9px;font-size:10px;margin-left:6px">Latest</span>' : ""}${r.force ? '<span class="badge warn" style="padding:2px 9px;font-size:10px;margin-left:6px">Required</span>' : ""}</b><small>${fmtDate(r.createdAt)}</small><div style="color:var(--muted);font-size:13px;margin-top:4px;white-space:pre-line">${esc(r.notes || "")}</div></div></div>`).join("") : '<div class="empty">No releases yet.</div>'}</div></div>`;
    },
    profile() {
      return `<div class="panel" style="max-width:560px"><h3>Profile</h3><div class="welcome left" style="justify-content:flex-start">${avatar(me)}<div><h2>${esc(me.name)}</h2><p>${esc(me.email)}</p></div></div>
      <form id="pf"><label class="field">Full name<input id="pn" value="${esc(me.name)}" required></label><label class="field">Email<input value="${esc(me.email)}" disabled></label><label class="field">Member since<input value="${fmtDate(me.createdAt)}" disabled></label><button class="btn btn-primary">Save changes</button></form></div>`;
    },
    settings() {
      const s = me.settings || {};
      const card = (k, i, t, d, on) => `<button class="set-card" data-set="${k}"><span class="si">${icon(i)}</span><span style="flex:1"><b>${t}</b><small>${d}</small></span><span class="switch ${on ? "on" : ""}"><i></i></span></button>`;
      return `<div class="set-grid">${card("notify", "bell", "Notifications", "Show update & announcement notices", s.notify !== false)}${card("emailNews", "mail", "Email updates", "Product news by email", !!s.emailNews)}${card("bn", "globe", "বাংলা ভাষা", "Prefer Bengali in the dashboard", !!s.bn)}</div>
      <div class="grid-eq" style="margin-top:16px"><div class="panel"><h3>Security</h3><p style="color:var(--muted);font-size:13px;margin-top:0">${HStore.mode === "firebase" ? "Your sign-in is managed securely by Firebase Authentication." : "Demo mode: passwords are stored only in this browser."}</p><button class="btn btn-glass" id="lo2">${icon("logout")} Sign out on this device</button></div>
      <div class="panel"><h3>About</h3><p style="color:var(--muted);font-size:13px;margin-top:0">HumiraAI by ${esc(C.DEVELOPER || "the HumiraAI team")}.<br>Mode: <b>${HStore.mode === "firebase" ? "Live (Firebase)" : "Demo"}</b></p><a class="btn btn-glass" href="index.html#about">${icon("info")} About us</a></div></div>`;
    },
    support() {
      return `<div class="grid-eq"><div class="panel"><h3>Contact support</h3><form id="sf"><label class="field">Subject<input id="ss" required placeholder="What do you need help with?"></label><label class="field">Message<textarea id="sm" rows="5" required></textarea></label><button class="btn btn-primary">${icon("mail")} Send via email</button></form></div>
      <div class="panel faq"><h3>FAQ</h3><details><summary>How do I install the APK?</summary><p>Download the file, open it, and allow “Install unknown apps” for your browser when Android asks.</p></details><details><summary>The app says it is locked.</summary><p>The administrator can temporarily lock the app for maintenance. Check the notice at the top of this dashboard.</p></details><details><summary>How do I update?</summary><p>Open “Update History”, then press “Download Latest APK” and install over the old version.</p></details></div></div>`;
    }
  };

  function bind(v) {
    $("#chk") && ($("#chk").onclick = async () => { await loadAll(); show(cur); const r = latest(); toast(r ? `Latest version: ${r.version}` : "No release published yet."); });
    $$("[data-dl]").forEach(a => a.onclick = () => { HStore.logDownload(latest()).catch(() => {}); });
    $("#pf") && ($("#pf").onsubmit = async e => { e.preventDefault(); try { await HStore.updateProfile({ name: $("#pn").value.trim() }); toast("Profile saved"); location.reload(); } catch (x) { toast(UI.friendly(x)); } });
    $$("[data-set]").forEach(b => b.onclick = async () => { const k = b.dataset.set, s = { ...(HStore.user.settings || {}) }; const on = k === "notify" ? s.notify === false : !s[k]; s[k] = on; try { await HStore.updateProfile({ settings: s }); } catch (x) {} b.querySelector(".switch").classList.toggle("on", on); });
    $("#lo2") && ($("#lo2").onclick = () => $("#logout").click());
    $("#sf") && ($("#sf").onsubmit = e => { e.preventDefault(); location.href = `mailto:${C.SUPPORT_EMAIL}?subject=${encodeURIComponent($("#ss").value)}&body=${encodeURIComponent($("#sm").value + "\n\n— " + me.name + " (" + me.email + ")")}`; });
  }
  let cur = "dashboard";
  function show(v) {
    cur = V[v] ? v : "dashboard";
    $$("#nav .nav-item[data-v]").forEach(b => b.classList.toggle("active", b.dataset.v === cur));
    $("#title").textContent = (NAV.find(n => n[0] === cur) || [])[1] || "Dashboard";
    $("#view").innerHTML = V[cur](); bind(cur); tgl(false);
  }
  $$("#nav [data-v]").forEach(b => b.onclick = () => { location.hash = b.dataset.v; });
  addEventListener("hashchange", () => show(location.hash.slice(1)));
  await loadAll(); show(location.hash.slice(1));
})();
