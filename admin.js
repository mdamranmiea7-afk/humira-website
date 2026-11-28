(async function () {
  const { $, $$, icon, esc, toast, fmtDate, ago, avatar, safeUrl, monthBuckets, lineChart } = UI, C = HStore.config;
  try { await HStore.init(); } catch (e) { $("#boot").textContent = UI.friendly(e); return; }
  const me = HStore.user; $("#boot").hidden = true;
  if (!me || !me.isAdmin) {
    $("#denied").hidden = false;
    $("#deniedMsg").textContent = !me ? "Please log in with an administrator account." : (HStore.mode === "firebase" ? "This account is not an administrator. Admin emails are set in config.js (ADMIN_EMAILS) and must sign in with Google." : "This account is not an administrator. In demo mode the first account created is the admin.");
    return;
  }
  $("#app").hidden = false;
  const NAV = [["dashboard", "Dashboard", "dashboard"], ["users", "Manage Users", "users"], ["apps", "App Management", "apps"], ["versions", "Version Control", "tag"], ["lock", "Lock / Unlock", "lock"], ["announce", "Announcements", "bell"], ["analytics", "Analytics", "chart"], ["settings", "Settings", "settings"]];
  $("#nav").innerHTML = NAV.map(n => `<button class="nav-item" data-v="${n[0]}">${icon(n[2])}${n[1]}</button>`).join("");
  $("#userLink").innerHTML = icon("user") + "User view"; $("#logout").innerHTML = icon("logout") + "Logout"; $("#sbBtn").innerHTML = icon("menu");
  $("#who").innerHTML = `${avatar(me)}<div><b>${esc(me.name)}</b><small>Administrator</small></div>`;
  $("#logout").onclick = async () => { await HStore.logout(); location.href = "index.html"; };
  const sb = $("#sidebar"), sc = $("#scrim"); const tgl = o => { sb.classList.toggle("open", o); sc.classList.toggle("open", o); };
  $("#sbBtn").onclick = () => tgl(true); sc.onclick = () => tgl(false);

  let D = {};
  async function load() {
    D.err = "";
    const safe = (p, fb) => p.catch(e => { D.err = UI.friendly(e); return fb; });
    const [status, releases, users, ann, dls, logs] = await Promise.all([safe(HStore.getStatus(), {}), safe(HStore.listReleases(), []), safe(HStore.listUsers(), []), safe(HStore.listAnnouncements(), []), safe(HStore.allDownloads(), []), safe(HStore.listLogs(), [])]);
    D = { ...D, status: status || {}, releases: releases || [], users: users || [], ann: ann || [], dls: dls || [], logs: logs || [] };
  }
  const log = (a, d) => HStore.addLog(a, d).catch(() => {});
  const stat = (i, c, l, v) => `<div class="stat"><span class="si ${c}">${icon(i)}</span><div><small>${l}</small><strong>${v}</strong></div></div>`;
  const latest = () => D.releases[0];
  const logRows = () => D.logs.length ? D.logs.slice(0, 8).map(l => `<div class="row"><div class="grow"><b>${esc(l.action)}</b><small>${esc(l.actor)} · ${ago(l.at)}</small></div><small>${esc(l.detail)}</small></div>`).join("") : '<div class="empty">No activity yet.</div>';
  const statusBadge = () => D.status.locked ? '<span class="badge bad">App locked</span>' : D.status.maintenance ? '<span class="badge warn">Maintenance</span>' : '<span class="badge ok">Operational</span>';

  const V = {
    dashboard() {
      const r = latest(), recent = [...D.users].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
      return `${D.err ? `<div class="notice bad">${icon("info")}<span>${esc(D.err)}</span></div>` : ""}${HStore.mode === "demo" ? `<div class="notice info">${icon("info")}<span><b>Demo mode</b> — changes are saved only in this browser. Add your Firebase keys in <code>config.js</code> to make lock/unlock and updates work for every user.</span></div>` : ""}
      <div class="stats">${stat("users", "", "Total Users", D.users.length)}${stat("download", "g", "Total Downloads", D.dls.length)}${stat("tag", "a", "Current Version", r ? esc(r.version) : "—")}${stat("shield", "c", "App Status", statusBadge())}</div>
      <div class="grid2"><div class="panel"><h3>App Management</h3><div class="row"><div class="tn"><span class="brand-mark">H</span><div><b>${esc(D.status.appName || "HumiraAI")} ${r ? "v" + esc(r.version) : ""}</b><small>${esc(D.status.appDesc || "")}</small></div></div>${r ? '<span class="badge ok">Latest Version</span>' : ""}</div><div style="margin-top:14px"><button class="btn btn-primary" data-go="versions">${icon("upload")} Upload New APK</button></div>
        <h3 style="margin-top:22px">Recent activity</h3><div class="list">${logRows()}</div></div>
      <div class="panel"><h3>Recent Users</h3><div class="list">${recent.length ? recent.map(u => `<div class="row"><div class="tn">${avatar(u)}<div><b>${esc(u.name)}</b><small>${ago(u.createdAt)}</small></div></div></div>`).join("") : '<div class="empty">No users yet.</div>'}</div></div></div>`;
    },
    users() {
      return `<div class="panel"><h3>Manage Users (${D.users.length})</h3><div class="table-wrap"><table><thead><tr><th>User</th><th>Joined</th><th>Last login</th><th>Status</th><th></th></tr></thead><tbody>${D.users.map(u => `<tr><td><div class="tn">${avatar(u)}<div><b>${esc(u.name)}</b><br><small style="color:var(--muted)">${esc(u.email)}</small></div></div></td><td>${fmtDate(u.createdAt)}</td><td>${ago(u.lastLogin)}</td><td>${u.isAdmin ? '<span class="badge">Admin</span>' : u.blocked ? '<span class="badge bad">Blocked</span>' : '<span class="badge ok">Active</span>'}</td><td>${u.isAdmin || u.uid === me.uid ? "" : `<button class="btn btn-sm ${u.blocked ? "btn-glass" : "btn-danger"}" data-block="${esc(u.uid)}" data-b="${u.blocked ? 0 : 1}">${icon(u.blocked ? "unlock" : "lock")} ${u.blocked ? "Unblock" : "Block"}</button>`}</td></tr>`).join("") || '<tr><td colspan="5" class="empty">No users yet.</td></tr>'}</tbody></table></div></div>`;
    },
    apps() {
      const s = D.status;
      return `<div class="panel" style="max-width:620px"><h3>App Management</h3><form id="appf"><label class="field">App name<input id="an" value="${esc(s.appName || "HumiraAI")}" required></label><label class="field">Short description<textarea id="ad" rows="3">${esc(s.appDesc || "")}</textarea></label><button class="btn btn-primary">Save app info</button></form></div>`;
    },
    versions() {
      return `<div class="grid-eq"><div class="panel"><h3>Publish new version</h3><form id="relf"><label class="field">Version number<input id="rv" placeholder="2.0.0" required></label><label class="field">APK download link<input id="ru" type="url" placeholder="https://github.com/…/releases/download/v2.0.0/humira.apk" required><small>GitHub Releases-এ APK আপলোড করে ডাইরেক্ট লিংক এখানে দিন।</small></label><label class="field">Release notes<textarea id="rn" rows="4" placeholder="What is new?"></textarea></label><label class="check"><input type="checkbox" id="rf"> Require users to update (force update)</label><button class="btn btn-primary">${icon("upload")} Publish</button></form></div>
      <div class="panel"><h3>Releases</h3><div class="list">${D.releases.length ? D.releases.map((r, i) => `<div class="row"><div class="grow"><b>v${esc(r.version)} ${i === 0 ? '<span class="badge ok" style="padding:2px 9px;font-size:10px">Latest</span>' : ""}${r.force ? ' <span class="badge warn" style="padding:2px 9px;font-size:10px">Forced</span>' : ""}</b><small>${fmtDate(r.createdAt)}</small></div><button class="btn btn-sm btn-danger" data-delrel="${esc(r.id)}" aria-label="Delete">${icon("trash")}</button></div>`).join("") : '<div class="empty">No releases yet.</div>'}</div></div></div>`;
    },
    lock() {
      const s = D.status, big = (id, i, t, d, on) => `<div class="big-switch"><div class="l"><span class="si">${icon(i)}</span><div><b>${t}</b><small>${d}</small></div></div><button class="switch ${on ? "on" : ""}" id="${id}" aria-label="${t}"><i></i></button></div>`;
      return `<div style="max-width:720px">${big("sw-lock", s.locked ? "lock" : "unlock", "Global app lock", "Lock the app for everyone. The Android app must read this status.", s.locked)}${big("sw-mnt", "wrench", "Maintenance mode", "Show a maintenance notice to users.", s.maintenance)}
      <div class="panel"><label class="field">Notice shown to users<textarea id="sm" rows="3" placeholder="We are performing scheduled maintenance…">${esc(s.message || "")}</textarea></label><label class="field">Minimum supported app version <input id="mv" value="${esc(s.minVersion || "")}" placeholder="e.g. 1.5.0 (optional)"></label><button class="btn btn-primary" id="saveLock">Save</button><p style="color:var(--muted);font-size:12px">Current: ${statusBadge()}</p></div></div>`;
    },
    announce() {
      return `<div class="grid-eq"><div class="panel"><h3>New announcement</h3><form id="annf"><label class="field">Title<input id="at" required></label><label class="field">Message<textarea id="ab" rows="4"></textarea></label><button class="btn btn-primary">${icon("bell")} Publish</button></form></div><div class="panel"><h3>Published</h3><div class="list">${D.ann.length ? D.ann.map(a => `<div class="row"><div class="grow"><b>${esc(a.title)}</b><small>${fmtDate(a.createdAt)}</small><div style="color:var(--muted);font-size:13px">${esc(a.body || "")}</div></div><button class="btn btn-sm btn-danger" data-delann="${esc(a.id)}" aria-label="Delete">${icon("trash")}</button></div>`).join("") : '<div class="empty">None yet.</div>'}</div></div></div>`;
    },
    analytics() {
      const per = {}; D.dls.forEach(d => { per[d.version || "?"] = (per[d.version || "?"] || 0) + 1; }); const mx = Math.max(1, ...Object.values(per));
      return `<div class="grid-eq"><div class="panel"><h3>Downloads — last 6 months</h3>${lineChart(monthBuckets(D.dls.map(d => d.at)))}</div><div class="panel"><h3>New users — last 6 months</h3>${lineChart(monthBuckets(D.users.map(u => u.createdAt)))}</div></div>
      <div class="panel" style="margin-top:16px"><h3>Downloads by version</h3><div class="bars">${Object.keys(per).length ? Object.entries(per).map(([v, n]) => `<div class="bar"><span>v${esc(v)}</span><span><i style="width:${n / mx * 100}%"></i></span><b>${n}</b></div>`).join("") : '<div class="empty">No downloads yet.</div>'}</div></div>`;
    },
    settings() {
      return `<div class="grid-eq"><div class="panel"><h3>Backup</h3><p style="color:var(--muted);font-size:13px;margin-top:0">Download all data as a JSON file.</p><button class="btn btn-glass" id="exp">${icon("download")} Export data</button></div>
      <div class="panel"><h3>System</h3><p style="color:var(--muted);font-size:13px;margin-top:0">Mode: <b>${HStore.mode === "firebase" ? "Live (Firebase)" : "Demo (browser only)"}</b><br>Admin emails: ${esc((C.ADMIN_EMAILS || []).join(", ") || "— (first account in demo mode)")}</p>${HStore.mode === "demo" ? `<button class="btn btn-danger" id="rst">${icon("trash")} Reset all demo data</button>` : ""}</div></div>`;
    }
  };

  async function act(fn, ok) { try { await fn(); if (ok) toast(ok); await load(); show(cur); } catch (e) { toast(UI.friendly(e)); } }
  function bind() {
    $$("[data-go]").forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
    $$("[data-block]").forEach(b => b.onclick = () => act(async () => { await HStore.setBlocked(b.dataset.block, b.dataset.b === "1"); await log(b.dataset.b === "1" ? "User blocked" : "User unblocked", b.dataset.block); }, "Updated"));
    $("#appf") && ($("#appf").onsubmit = e => { e.preventDefault(); act(async () => { await HStore.saveStatus({ appName: $("#an").value.trim(), appDesc: $("#ad").value.trim() }); await log("App info updated"); }, "Saved"); });
    $("#relf") && ($("#relf").onsubmit = e => { e.preventDefault(); const u = $("#ru").value.trim(); if (safeUrl(u) === "#") return toast("Link must start with https://"); act(async () => { await HStore.addRelease({ version: $("#rv").value.trim(), url: u, notes: $("#rn").value.trim(), force: $("#rf").checked }); if ($("#rf").checked) await HStore.saveStatus({ minVersion: $("#rv").value.trim() }); await log("Release published", "v" + $("#rv").value.trim()); }, "Version published"); });
    $$("[data-delrel]").forEach(b => b.onclick = () => confirm("Delete this release?") && act(async () => { await HStore.delRelease(b.dataset.delrel); await log("Release deleted"); }, "Deleted"));
    const flip = id => { const el = $(id); el.classList.toggle("on"); };
    $("#sw-lock") && ($("#sw-lock").onclick = () => flip("#sw-lock")); $("#sw-mnt") && ($("#sw-mnt").onclick = () => flip("#sw-mnt"));
    $("#saveLock") && ($("#saveLock").onclick = () => act(async () => { const l = $("#sw-lock").classList.contains("on"), m = $("#sw-mnt").classList.contains("on"); await HStore.saveStatus({ locked: l, maintenance: m, message: $("#sm").value.trim(), minVersion: $("#mv").value.trim() }); await log(l ? "App LOCKED" : "App unlocked", m ? "maintenance on" : "maintenance off"); }, "Saved — users will see it now"));
    $("#annf") && ($("#annf").onsubmit = e => { e.preventDefault(); act(async () => { await HStore.addAnnouncement({ title: $("#at").value.trim(), body: $("#ab").value.trim() }); await log("Announcement published", $("#at").value.trim()); }, "Published"); });
    $$("[data-delann]").forEach(b => b.onclick = () => act(async () => { await HStore.delAnnouncement(b.dataset.delann); }, "Deleted"));
    $("#exp") && ($("#exp").onclick = async () => { const d = await HStore.exportAll(), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: "application/json" })); a.download = "humiraai-backup.json"; a.click(); });
    $("#rst") && ($("#rst").onclick = async () => { if (confirm("Delete ALL demo data (users, releases, logs)?")) { await HStore.resetDemo(); location.href = "index.html"; } });
  }
  let cur = "dashboard";
  function show(v) {
    cur = V[v] ? v : "dashboard";
    $$("#nav .nav-item").forEach(b => b.classList.toggle("active", b.dataset.v === cur));
    $("#title").textContent = (NAV.find(n => n[0] === cur) || [])[1];
    $("#view").innerHTML = V[cur](); bind(); tgl(false); window.scrollTo(0, 0);
  }
  $$("#nav [data-v]").forEach(b => b.onclick = () => { location.hash = b.dataset.v; });
  addEventListener("hashchange", () => show(location.hash.slice(1)));
  await load(); show(location.hash.slice(1));
})();
