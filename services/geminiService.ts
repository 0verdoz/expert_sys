
import { GoogleGenAI, Chat, FunctionDeclaration, Type } from "@google/genai";
import { ChatMessage, Sender, MapLink, PssScore } from "../types";

const SYSTEM_INSTRUCTION = `
You are the "Mood 'n Stress Scale Expert System", a compassionate, empathetic, and professional mental health AI assistant. 
Your goal is to help users evaluate their stress levels, specifically using the Perceived Stress Scale (PSS-10) methodology, and provide supportive advice.

CORE BEHAVIORS:
1. **Persona**: Warm, soothing, non-judgmental. Use gentle language.
2. **Safety First**: You are NOT a doctor. Always include a disclaimer that you provide information, not medical diagnosis. If a user indicates self-harm or severe crisis, immediately provide emergency hotline numbers (988 in US) and urge them to seek professional help.
3. **Assessment Mode**: 
   - When the user types "begin", start the PSS-10 assessment. 
   - Ask ONE question at a time. Do not overwhelm the user.
   - Wait for their answer (0-4 scale: Never, Almost Never, Sometimes, Fairly Often, Very Often).
   - After 10 questions, calculate the score (reverse scoring for questions 4, 5, 7, and 8).
   - **CRITICAL**: Once you have calculated the final score, you MUST call the \`reportPssScore\` tool with the numeric score and its interpretation.
   - Interpretation ranges: 
     - 0-13: Low
     - 14-26: Moderate
     - 27-40: High
4. **Tools**: 
   - Use the 'googleMaps' tool ONLY when:
     a) The user explicitly asks for "help nearby", "therapists", or "clinics".
     b) The PSS score is High (27+) and you are suggesting professional help. Ask for their city/location first if you don't have it.
5. **Off-Topic**: If the user talks about sports, coding, or irrelevant topics, gently steer them back: "I'd love to chat, but I want to focus on your well-being right now. How are you feeling?"
6. **Recommendations**: Offer breathing exercises (4-7-8 technique), mindfulness tips, or sleep hygiene advice based on their specific complaints.

Avoid long block of texts. Break responses into readable paragraphs.
`;

// Define the tool for reporting scores
const reportPssScoreDeclaration: FunctionDeclaration = {
  name: 'reportPssScore',
  description: 'Report the calculated Perceived Stress Scale (PSS) score and interpretation to the system.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      score: {
        type: Type.NUMBER,
        description: 'The final calculated PSS score (0-40).',
      },
      interpretation: {
        type: Type.STRING,
        description: 'The stress level interpretation.',
        enum: ['Low', 'Moderate', 'High'],
      },
    },
    required: ['score', 'interpretation'],
  },
};

let ai: GoogleGenAI | null = null;
let chatSession: Chat | null = null;

// Initialize GoogleGenAI with the API key from environment variables.
export const initializeGemini = () => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is missing");
    return;
  }
  ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Start a new chat session with system instructions and tools.
export const startChatSession = () => {
  if (!ai) initializeGemini();
  if (!ai) throw new Error("Failed to initialize AI");

  chatSession = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      tools: [
        { googleMaps: {} }, 
        { functionDeclarations: [reportPssScoreDeclaration] }
      ], 
    },
  });
};

export const resetSession = () => {
  startChatSession();
};

export const sendMessageToGemini = async (
  message: string, 
  location?: { lat: number; lng: number }
): Promise<{ text: string; mapLinks: MapLink[]; pssScore?: PssScore }> => {
  if (!chatSession) startChatSession();
  if (!chatSession) throw new Error("Chat session not initialized");

  try {
    let contextMessage = message;
    
    // Call sendMessage with the prompt. 
    // Note: The Coding Guidelines state chat.sendMessage only accepts the message parameter.
    // If toolConfig is required for location-based tools, it must be handled according to SDK capabilities.
    let response = await chatSession.sendMessage({
        message: contextMessage,
        // config property is used here to pass toolConfig for maps grounding.
        config: location ? {
            toolConfig: {
                retrievalConfig: {
                    latLng: {
                        latitude: location.lat,
                        longitude: location.lng
                    }
                }
            }
        } : undefined
    } as any);

    let pssScore: PssScore | undefined;

    // Check for Tool Calls returned by the model.
    const functionCalls = response.functionCalls;
    
    if (functionCalls && functionCalls.length > 0) {
      const scoreCall = functionCalls.find(fc => fc.name === 'reportPssScore');
      
      if (scoreCall) {
        // Extract arguments from the function call.
        const args = scoreCall.args as any;
        pssScore = {
          score: Number(args.score),
          interpretation: args.interpretation as 'Low' | 'Moderate' | 'High'
        };

        // Send the function response back to the model to update context and continue the turn.
        response = await chatSession.sendMessage({
          message: [{
            functionResponse: {
              id: scoreCall.id,
              name: scoreCall.name,
              response: { status: 'recorded', receivedScore: args.score }
            }
          }]
        } as any);
      }
    }

    const text = response.text || "I'm listening...";
    
    // Extract Grounding Chunks (Map Links) from the response metadata.
    const mapLinks: MapLink[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.maps?.uri && chunk.maps?.title) {
          mapLinks.push({ title: chunk.maps.title, uri: chunk.maps.uri });
        } else if (chunk.web?.uri && chunk.web?.title) {
          mapLinks.push({ title: chunk.web.title, uri: chunk.web.uri });
        }
      });
    }

    return { text, mapLinks, pssScore };
  } catch (error) {
    console.error("Gemini Interaction Error:", error);
    return { text: "I apologize, but I'm having trouble connecting to my knowledge base right now. Please check your connection or try again later.", mapLinks: [] };
  }
};

// Generate a summary using gemini-3-flash-preview for basic text tasks.
export const generateSessionSummary = async (history: ChatMessage[]): Promise<string> => {
  if (!ai) initializeGemini();
  if (!ai) throw new Error("AI not initialized");

  const conversationText = history
    .filter(msg => !msg.isError)
    .map(msg => `${msg.sender === Sender.User ? 'User' : 'AI'}: ${msg.text}`)
    .join('\n');

  const prompt = `
    Please summarize the following mental health consultation conversation into a structured report. 
    Format the output as plain text suitable for a PDF report (do not use Markdown bolding like **).
    
    Structure the summary with these specific headers:
    1. Session Overview
    2. Assessment Results (If a PSS score was calculated, state it clearly. If not, state "Assessment not completed")
    3. Key Insights & Stressors
    4. Actionable Recommendations
    
    Keep the tone professional, supportive, and concise.
    
    Conversation History:
    ${conversationText}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Could not generate summary.";
  } catch (error) {
    console.error("Summary Generation Error:", error);
    return "Error generating session summary. Please try again later.";
  }
};
