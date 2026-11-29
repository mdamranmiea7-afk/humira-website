/* ============================================================
   HumiraAI — সংযোগ কনফিগ (Phase 2)
   এখানে শুধু পাবলিক মান আছে। কোনো সিক্রেট/সার্ভিস-রোল কী এখানে বসাবেন না।
   (SUPABASE_SERVICE_ROLE_KEY ও ADMIN_EMAILS থাকে শুধু Cloudflare Worker-এ।)
   ============================================================ */
window.HUMIRA_CONFIG = {
  // ওয়েবসাইট যা কিছু করে, সব এই Worker দিয়ে যায় (Supabase-এ সরাসরি যায় না)
  WORKER_URL: "https://humira-api.mdamranmiea7.workers.dev",

  // রেফারেন্সের জন্য রাখা — বর্তমান ওয়েবসাইট কোড এগুলো সরাসরি ব্যবহার করে না।
  SUPABASE_URL: "https://tcbdkxspdlwmbmmjzvww.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_d6uky7MO7N_z3BG-PqiI7A_L9vryeTc",

  SITE_URL: "https://mdamranmiea7-afk.github.io/humira-website/"
};
