import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IUrlCheckRepository } from '../../../domain/repositories/url-check.repository.interface';
import { UrlCheck } from '../../../domain/entities/url-check.entity';
import { UrlCheckOrmEntity } from '../orm-entities/url-check.orm-entity';
import { UrlCheckMapper } from '../mappers/url-check.mapper';

@Injectable()
export class UrlCheckRepositoryImpl implements IUrlCheckRepository {
	constructor(
		@InjectRepository(UrlCheckOrmEntity)
		private readonly repo: Repository<UrlCheckOrmEntity>
	) {}

	async saveMany(checks: UrlCheck[]): Promise<UrlCheck[]> {
		const orms = checks.map(UrlCheckMapper.toOrm);
		const saved = await this.repo.save(orms);
		return saved.map(UrlCheckMapper.toDomain);
	}

	async findByJobId(jobId: string): Promise<UrlCheck[]> {
		const orms = await this.repo.find({ where: { jobId }, order: { order: 'ASC' } });
		return orms.map(UrlCheckMapper.toDomain);
	}

	async update(check: UrlCheck): Promise<void> {
		await this.repo.update(check.id, {
			status: check.status,
			httpStatus: check.httpStatus,
			errorMessage: check.errorMessage,
			startedAt: check.startedAt,
			completedAt: check.completedAt,
			duration: check.duration,
			retryCount: check.retryCount
		});
	}

	async updateMany(checks: UrlCheck[]): Promise<void> {
		if (checks.length === 0) return;

		await this.repo.manager.transaction(async (manager) => {
			for (const check of checks) {
				await manager.update(
					UrlCheckOrmEntity,
					{ id: check.id },
					{
						status: check.status,
						httpStatus: check.httpStatus,
						errorMessage: check.errorMessage,
						startedAt: check.startedAt,
						completedAt: check.completedAt,
						duration: check.duration,
						retryCount: check.retryCount
					}
				);
			}
		});
	}
}
