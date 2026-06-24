import { UrlCheckStatus } from '../enums/url-check-status.enum';

export class UrlCheck {
	constructor(
		public readonly id: string,
		public readonly jobId: string,
		public readonly url: string,
		public status: UrlCheckStatus,
		public httpStatus: number | null = null,
		public errorMessage: string | null = null,
		public startedAt: Date | null = null,
		public completedAt: Date | null = null,
		public duration: number | null = null,
		public order: number = 0,
		public retryCount: number = 0
	) {}
}
