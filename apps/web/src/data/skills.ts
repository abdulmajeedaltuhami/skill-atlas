export interface PublishedSkill {
  slug: string;
  source: string;
  verifiedAt: string;
  confidence: number;
  ar: { title: string; summary: string; body: string; tags: string[] };
  en: { title: string; summary: string; body: string; tags: string[] };
  sourceUrl: string;
}

export const publishedSkills: PublishedSkill[] = [
  {
    slug: "software-architect-protocol",
    source: "Manus",
    verifiedAt: "2026-10-08",
    confidence: 0.98,
    ar: {
      title: "software-architect-protocol",
      summary: "من الفكرة إلى نظام قابل للتشغيل عبر مراحل معمارية واضحة.",
      body: "تضع المهارة دورة عمل تبدأ بفهم المدخلات والمخرجات، ثم تحليل المخاطر والبدائل، ثم بناء خطة قابلة للتحقق. القيمة الأساسية ليست في كتابة كود أسرع، بل في تقليل القرارات الصعبة المخفية داخل المشروع.",
      tags: ["architecture", "planning", "delivery"],
    },
    en: {
      title: "software-architect-protocol",
      summary:
        "Move from idea to runnable system through explicit architecture phases.",
      body: "The skill defines a workflow that starts with inputs and outputs, examines risks and alternatives, then builds a verifiable plan. Its value is not merely faster code; it makes hidden project decisions visible.",
      tags: ["architecture", "planning", "delivery"],
    },
    sourceUrl: "https://manus.im",
  },
  {
    slug: "hybrid-search-implementation",
    source: "GitHub",
    verifiedAt: "2026-10-08",
    confidence: 0.94,
    ar: {
      title: "hybrid-search-implementation",
      summary: "اجمع دقة الكلمات المفتاحية مع مرونة البحث الدلالي.",
      body: "يوازن البحث الهجين بين مطابقة المصطلح واسترجاع المعنى. تبدأ العملية بمرشحين من البحث النصي والمتجهات، ثم توحّد النتائج عبر RRF قبل الترتيب النهائي.",
      tags: ["search", "retrieval", "RRF"],
    },
    en: {
      title: "hybrid-search-implementation",
      summary: "Combine keyword precision with semantic recall.",
      body: "Hybrid search balances exact term matching with semantic retrieval. It starts with lexical and vector candidates, then fuses them through RRF before final ranking.",
      tags: ["search", "retrieval", "RRF"],
    },
    sourceUrl: "https://github.com",
  },
  {
    slug: "workers-best-practices",
    source: "Cloud",
    verifiedAt: "2026-10-08",
    confidence: 0.91,
    ar: {
      title: "workers-best-practices",
      summary: "ممارسات تشغيل Workers في الإنتاج مع حدود واضحة.",
      body: "تركّز الممارسة الجيدة على فصل مسار الطلب عن الأعمال المجدولة، وتحديد مهلات قابلة للمراقبة، وتخزين الحالة في خدمة دائمة بدل الاعتماد على ذاكرة العامل.",
      tags: ["workers", "runtime", "operations"],
    },
    en: {
      title: "workers-best-practices",
      summary: "Production patterns for Workers with explicit boundaries.",
      body: "Good practice separates request paths from scheduled work, makes timeouts observable, and stores durable state outside the worker process.",
      tags: ["workers", "runtime", "operations"],
    },
    sourceUrl: "https://developers.cloudflare.com",
  },
];

export function getSkill(slug: string): PublishedSkill | undefined {
  return publishedSkills.find((skill) => skill.slug === slug);
}
