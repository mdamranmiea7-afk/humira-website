(async function () {
  const { $, $$, icon, esc, toast, safeUrl } = UI, C = HStore.config;
  // ICON_xxx placeholders in the static HTML -> inline SVG
  document.body.innerHTML = document.body.innerHTML.replace(/ICON_([A-Za-z]+)/g, (m, n) => n === "DL" ? icon("download") : n === "ARROW" ? icon("arrow") : icon(n));
  $("#searchBtn").innerHTML = icon("search"); $("#menuBtn").innerHTML = icon("menu");
  $("#year").textContent = new Date().getFullYear();
  $("#devName").textContent = C.DEVELOPER || "our team";
  $("#heroStats").innerHTML = (C.STATS || []).map(s => `<div><strong>${esc(s.value)}</strong><small>${esc(s.label)}</small></div>`).join("");

  // mobile menu
  $("#menuBtn").onclick = () => $("#mobileNav").classList.toggle("open");
  $$("#mobileNav a").forEach(a => a.onclick = () => $("#mobileNav").classList.remove("open"));

  // scroll reveal (with fallback so nothing stays hidden)
  const rv = $$(".reveal");
  if ("IntersectionObserver" in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }), { threshold: .08 }); rv.forEach(el => io.observe(el)); setTimeout(() => rv.forEach(el => el.classList.add("visible")), 4000); }
  else rv.forEach(el => el.classList.add("visible"));

  // active nav link on scroll
  const ids = ["home", "features", "download", "pricing", "about", "contact"];
  addEventListener("scroll", () => { let cur = "home"; ids.forEach(i => { const e = document.getElementById(i); if (e && e.getBoundingClientRect().top < 140) cur = i; }); $$("#deskNav a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + cur)); }, { passive: true });

  // search (simple, no browser prompt())
  $("#searchBtn").onclick = () => {
    const q = (prompt("Search this page") || "").trim().toLowerCase(); if (!q) return;
    const t = $$("main h1,main h2,main h3,main p,main li").find(e => e.textContent.toLowerCase().includes(q));
    if (t) { t.scrollIntoView({ behavior: "smooth", block: "center" }); t.style.outline = "2px solid #d45bff"; setTimeout(() => t.style.outline = "", 1600); } else toast("No matching section found.");
  };

  // contact form -> mailto
  $("#contactForm").onsubmit = e => { e.preventDefault(); const b = encodeURIComponent(`${$("#cMsg").value}\n\n— ${$("#cName").value} (${$("#cEmail").value})`); location.href = `mailto:${C.SUPPORT_EMAIL}?subject=${encodeURIComponent("HumiraAI support")}&body=${b}`; };

  await HStore.init().catch(e => toast(UI.friendly(e)));
  UI.authModal();
  const open = md => window.openAuth(md);
  $$("[data-open-auth]").forEach(b => b.onclick = () => open(b.dataset.openAuth));
  $("#footerLogin").onclick = () => HStore.user ? (location.href = HStore.user.isAdmin ? "admin.html" : "dashboard.html") : open("login");
  if (/[?&]login/.test(location.search)) open("login");

  // header reflects login state
  const u = HStore.user;
  if (u) {
    const html = `<a class="btn btn-primary" href="${u.isAdmin ? "admin.html" : "dashboard.html"}">${icon("dashboard")} ${u.isAdmin ? "Admin Panel" : "Dashboard"}</a>`;
    $("#authArea").innerHTML = html; $("#authAreaM").innerHTML = html.replace('class="btn', 'style="width:100%" class="btn');
  }

  // download button / lock / announcements
  let status = {}, rel = null;
  try { status = await HStore.getStatus(); rel = await HStore.latest(); } catch (e) {}
  const btn = $("#downloadApk"), label = $("#versionLabel");
  const blocked = status.locked || status.maintenance;
  if (blocked) {
    $("#siteNotice").innerHTML = `<div class="notice ${status.locked ? "bad" : ""}">${icon(status.locked ? "lock" : "wrench")}<span><b>${status.locked ? "App temporarily locked" : "Maintenance in progress"}</b><br>${esc(status.message || "Please check back soon.")}</span></div>`;
  }
  if (rel && safeUrl(rel.url) !== "#") {
    btn.href = safeUrl(rel.url); btn.target = "_blank"; btn.rel = "noopener";
    label.textContent = rel.version && rel.version !== "latest" ? `Version ${rel.version} · Official release` : "Official APK download";
    $$("[data-dl-link]").forEach(a => { a.href = "#download"; });
    btn.addEventListener("click", () => { HStore.logDownload(rel).catch(() => {}); });
  } else {
    btn.addEventListener("click", e => { e.preventDefault(); toast("APK এখনো পাবলিশ হয়নি — অ্যাডমিন প্যানেল থেকে লিংক যোগ করুন।"); });
    label.textContent = "APK link not published yet";
  }
})();
