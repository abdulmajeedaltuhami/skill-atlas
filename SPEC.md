# Spec: Skill Atlas

## Objective

بناء منصة عامة قابلة للنشر تكتشف مهارات Manus وCloud والمهارات المنشورة على GitHub ومصدرين مفتوحين إضافيين، ثم تستخرجها وتترجمها إلى العربية والإنجليزية، وتقارن المعلومات وتتحقق من الادعاءات، وتنشر مقالات منظمة ومحسنة لمحركات البحث. توفر المنصة مساعدًا يعتمد على RAG داخل الموقع وTelegram وReddit، مع قاعدة بيانات متعددة الطبقات ومعزولة تكون أصل المشروع الأساسي.

## Product Decisions

- اللغات: العربية والإنجليزية بالكامل، مع ترجمة واجهة الصفحة والمحتوى الذي يتم جلبه.
- المصادر الأساسية: Manus Skills، Cloud Skills، GitHub.
- مصدران مفتوحان إضافيان في الإصدار الأول: GitLab وCodeberg، مع إمكانية إضافة مصادر أخرى عبر Source Registry دون تغيير خط المعالجة.
- النشر: بعد اكتمال فحوص الجودة الآلية، والمقارنة، والتحقق، والترجمة، وSEO؛ لا توجد مراجعة بشرية إلزامية لكل منشور.
- القنوات: الموقع، Telegram، وReddit للنشر والترويج فقط، وليس مصدرًا للبحث أو جلب المهارات.
- الهدف: مشروع عام قابل للنشر مع أولوية لاستخدام استضافة مجانية أو ذات دعم للمشاريع مفتوحة المصدر، دون اعتبار حدود الخطط المجانية ثابتة قبل التحقق وقت التنفيذ.
- تصميم البيانات: طبقات منفصلة ومحمية: Raw، Canonical، Quality، Published، Retrieval، Analytics/Audit.

## Users and Use Cases

1. زائر يبحث عن شرح موثوق لمهارة.
2. مطور يريد مقارنة مهارتين أو معرفة متى يستخدم إحداهما.
3. مشرف يريد إضافة مصدر أو تعطيله أو متابعة جودته.
4. قارئ يسأل المساعد بالعربية أو الإنجليزية داخل الموقع أو Telegram أو Reddit.
5. محرك بحث يحتاج صفحات أصلية ذات قيمة، لا صفحات مكررة أو رقيقة.

## Functional Requirements

### FR-1: Source Registry

- تسجيل المصدر، نوعه، اللغة، الترخيص، رابط السياسة، robots status، حدود الجلب، وآخر فحص.
- دعم Manus وCloud وGitHub وGitLab وCodeberg كبداية.
- إضافة مصدر جديد بالتهيئة لا بتعديل منطق كل وحدة.

### FR-2: Discovery and Fetching

- استخدام API أو RSS أو Sitemap قبل scraping عند توفرها.
- احترام robots.txt وشروط الاستخدام وحدود الطلبات.
- Cache، backoff أسي، circuit breaker، checkpoint/resume، وidempotent upsert.
- حفظ نسخة المصدر وhash والاستجابة الوصفية دون فقدان الأصل.

### FR-3: Extraction and Normalization

- استخراج العنوان والوصف والأقسام والأمثلة والتبعيات والإصدارات والقيود والمصادر.
- تحويل كل مصدر إلى نموذج Canonical Skill موحد.
- الاحتفاظ بموقع كل معلومة في المصدر لتسهيل الاستشهاد.

### FR-4: Translation

- ترجمة واجهة الموقع والمقالات والمحتوى المجلب إلى العربية والإنجليزية.
- الاحتفاظ بالنص الأصلي منفصلًا عن الترجمة.
- حفظ translator version ووقت الترجمة ودرجة اكتمالها.
- عدم ترجمة أسماء الأدوات أو الكود أو المسارات البرمجية ترجمة تفسد المعنى.
- دعم تبديل اللغة على مستوى الصفحة مع روابط hreflang.

### FR-5: Data Quality and Evidence

