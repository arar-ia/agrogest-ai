import { GoogleGenAI, Type } from "@google/genai";
import { DiagnosticoResult, Fazenda, Talhao } from "../types";

// Initialize the API client
// Note: In a real production app, you would proxy this through a backend to hide the key.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const GeminiService = {
  /**
   * Diagnoses a plant issue from an image base64 string.
   */
  analisarImagem: async (base64Image: string): Promise<DiagnosticoResult> => {
    // Remove header if present (e.g., "data:image/jpeg;base64,")
    const cleanBase64 = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: cleanBase64
              }
            },
            {
              text: `Analise esta imagem agrícola.
              Classifique como: saudável, praga, doença, deficiência nutricional ou outro.
              Dê a probabilidade (0-100).
              Explique em 2-3 frases.
              Liste até 3 recomendações práticas de manejo.
              Responda estritamente no formato JSON.`
            }
          ]
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              problema: { type: Type.STRING },
              probabilidade: { type: Type.NUMBER },
              explicacao: { type: Type.STRING },
              recomendacoes: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["problema", "probabilidade", "explicacao", "recomendacoes"]
          }
        }
      });

      if (response.text) {
        return JSON.parse(response.text) as DiagnosticoResult;
      }
      throw new Error("Não foi possível gerar o diagnóstico.");
    } catch (error) {
      console.error("Erro no diagnóstico:", error);
      throw error;
    }
  },

  /**
   * Chat with the Agronomist Assistant.
   * Includes context about the farms and fields.
   */
  enviarMensagemChat: async (
    mensagem: string,
    historico: { role: string; parts: { text: string }[] }[],
    contextoFazendas: Fazenda[],
    contextoTalhoes: Talhao[]
  ): Promise<string> => {
    
    // Construct context string
    const contextoDados = `
    DADOS DO USUÁRIO:
    Fazendas: ${JSON.stringify(contextoFazendas.map(f => `${f.nome} (${f.culturaPrincipal})`))}
    Talhões: ${JSON.stringify(contextoTalhoes.map(t => `${t.nome} - ${t.cultura} (${t.area}ha)`))}
    `;

    const systemInstruction = `
    Você é o AgroGest AI, especialista em agronomia prática.
    Responda sempre de forma simples, direta e objetiva.
    Use os dados fornecidos das fazendas e talhões do usuário para dar respostas personalizadas.
    Dê ações práticas e explique o motivo em 1 frase.
    Se faltar informação, peça apenas o essencial.
    `;

    try {
      const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: systemInstruction + contextoDados,
        },
        history: historico
      });

      const response = await chat.sendMessage({ message: mensagem });
      return response.text || "Desculpe, não consegui processar sua resposta.";
    } catch (error) {
      console.error("Erro no chat:", error);
      return "Ocorreu um erro ao conectar com o assistente.";
    }
  }
};