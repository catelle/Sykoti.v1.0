import { OpenAI } from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'your-openai-api-key',
});

export async function getAiResponse(query: string, contextData: string[]): Promise<string> {
  const prompt = `
  User Query: ${query}
  Context: ${contextData.join("\n")}

  Please provide a detailed and informative answer based on the context above.
  `;

  const completion = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo', // You can use 'gpt-4' if you have access
    messages: [{ role: 'user', content: prompt }],
  });

  return completion.choices[0]?.message?.content || "No response";
}
