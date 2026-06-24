export enum TaskStatus {
	Pending = 'pending',
	InProgress = 'in_progress',
	Completed = 'completed',
	Cancelled = 'cancelled',
	Failed = 'failed'
}

export interface IJobsCreatePayload {
	urls: string[];
}

export interface IJob {
	id: string;
	status: TaskStatus;
	createdAt: string;
	totalUrls: number;
	successCount: number;
	errorCount: number;
	processedCount: number;
	urls?: IUrlsForJob[];
}

export interface IUrlsForJob {
	id: string;
	url: string;
	status: TaskStatus;
	httpStatus: number;
	errorMessage: string | null;
	startedAt: string;
	completedAt: string;
	duration: number;
}
