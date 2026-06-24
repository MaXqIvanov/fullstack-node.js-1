import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { JobOrmEntity } from './job.orm-entity';

@Entity('url_checks')
@Index(['jobId'])
export class UrlCheckOrmEntity {
	@PrimaryColumn('uuid')
	id!: string;

	@Column({ type: 'uuid', name: 'job_id' })
	jobId!: string;

	@Column({ type: 'text' })
	url!: string;

	@Column({ type: 'varchar', length: 20 })
	status!: string;

	@Column({ type: 'int', nullable: true, name: 'http_status' })
	httpStatus!: number | null;

	@Column({ type: 'text', nullable: true, name: 'error_message' })
	errorMessage!: string | null;

	@Column({ type: 'timestamptz', nullable: true, name: 'started_at' })
	startedAt!: Date | null;

	@Column({ type: 'timestamptz', nullable: true, name: 'completed_at' })
	completedAt!: Date | null;

	@Column({ type: 'int', nullable: true })
	duration!: number | null;

	@Column({ type: 'int', default: 0, name: 'retry_count' })
	retryCount!: number;

	@Column({ type: 'int', default: 0 })
	order!: number;

	@ManyToOne(() => JobOrmEntity, (job) => job.urlChecks, {
		onDelete: 'CASCADE',
		orphanedRowAction: 'delete'
	})
	@JoinColumn({ name: 'job_id' })
	job!: JobOrmEntity;
}
