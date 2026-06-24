import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { JOB_REPOSITORY, IJobRepository } from '../../domain/repositories/job.repository.interface';
import { URL_CHECK_REPOSITORY, IUrlCheckRepository } from '../../domain/repositories/url-check.repository.interface';
import { URL_CHECKER, IUrlChecker } from '../../domain/services/url-checker.interface';
import { JobStatus } from '../../domain/enums/job-status.enum';
import { UrlCheckStatus } from '../../domain/enums/url-check-status.enum';
import { UrlCheck } from '../../domain/entities/url-check.entity';

const MAX_RETRIES = 1;
const RETRY_DELAY_MS = 5000;

@Injectable()
export class JobProcessorService implements OnModuleInit {
	private readonly logger = new Logger(JobProcessorService.name);
	private readonly abortControllers = new Map<string, AbortController>();

	constructor(
		@Inject(JOB_REPOSITORY)
		private readonly jobRepo: IJobRepository,
		@Inject(URL_CHECK_REPOSITORY)
		private readonly urlCheckRepo: IUrlCheckRepository,
		@Inject(URL_CHECKER)
		private readonly urlChecker: IUrlChecker
	) {}

	async onModuleInit() {
		this.logger.log('Checking for stuck jobs after restart...');
		await this.recoverStuckJobs();
	}

	async processJob(jobId: string): Promise<void> {
		this.logger.log(`Starting job ${jobId}`);

		const job = await this.jobRepo.findById(jobId);
		if (!job) {
			this.logger.warn(`Job ${jobId} not found, skipping`);
			return;
		}

		const abortController = new AbortController();
		this.abortControllers.set(jobId, abortController);

		job.status = JobStatus.IN_PROGRESS;
		job.updatedAt = new Date();
		await this.jobRepo.update(job);

		try {
			const urlChecks = await this.urlCheckRepo.findByJobId(jobId);

			if (urlChecks.length === 0) {
				job.status = JobStatus.COMPLETED;
				job.updatedAt = new Date();
				await this.jobRepo.update(job);
				return;
			}

			const { default: pLimit } = await import('p-limit');
			const limiter = pLimit(5);

			const tasks = urlChecks.map((urlCheck) => limiter(() => this.processUrlCheck(urlCheck, abortController.signal)));

			await Promise.allSettled(tasks);

			if (abortController.signal.aborted) {
				this.logger.log(`Job ${jobId} was cancelled`);
				return;
			}

			const finalChecks = await this.urlCheckRepo.findByJobId(jobId);
			const allFailed = finalChecks.every((c) => c.status === UrlCheckStatus.ERROR);

			job.status = allFailed ? JobStatus.FAILED : JobStatus.COMPLETED;
			job.updatedAt = new Date();
			await this.jobRepo.update(job);

			this.logger.log(`Job ${jobId} finished with status: ${job.status}`);
		} catch (error) {
			this.logger.error(`Job ${jobId} failed with error:`, error);
			if (!abortController.signal.aborted) {
				job.status = JobStatus.FAILED;
				job.updatedAt = new Date();
				await this.jobRepo.update(job);
			}
		} finally {
			this.abortControllers.delete(jobId);
		}
	}

	cancelJob(jobId: string): void {
		const controller = this.abortControllers.get(jobId);
		if (controller && !controller.signal.aborted) {
			this.logger.log(`Cancelling job ${jobId}`);
			controller.abort();
		}
	}

	private async recoverStuckJobs() {
		const stuckJobs = await this.jobRepo.findByStatuses([JobStatus.PENDING, JobStatus.IN_PROGRESS]);

		if (stuckJobs.length === 0) {
			this.logger.log('No stuck jobs found. System is clean.');
			return;
		}

		this.logger.warn(`Found ${stuckJobs.length} stuck jobs. Restarting...`);

		for (const job of stuckJobs) {
			const checks = await this.urlCheckRepo.findByJobId(job.id);
			const inProgressChecks = checks.filter((c) => c.status === UrlCheckStatus.IN_PROGRESS);

			if (inProgressChecks.length > 0) {
				for (const check of inProgressChecks) {
					check.status = UrlCheckStatus.PENDING;
					check.startedAt = null;
					check.completedAt = null;
					check.duration = null;
					check.errorMessage = null;
					check.retryCount = 0;
					await this.urlCheckRepo.update(check);
				}
			}

			this.processJob(job.id).catch((err) => {
				this.logger.error(`Failed to restart job ${job.id}:`, err);
			});
		}
	}

