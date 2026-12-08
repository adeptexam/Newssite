import { a as numberType, n as booleanType, o as objectType, r as enumType, s as stringType } from "../_libs/zod.mjs";
import { S as ruleSchema, l as appearanceConfigSchema } from "./appearance-CuBENiB0.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DYOAX_u3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/appearance.functions-BdTXgIx2.js
var saveAppearance_createServerFn_handler = createServerRpc({
	id: "1032132ed5d0cfc56f4d34a03d182c94f26b2c1f70d0b9af422c9521ff17f119",
	name: "saveAppearance",
	filename: "src/lib/appearance.functions.ts"
}, (opts) => saveAppearance.__executeServer(opts));
var saveAppearance = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({
	id: stringType().uuid().optional(),
	version: numberType().int().optional(),
	name: stringType().trim().min(1).max(120),
	kind: enumType(["header", "footer"]),
	config: appearanceConfigSchema,
	action: enumType([
		"draft",
		"publish",
		"unpublish",
		"delete"
	])
}).parse(input)).handler(saveAppearance_createServerFn_handler, async ({ data, context }) => {
	const { supabase, userId } = context;
	const [admin, superadmin] = await Promise.all([supabase.rpc("has_role", {
		_user_id: userId,
		_role: "admin"
	}), supabase.rpc("has_role", {
		_user_id: userId,
		_role: "superadmin"
	})]);
	if (!admin.data && !superadmin.data) throw new Error("Only administrators can manage designs.");
	const config = {
		...data.config,
		html: data.config.html
	};
	if (data.action === "delete") {
		if (!data.id) throw new Error("Select a saved design.");
		const { error } = await supabase.from("appearance_templates").delete().eq("id", data.id).eq("version", data.version ?? 0);
		if (error) throw error;
		return { ok: true };
	}
	const values = {
		name: data.name,
		kind: data.kind,
		draft: config,
		...data.action === "publish" ? { published: config } : data.action === "unpublish" ? { published: null } : {}
	};
	const result = data.id ? await supabase.from("appearance_templates").update(values).eq("id", data.id).eq("version", data.version ?? 0).select("id").single() : await supabase.from("appearance_templates").insert(values).select("id").single();
	if (result.error) throw new Error("Design not saved. It may have changed in another tab; reopen it and try again.");
	return {
		ok: true,
		id: result.data.id
	};
});
var saveAppearanceRule_createServerFn_handler = createServerRpc({
	id: "6051bc9e669f95d1f66dd8c6e55f21f08b66c507ed70104f9003d4acefa28e0c",
	name: "saveAppearanceRule",
	filename: "src/lib/appearance.functions.ts"
}, (opts) => saveAppearanceRule.__executeServer(opts));
var saveAppearanceRule = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({
	id: stringType().uuid().optional(),
	version: numberType().int().optional(),
	rule: ruleSchema,
	remove: booleanType().default(false)
}).parse(input)).handler(saveAppearanceRule_createServerFn_handler, async ({ data, context }) => {
	const { supabase, userId } = context;
	const [admin, superadmin] = await Promise.all([supabase.rpc("has_role", {
		_user_id: userId,
		_role: "admin"
	}), supabase.rpc("has_role", {
		_user_id: userId,
		_role: "superadmin"
	})]);
	if (!admin.data && !superadmin.data) throw new Error("Only administrators can assign designs.");
	for (const [kind, id] of [["header", data.rule.header_id], ["footer", data.rule.footer_id]]) {
		if (!id) continue;
		const { data: t } = await supabase.from("appearance_templates").select("kind,published").eq("id", id).single();
		if (!t || t.kind !== kind || data.rule.active && !t.published) throw new Error("Active assignments require a published design of the matching type.");
	}
	if ((data.remove && data.id ? await supabase.from("appearance_rules").delete().eq("id", data.id).eq("version", data.version ?? 0).select("id").single() : data.id ? await supabase.from("appearance_rules").update(data.rule).eq("id", data.id).eq("version", data.version ?? 0).select("id").single() : await supabase.from("appearance_rules").insert(data.rule).select("id").single()).error) throw new Error("Assignment not saved. Reopen it and check the selected designs.");
	return { ok: true };
});
//#endregion
export { saveAppearanceRule_createServerFn_handler, saveAppearance_createServerFn_handler };
