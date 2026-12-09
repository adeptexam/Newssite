import { r as localUser } from "./api-DD_daYmD.mjs";
import { t as getRequest } from "./request-response-ClEcl_9u.mjs";
import { t as createMiddleware } from "./createMiddleware-B_4t7rW1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-middleware-C0BL6eZ8.js
var requireSupabaseAuth = createMiddleware({ type: "function" }).server(async ({ next }) => {
	const request = getRequest();
	if (!request?.headers) throw new Error("Unauthorized: No request headers available");
	const authHeader = request.headers.get("authorization");
	if (!authHeader) throw new Error("Unauthorized: No authorization header provided");
	if (!authHeader.startsWith("Bearer ")) throw new Error("Unauthorized: Only Bearer tokens are supported");
	const token = authHeader.replace("Bearer ", "");
	if (!token) throw new Error("Unauthorized: No token provided");
	if (token.split(".").length !== 3) throw new Error("Unauthorized: Invalid token");
	const supabase = localUser(`Bearer ${token}`);
	const { data, error } = await supabase.auth.getUser(token);
	if (error || !data.user) throw new Error("Unauthorized: Invalid token");
	return next({ context: {
		supabase,
		userId: data.user.id,
		claims: {
			sub: data.user.id,
			email: data.user.email
		}
	} });
});
//#endregion
export { requireSupabaseAuth as t };
