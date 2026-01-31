
import { GoogleGenAI, Type } from "@google/genai";
import { Message, AISummary } from "./types";

export const summarizeConversation = async (messages: Message[]): Promise<AISummary | string> => {
  // Use Vite environment variable for client-side
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });
  
  const historyText = messages
    .filter(m => !m.isSystem)
    .map(m => `${m.senderName}: ${m.text}`)
    .join("\n");

  const prompt = `
    Analyze this business chat. 
    1. Provide a one-sentence high-level summary.
    2. Extract specific dates/times (e.g., "Friday", "Aug 15th", "9 AM") and their associated event.
    3. List 3-5 key bullet point action items.

    Conversation:
    ${historyText}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "A one-sentence summary of the conversation.",
            },
            keyDates: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING, description: "The specific date or time mention." },
                  event: { type: Type.STRING, description: "What the date refers to (concise)." }
                },
                required: ["date", "event"]
              },
              description: "Extracted deadlines or scheduled items."
            },
            actionItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Brief task list."
            }
          },
          required: ["summary", "keyDates", "actionItems"]
        },
        temperature: 0.1,
      }
    });

    // Access .text property directly (not a method) as per SDK instructions
    const jsonStr = response.text?.trim() || "{}";
    return JSON.parse(jsonStr) as AISummary;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error occurred while generating the summary.";
  }
};
