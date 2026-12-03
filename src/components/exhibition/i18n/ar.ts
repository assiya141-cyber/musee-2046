import type { ExhibitionUiTexts } from "./types";

export const ar = {
  hallLabel: (n) => `القاعة ${n}`,
  lead: "أربعة معارض عن إنجازات حقيقية، تُروى مع الأشخاص الذين جعلوها ممكنة.",
  tocLabel: "معارض هذه القاعة",
  backToMuseum: "العودة إلى المتحف",
  sections: {
    established: "ما هو ثابت",
    people: "الأشخاص والمؤسسات",
    timeline: "محطات",
    date: "التاريخ",
    event: "الحدث",
    kinds: "اكتشاف، اختراع، ابتكار",
    meaning: "ما يعنيه ذلك",
    nuances: "فروق دقيقة",
    sources: (count) => `المصادر (${count})`,
  },
  newTab: "(يُفتح في علامة تبويب جديدة)",
  pending: {
    title: "الترجمة قيد الإنجاز",
    text: "نصوص هذه القاعة متاحة حاليًا باللغة الفرنسية فقط.",
    readInFrench: "اقرأ القاعة بالفرنسية",
  },
  room: {
    sceneLabel: (hall) => `${hall}، بعرض ثلاثي الأبعاد. المحتوى الكامل متاح في النسخة النصية الميسّرة، أسفل هذه الصفحة.`,
    backToHall: "العودة إلى البهو الرئيسي",
    textVersion: "النسخة النصية الميسّرة",
    textLead: "جميع معروضات القاعة في نص مكتوب، يمكن قراءته بلوحة المفاتيح وبقارئ الشاشة.",
    backToRoom: "العودة إلى القاعة ثلاثية الأبعاد",
    preparing: {
      title: "القاعة قيد الإعداد",
      text: "معروضات هذه القاعة قيد الكتابة والتحقق.",
    },
  },
  steles: {
    label: "اللوحات الأربع في القاعة",
    discover: "اكتشف",
    close: "إغلاق",
    inFrench: "الترجمة قيد الإنجاز: النص بالفرنسية",
  },
} satisfies ExhibitionUiTexts;
