import type { Source, SourceKind } from "@domain/types";

export interface DiscoveredResource {
  sourceKind: SourceKind;
  canonicalUrl: string;
  title: string;
  resourceType: "skill" | "repository" | "documentation";
}

export interface SourceAdapter {
  readonly source: Source;
  discover(): Promise<DiscoveredResource[]>;
}

export interface SourcePolicy {
  allowedHosts: string[];
  termsUrl?: string;
  robotsAllowed: boolean;
  requiresLogin: boolean;
  officialApiUrl?: string;
}
