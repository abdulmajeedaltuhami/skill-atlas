export interface SearchDocument {
  id: string;
  title: string;
  summary: string;
  body: string;
  source: string;
  language: "ar" | "en";
  url: string;
}

export interface SearchResult extends SearchDocument {
  keywordScore: number;
  rrfScore: number;
}

const normalize = (value: string) =>
  value.toLocaleLowerCase().normalize("NFKC");

export function keywordSearch(
  query: string,
  documents: SearchDocument[],
  limit = 10,
): SearchResult[] {
  const terms = normalize(query)
    .split(/\s+/)
    .filter((term) => term.length > 1);
  if (!terms.length) return [];

  return documents
    .map((document) => {
      const haystack = normalize(
        `${document.title} ${document.summary} ${document.body} ${document.source}`,
      );
      const title = normalize(document.title);
      const matches = terms.reduce(
        (count, term) => count + (haystack.includes(term) ? 1 : 0),
        0,
      );
      const exactTitleBoost = terms.some((term) => title.includes(term))
        ? 0.5
        : 0;
      return {
        ...document,
        keywordScore: matches / terms.length + exactTitleBoost,
        rrfScore: 0,
      };
    })
    .filter((result) => result.keywordScore > 0)
    .sort((a, b) => b.keywordScore - a.keywordScore)
    .slice(0, limit);
}

export function reciprocalRankFusion(
  lists: SearchResult[][],
  k = 60,
): SearchResult[] {
  const merged = new Map<string, SearchResult & { rrfScore: number }>();
  lists.forEach((list) =>
    list.forEach((result, index) => {
      const previous = merged.get(result.id);
      const score = 1 / (k + index + 1);
      merged.set(
        result.id,
        previous
          ? { ...previous, rrfScore: previous.rrfScore + score }
          : { ...result, rrfScore: score },
      );
    }),
  );
  return [...merged.values()].sort((a, b) => b.rrfScore - a.rrfScore);
}
