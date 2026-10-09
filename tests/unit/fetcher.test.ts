import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchArtifact } from "../../packages/fetcher/src/fetch";
import { getSource } from "../../packages/sources/src/registry";

describe("safe fetcher", () => {
  const sourcePolicy = getSource("github").policy;
  afterEach(() => vi.restoreAllMocks());

  it("blocks robots-disallowed URLs before network access", async () => {
    const request = vi.spyOn(globalThis, "fetch");
    const result = await fetchArtifact("https://github.com/private/doc", {
      sourcePolicy,
      robotsDisallow: ["/private"],
    });
    expect(result).toEqual({
      ok: false,
      failure: { kind: "policy", message: "Fetch blocked by robots policy." },
    });
    expect(request).not.toHaveBeenCalled();
  });

  it("returns a content hash for an allowed response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("hello", {
        status: 200,
        headers: { "content-type": "text/plain" },
      }),
    );
    const result = await fetchArtifact("https://github.com/org/repo", {
      sourcePolicy,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.artifact.contentType).toBe("text/plain");
      expect(result.artifact.contentHash).toBe(
        "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
      );
    }
  });

  it("retries a transient status and then succeeds", async () => {
    const request = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("busy", { status: 503 }))
      .mockResolvedValueOnce(new Response("ready", { status: 200 }));
    const events: string[] = [];
    const result = await fetchArtifact("https://github.com/org/repo", {
      sourcePolicy,
      maxRetries: 1,
      retryDelayMs: 0,
      onEvent: (event) => events.push(event.type),
    });
    expect(result.ok).toBe(true);
    expect(request).toHaveBeenCalledTimes(2);
    expect(events).toContain("retrying");
  });
});
