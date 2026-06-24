import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { UrlCheckOrmEntity } from './url-check.orm-entity';

@Entity('jobs')
export class JobOrmEntity {
	@PrimaryColumn('uuid')
	id!: string;

	@Column({ type: 'varchar', length: 20 })
	status!: string;

	@CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
	createdAt!: Date;

	@UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
	updatedAt!: Date;

	@OneToMany(() => UrlCheckOrmEntity, (uc) => uc.job, {
		cascade: true,
		eager: false
	})
	urlChecks!: UrlCheckOrmEntity[];
}
