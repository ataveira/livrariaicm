import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not found in environment variables");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const suggestTitle = async (url: string): Promise<string> => {
  const ai = getClient();
  if (!ai) return "TITULO EXEMPLO";

  try {
    const prompt = `
      Analise a seguinte URL ou texto e crie um título CURTO, IMPACTANTE e em CAIXA ALTA (máximo 3 palavras).
      O título deve servir para identificar o QR Code.
      URL/Texto: ${url}
      
      Retorne APENAS o título, nada mais.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const text = response.text?.trim() || "";
    return text.toUpperCase().replace(/["']/g, "");
  } catch (error) {
    console.error("Error generating title:", error);
    return "LINK IMPORTANTE";
  }
};
