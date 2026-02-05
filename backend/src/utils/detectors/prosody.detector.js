export async function prosodyDetector(buffer) {
  const prosodyScore = Math.random() * 0.5 + 0.2;
  return {
    source: "prosody",
    aiProbability: prosodyScore
  };
}
