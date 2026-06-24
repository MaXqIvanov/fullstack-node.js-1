import { JobStatus } from '../enums/job-status.enum';
import { UrlCheck } from './url-check.entity';

export class Job {
	constructor(
		public readonly id: string,
		public status: JobStatus,
		public readonly createdAt: Date,
		public updatedAt: Date,
		public readonly urlChecks: UrlCheck[] = []
	) {}

	get totalUrls(): number {
		return this.urlChecks.length;
	}

	get successCount(): number {
		return this.urlChecks.filter((u) => u.status === 'success').length;
	}

	get errorCount(): number {
		return this.urlChecks.filter((u) => u.status === 'error').length;
	}

	get processedCount(): number {
		return this.urlChecks.filter((u) => u.status === 'success' || u.status === 'error' || u.status === 'cancelled')
			.length;
	}
}
