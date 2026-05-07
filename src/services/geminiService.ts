import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function fetchLiveCricketData() {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Search for the latest live cricket scores for ongoing matches (IPL preferred). Return ONLY a JSON object. Provide data for the most relevant match. CRITICAL: Identify the current batting and bowling teams, their primary and secondary HEX colors (e.g. SRH is #F7A721, pbks is #ED1B24). Also include a 'tacticalNuance' string predicting the next best fielder move and 'winProbability' as an object.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            teams: {
              type: Type.OBJECT,
              properties: {
                batting: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    shortName: { type: Type.STRING },
                    score: { type: Type.NUMBER },
                    wickets: { type: Type.NUMBER },
                    overs: { type: Type.NUMBER },
                    colors: {
                      type: Type.OBJECT,
                      properties: {
                        primary: { type: Type.STRING },
                        secondary: { type: Type.STRING }
                      }
                    }
                  },
                  required: ["name", "score", "wickets", "overs"]
                },
                bowling: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    shortName: { type: Type.STRING },
                    colors: {
                      type: Type.OBJECT,
                      properties: {
                        primary: { type: Type.STRING },
                        secondary: { type: Type.STRING }
                      }
                    }
                  },
                  required: ["name"]
                }
              },
              required: ["batting", "bowling"]
            },
            tacticalNuance: { type: Type.STRING },
            winProbability: {
              type: Type.OBJECT,
              properties: {
                batting: { type: Type.NUMBER },
                bowling: { type: Type.NUMBER }
              }
            },
            striker: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                role: { type: Type.STRING }
              }
            },
            nonStriker: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                role: { type: Type.STRING }
              }
            },
            bowler: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                role: { type: Type.STRING }
              }
            },
            fielders: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  role: { type: Type.STRING }
                },
                required: ["id", "name"]
              }
            },
            target: { type: Type.NUMBER },
            requiredRuns: { type: Type.NUMBER },
            remainingBalls: { type: Type.NUMBER }
          },
          required: ["teams"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    return data;
  } catch (error) {
    console.error("Gemini Live Sync Error:", error);
    return null;
  }
}
