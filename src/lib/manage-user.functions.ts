import { createServerFn } from "@tanstack/react-start";

export const manageUserFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => (input ?? {}) as Record<string, unknown>)
  .handler(async ({ data }) => {
    const [{ handle }, { runEdge }] = await Promise.all([import("./edge/manage-user.server"), import("./edge/run.server")]);
    return runEdge(handle, data);
  });
