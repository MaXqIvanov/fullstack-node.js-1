import { Job } from '../../../domain/entities/job.entity';
import { JobStatus } from '../../../domain/enums/job-status.enum';
import { JobOrmEntity } from '../orm-entities/job.orm-entity';
import { UrlCheckMapper } from './url-check.mapper';

export class JobMapper {
	static toDomain(orm: JobOrmEntity): Job {
		return new Job(
			orm.id,
			orm.status as JobStatus,
			orm.createdAt,
			orm.updatedAt,
			(orm.urlChecks ?? []).map(UrlCheckMapper.toDomain)
		);
	}

	static toOrm(domain: Job): JobOrmEntity {
		const orm = new JobOrmEntity();
		orm.id = domain.id;
		orm.status = domain.status;
		orm.createdAt = domain.createdAt;
		orm.updatedAt = domain.updatedAt;
		return orm;
	}
}
