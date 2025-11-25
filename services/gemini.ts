import { GoogleGenAI } from "@google/genai";
import { PracticeSession, Language } from "../types";

// Initialize the client. 
// NOTE: In a real app, you should handle the missing API key more gracefully in the UI.
// For this environment, we assume process.env.API_KEY is available.
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateFeedback = async (session: PracticeSession, language: Language = 'en'): Promise<string> => {
  if (!apiKey) return "API Key is missing. Please configure your environment.";

  try {
    const langInstruction = language === 'ja' 
      ? "Answer in Japanese. Keep the tone encouraging and polite." 
      : "Answer in English.";

    const prompt = `
      I just finished a piano practice session.
      Duration: ${session.durationMinutes} minutes.
      Pieces practiced: ${session.pieces.join(', ')}.
      My notes: "${session.notes}".
      My mood was: ${session.mood}.

      Please act as an encouraging but technical piano teacher. 
      Provide 3 specific bullet points of advice or feedback based on my notes. 
      If I didn't write specific notes, give me a general practice tip based on my mood.
      Keep it brief and actionable.
      ${langInstruction}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate feedback.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I couldn't connect to the AI coach right now.";
  }
};

export const generateWeeklyAnalysis = async (sessions: PracticeSession[], language: Language = 'en'): Promise<string> => {
  if (!apiKey) return "API Key is missing.";
  if (sessions.length === 0) return "No sessions to analyze.";

  try {
    const langInstruction = language === 'ja' 
      ? "Answer in Japanese. Keep the tone professional yet inspiring." 
      : "Answer in English.";

    // Filter last 7 days
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const recentSessions = sessions.filter(s => new Date(s.date) >= oneWeekAgo);

    if (recentSessions.length === 0) return language === 'ja' ? "過去7日間の練習記録がありません。" : "No practice sessions recorded in the last 7 days.";

    const sessionSummary = recentSessions.map(s => 
      `- ${new Date(s.date).toLocaleDateString()}: ${s.durationMinutes} min, Mood: ${s.mood}, Notes: ${s.notes}`
    ).join('\n');

    const prompt = `
      Analyze my piano practice logs from the past week:
      ${sessionSummary}

      Provide a short summary of my consistency, identified struggles (based on notes), 
      and one major goal I should focus on for next week. 
      Tone: Professional yet inspiring.
      ${langInstruction}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Analysis failed.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Unable to perform analysis at this time.";
  }
};