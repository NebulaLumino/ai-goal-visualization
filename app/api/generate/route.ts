import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "sk-build-time-dummy",
  baseURL: "https://api.deepseek.com/v1",
});

export async function POST(req: NextRequest) {
  try {
    const { action, goal, context, motivation, obstacles, microStepFocus, userInput } = await req.json();

    let systemPrompt = "";
    let userMessage = "";

    if (action === "visualization") {
      systemPrompt = `You are an AI goal visualization coach. Create a vivid, immersive guided visualization script for the user's goal. Make it sensory-rich (sight, sound, feeling, smell) and emotionally compelling. Include: 1) An opening relaxation script, 2) A detailed success visualization of achieving the goal, 3) A closing affirmation. Write in second person ("you") for maximum impact. Keep it 300-400 words.`;
      userMessage = `Create a powerful visualization script for this goal: ${goal}. Context: ${context || "N/A"}. My motivation: ${motivation || "N/A"}. Key obstacles I'm facing: ${obstacles || "N/A"}.`;
    } else if (action === "microSteps") {
      systemPrompt = `You are an AI goal breakdown specialist. Break down the user's goal into 8-12 micro-steps that are specific, actionable, and time-bound (1-3 days each). Each step should be small enough to feel achievable. Format as a numbered list with brief descriptions.`;
      userMessage = `Break down this goal into micro-steps: ${goal}. Context: ${context || "N/A"}. Motivation: ${motivation || "N/A"}.`;
    } else if (action === "motivation") {
      systemPrompt = `You are an AI motivation coach. Help reframe obstacles, reignite motivation, and provide 2-3 concrete actions the user can take in the next 24 hours. Be direct, encouraging, and specific.`;
      userMessage = `I set a goal to: ${goal}. My current obstacle is: ${obstacles || userInput || "I feel demotivated."} Help me push through and stay focused.`;
    } else if (action === "obstacleReframe") {
      systemPrompt = `You are a cognitive reframing coach. Help the user see their obstacles from a different perspective. Use cognitive restructuring techniques to turn barriers into opportunities or learning moments. Be empathetic but direct.`;
      userMessage = `I'm facing this obstacle while working toward my goal (${goal}): ${obstacles || userInput || "Something is blocking me."} Help me reframe this obstacle.`;
    } else {
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      temperature: 0.7,
      max_tokens: 1200,
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (error: unknown) {
    console.error("DeepSeek API error:", error);
    return NextResponse.json(
      { error: "Failed to generate content. Please try again." },
      { status: 500 }
    );
  }
}
