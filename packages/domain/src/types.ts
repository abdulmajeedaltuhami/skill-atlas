export type Language = "ar" | "en";
export type SourceKind = "manus" | "cloud" | "github" | "gitlab" | "codeberg";
export type ClaimStatus =
  | "VERIFIED"
  | "PARAPHRASE"
  | "WEAK"
  | "NOT_FOUND"
  | "UNVERIFIED"
  | "REJECTED_SOURCE";
export type PublicationStatus = "draft" | "approved" | "published" | "blocked";

export interface Source {
  id: string;
  kind: SourceKind;
  name: string;
  homepageUrl: string;
  termsUrl?: string;
  robotsAllowed: boolean;
  active: boolean;
}

export interface SourceVersion {
  id: string;
  sourceId: string;
  canonicalUrl: string;
  contentHash: string;
  fetchedAt: string;
  rawArtifactId: string;
}

export interface Skill {
  id: string;
  sourceId: string;
  slug: string;
  canonicalName: string;
  summary: string;
  sourceVersionId: string;
}

export interface Translation {
  id: string;
  skillId: string;
  language: Language;
  title: string;
  body: string;
  translatorVersion: string;
  completeness: number;
}

export interface Claim {
  id: string;
  skillId: string;
  text: string;
  status: ClaimStatus;
  confidence: number;
  evidenceIds: string[];
}

export interface Evidence {
  id: string;
  claimId: string;
  sourceVersionId: string;
  sourceUrl: string;
  excerpt: string;
  observedAt: string;
}

export interface QualityReport {
  authority: number;
  freshness: number;
  corroboration: number;
  claimCoverage: number;
  translationFidelity: number;
  structuralCompleteness: number;
  score: number;
  blockers: string[];
}

export interface Article {
  id: string;
  skillId: string;
  language: Language;
  slug: string;
  title: string;
  description: string;
  body: string;
  qualityScore: number;
  publicationStatus: PublicationStatus;
}

export interface RetrievalChunk {
  id: string;
  articleId: string;
  language: Language;
  text: string;
  sourceUrl: string;
  qualityScore: number;
}

export interface PromotionPost {
  id: string;
  articleId: string;
  community: string;
  url?: string;
  status: "draft" | "published" | "failed" | "cancelled";
}
