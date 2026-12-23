
import { MODELS } from "./models.js";

export async function routePrompt(prompt) {
  const model = MODELS.FREE;

  console.log(`Using model: ${model}`);

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model,
      messages: [
        { role: "user", content: prompt },
      ],
    }),
  });

  const data = await response.json().catch(() => null);
  const choices = Array.isArray(data?.choices) ? data.choices : [];
  const providerError = data?.error ?? choices.find(choice => choice?.error)?.error ?? null;
  const content = choices[0]?.message?.content;

  if (!response.ok || providerError || choices.some(choice => choice?.finish_reason === "error")
      || typeof content !== "string" || !content.trim()) {
    const failure = new Error(`OpenRouter request failed (HTTP ${response.status})`);
    failure.status = response.status;
    failure.providerError = providerError;
    throw failure;
  }

  return content;
}
