import { spectralDetector } from "./detectors/spectral.detector.js";
import { entropyDetector } from "./detectors/entropy.detector.js";
import { prosodyDetector } from "./detectors/prosody.detector.js";
import { fuseResults } from "./fusion.utils.js";

export async function analyzeAudio(base64) {
  const buffer = Buffer.from(base64, "base64");

  const results = await Promise.all([
    spectralDetector(buffer),
    entropyDetector(buffer),
    prosodyDetector(buffer)
  ]);

  return fuseResults(results);
}

