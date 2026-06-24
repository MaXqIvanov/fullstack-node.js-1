import { JobStatus } from '../../domain/enums/job-status.enum';
import { Job } from '../entities/job.entity';

export const JOB_REPOSITORY = Symbol('JOB_REPOSITORY');

export interface IJobRepository {
	save(job: Job): Promise<Job>;
	findById(id: string): Promise<Job | null>;
	findAll(): Promise<Job[]>;
	findByStatuses(statuses: JobStatus[]): Promise<Job[]>;
	update(job: Job): Promise<void>;
}
