import { UrlCheck } from '../entities/url-check.entity';

export const URL_CHECK_REPOSITORY = Symbol('URL_CHECK_REPOSITORY');

export interface IUrlCheckRepository {
	saveMany(checks: UrlCheck[]): Promise<UrlCheck[]>;
	findByJobId(jobId: string): Promise<UrlCheck[]>;
	update(check: UrlCheck): Promise<void>;
	updateMany(checks: UrlCheck[]): Promise<void>;
}
