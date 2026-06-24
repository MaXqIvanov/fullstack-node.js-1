import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { IJobRepository } from '../../../domain/repositories/job.repository.interface';
import { Job } from '../../../domain/entities/job.entity';
import { UrlCheck } from '../../../domain/entities/url-check.entity';
import { JobOrmEntity } from '../orm-entities/job.orm-entity';
import { UrlCheckOrmEntity } from '../orm-entities/url-check.orm-entity';
import { JobMapper } from '../mappers/job.mapper';
import { UrlCheckMapper } from '../mappers/url-check.mapper';
import { JobStatus } from '../../../domain/enums/job-status.enum';

@Injectable()
export class JobRepositoryImpl implements IJobRepository {
	constructor(
		@InjectRepository(JobOrmEntity)
		private readonly repo: Repository<JobOrmEntity>,
		private readonly dataSource: DataSource
	) {}

	async save(job: Job): Promise<Job> {
		const orm = JobMapper.toOrm(job);
		const saved = await this.repo.save(orm);
		return JobMapper.toDomain(saved);
	}

	async saveWithUrlChecks(job: Job, checks: UrlCheck[]): Promise<Job> {
		return await this.dataSource.transaction(async (manager) => {
			const jobOrm = JobMapper.toOrm(job);
			const savedJob = await manager.save(JobOrmEntity, jobOrm);

			const checksOrm = checks.map((c) => {
				const orm = UrlCheckMapper.toOrm(c);
				orm.job = savedJob;
				return orm;
			});
			await manager.save(UrlCheckOrmEntity, checksOrm);

			const full = await manager
				.createQueryBuilder(JobOrmEntity, 'job')
				.leftJoinAndSelect('job.urlChecks', 'urlCheck')
				.where('job.id = :id', { id: savedJob.id })
				.orderBy('urlCheck.order', 'ASC')
				.getOne();

			if (!full) {
				throw new Error('Failed to reload job after transaction');
			}
			return JobMapper.toDomain(full);
		});
	}

	async findById(id: string): Promise<Job | null> {
		const orm = await this.repo.findOne({
			where: { id },
			relations: { urlChecks: true }
		});
		return orm ? JobMapper.toDomain(orm) : null;
	}

	async findAll(): Promise<Job[]> {
		const orms = await this.repo.find({
			relations: { urlChecks: true },
			order: { createdAt: 'DESC' }
		});
		return orms.map(JobMapper.toDomain);
	}

	async findByStatuses(statuses: JobStatus[]): Promise<Job[]> {
		if (statuses.length === 0) return [];

		const orms = await this.repo.find({
			where: { status: In(statuses) },
			relations: { urlChecks: true },
			order: { createdAt: 'DESC' }
		});
		return orms.map(JobMapper.toDomain);
	}

	async update(job: Job): Promise<void> {
		await this.repo.update(job.id, {
			status: job.status,
			updatedAt: job.updatedAt
		});
	}
}
