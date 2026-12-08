import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { t as env } from "./env-B55_0JU2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/create-user.server-DH2FYAhR.js
var cors = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type"
};
var json = (body, status = 200) => new Response(JSON.stringify(body), {
	status,
	headers: {
		...cors,
		"Content-Type": "application/json"
	}
});
var ROLES = [
	"superadmin",
	"admin",
	"editor",
	"writer",
	"reporter",
	"user"
];
var ADMIN_ASSIGNABLE = [
	"editor",
	"writer",
	"reporter",
	"user"
];
async function handle(req) {
	if (req.method === "OPTIONS") return new Response(null, { headers: cors });
	try {
		const url = env("SUPABASE_URL");
		const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
		const admin = createClient(url, env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
		const { data: me } = await admin.auth.getUser(token);
		if (!me?.user) return json({ error: "साइन इन आवश्यक छ" }, 401);
		const { data: myRoles } = await admin.from("user_roles").select("role").eq("user_id", me.user.id);
		const mine = (myRoles ?? []).map((r) => r.role);
		const isSuper = mine.includes("superadmin");
		if (!isSuper && !mine.includes("admin")) return json({ error: "प्रयोगकर्ता बनाउने अधिकार छैन" }, 403);
		const { email, password, full_name, role = "user", custom_role_id } = await req.json();
		if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) return json({ error: "सही इमेल राख्नुहोस्" }, 400);
		if (typeof password !== "string" || password.length < 8) return json({ error: "पासवर्ड कम्तीमा ८ अक्षरको हुनुपर्छ" }, 400);
		if (!ROLES.includes(role)) return json({ error: "अमान्य भूमिका" }, 400);
		if (!isSuper && !ADMIN_ASSIGNABLE.includes(role)) return json({ error: "यो भूमिका सुपर एडमिनले मात्र दिन सक्छन्" }, 403);
		if (custom_role_id && !isSuper) return json({ error: "कस्टम भूमिका सुपर एडमिनले मात्र दिन सक्छन्" }, 403);
		const name = String(full_name ?? "").trim().slice(0, 100) || email.split("@")[0];
		const { data: created, error } = await admin.auth.admin.createUser({
			email: email.trim().toLowerCase(),
			password,
			email_confirm: true,
			user_metadata: { full_name: name }
		});
		if (error || !created.user) return json({ error: error?.message ?? "खाता बन्न सकेन" }, 400);
		const id = created.user.id;
		await admin.from("profiles").upsert({
			id,
			email: created.user.email,
			full_name: name
		});
		if (role !== "user") await admin.from("user_roles").upsert({
			user_id: id,
			role
		}, { onConflict: "user_id,role" });
		if (custom_role_id) await admin.from("user_custom_roles").insert({
			user_id: id,
			role_id: custom_role_id
		});
		return json({ id });
	} catch (e) {
		const ref = crypto.randomUUID();
		console.error(ref, e instanceof Error ? e.message : "error");
		return json({
			error: "खाता बनाउँदा त्रुटि भयो",
			ref
		}, 500);
	}
}
//#endregion
export { handle };
