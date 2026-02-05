export function fuseResults(results) {
  const avg =
    results.reduce((sum, r) => sum + r.aiProbability, 0) /
    results.length;

  return {
    classification: avg > 0.5 ? "AI_GENERATED" : "HUMAN",
    confidence: Number(avg.toFixed(2)),
    explainability: results
  };
}
