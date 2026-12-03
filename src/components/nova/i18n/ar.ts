import type { NovaTexts } from "./types";

export const ar = {
  greet: "ألقِ التحية على نوفا، مرشدتك في المتحف",
  welcome: {
    title: "مرحباً بكم في متحف 2046!",
    lines: ["أنا NOVA، مرشدكم.", "سأرافقكم في رحلة عبر أبرز الاكتشافات والابتكارات من عام 2006 إلى عام 2046."],
    question: "استعدوا لاستكشاف المستقبل!",
    label: "رسالة الترحيب من نوفا",
    close: "إغلاق رسالة نوفا",
  },
  voice: {
    lang: "ar-SA",
    enable: "تشغيل صوت نوفا",
    mute: "كتم صوت نوفا",
    unmute: "إعادة تشغيل صوت نوفا",
    unavailable: "صوت نوفا غير متاح بهذه اللغة على هذا الجهاز.",
  },
} satisfies NovaTexts;
