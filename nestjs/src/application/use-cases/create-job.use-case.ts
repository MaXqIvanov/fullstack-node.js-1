import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { JOB_REPOSITORY, IJobRepository } from '../../domain/repositories/job.repository.interface';
import { URL_CHECK_REPOSITORY, IUrlCheckRepository } from '../../domain/repositories/url-check.repository.interface';
import { Job } from '../../domain/entities/job.entity';
import { UrlCheck } from '../../domain/entities/url-check.entity';
import { JobStatus } from '../../domain/enums/job-status.enum';
import { UrlCheckStatus } from '../../domain/enums/url-check-status.enum';
import { InvalidUrlsException } from '../../domain/exceptions/domain.exception';
import { JobProcessorService } from '../services/job-processor.service';
import { JobSummaryDto } from '../dtos/job-response.dto';

@Injectable()
export class CreateJobUseCase {
	constructor(
		@Inject(JOB_REPOSITORY)
		private readonly jobRepo: IJobRepository,
		@Inject(URL_CHECK_REPOSITORY)
		private readonly urlCheckRepo: IUrlCheckRepository,
		private readonly processor: JobProcessorService
	) {}

	async execute(urls: string[]): Promise<JobSummaryDto> {
		const uniqueUrls = [...new Set(urls)];

		if (uniqueUrls.length === 0) {
			throw new InvalidUrlsException();
		}

		const jobId = randomUUID();
		const now = new Date();

		const urlChecks = uniqueUrls.map((url) => new UrlCheck(randomUUID(), jobId, url, UrlCheckStatus.PENDING));

		const job = new Job(jobId, JobStatus.PENDING, now, now, urlChecks);

		await this.jobRepo.save(job);
		await this.urlCheckRepo.saveMany(urlChecks);

		this.processor.processJob(jobId).catch((err) => {
			console.error(`[CreateJobUseCase] Unhandled error processing job ${jobId}:`, err);
		});

		return this.toSummary(job);
	}

	private toSummary(job: Job): JobSummaryDto {
		return {
			id: job.id,
			status: job.status,
			createdAt: job.createdAt,
			totalUrls: job.totalUrls,
			successCount: job.successCount,
			errorCount: job.errorCount,
			processedCount: job.processedCount
		};
	}
}
