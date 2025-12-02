import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

export const generateDeclaration = async (
  fullName: string,
  discipline: string,
  affiliation: string
): Promise<string> => {
  if (!apiKey) {
    console.warn("API_KEY not found in environment variables.");
    throw new Error("Servicio de IA no configurado.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
      Actúa como un asistente para un profesional académico o técnico.
      Escribe una declaración corta (máximo 250 caracteres) en primera persona para un firmante de un compromiso de "Uso Ético de la Inteligencia Artificial".
      
      Datos del firmante:
      - Nombre: ${fullName}
      - Disciplina: ${discipline}
      - Afiliación: ${affiliation}
      
      La declaración debe ser profesional, inspiradora y concisa.
      Ejemplo de tono: "Como investigador, me comprometo a usar la IA con transparencia y responsabilidad para el beneficio del conocimiento abierto."
      
      Devuelve SOLO el texto de la declaración, sin comillas ni preámbulos.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("No se pudo generar la declaración. Inténtalo de nuevo.");
  }
};