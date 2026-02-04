
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getMathExplanation = async (expression: string, result: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Explain the mathematical logic or context behind this operation: ${expression} = ${result}. Keep it concise and professional. If it's a simple operation, give a fun math fact related to the numbers.`,
      config: {
        temperature: 0.7,
        maxOutputTokens: 150,
      }
    });

    return response.text || "No explanation available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The AI assistant is temporarily unavailable.";
  }
};

export const solveWordProblem = async (problem: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `You are a professional math tutor. Solve this word problem step by step: "${problem}". Provide the final answer clearly.`,
      config: {
        temperature: 0.5,
        maxOutputTokens: 500,
      }
    });

    return response.text || "I couldn't solve that problem.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to process the word problem.";
  }
};
