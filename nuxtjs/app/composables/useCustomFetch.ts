import type { UseFetchOptions } from '#app';
import CookieNameSpace from '~/const/cookie';
import { ERRORS_TRANSLATE } from '~/const/errors';
import { AlertsTypes, TIMEDEAD_DEFAULT_FOR_ALERT } from '~/const/notification';
import { getTokenFromStorage } from '~/helpers/storage';
import { useBaseStore } from '~/store/base.store';
import { useNotificationStore } from '~/store/notification.store';

export const useCustomFetch = async <T>(request: string, opts: UseFetchOptions<T>, customOpts?: CustomOpts) => {
	const nuxtApp = useNuxtApp();
	const runtimeConfig = useRuntimeConfig();
	const requestPath = runtimeConfig.public.isMobile ? runtimeConfig.public.baseURL + request : request;
	const lastServerFetch = useState<Record<string, number>>('lastServerFetch', () => ({}));
	const isNeedGydrotationCheck = useState<boolean>('isNeedGydrotationCheck', () => true);
	const baseStore = useBaseStore();

	const token = customOpts?.token ? customOpts.token : getTokenFromStorage(CookieNameSpace.getAccessToken);

	if (token) {
		opts = {
			...opts,
			credentials: 'omit',
			headers: {
				...opts?.headers,
				Authorization: `Bearer ${token}`
			}
		};
	}

	const isServer = process.server;
	const now = Date.now();

	let key: string = requestPath + '-' + now;

	if (isNeedGydrotationCheck.value) {
		if (isServer) {
			key = requestPath;
			lastServerFetch.value[requestPath] = now;
		} else {
			const lastServerTime = lastServerFetch.value[requestPath] || 0;

			if (now - lastServerTime <= 60000) {
				delete lastServerFetch.value?.[requestPath];
				return { data: { value: null }, error: null, status: { value: null } };
			} else {
				isNeedGydrotationCheck.value = false;
			}
		}
	}

	return nuxtApp.runWithContext(() => {
		return useFetch(requestPath, {
			key: opts?.key || key,
			onRequest: async (res) => {
				if (!customOpts?.isDisabledGlobalLoader) {
					baseStore.isLoading = true;
				}
				CustomOptsUseage(customOpts, TypeEvents.onRequest);
			},
			onResponse: async (res) => {
				if (res.response.ok && !customOpts?.isDisabledShowMsgSuccess && res.response._data?.msg) {
					const notification = useNotificationStore();
					notification.addNewAlert(res.response._data?.msg, 4000, AlertsTypes.SUCCESS);
				}

				baseStore.isLoading = false;
				CustomOptsUseage(customOpts, TypeEvents.onResponse);
			},
			onRequestError: async () => {
				baseStore.isLoading = false;
				CustomOptsUseage(customOpts, TypeEvents.onRequestError);
			},
			onResponseError: async (error) => {
				baseStore.isLoading = false;
				CustomOptsUseage(customOpts, TypeEvents.onResponseError);

				if (error.response?.status === 401 && !customOpts?.isDisabledLogoutAction) {
					return;
				}

				if (customOpts?.isDisabledErrroMessage) return;

				const notification = useNotificationStore();

				const error_key = error.response?.statusText.replaceAll(' ', '_').toLocaleLowerCase();
				const msg = error.response?._data?.message || error.response?._data;

				notification.addNewAlert(
					msg || ERRORS_TRANSLATE[error_key] || ERRORS_TRANSLATE[error.response?.status] || ERRORS_TRANSLATE.DEFAULT,
					TIMEDEAD_DEFAULT_FOR_ALERT
				);
			},
			...opts,
			$fetch: nuxtApp.$api as typeof $fetch
		});
	});
};

enum TypeEvents {
	onRequest = 'onRequest',
	onResponse = 'onResponse',
	onRequestError = 'onRequestError',
	onResponseError = 'onResponseError'
}

type CustomOpts = {
	setLoading?: (load: boolean) => void;
	isDisabledGlobalLoader?: boolean;
	isDisabledErrroMessage?: boolean;
	isDisabledLogoutAction?: boolean;
	isDisabledShowMsgSuccess?: boolean;
	token?: string;
};

const CustomOptsUseage = (customOpts?: CustomOpts, type?: keyof typeof TypeEvents) => {
	switch (true) {
		case !!customOpts?.setLoading:
			if (type === TypeEvents.onRequest) {
				customOpts.setLoading(true);
			} else {
				customOpts.setLoading(false);
			}

		default:
			break;
	}
};