	private async processUrlCheck(urlCheck: UrlCheck, signal: AbortSignal): Promise<void> {
		if (signal.aborted) {
			urlCheck.status = UrlCheckStatus.CANCELLED;
			urlCheck.completedAt = new Date();
			await this.urlCheckRepo.update(urlCheck);
			return;
		}

		urlCheck.status = UrlCheckStatus.IN_PROGRESS;
		urlCheck.startedAt = new Date();
		await this.urlCheckRepo.update(urlCheck);

		let lastError: string | null = null;

		for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
			if (attempt > 0) {
				this.logger.log(`Retry ${attempt}/${MAX_RETRIES} for URL ${urlCheck.url} (job ${urlCheck.jobId})`);

				try {
					await this.sleep(RETRY_DELAY_MS, signal);
				} catch {
					urlCheck.status = UrlCheckStatus.CANCELLED;
					urlCheck.completedAt = new Date();
					urlCheck.duration = this.calcDuration(urlCheck.startedAt, urlCheck.completedAt);
					await this.urlCheckRepo.update(urlCheck);
					return;
				}

				if (signal.aborted) {
					urlCheck.status = UrlCheckStatus.CANCELLED;
					urlCheck.completedAt = new Date();
					urlCheck.duration = this.calcDuration(urlCheck.startedAt, urlCheck.completedAt);
					await this.urlCheckRepo.update(urlCheck);
					return;
				}
			}

			try {
				if (attempt === 0) {
					const delayMs = Math.floor(Math.random() * 10_000);
					await this.sleep(delayMs, signal);
				}

				if (signal.aborted) {
					urlCheck.status = UrlCheckStatus.CANCELLED;
					urlCheck.completedAt = new Date();
					urlCheck.duration = this.calcDuration(urlCheck.startedAt, urlCheck.completedAt);
					await this.urlCheckRepo.update(urlCheck);
					return;
				}

				const result = await this.urlChecker.check(urlCheck.url, signal);

				if (result.error) {
					lastError = result.error;

					continue;
				}

				urlCheck.status = UrlCheckStatus.SUCCESS;
				urlCheck.httpStatus = result.httpStatus;
				urlCheck.errorMessage = null;
				urlCheck.completedAt = new Date();
				urlCheck.duration = this.calcDuration(urlCheck.startedAt, urlCheck.completedAt);
				await this.urlCheckRepo.update(urlCheck);

				this.logger.log(`URL ${urlCheck.url} succeeded on attempt ${attempt + 1}`);
				return;
			} catch (error: unknown) {
				if (this.isAbortError(error) || signal.aborted) {
					urlCheck.status = UrlCheckStatus.CANCELLED;
					urlCheck.completedAt = new Date();
					urlCheck.duration = this.calcDuration(urlCheck.startedAt, urlCheck.completedAt);
					await this.urlCheckRepo.update(urlCheck);
					return;
				}

				lastError = error instanceof Error ? error.message : String(error);
			}
		}

		urlCheck.status = UrlCheckStatus.ERROR;
		urlCheck.errorMessage = lastError;
		urlCheck.retryCount = MAX_RETRIES;
		urlCheck.completedAt = new Date();
		urlCheck.duration = this.calcDuration(urlCheck.startedAt, urlCheck.completedAt);
		await this.urlCheckRepo.update(urlCheck);

		this.logger.warn(`URL ${urlCheck.url} failed after ${MAX_RETRIES + 1} attempts: ${lastError}`);
	}

	private calcDuration(startedAt: Date | null, completedAt: Date | null): number | null {
		if (!startedAt || !completedAt) return null;
		return completedAt.getTime() - startedAt.getTime();
	}

	private isAbortError(error: unknown): boolean {
		return (
			(error instanceof DOMException && error.name === 'AbortError') ||
			(error instanceof Error && error.name === 'AbortError')
		);
	}

	private sleep(ms: number, signal: AbortSignal): Promise<void> {
		return new Promise((resolve, reject) => {
			if (signal.aborted) {
				reject(new Error('Aborted'));
				return;
			}
			const timer = setTimeout(resolve, ms);
			const onAbort = () => {
				clearTimeout(timer);
				reject(new Error('Aborted'));
			};
			signal.addEventListener('abort', onAbort, { once: true });
		});
	}
}
