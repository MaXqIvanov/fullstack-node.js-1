export enum JobStatus {
	PENDING = 'pending',
	IN_PROGRESS = 'in_progress',
	COMPLETED = 'completed',
	CANCELLED = 'cancelled',
	FAILED = 'failed'
}

export function isTerminalJobStatus(status: JobStatus): boolean {
	return [JobStatus.COMPLETED, JobStatus.CANCELLED, JobStatus.FAILED].includes(status);
}
