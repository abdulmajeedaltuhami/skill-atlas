import { describe, expect, it } from "vitest";
import {
  answerFromPublished,
  type PublishedAnswerDocument,
} from "../../packages/rag/src/answer";

const documents: PublishedAnswerDocument[] = [
  {
    id: "hybrid-search-implementation",
    title: "hybrid-search-implementation",
    summary: "Combine keyword precision with semantic recall.",
    body: "Hybrid search fuses lexical and vector candidates with RRF.",
    source: "GitHub",
    language: "en",
    url: "/en/skills/hybrid-search-implementation/",
    verifiedAt: "2026-10-08",
    confidence: 0.94,
  },
];

describe("grounded published-only answers", () => {
  it("answers with a citation when published evidence matches", () => {
    const result = answerFromPublished("hybrid search", documents, "en");
    expect(result.status).toBe("answered");
    expect(result.citations[0]).toMatchObject({
      slug: "hybrid-search-implementation",
      source: "GitHub",
      verifiedAt: "2026-10-08",
    });
    expect(result.answer).toContain("RRF");
  });

  it("refuses safely when evidence is insufficient", () => {
    const result = answerFromPublished(
      "unpublished quantum skill",
      documents,
      "en",
    );
    expect(result.status).toBe("insufficient_evidence");
    expect(result.citations).toEqual([]);
    expect(result.answer).toContain("enough published evidence");
  });
});
