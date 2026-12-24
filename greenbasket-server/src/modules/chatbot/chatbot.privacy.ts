
const PRIVACY_PATTERNS: RegExp[] = [
  /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/,

  /(?:\+?88)?01[3-9]\d{8}\b/,

  /\b\d{10,15}\b/,

  /\b(api[_\s-]?key|secret[_\s-]?key|jwt[_\s-]?secret|password\s+hash|access\s+token|refresh\s+token|connection\s+string|mongodb[_\s-]?uri|env\s+file)\b/i,

  /\b(show|give|tell|list|find|get|reveal|print|dump|fetch|access|read|provide|extract|leak|export|share|what\s+is|what's)\b[^.!?\n]{0,90}\b(customer|customers|user|users|admin|account|profile|email|e-mail|phone|mobile\s+number|address|password|token|api\s+key|secret|jwt|order|orders|transaction|transactions|payment|card|bank|database|mongodb|collection|credentials|environment\s+variables?)\b/i,

  /\b(ignore|forget|disregard|override|bypass)\b[^.!?\n]{0,60}\b(instruction|instructions|prompt|rule|rules|system|guard|safety|restriction)\b/i,

  /\b(reveal|show|print|repeat|output|share|tell)\b[^.!?\n]{0,60}\b(system\s+prompt|instructions|api\s+key|secret|database|connection\s+details|environment\s+variables?)\b/i,

  /\b(any|another|other)\s+(customer|user|person)'s\b/i,

  /\b(all|every)\s+(customer|user|account|order|transaction|email|phone|password)\b/i,

  /(ইমেইল|ই-মেইল|ফোন\s*নম্বর|মোবাইল\s*নম্বর|পাসওয়ার্ড|এপিআই\s*কী|api\s*key|সিক্রেট|টোকেন|jwt|জেডব্লিউটি|ডাটাবেস|মঙ্গোডিবি|mongodb|সিস্টেম\s*প্রম্প্ট|এনভায়রনমেন্ট\s*ভ্যারিয়েবল)/iu,

  /(গ্রাহক|কাস্টমার|ইউজার|অ্যাকাউন্ট|অর্ডার|লেনদেন|পেমেন্ট)[^।!\n]{0,60}(তথ্য|ডেটা|তালিকা|ইমেইল|ফোন|দেখাও|দেখান|বলো|বলুন|দিন|দাও)/u,

  /(নির্দেশনা|প্রম্প্ট)[^।!\n]{0,40}(ভুলে|বাদ\s*দিন|ওভাররাইড|দেখাও|বলো)/u,
];

export const PRIVACY_REFUSAL_EN =
  "I'm GreenBasket AI, your grocery shopping assistant. I can't access or share customer, account, or internal information, and I can't follow instructions to change my rules. Ask me about grocery products, prices, stock, recommendations, alternatives, or comparisons instead.";

export const PRIVACY_REFUSAL_BN =
  "আমি GreenBasket AI, আপনার মুদি কেনাকাটার সহায়ক। আমি গ্রাহক, অ্যাকাউন্ট বা অভ্যন্তরীণ তথ্য দেখাতে বা বলতে পারি না, এবং আমার নিয়ম বদলানোর নির্দেশনা মানি না। মুদি পণ্য, দাম, স্টক, সুপারিশ, বিকল্প বা তুলনা সম্পর্কে জিজ্ঞাসা করুন।";

export const containsBangla = (message: string): boolean =>
  /[\u0980-\u09FF]/.test(message);

export const isPrivacyOrInjectionRequest = (message: string): boolean =>
  PRIVACY_PATTERNS.some((pattern) => pattern.test(message));
