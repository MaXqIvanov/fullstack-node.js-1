import { UrlCheck } from '../../../domain/entities/url-check.entity';
import { UrlCheckStatus } from '../../../domain/enums/url-check-status.enum';
import { UrlCheckOrmEntity } from '../orm-entities/url-check.orm-entity';

export class UrlCheckMapper {
	static toDomain(orm: UrlCheckOrmEntity): UrlCheck {
		return new UrlCheck(
			orm.id,
			orm.jobId,
			orm.url,
			orm.status as UrlCheckStatus,
			orm.httpStatus,
			orm.errorMessage,
			orm.startedAt,
			orm.completedAt,
			orm.duration,
			orm.order,
			orm.retryCount
		);
	}

	static toOrm(domain: UrlCheck): UrlCheckOrmEntity {
		const orm = new UrlCheckOrmEntity();
		orm.id = domain.id;
		orm.jobId = domain.jobId;
		orm.url = domain.url;
		orm.status = domain.status;
		orm.httpStatus = domain.httpStatus;
		orm.errorMessage = domain.errorMessage;
		orm.startedAt = domain.startedAt;
		orm.completedAt = domain.completedAt;
		orm.duration = domain.duration;
		orm.retryCount = domain.retryCount;
		orm.order = domain.order;
		return orm;
	}
}
