/* HumiraAI — নিয়ন লগইন স্ক্রিন (index.html ও admin.html দুই পেজেই একই কোড)
   Login.mount(container, { onSuccess, notice, startView, back })
   Login.consumeHash()  → GitHub/Google-redirect বা পাসওয়ার্ড-রিসেট লিংক থেকে ফেরা টোকেন নেয় */
(function () {
  const C = window.HUMIRA_CONFIG || {}, G = window.GOOGLE_CONFIG || {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- আইকন ---------- */
  const P = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    userplus: '<circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2M19 8v6M16 11h6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M22 7l-10 6L2 7"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M17.9 17.9A10.9 10.9 0 0 1 12 19C5 19 1 12 1 12a18 18 0 0 1 5.1-5.9M9.9 5.2A10 10 0 0 1 12 5c7 0 11 7 11 7a18 18 0 0 1-2.2 3.2M1 1l22 22M14.1 14.1a3 3 0 1 1-4.2-4.2"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1zM12 15l-3-3a22 22 0 0 1 2-4 12.9 12.9 0 0 1 11-6c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2zM9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    chev: '<path d="M6 9l6 6 6-6"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4.5M12 17.5h.01"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L21 2M16 7l3 3M14 9l2 2"/>',
    crown: '<path d="M2 18l2-11 5 5 3-8 3 8 5-5 2 11zM3 21h18"/>',
    bolt: '<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M8.5 12l2.5 2.5L16 9.5"/>',
  };
  const ic = (n, cls) => `<svg viewBox="0 0 24 24" ${cls ? `class="${cls}"` : ""} aria-hidden="true">${P[n]}</svg>`;
  const GOOGLE_G = '<svg viewBox="0 0 48 48" class="fill" aria-hidden="true" style="width:24px;height:24px"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3A12 12 0 1 1 24 12a11.9 11.9 0 0 1 8.4 3.2l5.7-5.7A20 20 0 0 0 24 4a20 20 0 1 0 19.6 16.1z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8A12 12 0 0 1 24 12a11.9 11.9 0 0 1 8.4 3.2l5.7-5.7A20 20 0 0 0 24 4 20 20 0 0 0 6.3 14.7z"/><path fill="#4CAF50" d="M24 44a19.9 19.9 0 0 0 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';
  const GH = '<svg viewBox="0 0 24 24" class="fill" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z"/></svg>';

  /* ---------- ভাষা ---------- */
  const T = {
    en: {
      lang: "English", tagline: "Smarter · Faster · Powerful", login: "Login", register: "Register", more: "More",
      welcome: "Welcome Back!", signSub: "Sign in to continue your journey with HumiraAI", google: "Continue with Google", or: "or",
      emailPh: "Enter your email address", passPh: "Enter your password", remember: "Remember me", forgot: "Forgot Password?",
      github: "Continue with GitHub", phone: "Login with Phone", noAcc: "Don't have an account?", regNow: "Register now",
      createTitle: "Create your account", createSub: "Join HumiraAI in a few seconds", namePh: "Your full name", pass2Ph: "Confirm password",
      hint8: "At least 8 characters", createBtn: "Create account", haveAcc: "Already have an account?", loginNow: "Login",
      moreTitle: "More options", moreSub: "Everything else you can do here", resetOpt: "Reset password", resetDesc: "We'll email you a reset link",
      phoneDesc: "Get a one-time code by SMS", ghDesc: "Sign in with your GitHub account", helpOpt: "Contact support", helpDesc: "Opens your email app", site: "← Back to website",
      back: "Back", phoneTitle: "Login with phone", phoneSub: "We will text you a 6-digit code", phoneLbl: "Phone with country code, e.g. +8801XXXXXXXXX", sendCode: "Send code",
      codePh: "6-digit code", verify: "Verify & login", codeSent: "Code sent to ", change: "Change number",
      resetTitle: "Reset your password", resetSub: "Enter your email and we will send a link", sendLink: "Send reset link",
      resetSent: "If an account exists for that email, a reset link is on its way. Check your inbox (and spam).",
      newTitle: "Set a new password", newSub: "Choose a new password for your account", newPh: "New password", saveNew: "Save & continue",
      confirmMail: "Almost there! We sent a confirmation link to your email. Open it, then come back and login.",
      fillAll: "Please fill in all the fields.", mismatch: "The two passwords do not match.", short: "Password must be at least 8 characters.",
      gFail: "Google sign-in could not load. Check your internet or ad-blocker, then reload.", ghFail: "Could not start GitHub sign-in.",
      signingIn: "Signing you in…", wait: "Please wait…", offline: "Cannot reach the server. Check your internet and try again.", retry: "Retry", blocked: "This account has been blocked.",
      badges: ["Premium Features", "Ultra Fast Performance", "Your Data Is Secure", "100% Secure & Safe"], passChanged: "Password updated. Signing you in…",
    },
    bn: {
      lang: "বাংলা", tagline: "স্মার্ট · দ্রুত · শক্তিশালী", login: "লগইন", register: "রেজিস্টার", more: "আরও",
      welcome: "স্বাগতম!", signSub: "HumiraAI-র সাথে আপনার যাত্রা চালিয়ে যেতে সাইন ইন করুন", google: "Google দিয়ে চালিয়ে যান", or: "অথবা",
      emailPh: "আপনার ইমেইল ঠিকানা দিন", passPh: "আপনার পাসওয়ার্ড দিন", remember: "আমাকে মনে রাখুন", forgot: "পাসওয়ার্ড ভুলে গেছেন?",
      github: "GitHub দিয়ে চালিয়ে যান", phone: "ফোন দিয়ে লগইন", noAcc: "অ্যাকাউন্ট নেই?", regNow: "এখনই রেজিস্টার করুন",
      createTitle: "অ্যাকাউন্ট তৈরি করুন", createSub: "কয়েক সেকেন্ডেই HumiraAI-তে যোগ দিন", namePh: "আপনার পুরো নাম", pass2Ph: "পাসওয়ার্ড আবার দিন",
      hint8: "কমপক্ষে ৮ অক্ষর", createBtn: "অ্যাকাউন্ট তৈরি করুন", haveAcc: "আগে থেকেই অ্যাকাউন্ট আছে?", loginNow: "লগইন",
      moreTitle: "আরও অপশন", moreSub: "এখানে আরও যা যা করা যায়", resetOpt: "পাসওয়ার্ড রিসেট", resetDesc: "ইমেইলে রিসেট লিংক পাঠানো হবে",
      phoneDesc: "SMS-এ একবারের কোড পাবেন", ghDesc: "আপনার GitHub অ্যাকাউন্ট দিয়ে সাইন ইন", helpOpt: "সাপোর্টে যোগাযোগ", helpDesc: "আপনার ইমেইল অ্যাপ খুলবে", site: "← ওয়েবসাইটে ফিরুন",
      back: "পেছনে", phoneTitle: "ফোন দিয়ে লগইন", phoneSub: "আপনাকে ৬ সংখ্যার কোড SMS করা হবে", phoneLbl: "দেশের কোডসহ ফোন নম্বর, যেমন +8801XXXXXXXXX", sendCode: "কোড পাঠান",
      codePh: "৬ সংখ্যার কোড", verify: "যাচাই করে লগইন", codeSent: "কোড পাঠানো হয়েছে: ", change: "নম্বর বদলান",
      resetTitle: "পাসওয়ার্ড রিসেট করুন", resetSub: "ইমেইল দিন, আমরা লিংক পাঠাব", sendLink: "রিসেট লিংক পাঠান",
      resetSent: "ঐ ইমেইলে অ্যাকাউন্ট থাকলে রিসেট লিংক পাঠানো হয়েছে। ইনবক্স (ও স্প্যাম) দেখুন।",
      newTitle: "নতুন পাসওয়ার্ড দিন", newSub: "আপনার অ্যাকাউন্টের জন্য নতুন পাসওয়ার্ড বেছে নিন", newPh: "নতুন পাসওয়ার্ড", saveNew: "সংরক্ষণ করে এগিয়ে যান",
      confirmMail: "প্রায় শেষ! আপনার ইমেইলে একটি কনফার্মেশন লিংক পাঠানো হয়েছে। লিংকে ক্লিক করে ফিরে এসে লগইন করুন।",
      fillAll: "অনুগ্রহ করে সব ঘর পূরণ করুন।", mismatch: "দুটি পাসওয়ার্ড মিলছে না।", short: "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।",
      gFail: "Google সাইন-ইন লোড হয়নি। ইন্টারনেট বা অ্যাড-ব্লকার দেখে পেজ রিলোড করুন।", ghFail: "GitHub সাইন-ইন শুরু করা যায়নি।",
      signingIn: "সাইন ইন হচ্ছে…", wait: "অপেক্ষা করুন…", offline: "সার্ভারে পৌঁছানো যাচ্ছে না। ইন্টারনেট দেখে আবার চেষ্টা করুন।", retry: "আবার চেষ্টা", blocked: "এই অ্যাকাউন্টটি ব্লক করা হয়েছে।",
      badges: ["প্রিমিয়াম ফিচার", "আল্ট্রা ফাস্ট পারফরম্যান্স", "আপনার ডেটা নিরাপদ", "১০০% নিরাপদ"], passChanged: "পাসওয়ার্ড বদলেছে। সাইন ইন হচ্ছে…",
    },
  };
  const BN_ERR = [
    [/wrong email or password/, "ইমেইল বা পাসওয়ার্ড ভুল।"], [/confirm your email/, "আগে ইমেইল কনফার্ম করুন (ইনবক্স দেখুন)।"],
    [/already exists/, "এই ইমেইলে আগে থেকেই অ্যাকাউন্ট আছে।"], [/too many/, "অনেকবার চেষ্টা হয়েছে, একটু পরে আবার করুন।"],
    [/account blocked/, "এই অ্যাকাউন্টটি ব্লক করা হয়েছে।"], [/not available yet/, "ফোন সাইন-ইন এখনো চালু হয়নি।"],
    [/wrong or expired/, "কোডটি ভুল বা মেয়াদ শেষ।"], [/at least 8/, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।"],
    [/too weak/, "পাসওয়ার্ড বেশি দুর্বল।"], [/different from the old/, "নতুন পাসওয়ার্ড আগেরটার থেকে আলাদা হতে হবে।"],
    [/country code/, "দেশের কোডসহ নম্বর দিন, যেমন +8801XXXXXXXXX।"], [/invalid email/, "ইমেইল ঠিকানাটি সঠিক নয়।"], [/sign-ups are currently disabled/, "এখন নতুন রেজিস্ট্রেশন বন্ধ আছে।"],
  ];

  let lang = "en"; try { lang = localStorage.getItem("humira_lang") || (navigator.language || "").toLowerCase().startsWith("bn") ? "bn" : "en"; const s = localStorage.getItem("humira_lang"); if (s) lang = s; } catch (e) {}
  const t = k => (T[lang] && T[lang][k]) || T.en[k] || k;
  const errMsg = e => {
    if (e.status === 0) return t("offline");
    const m = String(e.message || "");
    if (lang === "bn") for (const [re, txt] of BN_ERR) if (re.test(m)) return txt;
    return m.charAt(0).toUpperCase() + m.slice(1);
  };

  /* ---------- Google (Google Identity Services) ---------- */
  let gsi = null, gHandler = null;
  function loadGsi() {
    if (gsi) return gsi;
    return gsi = new Promise((res, rej) => {
      if (window.google && google.accounts && google.accounts.id) return res();
      const tm = setTimeout(() => { gsi = null; rej(new Error("gsi timeout")); }, 8000);
      const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true;
      s.onload = () => { clearTimeout(tm); res(); }; s.onerror = () => { clearTimeout(tm); gsi = null; rej(new Error("gsi")); };
      document.head.appendChild(s);
    }).then(() => { google.accounts.id.initialize({ client_id: G.CLIENT_ID, callback: r => gHandler && gHandler(r), auto_select: false }); });
  }

  /* ---------- হ্যাশ থেকে টোকেন (GitHub redirect / reset link) ---------- */
  function consumeHash() {
    const h = location.hash || ""; if (!/access_token=|error_description=|error=/.test(h)) return null;
    const p = new URLSearchParams(h.replace(/^#/, "")); history.replaceState(null, "", location.pathname + location.search);
    if (p.get("error") || p.get("error_description")) return { error: (p.get("error_description") || p.get("error")).replace(/\+/g, " ") };
    if (p.get("access_token") && p.get("refresh_token")) { HApi.adoptSession(p.get("access_token"), p.get("refresh_token")); return p.get("type") === "recovery" ? { recovery: true } : { ok: true }; }
    return null;
  }

  /* ---------- মূল UI ---------- */
  function mount(root, opts) {
    opts = opts || {};
    let tab = "login", view = opts.startView || null, notice = opts.notice || null, phoneStep = 1, phoneNum = "", busy = false;
    root.className = "lg-root"; root.hidden = false; document.body.classList.add("lg-locked");
    window.scrollTo(0, 0);

    const stars = Array.from({ length: (window.innerWidth < 820 ? 26 : 64) }, () => { const s = Math.random() * 2.2 + .6; return `<i class="lg-star" style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${s}px;height:${s}px;animation-delay:${(Math.random() * 4).toFixed(2)}s;animation-duration:${(2.6 + Math.random() * 3).toFixed(1)}s"></i>`; }).join("");
    root.innerHTML = `
      <div class="lg-scene" aria-hidden="true">${stars}<div class="lg-planet pl-a"></div><div class="lg-planet pl-b"></div><div class="lg-ast"></div><div class="lg-cube"><b>H</b></div><div class="lg-mtn mt-l"></div><div class="lg-mtn mt-r"></div></div>
      <div class="lg-top"><div class="lg-lang"><button class="lg-pill" id="lgLangBtn" aria-haspopup="true" aria-expanded="false">${ic("globe").replace("<svg", '<svg width="16" height="16" style="fill:none;stroke:currentColor;stroke-width:1.9"')}<span id="lgLangTxt"></span>${ic("chev").replace("<svg", '<svg width="14" height="14" style="fill:none;stroke:currentColor;stroke-width:2"')}</button><ul id="lgLangMenu" hidden><li><button data-lang="en">English</button></li><li><button data-lang="bn">বাংলা</button></li></ul></div>
        <span class="lg-pill lg-ver"><i></i>v${esc(C.SITE_VERSION || "2.0.0")}</span></div>
      <div class="lg-robot"><img src="assets/hero.webp" alt="" width="1320" height="760"></div>
      <div class="lg-badges l" id="lgBL"></div><div class="lg-badges r" id="lgBR"></div>
      <div class="lg-stage"><section class="lg-card" id="lgCard" aria-label="Sign in">
        <div class="lg-logo"><div class="lg-logo-row"><span class="lg-mark">H</span><span class="lg-name">Humira <b>AI</b></span></div><span class="lg-tag" id="lgTag"></span></div>
        <div class="lg-tabs" role="tablist" id="lgTabs"><span class="lg-glider" id="lgGlider"></span>
          <button class="lg-tab" role="tab" data-tab="login"></button><button class="lg-tab" role="tab" data-tab="register"></button><button class="lg-tab" role="tab" data-tab="more"></button></div>
        <div id="lgNote"></div><div id="lgBody"></div></section>
        <div class="lg-platform" aria-hidden="true"><div class="lg-glowdisk"></div><div class="lg-ring a"></div><div class="lg-ring b"></div><div class="lg-ring c"></div></div></div>`;

    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];

    /* --- স্ট্যাটিক অংশ (ভাষা বদলালে আবার আঁকে) --- */
    function chrome() {
      $("#lgLangTxt").textContent = t("lang"); $("#lgTag").textContent = t("tagline");
      const b = t("badges"), badge = (cls, ico, txt) => `<div class="lg-badge ${cls}">${ic(ico)}<span>${esc(txt)}</span></div>`;
      $("#lgBL").innerHTML = badge("gold", "crown", b[0]) + badge("amb", "bolt", b[1]) + badge("grn", "shield", b[2]);
      $("#lgBR").innerHTML = badge("blu", "shield", b[3]);
      const tabs = $$(".lg-tab"), names = ["login", "register", "more"], icons = ["user", "userplus", "grid"];
      tabs.forEach((el, i) => { el.innerHTML = ic(icons[i]) + `<span>${esc(t(names[i]))}</span>`; });
    }
    function tabsState() {
      const names = ["login", "register", "more"], i = Math.max(0, names.indexOf(tab));
      $("#lgGlider").style.transform = `translateX(${i * 100}%)`;
      $$(".lg-tab").forEach(el => { const on = el.dataset.tab === tab; el.classList.toggle("on", on); el.setAttribute("aria-selected", on); });
      $("#lgTabs").hidden = !!view;
    }
    const setNotice = n => { notice = n; const el = $("#lgNote"); if (!n) { el.innerHTML = ""; return; }
      el.innerHTML = `<div class="lg-notice ${n.type}" role="alert"><span>${esc(n.text)}</span>${n.action ? `<button type="button" id="lgNoteAct">${esc(n.action.label)}</button>` : ""}</div>`;
      if (n.action) $("#lgNoteAct").onclick = n.action.fn; };

    /* --- ফর্মের অংশ --- */
    const field = (id, type, ph, icon, extra) => `<div class="lg-field">${ic(icon)}<input id="${id}" type="${type}" placeholder="${esc(ph)}" ${extra || ""}>${type === "password" ? `<button type="button" class="lg-eye" data-eye="${id}" aria-label="Show password">${ic("eye")}</button>` : ""}</div>`;
    const googleBtn = () => `<div class="lg-google" data-gslot><button type="button" class="lg-btn" data-act="google-fallback">${GOOGLE_G}<span class="grow">${esc(t("google"))}</span>${ic("arrow")}</button></div>`;
    const ghBtn = cls => `<button type="button" class="lg-btn ${cls || ""}" data-act="github">${GH}<span>${esc(t("github"))}</span></button>`;
    const phBtn = cls => `<button type="button" class="lg-btn ${cls || ""}" data-go="phone">${ic("phone")}<span>${esc(t("phone"))}</span></button>`;
    const backBtn = to => `<button type="button" class="lg-back" data-go="${to}">${ic("back")}${esc(t("back"))}</button>`;
    const remember = () => `<label class="lg-check"><input type="checkbox" id="lgRem" ${HApi.remember ? "checked" : ""}><i>${ic("check")}</i><span>${esc(t("remember"))}</span></label>`;

    function body() {
      tabsState();
      let h = "";
      if (view === "phone") {
        h = backBtn("more") + `<div class="lg-h"><h2>${esc(t("phoneTitle"))}</h2><p>${esc(phoneStep === 1 ? t("phoneSub") : t("codeSent") + phoneNum)}</p></div>` +
          (phoneStep === 1
            ? `<form id="lgPhone" novalidate>${field("lgPh", "tel", t("phoneLbl"), "phone", 'autocomplete="tel" inputmode="tel"')}<button class="lg-btn primary" type="submit">${ic("arrow")}<span>${esc(t("sendCode"))}</span></button></form>`
            : `<form id="lgPhone2" novalidate>${field("lgCode", "text", t("codePh"), "key", 'autocomplete="one-time-code" inputmode="numeric" maxlength="8"')}<button class="lg-btn primary" type="submit">${ic("rocket")}<span>${esc(t("verify"))}</span></button><div class="lg-foot"><button type="button" class="lg-link" data-go="phone-reset">${esc(t("change"))}</button></div></form>`);
      } else if (view === "forgot") {
        h = backBtn("login") + `<div class="lg-h"><h2>${esc(t("resetTitle"))}</h2><p>${esc(t("resetSub"))}</p></div><form id="lgForgot" novalidate>${field("lgFe", "email", t("emailPh"), "mail", 'autocomplete="email"')}<button class="lg-btn primary" type="submit">${ic("mail")}<span>${esc(t("sendLink"))}</span></button></form>`;
      } else if (view === "newpass") {
        h = `<div class="lg-h"><h2>${esc(t("newTitle"))}</h2><p>${esc(t("newSub"))}</p></div><form id="lgNew" novalidate>${field("lgNp", "password", t("newPh"), "lock", 'autocomplete="new-password"')}<div class="lg-hint">${esc(t("hint8"))}</div><button class="lg-btn primary" type="submit">${ic("check")}<span>${esc(t("saveNew"))}</span></button></form>`;
      } else if (view === "confirm") {
        h = `<div class="lg-h"><h2>${esc(t("register"))} ✔</h2></div><div class="lg-notice ok"><span>${esc(t("confirmMail"))}</span></div><button class="lg-btn primary" data-go="login">${ic("user")}<span>${esc(t("loginNow"))}</span></button>`;
      } else if (tab === "login") {
        h = `<div class="lg-h"><h2>👋 ${esc(t("welcome"))}</h2><p>${esc(t("signSub"))}</p></div>${googleBtn()}<div class="lg-or">${esc(t("or"))}</div>
          <form id="lgLogin" novalidate>${field("lgEmail", "email", t("emailPh"), "mail", 'autocomplete="email"')}${field("lgPass", "password", t("passPh"), "lock", 'autocomplete="current-password"')}
          <button class="lg-btn primary" type="submit">${ic("rocket")}<span>${esc(t("login"))}</span></button>
          <div class="lg-row" style="margin-top:12px">${remember()}<button type="button" class="lg-link" data-go="forgot">${esc(t("forgot"))}</button></div></form>
          <div class="lg-two">${ghBtn("sm")}${phBtn("sm")}</div>
          <div class="lg-foot">${esc(t("noAcc"))} <button type="button" class="lg-link" data-tab="register">${esc(t("regNow"))} →</button></div>`;
      } else if (tab === "register") {
        h = `<div class="lg-h"><h2>🚀 ${esc(t("createTitle"))}</h2><p>${esc(t("createSub"))}</p></div>${googleBtn()}<div class="lg-or">${esc(t("or"))}</div>
          <form id="lgReg" novalidate>${field("lgRn", "text", t("namePh"), "user", 'autocomplete="name" maxlength="80"')}${field("lgRe", "email", t("emailPh"), "mail", 'autocomplete="email"')}${field("lgRp", "password", t("passPh"), "lock", 'autocomplete="new-password"')}${field("lgRp2", "password", t("pass2Ph"), "lock", 'autocomplete="new-password"')}
          <div class="lg-hint">${esc(t("hint8"))}</div><button class="lg-btn primary" type="submit">${ic("userplus")}<span>${esc(t("createBtn"))}</span></button></form>
          <div class="lg-two" style="margin-top:12px">${ghBtn("sm")}${phBtn("sm")}</div>
          <div class="lg-foot">${esc(t("haveAcc"))} <button type="button" class="lg-link" data-tab="login">${esc(t("loginNow"))} →</button></div>`;
      } else {
        const mail = `mailto:${encodeURIComponent(C.SUPPORT_EMAIL || "")}?subject=${encodeURIComponent("HumiraAI support")}`;
        h = `<div class="lg-h"><h2>${esc(t("moreTitle"))}</h2><p>${esc(t("moreSub"))}</p></div><div class="lg-list">
          <button class="lg-opt" data-go="forgot">${ic("key")}<span><b>${esc(t("resetOpt"))}</b><small>${esc(t("resetDesc"))}</small></span></button>
          <button class="lg-opt" data-go="phone">${ic("phone")}<span><b>${esc(t("phone"))}</b><small>${esc(t("phoneDesc"))}</small></span></button>
          <button class="lg-opt" data-act="github"><svg viewBox="0 0 24 24" style="fill:#b79bff;stroke:none">${GH.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg><span><b>${esc(t("github"))}</b><small>${esc(t("ghDesc"))}</small></span></button>
          <a class="lg-opt" href="${mail}">${ic("help")}<span><b>${esc(t("helpOpt"))}</b><small>${esc(t("helpDesc"))}</small></span></a></div>
          ${opts.back ? `<a class="lg-site" href="${esc(opts.back.href)}">${esc(opts.back.label || t("site"))}</a>` : ""}`;
      }
      $("#lgBody").innerHTML = h; hookGoogle();
      const first = $("#lgBody input:not([type=checkbox])"); if (first && view) first.focus();
    }

    /* --- Google আসল বাটন ওভারলে --- */
    async function hookGoogle() {
      const slots = $$("[data-gslot]"); if (!slots.length) return;
      try {
        await loadGsi();
        slots.forEach(slot => {
          if (!slot.isConnected || slot.querySelector(".g-ov")) return;
          const ov = document.createElement("div"); ov.className = "g-ov"; slot.appendChild(ov);
          google.accounts.id.renderButton(ov, { type: "standard", theme: "outline", size: "large", width: Math.min(400, Math.max(200, Math.floor(slot.clientWidth))), text: "continue_with", shape: "rectangular" });
        });
      } catch (e) { slots.forEach(s => s.classList.add("nofb")); }
    }
    gHandler = async r => {
      setNotice({ type: "info", text: t("signingIn") }); HApi.remember = rememberVal();
      try { await HApi.signInGoogle(r.credential); success(); } catch (e) { setNotice({ type: "error", text: errMsg(e) }); }
    };
    // Google পপআপ খুললে (উইন্ডো ফোকাস হারালে) বাটনে গ্লো-পালস
    const onBlur = () => { const g = root.querySelector(".lg-google:hover .lg-btn"); if (g) pulse(g); };
    window.addEventListener("blur", onBlur);

    const rememberVal = () => { const c = root.querySelector("#lgRem"); return c ? c.checked : HApi.remember; };
    function pulse(btn) { btn.classList.remove("glow"); void btn.offsetWidth; btn.classList.add("glow"); }
    function success() { const c = $("#lgCard"); if (c) { c.classList.add("flash"); } window.removeEventListener("blur", onBlur); setTimeout(() => { document.body.classList.remove("lg-locked"); opts.onSuccess && opts.onSuccess(); }, 380); }
    async function run(btn, fn) {
      if (busy) return; busy = true; setNotice(null);
      const old = btn.innerHTML; btn.disabled = true; btn.innerHTML = `<span class="lg-spin"></span><span>${esc(t("wait"))}</span>`;
      try { await fn(); } catch (e) { setNotice({ type: "error", text: errMsg(e) }); }
      finally { busy = false; if (btn.isConnected) { btn.disabled = false; btn.innerHTML = old; } }
    }
    const val = id => ($("#" + id).value || "").trim();

    /* --- ক্লিক/সাবমিট (delegated) --- */
    root.addEventListener("pointerdown", e => {   // ক্লিকে রিপল + গ্লো পালস
      const b = e.target.closest(".lg-btn"); if (!b || b.disabled) return;
      const r = b.getBoundingClientRect(), s = document.createElement("i"); s.className = "rip"; s.style.left = (e.clientX - r.left) + "px"; s.style.top = (e.clientY - r.top) + "px";
      b.appendChild(s); s.addEventListener("animationend", () => s.remove()); pulse(b);
    });
    root.addEventListener("click", e => {
      const el = e.target.closest("[data-tab],[data-go],[data-act],[data-eye],[data-lang]"); if (!el) { closeLang(); return; }
      if (el.dataset.lang) { lang = el.dataset.lang; try { localStorage.setItem("humira_lang", lang); } catch (x) {} closeLang(); chrome(); body(); return; }
      if (el.dataset.eye) { const i = $("#" + el.dataset.eye), on = i.type === "password"; i.type = on ? "text" : "password"; el.innerHTML = ic(on ? "eyeoff" : "eye"); return; }
      if (el.dataset.tab) { tab = el.dataset.tab; view = null; setNotice(null); body(); return; }
      if (el.dataset.go) {
        const g = el.dataset.go; setNotice(null);
        if (g === "login" || g === "more") { tab = g; view = null; } else if (g === "phone") { view = "phone"; phoneStep = 1; } else if (g === "phone-reset") { phoneStep = 1; } else if (g === "forgot") { view = "forgot"; }
        body(); return;
      }
      if (el.dataset.act === "github") {
        try { const back = location.origin + location.pathname; location.href = `${String(C.SUPABASE_URL).replace(/\/+$/, "")}/auth/v1/authorize?provider=github&redirect_to=${encodeURIComponent(back)}`; }
        catch (x) { setNotice({ type: "error", text: t("ghFail") }); }
        return;
      }
      if (el.dataset.act === "google-fallback") setNotice({ type: "error", text: t("gFail") });
    });
    root.addEventListener("submit", async e => {
      e.preventDefault(); const f = e.target, btn = f.querySelector("button[type=submit]"); HApi.remember = rememberVal();
      if (f.id === "lgLogin") {
        const em = val("lgEmail"), pw = $("#lgPass").value; if (!em || !pw) return setNotice({ type: "error", text: t("fillAll") });
        run(btn, async () => { await HApi.login(em, pw); success(); });
      } else if (f.id === "lgReg") {
        const nm = val("lgRn"), em = val("lgRe"), p1 = $("#lgRp").value, p2 = $("#lgRp2").value;
        if (!nm || !em || !p1 || !p2) return setNotice({ type: "error", text: t("fillAll") });
        if (p1.length < 8) return setNotice({ type: "error", text: t("short") });
        if (p1 !== p2) return setNotice({ type: "error", text: t("mismatch") });
        run(btn, async () => { const r = await HApi.signup(nm, em, p1); if (r.needsConfirm) { view = "confirm"; body(); } else success(); });
      } else if (f.id === "lgForgot") {
        const em = val("lgFe"); if (!em) return setNotice({ type: "error", text: t("fillAll") });
        run(btn, async () => { await HApi.recover(em); setNotice({ type: "ok", text: t("resetSent") }); });
      } else if (f.id === "lgPhone") {
        const ph = val("lgPh").replace(/[\s-]/g, ""); if (!ph) return setNotice({ type: "error", text: t("fillAll") });
        run(btn, async () => { await HApi.phoneSend(ph); phoneNum = ph; phoneStep = 2; body(); });
      } else if (f.id === "lgPhone2") {
        const code = val("lgCode"); if (!code) return setNotice({ type: "error", text: t("fillAll") });
        run(btn, async () => { await HApi.phoneVerify(phoneNum, code); success(); });
      } else if (f.id === "lgNew") {
        const p = $("#lgNp").value; if (p.length < 8) return setNotice({ type: "error", text: t("short") });
        run(btn, async () => { await HApi.setPassword(p); setNotice({ type: "ok", text: t("passChanged") }); setTimeout(success, 500); });
      }
    });

    /* --- ভাষা মেনু --- */
    const closeLang = () => { const m = $("#lgLangMenu"); if (m) { m.hidden = true; $("#lgLangBtn").setAttribute("aria-expanded", "false"); } };
    $("#lgLangBtn").onclick = e => { e.stopPropagation(); const m = $("#lgLangMenu"), show = m.hidden; closeLang(); m.hidden = !show; $("#lgLangBtn").setAttribute("aria-expanded", show); $$("#lgLangMenu button").forEach(b => b.classList.toggle("on", b.dataset.lang === lang)); };

    /* --- ৩D টিল্ট (শুধু মাউসে; টাচ ডিভাইসে বন্ধ) --- */
    const card = $("#lgCard");
    if (matchMedia("(hover:hover) and (pointer:fine)").matches && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
      root.addEventListener("pointermove", e => { const x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5); card.style.transform = `perspective(1100px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 6).toFixed(2)}deg)`; });
      root.addEventListener("pointerleave", () => { card.style.transform = ""; });
    }

    chrome(); setNotice(notice); body();
  }

  window.Login = { mount, consumeHash, t };
})();
