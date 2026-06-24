import { Injectable } from '@nestjs/common';
import { IUrlChecker, UrlCheckResult } from '../../domain/services/url-checker.interface';

@Injectable()
export class HttpUrlCheckerService implements IUrlChecker {
	async check(url: string, signal?: AbortSignal): Promise<UrlCheckResult> {
		try {
			const controller = new AbortController();
			const timeout = setTimeout(() => controller.abort(), 15_000);

			const combinedSignal = signal ? this.combineSignals(signal, controller.signal) : controller.signal;

			const response = await fetch(url, {
				method: 'HEAD',
				signal: combinedSignal,
				redirect: 'follow'
			});

			clearTimeout(timeout);

			return {
				httpStatus: response.status,
				error: null
			};
		} catch (error: unknown) {
			if (error instanceof DOMException && error.name === 'AbortError') {
				throw error;
			}

			return {
				httpStatus: null,
				error: error instanceof Error ? error.message : String(error)
			};
		}
	}

	private combineSignals(signal1: AbortSignal, signal2: AbortSignal): AbortSignal {
		const controller = new AbortController();

		const onAbort = () => controller.abort();

		if (signal1.aborted || signal2.aborted) {
			controller.abort();
			return controller.signal;
		}

		signal1.addEventListener('abort', onAbort, { once: true });
		signal2.addEventListener('abort', onAbort, { once: true });

		return controller.signal;
	}
}
