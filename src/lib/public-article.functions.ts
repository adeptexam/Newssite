import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { z } from "zod";
import { readOptimization } from "./articleOptimization";

export const publicArticle = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ slug: z.string().min(1).max(400) }).parse(data))
  .handler(async ({ data }) => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
    if (!key || !url) throw new Error("Public news unavailable");
    const db = createClient<Database>(url, key, { auth: { persistSession: false }, global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } } });
    const fields = "id,title,slug,excerpt,content,image_url,author_id,author_name,category_id,status,is_featured,is_breaking,total_views,is_sample,source_name,source_url,seo_keywords,audio_url,audio_status,video_url,published_at,scheduled_at,created_at,updated_at,attachments,meta_title,meta_description,optimization_data,optimization_status,categories(id,name,name_np,slug,color)" as const;
    const result = await db.from("posts").select(fields).eq("slug", data.slug).eq("status", "published").maybeSingle();
    const { data: post, error } = !result.data && !result.error
      ? await db.from("posts").select(fields).contains("optimization_data", { previous_slugs: [data.slug] }).eq("status", "published").maybeSingle()
      : result;
    if (error) throw new Error("Public news unavailable");
    if (!post) return null;
    const attachments = z.array(z.object({ name: z.string(), url: z.string(), type: z.string() })).catch([]).parse(post.attachments);
    const slugs = readOptimization(post.optimization_data)?.related_slugs ?? [];
    const related = slugs.length ? await db.from("posts").select("title,slug").in("slug", slugs).eq("status", "published").neq("id", post.id).limit(3) : { data: [], error: null };
    if (related.error) throw new Error("Related news unavailable");
    return { ...post, attachments, optimized_related: related.data ?? [] };
  });