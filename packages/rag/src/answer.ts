import { keywordSearch, type SearchDocument } from "../../search/src/search";

export interface Citation {
  slug: string;
  title: string;
  source: string;
  verifiedAt: string;
  url: string;
}

export interface GroundedAnswer {
  status: "answered" | "insufficient_evidence";
  answer: string;
  citations: Citation[];
  language: "ar" | "en";
}

export interface PublishedAnswerDocument extends SearchDocument {
  verifiedAt: string;
  confidence: number;
}

export function answerFromPublished(
  query: string,
  documents: PublishedAnswerDocument[],
  language: "ar" | "en",
  limit = 2,
): GroundedAnswer {
  const ranked = keywordSearch(query, documents, limit);
  if (!ranked.length || ranked[0].keywordScore < 0.5) {
    return {
      status: "insufficient_evidence",
      answer:
        language === "ar"
          ? "لا أملك دليلًا منشورًا كافيًا للإجابة بثقة. جرّب اسم مهارة محددًا أو راجع الفهرس."
          : "I do not have enough published evidence to answer confidently. Try a specific skill name or browse the catalog.",
      citations: [],
      language,
    };
  }

  const citations = ranked.map((result) => {
    const document = documents.find(
      (candidate) => candidate.id === result.id,
    ) as PublishedAnswerDocument;
    return {
      slug: document.id,
      title: document.title,
      source: document.source,
      verifiedAt: document.verifiedAt,
      url: document.url,
    };
  });
  const lead = ranked[0];
  return {
    status: "answered",
    answer:
      language === "ar"
        ? `${lead.summary} ${lead.body}`
        : `${lead.summary} ${lead.body}`,
    citations,
    language,
  };
}
