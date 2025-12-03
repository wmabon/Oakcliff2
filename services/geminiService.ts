import { GoogleGenAI } from "@google/genai";
import { AGENT_PROTOCOL } from '../constants';
import { AnalysisReport, GroundingSource } from '../types';

interface GeminiResponse {
  report: AnalysisReport;
  sources: GroundingSource[];
}

export const analyzeCompany = async (ticker: string): Promise<GeminiResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const modelId = "gemini-2.5-flash"; // Fast and capable for this multi-step reasoning

  const prompt = `
    Analyze the company "${ticker}" strictly following the "Lawrence-Munger Variant Perception Engine" protocol below.
    
    You have access to Google Search. Use it to perform the Primary Research, Disturbance Detection, and Verification phases of the protocol.
    
    CRITICAL OUTPUT INSTRUCTION:
    You must output ONLY a valid JSON object. Do not include markdown formatting like \`\`\`json.
    
    The JSON structure must match this TypeScript interface exactly:
    
    interface AnalysisReport {
      ticker: string; // e.g., "AAPL"
      companyName: string; // e.g., "Apple Inc."
      currentPrice: number; // Most recent close
      currency: string; // e.g., "USD"
      module1: {
        disturbance: string; // Description of the disturbance
        taxonomy: string; // The taxonomy label
        classificationError: boolean;
        explanation: string;
      };
      module2: {
        impliedGrowthRate: number; // e.g., 12.5 for 12.5%
        impliedROIC: number; // e.g., 25 for 25%
        marketBelief: string; // What the market believes to justify price
      };
      module3: {
        competitorInsights: string[]; // List of specific insights from competitors
        sayDoVariance: 'Positive' | 'Negative' | 'Zero';
        sayDoExplanation: string;
        verificationCheck: string; // The result of the "Private Eye" check
      };
      module4: {
        flaggedBiases: Array<{ biasName: string; observation: string; }>; // List the top 3-5 active biases
      };
      module5: {
        narrative: string; // The contagious story
        epidemicStage: 'Incubation' | 'Growth' | 'Peak' | 'Burnout';
        narrativeCoefficient: number; // Estimated % of price that is "Story" (0-100)
      };
      module6: {
        liquidationValue: number; // Tangible book value per share approx
        currentPrice: number; // Repeat current price
        downsideRisk: number; // % calculation: (Current - Liquidation) / Current * 100
        preMortemRootCause: string;
        irrScenarios: Array<{ scenario: string; irr: number; }>; // e.g. "Flat 2yr then re-rate" -> 12
      };
      module7: {
        verdict: 'Investment' | 'Speculation' | 'Fair Value' | 'Value Trap';
        intrinsicValueLow: number;
        intrinsicValueHigh: number;
        confidence: 'Low' | 'Medium' | 'High';
        variantPerception: string;
      };
    }
    
    PROTOCOL:
    ${AGENT_PROTOCOL}
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    
    // Cleanup: Sometimes models wrap JSON in markdown blocks despite instructions
    const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    let report: AnalysisReport;
    try {
        report = JSON.parse(jsonString);
    } catch (e) {
        console.error("Failed to parse JSON", text);
        throw new Error("The agent failed to generate a structured report. Please try again.");
    }

    const sources: GroundingSource[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => chunk.web ? { title: chunk.web.title, uri: chunk.web.uri } : null)
      .filter(Boolean) as GroundingSource[] || [];

    return { report, sources };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