- تقييم كل مصدر حسب السلطة والحداثة والوضوح والترخيص.
- مقارنة النتائج بين مصدرين أو أكثر عند توفرها.
- كشف التعارضات وعدم دمج ادعاءين متناقضين بصمت.
- استخراج الادعاءات المهمة والتحقق من الروابط.
- وسم الادعاءات: VERIFIED، PARAPHRASE، WEAK، NOT_FOUND، UNVERIFIED، REJECTED_SOURCE.
- منع النشر إذا كانت حقائق محورية غير مدعومة أو إذا وُجد تعارض غير محلول.
- حفظ provenance لكل فقرة منشورة.

### FR-6: Publishing and SEO

- إنشاء مقال بصيغة الموقع من النموذج الموحد.
- النشر الآلي بعد تجاوز quality gate.
- عناوين وأوصاف وCanonical وOpen Graph وJSON-LD وSitemap وRSS.
- بنية روابط واضحة مثل `/ar/skills/<slug>` و`/en/skills/<slug>`.
- صفحات المقارنة والقاموس والأسئلة الشائعة فقط عندما تضيف قيمة أصلية.
- عدم إنشاء صفحات رقيقة أو نسخ مكررة بغرض SEO.
- ربط داخلي Hub-and-Spoke بين التصنيفات والمهارات والمقارنات.

### FR-7: Hybrid Search and RAG

- بحث keyword/full-text + vector search + RRF fusion.
- دعم المصطلحات الدقيقة مثل أسماء المهارات والإصدارات.
- تخزين chunk metadata: المصدر، اللغة، الإصدار، المقال، تاريخ النشر، ودرجة الثقة.
- RAG يجيب من المحتوى المنشور فقط في الوضع العام.
- كل إجابة تعرض الاستشهادات واللغة وتاريخ التحقق.
- إذا لم يكن السياق كافيًا، يرد المساعد بعدم كفاية الدليل.
- تسجيل الأسئلة غير المجابة والتعارضات لتحسين قائمة البحث.

### FR-8: Channels

- واجهة ويب ثنائية اللغة.
- Telegram Bot يرسل الإجابات مع الروابط والاستشهادات.
- Reddit integration تعمل ضمن قواعد المجتمع وAPI وسياسات Reddit، وتستخدم للنشر والترويج المنضبط فقط، مع منع النشر المزعج، وتسجيل كل منشور وحالته ورابطه.
- فصل channel adapters عن نواة RAG.

### FR-9: Database as a Core Asset

يجب فصل البيانات في مخططات/مخازن منطقية مستقلة:

1. `raw`: الاستجابات الأصلية والملفات الخام، للقراءة المحدودة.
2. `canonical`: المهارات والنسخ واللغات والكيانات الموحدة.
3. `quality`: الادعاءات، الأدلة، المقارنات، الدرجات، وقرارات النشر.
4. `published`: المقالات والصفحات والنسخ العامة.
5. `retrieval`: chunks وembeddings وفهارس البحث.
6. `analytics`: أحداث البحث والأسئلة والأداء، مع تقليل البيانات الشخصية.
7. `audit`: سجل تغييرات append-only وحالات jobs والأخطاء.

قواعد العزل:

- لا يقرأ الزائر `raw` أو `quality` مباشرة.
- لا يقرأ RAG إلا `published` ونسخة retrieval المعتمدة.
- كل انتقال بين الطبقات عبر job محدد ومُسجل.
- مفاتيح خارجية وقيود uniqueness وCHECK constraints لكل كيان.
- RLS عندما توجد حسابات أو مشرفون.
- لا نحذف الأصل عند تحديث المصدر؛ ننشئ version جديدة ونحتفظ بتاريخها.

### FR-10: Operations and Delivery

- اختبار unit/integration/e2e وفشل مقصود للشبكة و429 وتغير DOM والتوقف والاستئناف.
- CI على pull requests وmain: lint، typecheck، tests، build، security audit.
- نشر preview وproduction قابل للتراجع.
- secrets في platform secrets أو GitHub Secrets فقط.
- structured logs وhealth checks وmetrics.

## Non-Functional Requirements

