import { n as supabase } from "./client-BqXUOM6H.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/mediaUpload-qo_aGeLu.js
var MEDIA_LIMITS = {
	image: {
		bytes: 8388608,
		accept: "image/jpeg,image/png,image/webp,image/gif",
		label: "JPG, PNG, WebP or GIF up to 8 MB"
	},
	video: {
		bytes: 52428800,
		accept: "video/mp4,video/webm,video/quicktime",
		label: "MP4, WebM or MOV up to 50 MB"
	},
	file: {
		bytes: 20971520,
		accept: ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.csv,image/*",
		label: "PDF, Office, ZIP, text or images up to 20 MB"
	}
};
var kindOf = (mime) => mime?.startsWith("image/") ? "image" : mime?.startsWith("video/") ? "video" : "file";
/** Uploads into the caller's owner-scoped media folder and records it in the media library. */
async function uploadMedia(file, userId, kind) {
	const limit = MEDIA_LIMITS[kind ?? kindOf(file.type)];
	if (kind && kind !== "file" && kindOf(file.type) !== kind) throw new Error(`Choose a ${kind} file (${limit.label}).`);
	if (!file.size || file.size > limit.bytes) throw new Error(`${file.name}: ${limit.label}.`);
	const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8);
	const path = `media/${userId}/${crypto.randomUUID()}.${ext}`;
	const { error } = await supabase.storage.from("site-assets").upload(path, file, { contentType: file.type || "application/octet-stream" });
	if (error) throw error;
	const { data: signed, error: e2 } = await supabase.storage.from("site-assets").createSignedUrl(path, 31536e4);
	if (e2 || !signed) {
		await supabase.storage.from("site-assets").remove([path]);
		throw e2 ?? /* @__PURE__ */ new Error("Unable to create the file URL.");
	}
	const { data, error: e3 } = await supabase.from("media_assets").insert({
		file_url: signed.signedUrl,
		file_path: path,
		filename: file.name,
		mime_type: file.type || null,
		uploaded_by: userId
	}).select("id").single();
	if (e3) throw e3;
	return {
		id: data.id,
		url: signed.signedUrl,
		name: file.name,
		mime: file.type
	};
}
//#endregion
export { kindOf as n, uploadMedia as r, MEDIA_LIMITS as t };
