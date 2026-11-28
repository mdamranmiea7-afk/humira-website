/* HumiraAI data layer — Firebase (real) অথবা Demo (localStorage) */
(function () {
  const C = window.HUMIRAAI_CONFIG || {};
  const fbOK = !!(C.FIREBASE && C.FIREBASE.apiKey && !/^YOUR_/.test(C.FIREBASE.apiKey));
  const MODE = fbOK ? "firebase" : "demo";
  const admins = (C.ADMIN_EMAILS || []).map(s => s.toLowerCase());
  const now = () => Date.now();
  const uid8 = () => Math.random().toString(36).slice(2, 10) + now().toString(36);
  const DEFAULT_STATUS = { locked: false, maintenance: false, message: "", minVersion: "", appName: "HumiraAI", appDesc: "The most powerful AI assistant." };
  const listeners = [];
  let user = null;
  const emit = () => listeners.forEach(f => { try { f(user); } catch (e) {} });

  /* ======================= DEMO ======================= */
  const LS = "humira_demo_db_v1", SES = "humira_demo_session_v1";
  const hash = s => { let h = 5381; for (const c of String(s)) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return "h" + (h >>> 0).toString(36); };
  const read = () => { try { return JSON.parse(localStorage.getItem(LS)) || null; } catch (e) { return null; } };
  let mem = null;
  const db = () => mem || (mem = read() || { users: [], releases: [], announcements: [], logs: [], downloads: [], status: { ...DEFAULT_STATUS } });
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(mem)); } catch (e) {} };
  const pub = u => u && { uid: u.uid, name: u.name, email: u.email, blocked: !!u.blocked, createdAt: u.createdAt, lastLogin: u.lastLogin, photo: u.photo || "", isAdmin: !!u.isAdmin, settings: u.settings || {} };

  const demo = {
    async init() {
      const id = (() => { try { return localStorage.getItem(SES); } catch (e) { return null; } })();
      const u = id && db().users.find(x => x.uid === id);
      user = u ? pub(u) : null;
    },
    async register(name, email, pass) {
      email = email.toLowerCase();
      if (db().users.some(x => x.email === email)) throw new Error("এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে।");
      const first = db().users.length === 0;
      const u = { uid: uid8(), name: name || email.split("@")[0], email, pw: hash(pass), blocked: false, createdAt: now(), lastLogin: now(), isAdmin: first || admins.includes(email), settings: {} };
      db().users.push(u); save(); setSession(u);
    },
    async login(email, pass) {
      email = email.toLowerCase();
      const u = db().users.find(x => x.email === email);
      if (!u || u.pw !== hash(pass)) throw new Error("ইমেইল বা পাসওয়ার্ড ঠিক নেই।");
      if (u.blocked) throw new Error("এই অ্যাকাউন্টটি ব্লক করা আছে।");
      u.lastLogin = now(); u.isAdmin = u.isAdmin || admins.includes(email); save(); setSession(u);
    },
    async google() { throw new Error("Google লগইন চালু করতে config.js এ Firebase কনফিগ বসান (README দেখুন)। এখন ইমেইল দিয়ে অ্যাকাউন্ট খুলুন।"); },
    async logout() { try { localStorage.removeItem(SES); } catch (e) {} user = null; emit(); },
    async updateProfile(p) { const u = db().users.find(x => x.uid === user.uid); Object.assign(u, p); save(); user = pub(u); emit(); },
    async getStatus() { return { ...DEFAULT_STATUS, ...db().status }; },
    async saveStatus(s) { db().status = { ...db().status, ...s, updatedAt: now() }; save(); },
    async listReleases() { return [...db().releases].sort((a, b) => b.createdAt - a.createdAt); },
    async addRelease(r) { const x = { id: uid8(), createdAt: now(), ...r }; db().releases.push(x); save(); return x; },
    async delRelease(id) { db().releases = db().releases.filter(x => x.id !== id); save(); },
    async listUsers() { return db().users.map(pub); },
    async setBlocked(id, b) { const u = db().users.find(x => x.uid === id); if (u) { u.blocked = b; save(); } },
    async listAnnouncements() { return [...db().announcements].sort((a, b) => b.createdAt - a.createdAt); },
    async addAnnouncement(a) { db().announcements.push({ id: uid8(), createdAt: now(), ...a }); save(); },
    async delAnnouncement(id) { db().announcements = db().announcements.filter(x => x.id !== id); save(); },
    async logDownload(r) { db().downloads.push({ id: uid8(), uid: user ? user.uid : "anon", version: r ? r.version : "", at: now() }); save(); },
    async myDownloads() { return db().downloads.filter(d => user && d.uid === user.uid).sort((a, b) => b.at - a.at); },
    async allDownloads() { return [...db().downloads].sort((a, b) => b.at - a.at); },
    async listLogs() { return [...db().logs].sort((a, b) => b.at - a.at).slice(0, 100); },
    async addLog(action, detail) { db().logs.push({ id: uid8(), at: now(), action, detail: detail || "", actor: user ? user.email : "system" }); save(); },
    async resetDemo() { mem = { users: [], releases: [], announcements: [], logs: [], downloads: [], status: { ...DEFAULT_STATUS } }; save(); try { localStorage.removeItem(SES); } catch (e) {} user = null; emit(); },
    async exportAll() { const d = JSON.parse(JSON.stringify(db())); d.users.forEach(u => delete u.pw); return d; }
  };
  function setSession(u) { try { localStorage.setItem(SES, u.uid); } catch (e) {} user = pub(u); emit(); }

  /* ======================= FIREBASE ======================= */
  let fb, auth, fs;
  const loadScript = src => new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("Firebase লাইব্রেরি লোড হয়নি — ইন্টারনেট চেক করুন।")); document.head.appendChild(s); });
  const V = "10.12.2";
  const fuser = u => u && {
    uid: u.uid, name: u.displayName || (u.email || "").split("@")[0], email: u.email, photo: u.photoURL || "",
    isAdmin: admins.includes((u.email || "").toLowerCase()) && u.emailVerified, blocked: false, settings: {}
  };
  const ts = v => (v && v.toMillis ? v.toMillis() : v || 0);
  const fire = {
    async init() {
      if (!window.firebase) {
        await loadScript(`https://www.gstatic.com/firebasejs/${V}/firebase-app-compat.js`);
        await loadScript(`https://www.gstatic.com/firebasejs/${V}/firebase-auth-compat.js`);
        await loadScript(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore-compat.js`);
      }
      fb = window.firebase; if (!fb.apps.length) fb.initializeApp(C.FIREBASE);
      auth = fb.auth(); fs = fb.firestore();
      await new Promise(res => { const off = auth.onAuthStateChanged(async u => { off(); user = fuser(u); if (u) { await fire._sync(u); } res(); }); });
    },
    async _sync(u) {
      const ref = fs.collection("users").doc(u.uid), snap = await ref.get();
      if (!snap.exists) { await ref.set({ name: u.displayName || (u.email || "").split("@")[0], email: u.email, role: "user", blocked: false, createdAt: fb.firestore.FieldValue.serverTimestamp(), lastLogin: fb.firestore.FieldValue.serverTimestamp() }); user = fuser(u); }
      else {
        const d = snap.data();
        if (d.blocked) { await auth.signOut(); user = null; throw new Error("এই অ্যাকাউন্টটি ব্লক করা আছে।"); }
        await ref.update({ lastLogin: fb.firestore.FieldValue.serverTimestamp() }).catch(() => {});
        user = fuser(u); user.name = d.name || user.name; user.settings = d.settings || {};
      }
      emit();
    },
    async register(name, email, pass) {
      const c = await auth.createUserWithEmailAndPassword(email, pass);
      if (name) await c.user.updateProfile({ displayName: name });
      await fire._sync(auth.currentUser);
    },
    async login(email, pass) { const c = await auth.signInWithEmailAndPassword(email, pass); await fire._sync(c.user); },
    async google() { const c = await auth.signInWithPopup(new fb.auth.GoogleAuthProvider()); await fire._sync(c.user); },
    async logout() { await auth.signOut(); user = null; emit(); },
    async updateProfile(p) {
      if (p.name) await auth.currentUser.updateProfile({ displayName: p.name });
      await fs.collection("users").doc(user.uid).update(p); Object.assign(user, p); emit();
    },
    async getStatus() { const s = await fs.collection("app").doc("status").get(); return { ...DEFAULT_STATUS, ...(s.exists ? s.data() : {}) }; },
    async saveStatus(s) { await fs.collection("app").doc("status").set({ ...s, updatedAt: now() }, { merge: true }); },
    async listReleases() { const q = await fs.collection("releases").get(); return q.docs.map(d => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt) })).sort((a, b) => b.createdAt - a.createdAt); },
    async addRelease(r) { await fs.collection("releases").add({ ...r, createdAt: now() }); },
    async delRelease(id) { await fs.collection("releases").doc(id).delete(); },
    async listUsers() { const q = await fs.collection("users").get(); return q.docs.map(d => { const x = d.data(); return { uid: d.id, name: x.name, email: x.email, blocked: !!x.blocked, createdAt: ts(x.createdAt), lastLogin: ts(x.lastLogin), isAdmin: admins.includes((x.email || "").toLowerCase()) }; }); },
    async setBlocked(id, b) { await fs.collection("users").doc(id).update({ blocked: b }); },
    async listAnnouncements() { const q = await fs.collection("announcements").get(); return q.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => b.createdAt - a.createdAt); },
    async addAnnouncement(a) { await fs.collection("announcements").add({ ...a, createdAt: now() }); },
    async delAnnouncement(id) { await fs.collection("announcements").doc(id).delete(); },
    async logDownload(r) { if (!user) return; await fs.collection("downloads").add({ uid: user.uid, version: r ? r.version : "", at: now() }); },
    async myDownloads() { if (!user) return []; const q = await fs.collection("downloads").where("uid", "==", user.uid).get(); return q.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => b.at - a.at); },
    async allDownloads() { const q = await fs.collection("downloads").get(); return q.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => b.at - a.at); },
    async listLogs() { const q = await fs.collection("logs").get(); return q.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => b.at - a.at).slice(0, 100); },
    async addLog(action, detail) { await fs.collection("logs").add({ at: now(), action, detail: detail || "", actor: user ? user.email : "system" }); },
    async resetDemo() { throw new Error("Firebase মোডে রিসেট নেই।"); },
    async exportAll() { return { users: await fire.listUsers(), releases: await fire.listReleases(), announcements: await fire.listAnnouncements(), downloads: await fire.allDownloads(), status: await fire.getStatus() }; }
  };

  const impl = MODE === "firebase" ? fire : demo;
  const H = Object.assign({}, impl, {
    mode: MODE, config: C,
    onUser(f) { listeners.push(f); },
    /* সবচেয়ে নতুন রিলিজ (ডাউনলোড বাটনের জন্য) */
    async latest() { try { const r = await impl.listReleases(); if (r[0]) return r[0]; } catch (e) {} return C.APK_DOWNLOAD_URL ? { version: "latest", url: C.APK_DOWNLOAD_URL, notes: "" } : null; }
  });
  Object.defineProperty(H, "user", { get() { return user; }, enumerable: true });
  window.HStore = H;
})();
