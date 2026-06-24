export const config = {
	baseURL: process.env.BASE_URL,
	wsURL: process.env.WS_URL,
	staticUrl: process.env.STATIC_URL,
	tokenStorage: process.env.TOKEN_STORAGE || 'sessionStorage',
	NUXT_BUILD_TIMESTAMP: '',
	appVersion: process.env.APP_VERSION
};
