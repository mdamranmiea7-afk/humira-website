# HumiraAI Website (v2)

## GitHub Pages-এ হোস্ট (২ মিনিট)
1. GitHub-এ নতুন repo বানান → **Add file → Upload files** → এই ফোল্ডারের ভেতরের সব ফাইল (index.html, assets/ সহ) ড্র্যাগ করুন → Commit।
   (জিপ নিজে আপলোড হয় না — আগে আনজিপ করে ফাইলগুলো দিন।)
2. **Settings → Pages → Deploy from a branch → main / (root) → Save**।
3. ১–২ মিনিট পর লিংক: `https://<username>.github.io/<repo>/`

## দুইটা মোড
- **Demo মোড (ডিফল্ট):** কিছু সেট না করলেই চলে। লগইন/অ্যাডমিন/লক সব কাজ করে, কিন্তু ডাটা শুধু ওই ব্রাউজারে থাকে। প্রথম যে অ্যাকাউন্ট খুলবে সে অ্যাডমিন। Google লগইন চলবে না।
- **Live মোড (Firebase):** আসল Gmail/Google লগইন + সব ইউজারের জন্য শেয়ার্ড lock/unlock, ভার্সন, ইউজার লিস্ট।

## Live মোড সেটআপ (ফ্রি Spark প্ল্যান)
1. console.firebase.google.com → Add project।
2. **Authentication → Sign-in method** → Email/Password ও Google চালু করুন। **Settings → Authorized domains** এ `<username>.github.io` যোগ করুন।
3. **Firestore Database → Create database** (production mode)। তারপর **Rules** এ `firestore.rules` এর লেখা পেস্ট করুন, `YOUR-ADMIN@gmail.com` বদলে আপনার Gmail দিন → Publish।
4. **Project settings → Your apps → Web app (</>)** → যে `firebaseConfig` দেখাবে সেটা `config.js` এর FIREBASE এ বসান।
5. `config.js` এ `ADMIN_EMAILS: ["আপনার@gmail.com"]` দিন। অ্যাডমিন হিসেবে ঢুকতে **Continue with Google** ব্যবহার করুন (ইমেইল ভেরিফাইড লাগে)।

## APK আপডেট দেওয়া
GitHub repo → Releases → APK আপলোড → ডাইরেক্ট লিংক কপি → Admin Panel → **Version Control** → ভার্সন + লিংক দিয়ে Publish। ওয়েবসাইটের Download বাটন নিজে থেকে নতুন লিংক নেবে।

## Android অ্যাপ থেকে lock/update চেক (Live মোড)
Firestore REST (পাবলিক রিড):
- স্ট্যাটাস: `https://firestore.googleapis.com/v1/projects/<PROJECT_ID>/databases/(default)/documents/app/status` → `locked`, `maintenance`, `message`, `minVersion`
- রিলিজ: `.../documents/releases` → `version`, `url`, `force`
অ্যাপ স্টার্ট/রিজিউমে এটা চেক করে লক দেখালে তবেই lock কাজ করবে — শুধু ওয়েবসাইট থেকে অ্যাপ জোর করে বন্ধ করা যায় না।

## ফাইল
index.html (হোম, ফিচার, ডাউনলোড, প্রাইসিং, About, Contact) · dashboard.html (ইউজার প্যানেল) · admin.html (অ্যাডমিন প্যানেল) · config.js · store.js (ডাটা/লগইন) · ui.js · style.css · assets/hero-robot.jpg (ভালো কোয়ালিটির ছবি পেলে এই নামে বদলে দিন)
