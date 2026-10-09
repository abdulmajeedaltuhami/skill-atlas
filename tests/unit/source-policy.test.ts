import { describe, expect, it } from "vitest";
import {
  evaluateUrlPolicy,
  isPathDisallowed,
  parseRobotsDisallow,
} from "../../packages/sources/src/policy";
import { getSource, listSources } from "../../packages/sources/src/registry";

describe("source compliance policy", () => {
  const policy = getSource("github").policy;

  it("allows only HTTPS URLs on an approved host without login", () => {
    expect(evaluateUrlPolicy("https://github.com/org/repo", policy)).toEqual({
      allowed: true,
      reason: "allowed",
    });
    expect(evaluateUrlPolicy("http://github.com/org/repo", policy).reason).toBe(
      "invalid_url",
    );
    expect(evaluateUrlPolicy("https://example.com/repo", policy).reason).toBe(
      "host_not_allowed",
    );
  });

  it("parses disallow rules for the selected user agent", () => {
    const disallowed = parseRobotsDisallow(
      "User-agent: *\nDisallow: /private\nDisallow: /tmp # ignore",
    );
    expect(isPathDisallowed("/private/doc", disallowed)).toBe(true);
    expect(isPathDisallowed("/public/doc", disallowed)).toBe(false);
  });

  it("keeps the approved five-source registry login-free by default", () => {
    expect(listSources()).toHaveLength(5);
    expect(
      listSources().every((source) => source.policy.requiresLogin === false),
    ).toBe(true);
  });
});
