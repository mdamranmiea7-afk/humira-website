/* ============================================================
   HumiraAI — সাইট কনফিগারেশন (শুধু এই ফাইলটাই এডিট করলে হবে)
   এখানে কোনো সিক্রেট/প্রাইভেট কী বসাবেন না।
   ============================================================ */
window.HUMIRAAI_CONFIG = {
  BRAND: "HumiraAI",
  TAGLINE: "Your Smart AI Assistant",
  DEVELOPER: "ইমরান ভাই",                 // About Us সেকশনে দেখাবে
  SUPPORT_EMAIL: "support@humiraai.com",  // নিজের ইমেইল দিন

  // সরাসরি APK লিংক (GitHub Releases / Google Drive direct link)।
  // অ্যাডমিন প্যানেল থেকে নতুন ভার্সন পাবলিশ করলে সেটাই আগে ব্যবহার হবে।
  APK_DOWNLOAD_URL: "",

  // হোমপেজের তিনটা ছোট বক্স। সত্যি সংখ্যা না থাকলে এভাবেই রাখুন।
  STATS: [
    { value: "AI",  label: "Smart assistance" },
    { value: "24/7", label: "Always available" },
    { value: "∞",   label: "Possibilities" }
  ],

  // এই ইমেইলগুলো অ্যাডমিন প্যানেলে ঢুকতে পারবে (Firebase মোডে Google দিয়ে লগইন করতে হবে)।
  // ডেমো মোডে: সবচেয়ে প্রথম যে অ্যাকাউন্ট খুলবে সে-ই অ্যাডমিন।
  ADMIN_EMAILS: [],

  // ---- Firebase (রিয়েল Google/Gmail লগইন + সবার জন্য শেয়ার্ড ডাটা) ----
  // না বসালে সাইট "ডেমো মোডে" চলবে (ডাটা শুধু ওই ব্রাউজারে সেভ হয়)।
  // সেটআপ: README.md দেখুন।
  FIREBASE: {
    apiKey: "YOUR_FIREBASE_WEB_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_FIREBASE_PROJECT_ID",
    appId: "YOUR_FIREBASE_WEB_APP_ID"
  }
};