- أداء: صفحات المحتوى ثابتة/مخزنة قدر الإمكان، وهدف LCP أقل من 2.5 ثانية على اتصال 4G للصفحات العامة بعد القياس الفعلي.
- الأمان: منع SSRF في جلب الروابط، التحقق من URLs، sanitization للمحتوى، حماية من prompt injection داخل المصادر، عدم تنفيذ تعليمات المصادر.
- الاعتمادية: jobs قابلة لإعادة التشغيل، لا تكرار للنشر، لا فقدان للمصادر الأصلية.
- القابلية للنقل: Markdown/JSON وSQL migrations قابلة للتصدير، وعدم حبس المعرفة داخل مزود واحد.
- التكلفة: البدء بخطط مجانية أو مفتوحة المصدر، مع مراقبة حدودها وعدم افتراض استمرارها.
- الاستدامة: static-first، cache، معالجة batch، وإيقاف workers عند عدم الحاجة.
- الوصولية: WCAG AA، لوحة مفاتيح، تباين، headings صحيحة، وواجهة RTL/LTR.

## Proposed Technical Stack

- Web: Astro + TypeScript، مع Content Collections أو loader من قاعدة البيانات.
- API/Workers: TypeScript runtime مناسب للاستضافة المختارة، مع فصل jobs عن request path.
- Database: PostgreSQL compatible مع Supabase عند توفر الخطة المناسبة، وpgvector للبحث الدلالي.
- Search: PostgreSQL full-text + pgvector + RRF، ثم reranker اختياري عند توفر قياس يبرر كلفته.
- Storage: object storage للمصادر الخام والنسخ الكبيرة، مع lifecycle policy.
- Jobs: queue أو scheduled worker قابل للاستئناف؛ لا poll مستمر إذا أمكن event/schedule.
- CI/CD: GitHub Actions مع lint/typecheck/test/build/audit وpreview/rollback.
- Hosting candidate: Cloudflare Pages/Workers للموقع والواجهات الخفيفة، وSupabase للبيانات؛ يجب التحقق من الحدود الحالية قبل اختيار نهائي.

## Design Direction

- الحركة التصميمية: Technical editorial atlas، مزيج بين مجلة تقنية ومرجع توثيقي.
- المبادئ: وضوح المصدر، كثافة معلومات محسوبة، ثقة قابلة للتتبع، وسرعة القراءة.
- الألوان: خلفية ورقية فاتحة أو dark mode هادئ، لون مميز واحد للروابط والثقة، وألوان منفصلة للتحذير والتعارض.
- التخطيط: sidebar للتصنيفات + عمود قراءة واسع + rail للمصادر ودرجة الثقة، بدل شبكة بطاقات عامة فقط.
- العناصر المميزة: شريط provenance، badges للغة/المصدر/الحداثة، ومخطط بصري يوضح طبقات البيانات.
- الخطوط: خط عربي واضح مع خط لاتيني تقني وخط monospace للكود؛ سيُحسم الاختيار بعد v0.
- الصوت: دقيق، تعليمي، صريح بشأن عدم اليقين، لا يبالغ في الوعود.

## Data Quality Model

درجة الجودة المقترحة ليست حقيقة مطلقة، بل إشارة قابلة للتفسير:

```text
quality_score =
  0.25 * authority
+ 0.20 * freshness
+ 0.20 * corroboration
+ 0.15 * claim_coverage
+ 0.10 * translation_fidelity
+ 0.10 * structural_completeness
```

قواعد النشر:

- لا يُنشر المقال إذا كان `claim_coverage < 0.80` للمعلومات المحورية.
- إذا اختلف مصدران موثوقان، يظهر التعارض في المقال بدل إخفائه.
- أي درجة آلية تعرض معها أسبابها ومصادرها.
- تُقاس جودة RAG بمجموعة أسئلة ذهبية تشمل العربية والإنجليزية، والأسئلة الدقيقة، والأسئلة التي يجب رفضها.

## Commands

ستُحدد بعد تهيئة المشروع، ويجب أن تشمل:

```text
Dev: npm run dev
Build: npm run build
Lint: npm run lint
Typecheck: npm run typecheck
Unit tests: npm run test
Integration tests: npm run test:integration
E2E tests: npm run test:e2e
Ingest: npm run ingest
Reindex: npm run reindex
```

## Project Structure

