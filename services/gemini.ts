import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const analyzeAudio = async (
  audioBlob: Blob, 
  language: Language
): Promise<AnalysisResult> => {
  try {
    const base64Audio = await blobToBase64(audioBlob);

    const prompt = `
      Analyze this audio sample for authenticity. The claimed language is ${language}.
      
      Your task is to act as a forensic audio analyst to detect if this voice is Human or AI-Generated (Deepfake).
      
      Listen for:
      1. Unnatural breathing patterns or lack thereof.
      2. Metallic or robotic artifacts in high frequencies.
      3. Consistency in prosody and intonation relative to the specific language nuances of ${language}.
      4. Background noise floor consistency (AI often has perfect silence or consistent digital noise).
      5. Emotional dynamic range.

      Return the result in a strict JSON format.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: audioBlob.type || 'audio/mp3',
              data: base64Audio
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isHuman: { type: Type.BOOLEAN, description: "True if human, false if AI" },
            confidence: { type: Type.NUMBER, description: "Confidence score between 0.0 and 1.0 representing certainty" },
            reasoning: { type: Type.STRING, description: "Detailed forensic explanation of the verdict" },
            detectedLanguage: { type: Type.STRING, description: "The language detected in the audio" },
            artifacts: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "List of specific auditory artifacts detected (e.g. 'metallic ringing', 'abrupt stops')" 
            },
            technicalDetails: {
              type: Type.OBJECT,
              properties: {
                spectralFlatness: { type: Type.STRING, description: "Observation on spectral characteristics" },
                pitchConsistency: { type: Type.STRING, description: "Observation on pitch" },
                backgroundNoise: { type: Type.STRING, description: "Observation on noise floor" }
              }
            }
          },
          required: ["isHuman", "confidence", "reasoning", "detectedLanguage", "artifacts"]
        }
      }
    });

    if (!response.text) {
      throw new Error("No response from AI");
    }

    const result = JSON.parse(response.text) as AnalysisResult;
    return result;

  } catch (error) {
    console.error("Analysis failed:", error);
    throw new Error("Failed to analyze audio. Please ensure the file is valid and try again.");
  }
};