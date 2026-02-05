export async function spectralDetector(buffer) {
  const smoothnessScore = Math.random() * 0.3 + 0.4;
  return {
    source: "spectral",
    aiProbability: smoothnessScore
  };
}
