//#region node_modules/.nitro/vite/services/ssr/assets/__23tanstack-start-server-fn-resolver-Ct952XKi.js
var manifest = {
	"1032132ed5d0cfc56f4d34a03d182c94f26b2c1f70d0b9af422c9521ff17f119": {
		functionName: "saveAppearance_createServerFn_handler",
		importer: () => import("./_ssr/appearance.functions-BFOSc7L8.mjs")
	},
	"303da4fb4be6cae3077f04fca4c7ccb2bf595f64b96f7ce8edc11c0ee2bf76f6": {
		functionName: "authGateway_createServerFn_handler",
		importer: () => import("./_ssr/auth-gateway.functions-CCMZJbOZ.mjs")
	},
	"4115a6267faa024c009053c995f1cd9d4c3109f5aad2c63f6b8da1101fd0b154": {
		functionName: "aiArticleAssist_createServerFn_handler",
		importer: () => import("./_ssr/ai-article-assist.functions-C9UnPjDV.mjs")
	},
	"6051bc9e669f95d1f66dd8c6e55f21f08b66c507ed70104f9003d4acefa28e0c": {
		functionName: "saveAppearanceRule_createServerFn_handler",
		importer: () => import("./_ssr/appearance.functions-BFOSc7L8.mjs")
	},
	"7c9887f93bc960ffc249c7ce7c85e8bcd389d30f99c961e0a0233ab9054e8729": {
		functionName: "deleteAccount_createServerFn_handler",
		importer: () => import("./_ssr/delete-account.functions-BLlsRllH.mjs")
	},
	"91c8de78ab25542368df8daa7b49b631dab7a622c6afff81578a0164f52826cf": {
		functionName: "manageUserFn_createServerFn_handler",
		importer: () => import("./_ssr/manage-user.functions-CwhKtdEb.mjs")
	},
	"b62a8c12a1862c6f9be743745c07dcd14d3aa35f523c6b212b2af1b5a91ce3f2": {
		functionName: "articleAudio_createServerFn_handler",
		importer: () => import("./_ssr/article-audio.functions-BBRrPlv_.mjs")
	},
	"cd9c460959269ea107e4b6323a9cfe88da18b0e56fd60590257a74751a467501": {
		functionName: "createUser_createServerFn_handler",
		importer: () => import("./_ssr/create-user.functions-DIsklYY4.mjs")
	},
	"fe56ec257b05164d0b2d96ab51b5c617129889ba307bdc010f00a02802e38c1c": {
		functionName: "fetchNews_createServerFn_handler",
		importer: () => import("./_ssr/fetch-news.functions-DPIVnHJq.mjs")
	}
};
async function getServerFnById(id, access) {
	const serverFnInfo = manifest[id];
	if (!serverFnInfo) throw new Error("Server function info not found for " + id);
	const fnModule = serverFnInfo.module ??= await serverFnInfo.importer();
	if (!fnModule) throw new Error("Server function module not resolved for " + id);
	const action = fnModule[serverFnInfo.functionName];
	if (!action) throw new Error("Server function module export not resolved for serverFn ID: " + id);
	return action;
}
//#endregion
export { getServerFnById as t };
