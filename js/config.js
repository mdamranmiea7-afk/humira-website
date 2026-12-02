/* ============================================================
   HumiraAI — সংযোগ কনফিগ (Phase 2)
   এখানে শুধু পাবলিক মান আছে। কোনো সিক্রেট/সার্ভিস-রোল কী এখানে বসাবেন না।
   (SUPABASE_SERVICE_ROLE_KEY ও ADMIN_EMAILS থাকে শুধু Cloudflare Worker-এ।)
   ============================================================ */
window.HUMIRA_CONFIG = {
  // ওয়েবসাইট যা কিছু করে, সব এই Worker দিয়ে যায় (Supabase-এ সরাসরি যায় না)
  WORKER_URL: "https://humira-api.mdamranmiea7.workers.dev",

  // SUPABASE_URL শুধু GitHub-লগইনের রিডাইরেক্টে লাগে; বাকি সব কিছু Worker দিয়ে যায়। PUBLISHABLE_KEY রেফারেন্স হিসেবে রাখা।
  SUPABASE_URL: "https://tcbdkxspdlwmbmmjzvwv.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_d6uky7MO7N_z3BG-PqiI7A_L9vryeTc",

  SITE_URL: "https://mdamranmiea7-afk.github.io/humira-website/",

  SITE_VERSION: "2.0.0",                 // লগইন স্ক্রিনের উপরের ডানের ব্যাজ
  SUPPORT_EMAIL: "mdamranmiea9@gmail.com",   // মেসেজ/Contact support এই ইমেইলে যায়
  WHATSAPP: "8801947212213",                 // WhatsApp বাটন (দেশের কোডসহ, + ছাড়া)
  IDLE_LOGOUT_MIN: 30                        // এত মিনিট নিষ্ক্রিয় থাকলে অটো লগআউট (0 = বন্ধ)
};
