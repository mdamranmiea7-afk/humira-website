/* Worker API ক্লায়েন্ট (পাবলিক সাইট + অ্যাডমিন পেজ শেয়ার করে) */
(function () {
  const base = String((window.HUMIRA_CONFIG || {}).WORKER_URL || "").replace(/\/+$/, "");
  const KEY = "humira_session_v2";
  // "Remember me" টিক থাকলে localStorage (ব্রাউজার বন্ধ করলেও থাকে), না থাকলে sessionStorage (ট্যাব বন্ধ = লগআউট)
  let where = "local";
  const st = w => { try { return w === "session" ? sessionStorage : localStorage; } catch (e) { return null; } };
  const read = () => { for (const w of ["local", "session"]) { try { const v = JSON.parse(st(w).getItem(KEY)); if (v) { where = w; return v; } } catch (e) {} } return null; };
  const write = s => { try { st(where).setItem(KEY, JSON.stringify(s)); st(where === "local" ? "session" : "local").removeItem(KEY); } catch (e) {} };
  const wipe = () => { for (const w of ["local", "session"]) { try { st(w).removeItem(KEY); } catch (e) {} } };
  let mem = read();   // storage না চললে এই ট্যাবে মেমরিতে থাকবে

  /* ---------- নিষ্ক্রিয়তায় অটো লগআউট (IDLE_LOGOUT_MIN মিনিট কিছু না করলে আবার লগইন চাইবে) ---------- */
  const IDLE = Math.max(0, Number((window.HUMIRA_CONFIG || {}).IDLE_LOGOUT_MIN) || 0) * 60000, AK = "humira_active";
  const lastActive = () => { try { return Number(localStorage.getItem(AK)) || 0; } catch (e) { return 0; } };
  const touchActive = () => { try { localStorage.setItem(AK, String(Date.now())); } catch (e) {} };
  const flagIdle = () => { try { sessionStorage.setItem("humira_idle", "1"); } catch (e) {} };
  if (mem && IDLE) {   // পেজ খোলার সময়: অনেকক্ষণ আগের সেশন হলে সাথে সাথে মুছে ফেলে
    const la = lastActive();
    if (la && Date.now() - la > IDLE) { wipe(); mem = null; flagIdle(); }
    touchActive();
  }

  async function raw(path, { method = "GET", body, token, timeout = 15000 } = {}) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeout);
    try {
      const r = await fetch(base + path, {
        method, signal: ctl.signal,
        headers: { ...(body ? { "content-type": "application/json" } : {}), ...(token ? { authorization: "Bearer " + token } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      let data = null; try { data = await r.json(); } catch (e) {}
      if (!r.ok) { const e = new Error((data && data.error) || "HTTP " + r.status); e.status = r.status; throw e; }
      return data;
    } catch (e) {
      if (e.name === "AbortError") { const x = new Error("server did not respond (timeout)"); x.status = 0; throw x; }
      if (e.status === undefined) { e.status = 0; e.message = "cannot reach the server"; }
      throw e;
    } finally { clearTimeout(t); }
  }
  // fresh = নতুন সাইন-ইন (remember টিক অনুযায়ী স্টোর বাছাই); refresh হলে আগের স্টোরেই থাকে
  const setSession = (s, fresh) => { if (fresh) where = api.remember ? "local" : "session"; mem = { accessToken: s.accessToken, refreshToken: s.refreshToken, user: s.user || null }; write(mem); if (fresh && IDLE) touchActive(); return mem; };
  async function refresh() {
    try { setSession(await raw("/api/auth/refresh", { method: "POST", body: { refreshToken: mem.refreshToken } })); }
    catch (e) { if (e.status === 401 || e.status === 403) { mem = null; wipe(); } throw e; }
  }
  async function authed(path, opt = {}) {
    if (!mem) { const e = new Error("not signed in"); e.status = 401; throw e; }
    try { return await raw(path, { ...opt, token: mem.accessToken }); }
    catch (e) {
      if (e.status !== 401 || !mem || !mem.refreshToken) throw e;
      await refresh(); return raw(path, { ...opt, token: mem.accessToken });
    }
  }
  const signIn = async (path, body) => setSession(await raw(path, { method: "POST", body, timeout: 20000 }), true);

  const api = window.HApi = {
    remember: true,
    // ---- সাইন-ইন/সাইন-আপ (সব Worker দিয়ে) ----
    signInGoogle: idToken => signIn("/api/auth/google", { idToken }),
    login: (email, password) => signIn("/api/auth/login", { email, password }),
    async signup(name, email, password) {   // { needsConfirm:true } অথবা সরাসরি সেশন
      const r = await raw("/api/auth/signup", { method: "POST", body: { name, email, password }, timeout: 20000 });
      if (r && r.accessToken) { setSession(r, true); return { ok: true }; }
      return { needsConfirm: true };
    },
    recover: email => raw("/api/auth/recover", { method: "POST", body: { email } }),
    phoneSend: phone => raw("/api/auth/phone/send", { method: "POST", body: { phone }, timeout: 20000 }),
    phoneVerify: (phone, code) => signIn("/api/auth/phone/verify", { phone, code }),
    // GitHub/Google-redirect বা পাসওয়ার্ড-রিসেট লিংক থেকে ফেরা টোকেন গ্রহণ
    adoptSession(accessToken, refreshToken) { api.remember = true; setSession({ accessToken, refreshToken, user: null }, true); },
    setPassword: password => authed("/api/auth/password", { method: "PUT", body: { password } }),
    // ---- লগইন-পরবর্তী ----
    me: () => authed("/api/auth/user"),
    siteConfig: () => authed("/api/site/config"),
    countDownload: id => raw("/api/public/download", { method: "POST", body: { id }, timeout: 5000 }).catch(() => {}),
    get: p => authed(p), post: (p, b) => authed(p, { method: "POST", body: b || {} }),
    put: (p, b) => authed(p, { method: "PUT", body: b || {} }), del: p => authed(p, { method: "DELETE" }),
    signedIn: () => !!mem, user: () => mem && mem.user,
    idleCheck() { if (IDLE && mem && lastActive() && Date.now() - lastActive() > IDLE) { flagIdle(); return api.signOut().finally(() => location.reload()); } },
    async signOut() { try { if (mem) await authed("/api/auth/logout", { method: "POST", body: {} }); } catch (e) {} mem = null; wipe(); },
  };
  if (IDLE) {   // কিছু করলে সময় নবায়ন (১৫ সেকেন্ডে একবার), প্রতি ২০ সেকেন্ডে যাচাই
    let t0 = 0; const bump = () => { const n = Date.now(); if (n - t0 > 15000) { t0 = n; if (mem) touchActive(); } };
    ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"].forEach(ev => addEventListener(ev, bump, { passive: true, capture: true }));
    addEventListener("visibilitychange", () => { if (!document.hidden) window.HApi.idleCheck(); });
    setInterval(() => window.HApi.idleCheck(), 20000);
  }
})();
