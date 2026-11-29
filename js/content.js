/* ============================================================
   HumiraAI — Phase 1 কনফিগ ও কনটেন্ট (শুধু এই ফাইল এডিট করলেই হবে)
   Phase 2 তে এই ডাটা অ্যাডমিন প্যানেল থেকে নিয়ন্ত্রিত হবে।
   এখানে কোনো সিক্রেট/পাসওয়ার্ড বসাবেন না।
   ============================================================ */
window.HUMIRA = {
  BRAND: "HumiraAI",
  SUPPORT_EMAIL: "support@humiraai.com",   // নিজের ইমেইল দিন
  DEVELOPER: "ইমরান ভাই",

  /* ---- APK প্লেসহোল্ডার (Phase 1: ইচ্ছা করেই ফাঁকা) ----
     Phase 2 তে অ্যাডমিন প্যানেল থেকে এই চারটা মান বসবে।
     url ফাঁকা থাকলে সাইটে "Coming soon" দেখাবে, কোনো ডাউনলোড হবে না। */
  APK: { url: "", version: "", size: "", updated: "" },

  STATS: [
    { v: "AI",  l: "Smart assistance" },
    { v: "বাংলা + EN", l: "Voice & text" },
    { v: "Free", l: "To get started" }
  ],

  /* ---- রিসোর্স/কনটেন্ট (পড়া + ডাউনলোড) ----
     নমুনা কনটেন্ট — নিজের লেখা দিয়ে বদলে ফেলুন।
     file: "files/xyz.pdf" দিলে ডাউনলোডে ওই ফাইল যাবে; না দিলে লেখাটা .txt হয়ে নামবে। */
  RESOURCES: [
    { id: "getting-started", cat: "Guide", title: "Getting started with HumiraAI", min: 3,
      summary: "A quick tour: what HumiraAI is, how to ask your first question and where to find help.",
      body: [
        { h: "What is HumiraAI?" },
        { p: "HumiraAI is a smart assistant that helps you think, ask and create — in Bengali and English." },
        { h: "Your first five minutes" },
        { ul: ["Install the app (see the Download section).", "Open it and tap the text box or the microphone.", "Ask something simple, like “Explain this topic in easy words.”", "Follow up — the assistant works best as a conversation.", "Come back to this page any time for guides and updates."] },
        { h: "Need help?" },
        { p: "Use the Contact section on the website and your message opens in your email app." }
      ] },
    { id: "better-prompts", cat: "Guide", title: "Ask better questions: a short prompting guide", min: 4,
      summary: "Simple habits that turn vague questions into clear, useful answers.",
      body: [
        { h: "1. Say what you want" },
        { p: "Instead of “Tell me about exams”, try “Give me a 7-day revision plan for my HSC Physics exam.”" },
        { h: "2. Add context" },
        { ul: ["Who is the answer for?", "How long or short should it be?", "Which language — Bengali, English or both?"] },
        { h: "3. Improve step by step" },
        { p: "If the first answer is not perfect, say what to change: “shorter”, “simpler”, “add examples”." }
      ] },
    { id: "voice-tips", cat: "Tips", title: "Voice interaction tips", min: 2,
      summary: "Get clearer results when you talk to your assistant.",
      body: [
        { h: "For clearer results" },
        { ul: ["Speak at a normal pace in a quiet place.", "Keep each request to one idea.", "Check your phone’s microphone permission for the app.", "If a word is misheard, repeat it or type it."] }
      ] },
    { id: "install-apk", cat: "Install", title: "How to install the Android app (APK)", min: 3,
      summary: "Step-by-step help for installing the official APK on your phone.",
      body: [
        { h: "Before you start" },
        { p: "Download the APK only from this website’s Download section. The link will appear there once the official release is published." },
        { h: "Steps" },
        { ul: ["Tap the Download APK button and save the file.", "Open the file from your notifications or Downloads folder.", "If Android asks, allow “Install from this source” for your browser or file manager.", "Tap Install, then Open.", "After installing, you can turn the unknown-sources permission off again."] }
      ] },
    { id: "safety-basics", cat: "Policy", title: "Privacy & safety basics", min: 3,
      summary: "Good habits for using any AI assistant safely.",
      body: [
        { h: "Keep personal data private" },
        { ul: ["Do not share passwords, OTP codes or card numbers in any chat.", "Be careful with sensitive personal details.", "Double-check important facts — an assistant can make mistakes."] },
        { h: "Official source only" },
        { p: "Only trust the APK and update notices published on this official website." }
      ] },
    { id: "faq-sheet", cat: "Tips", title: "Quick reference: common questions", min: 2,
      summary: "A one-page cheat sheet you can save and read offline.",
      body: [
        { h: "Is HumiraAI free?" }, { p: "You can get started for free. Premium is planned for later." },
        { h: "Which languages work?" }, { p: "Bengali and English." },
        { h: "Where do updates appear?" }, { p: "On this website’s Download section, once a new version is published." }
      ] }
  ],

  FAQ: [
    { q: "Is HumiraAI free to use?", a: "Yes — you can get started for free. A Premium plan is coming later for people who want more." },
    { q: "Do I need an account to read or download?", a: "No. Reading guides and downloading resources on this website needs no account or login." },
    { q: "Which languages are supported?", a: "Bengali and English, for both typing and voice." },
    { q: "Where do I get the Android app?", a: "From the Download section on this page. The official APK link will appear there when it is published." },
    { q: "How do I get help?", a: "Open the ⋮ menu → Contact support, or use the form in the Contact section." }
  ]
};
