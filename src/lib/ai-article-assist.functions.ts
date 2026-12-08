import { createServerFn } from "@tanstack/react-start";

export const aiArticleAssist = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => (input ?? {}) as Record<string, unknown>)
  .handler(async ({ data }) => {
    const [{ handle }, { runEdge }] = await Promise.all([import("./edge/ai-article-assist.server"), import("./edge/run.server")]);
    return runEdge(handle, data);
  });
