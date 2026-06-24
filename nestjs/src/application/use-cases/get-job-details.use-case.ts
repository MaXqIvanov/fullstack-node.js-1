import { Inject, Injectable } from '@nestjs/common';
import { JOB_REPOSITORY, IJobRepository } from '../../domain/repositories/job.repository.interface';
import { URL_CHECK_REPOSITORY, IUrlCheckRepository } from '../../domain/repositories/url-check.repository.interface';
import { JobNotFoundException } from '../../domain/exceptions/domain.exception';
import { JobDetailDto } from '../dtos/job-response.dto';

@Injectable()
export class GetJobDetailsUseCase {
	constructor(
		@Inject(JOB_REPOSITORY)
		private readonly jobRepo: IJobRepository,
		@Inject(URL_CHECK_REPOSITORY)
		private readonly urlCheckRepo: IUrlCheckRepository
	) {}

	async execute(jobId: string): Promise<JobDetailDto> {
		const job = await this.jobRepo.findById(jobId);
		if (!job) throw new JobNotFoundException(jobId);

		const urlChecks = await this.urlCheckRepo.findByJobId(jobId);

		return {
			id: job.id,
			status: job.status,
			createdAt: job.createdAt,
			totalUrls: urlChecks.length,
			successCount: urlChecks.filter((u) => u.status === 'success').length,
			errorCount: urlChecks.filter((u) => u.status === 'error').length,
			processedCount: urlChecks.filter((u) => ['success', 'error', 'cancelled'].includes(u.status)).length,
			urls: urlChecks.map((uc) => ({
				id: uc.id,
				url: uc.url,
				status: uc.status,
				httpStatus: uc.httpStatus,
				errorMessage: uc.errorMessage,
				startedAt: uc.startedAt,
				completedAt: uc.completedAt,
				duration: uc.duration,
				retryCount: uc.retryCount
			}))
		};
	}
}
