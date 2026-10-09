export interface QualityInputs {
  authority: number;
  freshness: number;
  corroboration: number;
  claimCoverage: number;
  translationFidelity: number;
  structuralCompleteness: number;
}

export interface QualityReport extends QualityInputs {
  score: number;
  blockers: string[];
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function evaluateQuality(input: QualityInputs): QualityReport {
  const normalized = {
    authority: clamp(input.authority),
    freshness: clamp(input.freshness),
    corroboration: clamp(input.corroboration),
    claimCoverage: clamp(input.claimCoverage),
    translationFidelity: clamp(input.translationFidelity),
    structuralCompleteness: clamp(input.structuralCompleteness),
  };

  const score =
    0.25 * normalized.authority +
    0.2 * normalized.freshness +
    0.2 * normalized.corroboration +
    0.15 * normalized.claimCoverage +
    0.1 * normalized.translationFidelity +
    0.1 * normalized.structuralCompleteness;

  const blockers: string[] = [];
  if (normalized.claimCoverage < 0.8)
    blockers.push("core_claim_coverage_below_threshold");
  if (normalized.corroboration === 0)
    blockers.push("no_corroborating_evidence");

  return { ...normalized, score: Number(score.toFixed(4)), blockers };
}

export function canPublish(report: QualityReport): boolean {
  return report.blockers.length === 0 && report.claimCoverage >= 0.8;
}
