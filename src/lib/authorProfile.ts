import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Public, email-free author details, shared by the route loader and the author page. */
export const authorProfileOptions = (id: string) => queryOptions({
  queryKey: ["author-profile", id],
  queryFn: async () => {
    if (!UUID.test(id)) return null;
    const { data, error } = await supabase.rpc("author_profile", { _id: id });
    if (error) throw error;
    return data?.[0] ?? null;
  },
});
