/* Worker API ক্লায়েন্ট (পাবলিক সাইট + অ্যাডমিন পেজ শেয়ার করে) */
(function () {
  const base = String((window.HUMIRA_CONFIG || {}).WORKER_URL || "").replace(/\/+$/, "");
  const KEY = "humira_admin_session_v1";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  const write = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  const wipe = () => { try { localStorage.removeItem(KEY); } catch (e) {} };
  let mem = read();   // localStorage না চললে এই ট্যাবে মেমরিতে থাকবে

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
  const setSession = s => { mem = { accessToken: s.accessToken, refreshToken: s.refreshToken, user: s.user }; write(mem); };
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

  window.HApi = {
    publicConfig: () => raw("/api/public/config", { timeout: 8000 }),
    countDownload: id => raw("/api/public/download", { method: "POST", body: { id }, timeout: 5000 }).catch(() => {}),
    async signInGoogle(idToken) { setSession(await raw("/api/auth/google", { method: "POST", body: { idToken } })); },
    get: p => authed(p), post: (p, b) => authed(p, { method: "POST", body: b || {} }),
    put: (p, b) => authed(p, { method: "PUT", body: b || {} }), del: p => authed(p, { method: "DELETE" }),
    signedIn: () => !!mem, user: () => mem && mem.user,
    async signOut() { try { if (mem) await authed("/api/auth/logout", { method: "POST", body: {} }); } catch (e) {} mem = null; wipe(); },
  };
})();
