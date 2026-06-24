import { IsArray, IsEnum, IsOptional } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { JobStatus } from '../../domain/enums/job-status.enum';

export class GetJobsQueryDto {
	@ApiPropertyOptional({
		description: 'Фильтр по статусам (можно передать несколько через запятую)',
		enum: JobStatus,
		isArray: true,
		example: ['pending', 'in_progress']
	})
	@IsOptional()
	@Transform(({ value }) => {
		if (!value) return undefined;
		return Array.isArray(value) ? value : [value];
	})
	@IsArray()
	@IsEnum(JobStatus, { each: true })
	@Type(() => String)
	status?: JobStatus[];
}
