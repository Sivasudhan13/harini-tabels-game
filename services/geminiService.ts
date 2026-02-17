
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getPersonalizedPraise = async (level: number): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Context: A husband named Sivasudhan created a math game for his wife Harini. 
      She just completed Level ${level} out of 100.
      Task: Write a short, sweet, and highly encouraging message from Sivasudhan to Harini. 
      It should be romantic, appreciative, and proud. Keep it under 2 sentences.
      Format: Just the message text.`,
    });

    return response.text || "You are amazing, Harini! Sivasudhan is so proud of you!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return `Level ${level} mastered! Sivasudhan is cheering for you, Harini!`;
  }
};
