import { Inject, Injectable } from '@nestjs/common';
import { JOB_REPOSITORY, IJobRepository } from '../../domain/repositories/job.repository.interface';
import { JobSummaryDto } from '../dtos/job-response.dto';
import { JobStatus } from '../../domain/enums/job-status.enum';

@Injectable()
export class GetJobsUseCase {
	constructor(
		@Inject(JOB_REPOSITORY)
		private readonly jobRepo: IJobRepository
	) {}

	async execute(statuses?: JobStatus[]): Promise<JobSummaryDto[]> {
		const jobs =
			statuses && statuses.length > 0 ? await this.jobRepo.findByStatuses(statuses) : await this.jobRepo.findAll();

		return jobs.map((job) => ({
			id: job.id,
			status: job.status,
			createdAt: job.createdAt,
			totalUrls: job.totalUrls,
			successCount: job.successCount,
			errorCount: job.errorCount,
			processedCount: job.processedCount
		}));
	}
}
