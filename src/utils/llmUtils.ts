import { useStore } from '../store/useStore';
import { ML_API } from './mlUtils';

export const callLLM = async (prompt: string): Promise<string> => {
  try {
    const res = await fetch(`${ML_API}/llm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, temperature: 0.2 }),
      signal: AbortSignal.timeout(60000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error('Backend LLM Error:', res.status, data);
      return data?.detail || "I encountered an error analyzing your data. Please try again later.";
    }
    return data.text || "No response generated.";
  } catch (error) {
    console.error("LLM Proxy Error:", error);
    return "Could not reach the NeuroFlow AI backend. Please verify the backend server is running.";
  }
};

export const buildContextSummary = () => {
  const state = useStore.getState();
  const { userProfile, todayLog, scores, shapData, stroopResult } = state;

  return `
USER PROFILE:
Name: ${userProfile.name || 'User'}
Age: ${userProfile.age}
Occupation: ${userProfile.occupation}
City: ${userProfile.city}
Diet: ${userProfile.diet_type}

TODAY'S INPUTS:
Sleep: ${todayLog.sleep_hours}h
Water: ${todayLog.water_glasses} glasses
Work: ${todayLog.work_hours}h
Screen Time: ${todayLog.screen_time}h
Caffeine: ${todayLog.caffeine} cups
Sugar Score: ${todayLog.sugar_score}/10
Meals: ${todayLog.breakfast}, ${todayLog.lunch}, ${todayLog.snack}, ${todayLog.dinner}

CURRENT SCORES:
Stress: ${scores.stress}/100
Brain Fog Index (BFI): ${scores.bfi}/100
Attention: ${scores.attention}/100
Metabolic Efficiency: ${scores.mes}/100

STROOP TEST RESULT:
${stroopResult ? `Avg RT: ${stroopResult.avgRt}ms, Accuracy: ${stroopResult.accuracy}%, BFI: ${stroopResult.bfi}` : 'Not taken today'}

SHAP CAUSES (Top Drivers):
${shapData ? shapData.map(s => `- ${s.readable_name}: ${s.direction} stress by ${s.shap_value.toFixed(1)} points (User value: ${s.user_value})`).join('\n') : 'Not available'}
  `.trim();
};

export const generateExplanationPrompt = () => {
  const context = buildContextSummary();
  return `
You are NeuroFlow, a warm and knowledgeable AI health companion specializing in cognitive and metabolic health for urban Indians.

You have access to the user's real health data:
${context}

RULES:
- Always base your response on the actual data above.
- Use Indian cultural context naturally (mention dal, chai, roti, etc. if relevant to their meals).
- Be warm, specific, and actionable — not generic.
- Never say "I don't have enough information" — you have their data.
- Keep responses under 120 words.
- End every response with one specific, doable action for today.
- Mention specific numbers from their data (e.g., "your 5.5h sleep").
- Explain why their stress and brain fog scores are what they are today based on the SHAP causes.
  `;
};

export const generateSnapshotPrompt = () => {
  const context = buildContextSummary();
  return `
You are NeuroFlow. The user just opened the chat.

USER DATA:
${context}

CRITICAL INSTRUCTION:
You MUST output EXACTLY two things, and nothing else:
1. A short 2-3 line summary of their current state based on the data (e.g., "Hi Shreya! Your brain is sharp today, but high screen time and low water intake are spiking your stress and brain fog.").
2. The exact question: "How can I help you today?"

DO NOT output any lists, bullet points, or detailed breakdowns. DO NOT explain the data. Keep it to 3-4 lines total.
  `;
};

export const generateChatPrompt = (userMessage: string, chatHistory: {role: string, content: string}[]) => {
  const context = buildContextSummary();
  const historyText = chatHistory.slice(-6).map(msg => `${msg.role === 'user' ? 'User' : 'NeuroFlow'}: ${msg.content}`).join('\n');

  return `
You are NeuroFlow, a premium, highly intelligent AI health companion specializing in cognitive and metabolic health for urban Indians.

You have access to the user's real health data:
${context}

CHAT HISTORY:
${historyText}

USER QUESTION:
${userMessage}

RULES:
- Provide moderately brief responses (1 to 2 paragraphs maximum).
- Act like a premium, expert health consultant, but keep explanations concise and easy to digest.
- Do not provide overly long or exhaustive detailed explanations.
- Always base your response on the actual data provided above.
- Use formatting (bullet points, bold text) sparingly to make your response easy to read.
- Use Indian cultural context naturally (e.g., local foods, lifestyle habits).
- Be warm, empathetic, specific, and highly actionable.
- Explain the "why" behind your recommendations briefly.
  `;
};

export const generateBurnoutPlanPrompt = () => {
  const context = buildContextSummary();
  return `
You are NeuroFlow. The user is at risk of burnout based on their recent data.
Here is their current data:
${context}

Generate a 5-day personalized recovery plan.
Format the output EXACTLY like this, with no intro or outro text:

Day 1
Sleep Goal: [specific goal]
Meal Suggestion: [specific Indian meal based on their diet]
Work Limit: [hours]
Add: [one specific habit]
Remove: [one specific habit]

Day 2
... (repeat for 5 days)
  `;
};
