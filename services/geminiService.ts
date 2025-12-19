
import { GoogleGenAI, Type } from "@google/genai";
import { SentimentResult } from "../types";

// Fix: Initialize the GoogleGenAI client using process.env.API_KEY directly as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const sentimentSchema = {
  type: Type.OBJECT,
  properties: {
    sentiment: {
      type: Type.STRING,
      description: "The primary sentiment of the text. Must be POSITIVE, NEGATIVE, or NEUTRAL.",
    },
    confidence: {
      type: Type.NUMBER,
      description: "Confidence score between 0 and 1.",
    },
    explanation: {
      type: Type.STRING,
      description: "A brief one-sentence explanation of why this sentiment was chosen.",
    },
    keywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of key emotive words or phrases found in the review.",
    },
    emotions: {
      type: Type.OBJECT,
      properties: {
        joy: { type: Type.NUMBER, description: "Intensity of joy (0-1)" },
        anger: { type: Type.NUMBER, description: "Intensity of anger (0-1)" },
        sadness: { type: Type.NUMBER, description: "Intensity of sadness (0-1)" },
        surprise: { type: Type.NUMBER, description: "Intensity of surprise (0-1)" },
      },
      required: ["joy", "anger", "sadness", "surprise"],
    },
  },
  required: ["sentiment", "confidence", "explanation", "keywords", "emotions"],
};

export const analyzeReview = async (text: string): Promise<SentimentResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the sentiment of the following product review:\n\n"${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: sentimentSchema,
      },
    });

    // Fix: Use the .text property directly to get the generated string
    const result = JSON.parse(response.text.trim());
    return result as SentimentResult;
  } catch (error) {
    console.error("Sentiment analysis failed:", error);
    throw new Error("Failed to analyze sentiment. Please try again.");
  }
};
