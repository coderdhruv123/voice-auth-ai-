export async function analyzeAudio(audioBuffer) {

  // Fake AI detection logic (temporary)
  const randomConfidence = Math.random().toFixed(2);

  return {
    classification: randomConfidence > 0.5 ? "AI" : "HUMAN",
    confidence: Number(randomConfidence)
  };

}
