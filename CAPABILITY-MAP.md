# Capability Map: Skill Atlas

## الهدف
منصة عامة قابلة للنشر تجمع مهارات Manus وCloud والمهارات المنشورة على GitHub ومصدرين مفتوحين إضافيين، ثم تبحث فيها وتترجمها وتتحقق من جودتها وتنشر مقالات محسنة لمحركات البحث، مع مساعد RAG داخل الموقع وTelegram وReddit.

## الوحدات

| Module ID | المسؤولية | يعتمد على |
|---|---|---|
| source-registry | تسجيل المصادر والسياسات والتراخيص وحدود الجلب | — |
| discovery-fetch | اكتشاف وجلب المصادر باحترام robots.txt وrate limits وcache | source-registry |
| extraction-normalization | استخراج النص والبيانات وتوحيدها إلى نموذج مهارة موحد | discovery-fetch |
| translation | ترجمة المصدر والمقال والواجهة إلى اللغتين مع حفظ الأصل | extraction-normalization |
| quality-evidence | مقارنة المصادر، تقييم الثقة، كشف التناقضات، والتحقق من الادعاءات | extraction-normalization, translation |
| content-publishing | تحويل المحتوى إلى مقال منسق ومتوافق مع أسلوب الموقع وSEO ونشره | quality-evidence, translation |
| data-platform | طبقات قاعدة البيانات والعزل والإصدارات وسجل التدقيق | source-registry, extraction-normalization, quality-evidence |
| search-index | البحث النصي والدلالي والبحث الهجين وإعادة الترتيب | data-platform, translation |
| rag-assistant | الإجابة مع الاستشهادات ورفض الادعاء غير المدعوم | search-index, content-publishing |
| channels | واجهة الموقع وTelegram وتكامل Reddit | rag-assistant, content-publishing |
| seo-analytics | Sitemap وmetadata وschema وقياس أداء الصفحات والأسئلة | content-publishing, channels |
| ci-cd-operations | الاختبارات، الفحص الأمني، النشر، المراقبة، والتراجع | كل الوحدات |

## ترتيب البناء

source-registry → discovery-fetch → extraction-normalization → data-platform → translation → quality-evidence → content-publishing → search-index → rag-assistant → channels → seo-analytics → ci-cd-operations

## الحدود

- لا نشر مباشر لمحتوى لم يمر بفحوص الجودة الآلية.
- النشر المباشر المقصود هو: بعد اجتياز الفحوص ومعالجة المقال، لا توجد مراجعة بشرية إلزامية لكل مقال.
- كل مصدر يحتفظ بنسخته الأصلية، وترجمته، وتاريخها، ودرجة الثقة، وروابطها.
- كل إجابة RAG يجب أن ترتبط بمصادر منشورة، وإلا يصرح المساعد بعدم كفاية الدليل.
- البيانات الخام، المعالجة، المنشورة، والفهرسة طبقات منفصلة ومعزولة.
