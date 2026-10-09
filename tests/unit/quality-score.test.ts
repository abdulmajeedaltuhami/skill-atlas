import { describe, expect, it } from "vitest";
import { canPublish, evaluateQuality } from "../../packages/quality/src/score";

describe("quality gate", () => {
  it("calculates the weighted score and allows a corroborated article", () => {
    const report = evaluateQuality({
      authority: 1,
      freshness: 0.9,
      corroboration: 1,
      claimCoverage: 0.95,
      translationFidelity: 0.98,
      structuralCompleteness: 1,
    });

    expect(report.score).toBe(0.9705);
    expect(report.blockers).toEqual([]);
    expect(canPublish(report)).toBe(true);
  });

  it("blocks unsupported core claims and clamps unsafe inputs", () => {
    const report = evaluateQuality({
      authority: 2,
      freshness: -1,
      corroboration: 0,
      claimCoverage: 0.4,
      translationFidelity: 0.7,
      structuralCompleteness: 0.8,
    });

    expect(report.authority).toBe(1);
    expect(report.freshness).toBe(0);
    expect(report.blockers).toEqual([
      "core_claim_coverage_below_threshold",
      "no_corroborating_evidence",
    ]);
    expect(canPublish(report)).toBe(false);
  });
});
