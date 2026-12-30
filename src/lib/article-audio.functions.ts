import { createServerFn } from "@tanstack/react-start";

export const articleAudio = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => (input ?? {}) as Record<string, unknown>)
  .handler(async ({ data }) => {
    const [{ handle }, { runEdge }] = await Promise.all([import("./edge/article-audio.server"), import("./edge/run.server")]);
    return runEdge(handle, data);
  });

/** Public: a reader pressing play on a story without professional narration starts (or waits for) its one-time ElevenLabs generation. */
export const readerAudio = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ({ postId: String((input as { postId?: unknown })?.postId ?? "") }))
  .handler(async ({ data }) => {
    const { ensureReaderAudio } = await import("./edge/article-audio.server");
    return ensureReaderAudio(data.postId);
  });
