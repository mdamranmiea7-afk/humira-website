/* HumiraAI Phase 1 — শুধু পাবলিক ফ্রন্টএন্ড। কোনো লগইন/অ্যাডমিন/ব্যাকএন্ড নেই। */
(function () {
  const D = window.HUMIRA, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ic = n => `<svg class="ic"><use href="#i-${n}"/></svg>`;
  document.documentElement.classList.add("js");
  let ready = false;   // লগইনের আগে রিডার/সার্চ খুলবে না

  /* ---------- টোস্ট ---------- */
  let tt; const toast = m => { const e = $("#toast"); e.textContent = m; e.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("show"), 3000); };

  /* ---------- স্ট্যাটিক টেক্সট ---------- */
  $("#year").textContent = new Date().getFullYear();
  $("#devName").textContent = D.DEVELOPER || "our team";
  $("#stats").innerHTML = D.STATS.map(s => `<div><strong>${esc(s.v)}</strong><small>${esc(s.l)}</small></div>`).join("");
  $("#faqList").innerHTML = D.FAQ.map(f => `<details><summary>${esc(f.q)}${ic("chev")}</summary><p>${esc(f.a)}</p></details>`).join("");

  /* ---------- টপ বার: স্ক্রল স্টাইল + অ্যাক্টিভ লিংক ---------- */
  const ids = ["home", "features", "resources", "download", "faq", "about", "contact"];
  const onScroll = () => {
    $("#topbar").classList.toggle("scrolled", scrollY > 8);
    let cur = "home"; ids.forEach(i => { const e = document.getElementById(i); if (e && e.getBoundingClientRect().top < 140) cur = i; });
    $$("#deskNav a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- ড্রয়ার/প্যানেল ম্যানেজার (একসাথে একটাই খোলা থাকবে) ---------- */
  const scrim = $("#scrim"); let openId = null;
  function openPanel(id) { closeAll(); openId = id; const p = $("#" + id); p.classList.add("open"); p.setAttribute("aria-hidden", "false"); scrim.hidden = false; document.body.style.overflow = "hidden"; }
  function closePanel() {
    if (!openId) return; const p = $("#" + openId); p.classList.remove("open"); p.setAttribute("aria-hidden", "true");
    if (openId === "reader" && location.hash.startsWith("#r/")) history.replaceState(null, "", location.pathname + location.search);
    openId = null; scrim.hidden = true; document.body.style.overflow = "";
  }
  const closeDots = () => { $("#dotsMenu").hidden = true; $("#dotsBtn").setAttribute("aria-expanded", "false"); };
  const closeSearch = () => { $("#searchModal").hidden = true; };
  function closeAll() { closePanel(); closeDots(); closeSearch(); }
  scrim.onclick = closePanel;
  $$("[data-close]").forEach(b => b.onclick = closePanel);
  $("#menuBtn").onclick = () => openPanel("drawerL");
  $$("#drawerL a").forEach(a => a.addEventListener("click", closePanel));

  /* ---------- ⋮ থ্রি-ডট মেনু ---------- */
  $("#dotsBtn").onclick = e => { e.stopPropagation(); const show = $("#dotsMenu").hidden; closeAll(); if (show) { $("#dotsMenu").hidden = false; $("#dotsBtn").setAttribute("aria-expanded", "true"); $("#dotsMenu [role=menuitem]").focus(); } };
  document.addEventListener("click", e => { if (!e.target.closest(".menu-wrap")) closeDots(); });
  const pageUrl = () => location.origin === "null" || location.protocol === "file:" ? location.href.split("#")[0] : location.origin + location.pathname;
  async function copy(text, msg) { try { await navigator.clipboard.writeText(text); toast(msg || "Link copied ✓"); } catch (e) { const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); toast(msg || "Link copied ✓"); } catch (_) { toast(text); } t.remove(); } }
  $("#dotsMenu").addEventListener("click", async e => {
    const el = e.target.closest("[role=menuitem]"); if (!el) return; closeDots();
    const act = el.dataset.act;
    if (act === "share") { const data = { title: "HumiraAI", text: "HumiraAI — Your Smart AI Assistant", url: pageUrl() }; if (navigator.share) { try { await navigator.share(data); } catch (_) {} } else copy(data.url, "Link copied — share it anywhere ✓"); }
    if (act === "copy") copy(pageUrl());
    if (act === "top") scrollTo({ top: 0, behavior: "smooth" });
    if (act === "signout") { await HApi.signOut(); location.hash = ""; location.reload(); }
  });
  $("#dotsMenu").addEventListener("keydown", e => { const it = $$("#dotsMenu [role=menuitem]"), i = it.indexOf(document.activeElement); if (e.key === "ArrowDown") { e.preventDefault(); it[(i + 1) % it.length].focus(); } if (e.key === "ArrowUp") { e.preventDefault(); it[(i - 1 + it.length) % it.length].focus(); } });

  /* ---------- রিসোর্স: কার্ড, ফিল্টার, রিডার, ডাউনলোড ---------- */
  let R = D.RESOURCES.slice(), cat = "All", q = "";
  function buildChips() {
    if (cat !== "All" && !R.some(r => r.cat === cat)) cat = "All";
    const cats = ["All", ...new Set(R.map(r => r.cat))];
    $("#chips").innerHTML = cats.map(c => `<button class="chip${c === cat ? " on" : ""}" data-cat="${esc(c)}" role="tab">${esc(c)}</button>`).join("");
  }
  buildChips();
  function renderRes() {
    const list = R.filter(r => (cat === "All" || r.cat === cat) && (!q || (r.title + " " + r.summary + " " + r.cat).toLowerCase().includes(q)));
    $("#resGrid").innerHTML = list.map(r => `<article class="card res-card rv"><div class="res-top"><span class="badge" data-c="${esc(r.cat)}">${esc(r.cat)}</span><span class="res-time">${ic("clock")}${r.min} min read</span></div><h3>${esc(r.title)}</h3><p>${esc(r.summary)}</p><div class="res-actions"><button class="btn btn-primary" data-read="${esc(r.id)}">${ic("book")} Read</button><button class="btn btn-glass" data-dl="${esc(r.id)}">${ic("download")} Download</button></div></article>`).join("");
    $("#resEmpty").hidden = list.length > 0; observe();
  }
  $("#chips").onclick = e => { const b = e.target.closest(".chip"); if (!b) return; cat = b.dataset.cat; $$(".chip").forEach(c => c.classList.toggle("on", c === b)); renderRes(); };
  $("#resFilter").oninput = e => { q = e.target.value.trim().toLowerCase(); renderRes(); };

  const toText = r => `${r.title}\n${"=".repeat(r.title.length)}\n\n` + r.body.map(b => b.h ? `\n${b.h}\n${"-".repeat(b.h.length)}` : b.p ? b.p : "• " + b.ul.join("\n• ")).join("\n") + `\n\n— ${D.BRAND}`;
  function download(r) {
    if (r.file) { const a = document.createElement("a"); a.href = r.file; a.download = ""; document.body.appendChild(a); a.click(); a.remove(); }
    else { const u = URL.createObjectURL(new Blob([toText(r)], { type: "text/plain;charset=utf-8" })), a = document.createElement("a"); a.href = u; a.download = r.id + ".txt"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1500); }
    toast("Download started ✓");
  }
  let cur = null;
  function openReader(id) {
    const r = R.find(x => x.id === id); if (!r) return; cur = r;
    $("#rdCat").textContent = r.cat; $("#rdCat").dataset.c = r.cat; $("#rdTitle").textContent = r.title;
    $("#rdMeta").innerHTML = `<span>${ic("clock")}${r.min} min read</span><span>${ic("globe")}${esc(D.BRAND)}</span>`;
    $("#rdProse").innerHTML = r.body.map(b => b.h ? `<h3>${esc(b.h)}</h3>` : b.p ? `<p>${esc(b.p)}</p>` : `<ul>${b.ul.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`).join("");
    openPanel("reader"); $(".rd-body").scrollTop = 0;
    history.replaceState(null, "", "#r/" + id);
  }
  $("#rdDownload").onclick = () => cur && download(cur);
  $("#rdCopy").onclick = () => cur && copy(pageUrl() + "#r/" + cur.id);
  document.addEventListener("click", e => {
    const rd = e.target.closest("[data-read]"), dl = e.target.closest("[data-dl]");
    if (rd) { e.preventDefault(); openReader(rd.dataset.read); }
    if (dl) download(R.find(x => x.id === dl.dataset.dl));
  });
  const fromHash = () => { if (!ready) return; if (location.hash.startsWith("#r/")) openReader(decodeURIComponent(location.hash.slice(3))); };
  addEventListener("hashchange", fromHash);

  /* ---------- APK সেকশন ----------
     সোর্স: ১) ব্যাকএন্ডের সর্বশেষ publish করা রিলিজ, না থাকলে ২) content.js এর APK, না থাকলে "Coming soon" */
  let apkRelease = null;
  const apkBtn = $("#apkBtn");
  function renderApk(rel) {
    const A = rel || D.APK || {}, live = /^https?:\/\//i.test(A.url || "");
    apkRelease = live && rel ? rel : null;
    apkBtn.classList.toggle("soon", !live);
    $("#apkPill").textContent = live ? "Available" : "Coming soon"; $("#apkPill").classList.toggle("live", live);
    if (!live) { $("#apkVer").textContent = "Official APK link is not published yet"; $("#apkMeta").hidden = true; apkBtn.onclick = () => toast("APK link will be added soon — please check back."); return; }
    $("#apkVer").textContent = A.version ? `Version ${A.version} · Official release` : "Official release";
    const upd = A.updated || (A.createdAt ? new Date(A.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "");
    const meta = [["Version", A.version], ["Size", A.size], ["Updated", upd]].filter(m => m[1]);
    $("#apkMeta").hidden = !meta.length; $("#apkMeta").innerHTML = meta.map(m => `<div><dt>${m[0]}</dt><dd>${esc(m[1])}</dd></div>`).join("");
    apkBtn.onclick = () => { window.open(A.url, "_blank", "noopener"); if (apkRelease && apkRelease.id) HApi.countDownload(apkRelease.id); };
  }
  renderApk(null);

  /* ---------- ব্যাকএন্ড থেকে লাইভ ডাটা (ব্যর্থ হলে চুপচাপ উপরের নমুনা ডাটাই থাকে) ---------- */
  async function loadRemote() {
    let d; try { d = await HApi.siteConfig(); } catch (e) { return; }
    if (d.release && /^https:\/\//i.test(d.release.url || "")) renderApk(d.release);
    if (Array.isArray(d.resources) && d.resources.length) { R = d.resources.map(r => ({ ...r, min: r.min || 3, file: r.file || "" })); buildChips(); renderRes(); fromHash(); }
    const s = d.status;
    if (s && (s.locked || s.maintenance)) {
      $("#siteNotice").innerHTML = `<div class="notice ${s.locked ? "bad" : ""}"><b>${s.locked ? "App temporarily locked" : "Maintenance in progress"}</b><span>${esc(s.message || "Please check back soon.")}</span></div>`;
    }
    const n = (d.announcements || [])[0], seen = (() => { try { return sessionStorage.getItem("ann_seen"); } catch (e) { return null; } })();
    if (n && seen !== n.id) {
      const bar = $("#annBar"); bar.className = "ann-bar " + esc(n.level || "info"); bar.hidden = false;
      bar.innerHTML = `<div class="wrap ann-in"><span><b>${esc(n.title)}</b>${n.body ? " — " + esc(n.body) : ""}</span><button aria-label="Dismiss" id="annX">${ic("x")}</button></div>`;
      $("#annX").onclick = () => { bar.hidden = true; try { sessionStorage.setItem("ann_seen", n.id); } catch (e) {} };
    }
  }

  /* ---------- সার্চ প্যানেল ---------- */
  const sections = [
    { t: "Home", d: "Start here", h: "#home", i: "globe" }, { t: "Features", d: "What HumiraAI can do", h: "#features", i: "bolt" },
    { t: "Resources", d: "Read & download guides", h: "#resources", i: "book" }, { t: "Download APK", d: "Get the Android app", h: "#download", i: "download" },
    { t: "FAQ", d: "Common questions", h: "#faq", i: "help" }, { t: "About", d: "Who we are", h: "#about", i: "info" }, { t: "Contact", d: "Send us a message", h: "#contact", i: "mail" }
  ];
  let items = [], sel = 0;
  function renderSearch() {
    const s = $("#searchInput").value.trim().toLowerCase(), has = x => !s || x.toLowerCase().includes(s);
    const secs = sections.filter(x => has(x.t + " " + x.d)), res = R.filter(x => has(x.title + " " + x.summary + " " + x.cat)).slice(0, s ? 8 : 4);
    items = [...secs.map(x => ({ k: "s", x })), ...res.map(x => ({ k: "r", x }))]; sel = 0;
    let html = "", n = 0;
    if (secs.length) html += `<div class="sp-group">Go to</div>` + secs.map(x => `<button class="sp-item" data-n="${n++}">${ic(x.i)}<span><b>${esc(x.t)}</b><small>${esc(x.d)}</small></span></button>`).join("");
    if (res.length) html += `<div class="sp-group">Resources</div>` + res.map(x => `<button class="sp-item" data-n="${n++}">${ic("file")}<span><b>${esc(x.title)}</b><small>${esc(x.cat)} · ${esc(x.summary)}</small></span></button>`).join("");
    $("#searchResults").innerHTML = html || `<div class="sp-empty">No results for “${esc(s)}”</div>`; mark();
  }
  const mark = () => $$(".sp-item").forEach((b, i) => { b.classList.toggle("sel", i === sel); if (i === sel) b.scrollIntoView({ block: "nearest" }); });
  function go(n) {
    const it = items[n]; if (!it) return; closeSearch();
    if (it.k === "s") document.querySelector(it.x.h).scrollIntoView({ behavior: "smooth" }); else openReader(it.x.id);
  }
  function openSearch() { if (!ready) return; closeAll(); $("#searchModal").hidden = false; $("#searchInput").value = ""; renderSearch(); setTimeout(() => $("#searchInput").focus(), 30); }
  $("#searchBtn").onclick = openSearch;
  $("#searchInput").oninput = renderSearch;
  $("#searchResults").onclick = e => { const b = e.target.closest(".sp-item"); if (b) go(+b.dataset.n); };
  $("#searchModal").onclick = e => { if (e.target.id === "searchModal") closeSearch(); };
  $("#searchInput").onkeydown = e => { if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); mark(); } if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); } if (e.key === "Enter") { e.preventDefault(); go(sel); } };
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeAll();
    if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
  });

  /* ---------- কন্টাক্ট (mailto) ---------- */
  $("#contactForm").onsubmit = e => { e.preventDefault(); const b = encodeURIComponent(`${$("#cMsg").value}\n\n— ${$("#cName").value} (${$("#cEmail").value})`); location.href = `mailto:${D.SUPPORT_EMAIL}?subject=${encodeURIComponent("HumiraAI support")}&body=${b}`; toast("Opening your email app…"); };

  /* ---------- স্ক্রল রিভিল ---------- */
  const show = e => { e.classList.add("in"); setTimeout(() => e.classList.remove("rv", "in"), 750); }; // রিভিল শেষে ক্লাস সরে যায়, যাতে hover ঠিক চলে
  let io; function observe() {
    const els = $$(".rv:not(.in)");
    if (!("IntersectionObserver" in window)) return els.forEach(show);
    io = io || new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { show(x.target); io.unobserve(x.target); } }), { threshold: .08 });
    els.forEach(e => io.observe(e)); setTimeout(() => els.forEach(e => e.classList.contains("rv") && show(e)), 3500);
  }
  $$(".card,.dl-card,.sec-head,.faq details").forEach(e => e.classList.add("rv"));
  /* সাইট শুরু হয় শুধু লগইনের পর (boot.js ডাকে) */
  function start() { ready = true; renderRes(); fromHash(); loadRemote(); }
  window.HumiraStart = start;
})();
