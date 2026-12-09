import { r as localUser } from "./api-DD_daYmD.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/ai-article-assist.server-Coetj-sO.js
/** Editorial headlines, summary, and keywords are ranked locally in Python. No paid API key. */
var json = (body, status = 200) => new Response(JSON.stringify(body), {
	status,
	headers: { "Content-Type": "application/json" }
});
var api = () => (processModule.env["LOCAL_API_URL"] || "http://127.0.0.1:8000").replace(/\/$/, "");
async function handle(req) {
	if (req.method === "OPTIONS") return new Response(null);
	try {
		const auth = req.headers.get("Authorization") ?? "";
		const sb = localUser(auth);
		const { data: u } = await sb.auth.getUser();
		if (!u.user) return json({ error: "लगइन आवश्यक छ" }, 401);
		const [{ data: staff }, { data: writer }] = await Promise.all([sb.rpc("is_staff", { _user_id: u.user.id }), sb.rpc("is_writer", { _user_id: u.user.id })]);
		if (!staff && !writer) return json({ error: "सम्पादकलाई मात्र अनुमति छ" }, 403);
		const { text, title } = await req.json();
		const article = String(text ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 2e4);
		if (article.length < 80) return json({ error: "कम्तीमा केही अनुच्छेद लेख्नुहोस्" }, 400);
		const response = await fetch(`${api()}/editorial/rank`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: auth
			},
			body: JSON.stringify({
				text: article,
				title: String(title ?? "")
			})
		});
		const payload = await response.json().catch(() => ({}));
		if (!response.ok) return json({ error: String(payload?.error?.message ?? "AI सहायता अहिले उपलब्ध छैन") }, response.status);
		return json({
			headlines: Array.isArray(payload.headlines) ? payload.headlines.slice(0, 3).map(String) : [],
			summary: String(payload.summary ?? "").slice(0, 400),
			keywords: Array.isArray(payload.keywords) ? payload.keywords.slice(0, 12).map(String) : []
		});
	} catch (e) {
		const ref = crypto.randomUUID();
		console.error(ref, e instanceof Error ? e.message : "error");
		return json({
			error: "AI सहायता अहिले उपलब्ध छैन",
			ref
		}, 500);
	}
}
//#endregion
export { handle };
