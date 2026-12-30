import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const optimizeArticle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ title: z.string().min(3).max(300), content: z.string().min(80).max(120000), post_id: z.string().uuid().optional() }).parse(data))
  .handler(async ({ data, context }) => {
    const db = context.supabase;
    const [{ data: staff }, { data: writer }] = await Promise.all([
      db.rpc("is_staff", { _user_id: context.userId }), db.rpc("is_writer", { _user_id: context.userId }),
    ]);
    if (!staff && !writer) throw new Error("Only newsroom staff can optimize articles.");
    if (data.post_id) {
      const { data: post } = await db.from("posts").select("author_id").eq("id", data.post_id).maybeSingle();
      const [{ data: admin }, { data: superadmin }] = await Promise.all([
        db.rpc("has_role", { _user_id: context.userId, _role: "admin" }), db.rpc("has_role", { _user_id: context.userId, _role: "superadmin" }),
      ]);
      if (!post || (post.author_id !== context.userId && !admin && !superadmin)) throw new Error("You can only optimize your own articles.");
    }
    const { data: allowed } = await db.rpc("reserve_article_optimization");
    if (!allowed) throw new Error("Too many optimization requests. Please wait a minute.");
    const { data: candidates } = await db.from("posts").select("title,slug").eq("status", "published").order("published_at", { ascending: false }).limit(25);
    const { generateOptimization } = await import("./edge/article-optimization.server");
    try { return { data: await generateOptimization(data.title, data.content, candidates ?? []), error: null }; }
    catch (error) {
      console.error("article optimization failed", error);
      return { data: null, error: "AI optimization is unavailable. Your article has not been published; preserve it as a draft and retry after the AI service is restored." };
    }
  });

export const prepareArticleForPublication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const db = context.supabase;
    const { data: post, error } = await db.from("posts").select("title,slug,status,content,author_id,meta_title,meta_description,optimization_data,optimization_status,updated_at").eq("id", data.id).maybeSingle();
    if (error || !post) throw new Error("Article unavailable.");
    const [{ data: admin }, { data: superadmin }, { data: reporter }, { data: staff }, { data: writer }] = await Promise.all([
      db.rpc("has_role", { _user_id: context.userId, _role: "admin" }), db.rpc("has_role", { _user_id: context.userId, _role: "superadmin" }),
      db.rpc("is_reporter", { _user_id: context.userId }), db.rpc("is_staff", { _user_id: context.userId }), db.rpc("is_writer", { _user_id: context.userId }),
    ]);
    if ((!staff && !writer) || reporter || (post.author_id !== context.userId && !admin && !superadmin)) throw new Error("You cannot publish this article.");
    const { readOptimization, contentFingerprint, optimizationColumns, publicationSlug, previousSlugs } = await import("./articleOptimization");
    const saved = readOptimization(post.optimization_data);
    const details = post.optimization_data && typeof post.optimization_data === "object" && !Array.isArray(post.optimization_data) ? post.optimization_data : {};
    const address = (suggested: string) => {
      const slug = publicationSlug(post.slug, suggested, post.status === "published", details["slug_manual"] === true);
      return { slug, history: [...new Set([...previousSlugs(details), ...(slug !== post.slug ? [post.slug] : [])])].filter((s) => s !== slug) };
    };
    if (saved && post.optimization_status === "ready" && (details["manual"] === true || details["fingerprint"] === contentFingerprint(post.title, post.content ?? ""))) {
      const next = address(saved.url_slug ?? "");
      return { ...optimizationColumns(saved, post.title, post.content ?? ""), slug: next.slug, meta_title: post.meta_title || saved.meta_title, meta_description: post.meta_description || saved.meta_description, optimization_data: { ...details, previous_slugs: next.history }, updated_at: post.updated_at };
    }
    if (!post.content || post.content.replace(/<[^>]*>/g, " ").trim().length < 80) throw new Error("Add complete news content before publishing.");
    const { data: allowed } = await db.rpc("reserve_article_optimization");
    if (!allowed) throw new Error("Optimization limit reached. Remaining articles stay unpublished; wait a minute before continuing.");
    const { data: candidates } = await db.from("posts").select("title,slug").eq("status", "published").order("published_at", { ascending: false }).limit(25);
    const { generateOptimization } = await import("./edge/article-optimization.server");
    const prepared = await generateOptimization(post.title, post.content, candidates ?? []);
    const next = address(prepared.url_slug ?? "");
    const columns = optimizationColumns(prepared, post.title, post.content, post.optimization_data);
    return { ...columns, slug: next.slug, optimization_data: { ...columns.optimization_data, slug_manual: details["slug_manual"] === true, previous_slugs: next.history }, updated_at: post.updated_at };
  });