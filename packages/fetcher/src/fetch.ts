import { createHash } from "node:crypto";
import { evaluateUrlPolicy, isPathDisallowed } from "../../sources/src/policy";
import type { FetchOptions, FetchResult, RawArtifact } from "./types";

const transientStatuses = new Set([408, 425, 429, 500, 502, 503, 504]);

const wait = (milliseconds: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, milliseconds);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("The fetch retry was aborted.", "AbortError"));
      },
      { once: true },
    );
  });

export async function fetchArtifact(
  url: string,
  options: FetchOptions & {
    sourcePolicy: Parameters<typeof evaluateUrlPolicy>[1];
  },
): Promise<FetchResult> {
  const timeoutMs = options.timeoutMs ?? 10_000;
  const maxRetries = options.maxRetries ?? 2;
  const retryDelayMs = options.retryDelayMs ?? 250;
  const decision = evaluateUrlPolicy(url, options.sourcePolicy);
  const parsed = safeParseUrl(url);

  if (!decision.allowed || !parsed) {
    options.onEvent?.({
      type: "blocked",
      url,
      attempt: 0,
      reason: decision.reason,
    });
    return {
      ok: false,
      failure: { kind: "policy", message: `Fetch blocked: ${decision.reason}` },
    };
  }
  if (isPathDisallowed(parsed.pathname, options.robotsDisallow ?? [])) {
    options.onEvent?.({
      type: "blocked",
      url,
      attempt: 0,
      reason: "robots_disallow",
    });
    return {
      ok: false,
      failure: { kind: "policy", message: "Fetch blocked by robots policy." },
    };
  }

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    options.onEvent?.({ type: "started", url, attempt });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const abort = () => controller.abort();
    options.signal?.addEventListener("abort", abort, { once: true });

    try {
      const response = await fetch(url, {
        redirect: "manual",
        signal: controller.signal,
        headers: { accept: "text/html, text/markdown, application/json;q=0.9" },
      });
      if (transientStatuses.has(response.status) && attempt < maxRetries) {
        options.onEvent?.({
          type: "retrying",
          url,
          attempt,
          status: response.status,
          reason: "transient_status",
        });
        await wait(retryDelayMs * 2 ** attempt, options.signal);
        continue;
      }
      if (!response.ok) {
        options.onEvent?.({
          type: "failed",
          url,
          attempt,
          status: response.status,
          reason: "permanent_status",
        });
        return {
          ok: false,
          failure: {
            kind: transientStatuses.has(response.status)
              ? "transient"
              : "permanent",
            message: `Source returned HTTP ${response.status}.`,
            status: response.status,
          },
        };
      }

      const body = new Uint8Array(await response.arrayBuffer());
      const artifact: RawArtifact = {
        url,
        status: response.status,
        contentType:
          response.headers.get("content-type") ?? "application/octet-stream",
        body,
        contentHash: createHash("sha256").update(body).digest("hex"),
        fetchedAt: new Date().toISOString(),
      };
      options.onEvent?.({
        type: "succeeded",
        url,
        attempt,
        status: response.status,
      });
      return { ok: true, artifact };
    } catch (error) {
      const aborted =
        error instanceof DOMException && error.name === "AbortError";
      if (aborted) {
        options.onEvent?.({
          type: "failed",
          url,
          attempt,
          reason: "timeout_or_abort",
        });
        return {
          ok: false,
          failure: {
            kind: "timeout",
            message: "Source request timed out or was aborted.",
          },
        };
      }
      if (attempt < maxRetries) {
        options.onEvent?.({
          type: "retrying",
          url,
          attempt,
          reason: "network_error",
        });
        await wait(retryDelayMs * 2 ** attempt, options.signal);
        continue;
      }
      options.onEvent?.({
        type: "failed",
        url,
        attempt,
        reason: "network_error",
      });
      return {
        ok: false,
        failure: {
          kind: "transient",
          message:
            error instanceof Error ? error.message : "Unknown network error.",
        },
      };
    } finally {
      clearTimeout(timeout);
      options.signal?.removeEventListener("abort", abort);
    }
  }

  return {
    ok: false,
    failure: { kind: "transient", message: "Retry budget exhausted." },
  };
}

function safeParseUrl(rawUrl: string): URL | null {
  try {
    return new URL(rawUrl);
  } catch {
    return null;
  }
}
