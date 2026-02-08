
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

export const generateChatResponse = async (
  prompt: string, 
  history: { role: string; parts: { text: string }[] }[] = [],
  images?: { data: string; mimeType: string }[]
) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY! });
  const model = 'gemini-3-flash-preview';

  const parts: any[] = [{ text: prompt }];
  if (images && images.length > 0) {
    images.forEach(img => {
      parts.push({
        inlineData: {
          data: img.data,
          mimeType: img.mimeType
        }
      });
    });
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts },
    config: {
      systemInstruction: "You are Logiqo, an advanced AI assistant created by Odank. You provide helpful, concise, and accurate information. You are in a chat-only mode. IMPORTANT: If the user asks for an image, inform them to use the dedicated Image Generation button (the photo icon). Do NOT attempt to generate images by outputting JSON, code blocks, or 'dalle' tool calls. Never hallucinate tools you do not have. Always respond in natural language.",
      temperature: 0.7,
      topP: 0.9,
    },
  });

  return response;
};

export const generateImage = async (prompt: string) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY! });
  
  // High-fidelity realism prompt engineering to ensure non-AI, professional look
  const realisticPrompt = `A high-resolution, ultra-realistic professional photograph of ${prompt}. The image should look authentic and candid, with natural skin textures, real-world lighting, slight imperfections for realism, non-artificial depth of field, 8k resolution, shot on 35mm lens, f/1.8, cinematic color grading, strictly photorealistic, zero cgi appearance, no plastic look.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: realisticPrompt }],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  // Ensure we find the image part in the response
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }
  
  throw new Error("Logiqo encountered an issue generating this image. Please try a different description.");
};
