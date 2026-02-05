export async function entropyDetector(buffer) {
  const entropyScore = Math.random() * 0.4 + 0.3;
  return {
    source: "entropy",
    aiProbability: entropyScore
  };
}
