import type { PolicyDecision } from "../../sources/src/policy";
import type { SourcePolicy } from "../../sources/src/types";

export interface FetchOptions {
  timeoutMs?: number;
  maxRetries?: number;
  retryDelayMs?: number;
  robotsDisallow?: string[];
  signal?: AbortSignal;
  onEvent?: (event: FetchEvent) => void;
}

export interface FetchEvent {
  type: "started" | "retrying" | "succeeded" | "blocked" | "failed";
  url: string;
  attempt: number;
  status?: number;
  reason?: string;
}

export interface RawArtifact {
  url: string;
  status: number;
  contentType: string;
  body: Uint8Array;
  contentHash: string;
  fetchedAt: string;
}

export interface FetchFailure {
  kind: "policy" | "timeout" | "transient" | "permanent";
  message: string;
  status?: number;
}

export type FetchResult =
  | { ok: true; artifact: RawArtifact }
  | { ok: false; failure: FetchFailure };

export interface FetchPolicyInput {
  url: string;
  sourcePolicy: SourcePolicy;
  policyDecision: PolicyDecision;
}
