import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { t as env } from "./env-B55_0JU2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ai-article-assist.server-CZxbICPJ.js
var LOVABLE_AIG_RUN_ID_HEADER = "X-Lovable-AIG-Run-ID";
function createLovableAiGatewayRunIdFetch(initialRunId) {
	let runId = initialRunId?.trim() || void 0;
	let resolveRunId = () => {};
	let runIdResolved = false;
	const runIdReady = new Promise((resolve) => {
		resolveRunId = resolve;
	});
	const publishRunId = (value) => {
		const nextRunId = value?.trim() || void 0;
		if (!runId && nextRunId) runId = nextRunId;
		if (!runIdResolved) {
			runIdResolved = true;
			resolveRunId(runId);
		}
	};
	if (runId) publishRunId(runId);
	return {
		fetch: async (input, init) => {
			const headers = new Headers(init?.headers);
			if (runId && !headers.has(LOVABLE_AIG_RUN_ID_HEADER)) headers.set(LOVABLE_AIG_RUN_ID_HEADER, runId);
			try {
				const response = await fetch(input, {
					...init,
					headers
				});
				publishRunId(response.headers.get(LOVABLE_AIG_RUN_ID_HEADER) ?? void 0);
				return response;
			} catch (error) {
				publishRunId(void 0);
				throw error;
			}
		},
		getRunId: () => runId,
		waitForRunId: () => runId ? Promise.resolve(runId) : runIdReady
	};
}
function getLovableAiGatewayRunId(request) {
	return request.headers.get(LOVABLE_AIG_RUN_ID_HEADER)?.trim() || void 0;
}
function getLovableAiGatewayResponseHeaders(providerHeaders, init) {
	const headers = new Headers(init);
	const exposedHeaders = new Set((headers.get("Access-Control-Expose-Headers") ?? "").split(",").map((header) => header.trim()).filter(Boolean));
	new Headers(providerHeaders).forEach((value, name) => {
		if (name.toLowerCase().startsWith("x-lovable-aig-")) {
			headers.set(name, value);
			exposedHeaders.add(name);
		}
	});
	headers.forEach((_, name) => {
		if (name.toLowerCase().startsWith("x-lovable-aig-")) exposedHeaders.add(name);
	});
	if (exposedHeaders.size > 0) headers.set("Access-Control-Expose-Headers", Array.from(exposedHeaders).join(", "));
	return headers;
}
var corsHeaders = {};
var json = (body, status = 200, providerHeaders) => new Response(JSON.stringify(body), {
	status,
	headers: getLovableAiGatewayResponseHeaders(providerHeaders, {
		...corsHeaders,
		"Content-Type": "application/json"
	})
});
var schema = {
	type: "object",
	additionalProperties: false,
	required: [
		"headlines",
		"summary",
		"keywords"
	],
	properties: {
		headlines: {
			type: "array",
			items: { type: "string" }
		},
		summary: { type: "string" },
		keywords: {
			type: "array",
			items: { type: "string" }
		}
	}
};
async function handle(req) {
	if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
	try {
		const auth = req.headers.get("Authorization") ?? "";
		const sb = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), { global: { headers: { Authorization: auth } } });
		const { data: u } = await sb.auth.getUser();
		if (!u.user) return json({ error: "लगइन आवश्यक छ" }, 401);
		const [{ data: staff }, { data: writer }] = await Promise.all([sb.rpc("is_staff", { _user_id: u.user.id }), sb.rpc("is_writer", { _user_id: u.user.id })]);
		if (!staff && !writer) return json({ error: "सम्पादकलाई मात्र अनुमति छ" }, 403);
		const { text } = await req.json();
		const article = String(text ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 2e4);
		if (article.length < 80) return json({ error: "कम्तीमा केही अनुच्छेद लेख्नुहोस्" }, 400);
		const key = env("LOVABLE_API_KEY");
		if (!key) return json({ error: "AI कन्फिगर गरिएको छैन" }, 500);
		const upstream = await createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(req)).fetch("https://ai.gateway.lovable.dev/v1/responses", {
			method: "POST",
			signal: req.signal,
			headers: {
				"Content-Type": "application/json",
				"Lovable-API-Key": key,
				"X-Lovable-AIG-SDK": "fetch"
			},
			body: JSON.stringify({
				model: "openai/gpt-6-astra",
				stream: true,
				store: false,
				reasoning: {
					effort: "low",
					summary: "auto"
				},
				include: ["reasoning.encrypted_content"],
				instructions: "You are a senior Nepali news editor. Reply in the article's language (usually Unicode Nepali). Give 3 short, factual, non-clickbait headlines (max 90 chars each), a 2-3 sentence summary (max 350 chars), and 6-10 SEO keywords.",
				input: article,
				text: { format: {
					type: "json_schema",
					name: "article_meta",
					strict: true,
					schema
				} }
			})
		});
		if (!upstream.ok || !upstream.body) {
			const status = upstream.status;
			let safeMessage = "";
			try {
				const payload = await upstream.json();
				safeMessage = String(payload?.message ?? payload?.error?.message ?? "");
			} catch {}
			const msg = safeMessage || (status === 429 ? "धेरै अनुरोध भयो, केही बेरपछि प्रयास गर्नुहोस्" : status === 402 ? "AI क्रेडिट सकियो, Settings → Plans & credits मा क्रेडिट थप्नुहोस्" : status === 401 ? "AI सेवा कन्फिगर गरिएको छैन" : `AI त्रुटि (${status})`);
			console.error("gateway", status, msg);
			return json({ error: msg }, status, upstream.headers);
		}
		const reader = upstream.body.getReader();
		const dec = new TextDecoder();
		let buf = "", out = "";
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			buf += dec.decode(value, { stream: true });
			let i;
			while ((i = buf.indexOf("\n")) >= 0) {
				const line = buf.slice(0, i).trim();
				buf = buf.slice(i + 1);
				if (!line.startsWith("data:")) continue;
				const data = line.slice(5).trim();
				if (!data || data === "[DONE]") continue;
				try {
					const ev = JSON.parse(data);
					if (ev.type === "response.output_text.delta") out += ev.delta;
					if (ev.type === "response.failed" || ev.type === "error") throw new Error(ev.error?.message ?? "AI failed");
				} catch (e) {
					if (e instanceof SyntaxError) continue;
					throw e;
				}
			}
		}
		if (!out) return json({ error: "AI ले उत्तर दिएन" }, 502);
		const parsed = JSON.parse(out);
		return json({
			headlines: Array.isArray(parsed.headlines) ? parsed.headlines.slice(0, 3).map(String) : [],
			summary: String(parsed.summary ?? "").slice(0, 400),
			keywords: Array.isArray(parsed.keywords) ? parsed.keywords.slice(0, 12).map(String) : []
		}, 200, upstream.headers);
	} catch (e) {
		if (req.signal.aborted && e instanceof Error && e.name === "AbortError") return json({ error: "अनुरोध रोकियो" }, 499);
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
