import { streamResponse } from "@lovable.dev/ai-gateway";
import { OPTIMIZATION_INSTRUCTIONS, optimizationProperties, anchorOptimization } from "../articleOptimization";
import { trackAi, usageTokens } from "./ai-usage.server";

export async function generateOptimization(title: string, content: string, candidates: Array<{ slug: string; title: string }> = []) {
  const stream = await streamResponse({
    model: "openai/gpt-6-astra", reasoning: { effort: "low" },
    instructions: OPTIMIZATION_INSTRUCTIONS,
    input: JSON.stringify({ title, article: content.replace(/<[^>]*>/g, " ").slice(0, 24000), candidates }),
    text: { format: { type: "json_schema", name: "article_optimization", strict: true, schema: {
      type: "object", additionalProperties: false, required: Object.keys(optimizationProperties), properties: optimizationProperties,
    } } },
  });
  let out = "";
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") out += event.delta;
    if (event.type === "response.completed") await trackAi("builtin:seo", usageTokens(event.response));
  }
  if (!out) throw new Error("AI returned no optimization. Review the result before trying again.");
  return anchorOptimization(JSON.parse(out), `${title} ${content}`, candidates.map((c) => c.slug));
}