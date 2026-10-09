import { describe, expect, it } from "vitest";
import {
  keywordSearch,
  reciprocalRankFusion,
  type SearchDocument,
} from "../../packages/search/src/search";

const documents: SearchDocument[] = [
  {
    id: "a",
    title: "Hybrid Search",
    summary: "Keyword and semantic retrieval",
    body: "RRF fusion",
    source: "GitHub",
    language: "en",
    url: "/en/skills/hybrid-search/",
  },
  {
    id: "b",
    title: "Workers",
    summary: "Runtime operations",
    body: "Cloud worker patterns",
    source: "Cloud",
    language: "en",
    url: "/en/skills/workers/",
  },
];

describe("published search", () => {
  it("boosts exact skill names and ignores empty queries", () => {
    expect(keywordSearch("hybrid", documents, 5)[0].id).toBe("a");
    expect(keywordSearch("   ", documents)).toEqual([]);
  });

  it("fuses two ranked lists without duplicating documents", () => {
    const first = keywordSearch("hybrid", documents);
    const second = keywordSearch("RRF", documents);
    const fused = reciprocalRankFusion([first, second]);
    expect(fused.map((result) => result.id)).toEqual(["a"]);
    expect(fused[0].rrfScore).toBeCloseTo(2 / 61);
  });
});
