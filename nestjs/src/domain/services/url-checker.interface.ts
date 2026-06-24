export interface UrlCheckResult {
	httpStatus: number | null;
	error: string | null;
}

export const URL_CHECKER = Symbol('URL_CHECKER');

export interface IUrlChecker {
	check(url: string, signal?: AbortSignal): Promise<UrlCheckResult>;
}
