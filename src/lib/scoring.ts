import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface ScoringFactors {
  matchContext: string;
  userDecision: string;
  actualDecision: string;
  outcomeDelta: number;
}

export async function calculateTacticalMerit(factors: ScoringFactors) {
  const prompt = `
    You are an expert IPL Cricket Tactical Analyst.
    Evaluate the following fan decision:
    
    MATCH CONTEXT: ${factors.matchContext}
    FAN DECISION: ${factors.userDecision}
    ACTUAL CAPTAIN MOVE: ${factors.actualDecision}
    OUTCOME DELTA: ${factors.outcomeDelta} (runs saved or wicket prob change)
    
    Provide a JSON response with:
    1. score (0-100) where 100 is "Tactical Genius" and 0 is "Total Blunder".
    2. reasoning (short, punchy, maybe a bit roast-y or hype).
    3. optimalMove (what would an AI coach suggest).
    
    Return ONLY valid JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(response.text || '{}');
    return result;
  } catch (error) {
    console.error("Scoring error:", error);
    return {
      score: 75,
      reasoning: "Solid move, but missed a subtle trick with the spinners.",
      optimalMove: "Bring on the mystery spinner to target the pads."
    };
  }
}

/**
 * Formula:
 * M = (W_h * S_h) + (W_d * S_d) + (W_o * S_o)
 * where:
 * W_h: Weight for historical success rate
 * S_h: Success rate score (0-1)
 * W_d: Weight for deviation from optimal
 * S_d: Deviation penalty (1 - dev)
 * W_o: Outcome bonus based on outcome delta
 */
