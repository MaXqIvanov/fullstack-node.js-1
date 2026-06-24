import { Inject, Injectable } from '@nestjs/common';
import { JOB_REPOSITORY, IJobRepository } from '../../domain/repositories/job.repository.interface';
import { URL_CHECK_REPOSITORY, IUrlCheckRepository } from '../../domain/repositories/url-check.repository.interface';
import { JobNotFoundException, JobAlreadyTerminalException } from '../../domain/exceptions/domain.exception';
import { JobStatus, isTerminalJobStatus } from '../../domain/enums/job-status.enum';
import { UrlCheckStatus } from '../../domain/enums/url-check-status.enum';
import { JobProcessorService } from '../services/job-processor.service';

@Injectable()
export class CancelJobUseCase {
	constructor(
		@Inject(JOB_REPOSITORY)
		private readonly jobRepo: IJobRepository,
		@Inject(URL_CHECK_REPOSITORY)
		private readonly urlCheckRepo: IUrlCheckRepository,
		private readonly processor: JobProcessorService
	) {}

	async execute(jobId: string): Promise<void> {
		const job = await this.jobRepo.findById(jobId);
		if (!job) throw new JobNotFoundException(jobId);
		if (isTerminalJobStatus(job.status)) throw new JobAlreadyTerminalException(jobId);

		this.processor.cancelJob(jobId);

		const urlChecks = await this.urlCheckRepo.findByJobId(jobId);
		const pendingChecks = urlChecks.filter(
			(uc) => uc.status === UrlCheckStatus.PENDING || uc.status === UrlCheckStatus.IN_PROGRESS
		);

		for (const uc of pendingChecks) {
			uc.status = UrlCheckStatus.CANCELLED;
			uc.completedAt = new Date();
		}

		if (pendingChecks.length > 0) {
			await this.urlCheckRepo.updateMany(pendingChecks);
		}

		job.status = JobStatus.CANCELLED;
		job.updatedAt = new Date();
		await this.jobRepo.update(job);
	}
}