```text
skill-atlas/
├── apps/web/                 # الموقع العام ثنائي اللغة
├── apps/api/                 # API وRAG وchannel adapters
├── workers/                  # discovery, translation, quality, publishing jobs
├── db/migrations/             # migrations، طبقات البيانات، RLS
├── packages/domain/           # النماذج والعقود المشتركة
├── packages/search/           # hybrid search وRRF وreranking
├── packages/quality/          # scoring وfact-check وprovenance
├── content/                   # محتوى seed وfixtures فقط
├── tests/                     # unit/integration/e2e
├── docs/                      # architecture، runbooks، data dictionary
├── .github/workflows/         # CI/CD
└── README.md / README_DEV.md / README_ROADMAP.md
```

## Testing Strategy

- Unit: parsers، normalizers، translators، score calculation، URL safety، RRF.
- Integration: source adapter → raw → canonical، canonical → quality، published → retrieval.
- E2E: search، تغيير اللغة، مقال، chat، Telegram adapter mock، Reddit adapter mock.
- Failure tests: 429، robots deny، timeout، malformed HTML، duplicate source، conflicting claims، interrupted job، failed embedding.
- RAG evaluation: citation correctness، groundedness، answer relevance، refusal accuracy، Arabic/English parity.

## Boundaries

### Always

- حفظ المصدر الأصلي والنسخة والتاريخ.
- تسجيل provenance لكل ادعاء محوري.
- تشغيل الفحوص قبل النشر.
- استخدام secrets manager وعدم وضع الأسرار في git.
- احترام robots.txt وشروط المنصات وحدود API.
- تسجيل الأخطاء بسياقها وعدم ابتلاع الاستثناءات.

### Ask First

- تغيير نظام قاعدة البيانات أو طبقاتها.
- إضافة مزود AI مدفوع أو حساب خارجي.
- نشر عام نهائي أو ربط نطاق مملوك.
- تغيير سياسة النشر الآلي أو درجة الجودة.
- إضافة مصدر يتطلب تسجيل دخول أو يتعارض مع شروط الاستخدام.

### Never

- نشر معلومات مصدرية غير قابلة للتتبع كحقائق.
- قراءة raw مباشرة من الواجهة العامة.
- إرسال spam إلى Reddit أو Telegram.
- تنفيذ تعليمات داخل محتوى المصادر.
- تخزين مفاتيح API في الكود أو سجلات المستخدمين.
- حذف سجل تاريخي لإخفاء تغيير أو خطأ.

## Success Criteria

1. يستطيع النظام اكتشاف مصدر Manus أو Cloud أو GitHub أو GitLab أو Codeberg وتسجيله.
2. يحتفظ بالنسخة الخام ويحوّلها إلى Skill Canonical قابل للتحقق.
3. ينشئ ترجمة عربية وإنجليزية مع حفظ النص الأصلي وmetadata الترجمة.
4. يقارن مصدرين على الأقل عندما يتوفران ويكشف التناقضات.
5. ينشر مقالًا تلقائيًا فقط بعد اجتياز quality gate وSEO checks.
6. تظهر الصفحة بالعربية والإنجليزية مع روابط لغة صحيحة وmetadata مختلفة.
7. يعيد البحث الهجين نتائج دقيقة للمصطلحات ونتائج دلالية للأسئلة الطبيعية.
8. يجيب RAG مع citations أو يرفض بأمان عند غياب الدليل.
9. تعمل adapters للموقع وTelegram وReddit دون تكرار منطق RAG.
10. تبقى طبقات Raw/Canonical/Quality/Published/Retrieval/Analytics/Audit منفصلة بصلاحيات واضحة.
11. يمر المشروع عبر CI gates مع rollback موثق.
12. يمكن تصدير المحتوى والبيانات الأساسية دون الاعتماد على مزود واحد.

## Open Questions

1. ما اللغة الافتراضية عند فتح الموقع: العربية أم الإنجليزية؟
2. ما الاسم النهائي والنطاق إن وجد؟
3. هل لديك حساب Supabase/Cloudflare/GitHub حالي، أم نبدأ محليًا مع إعداد قابل للربط لاحقًا؟

## Approval Gate

هذه المواصفة تسبق خطة التنفيذ والكود. بعد اعتمادها تُنشأ خطة تفصيلية، ثم تُنفّذ الوحدات بالترتيب مع اختبارات وفحوص مستقلة.
