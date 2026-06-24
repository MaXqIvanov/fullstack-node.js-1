import { Controller, Post, Get, Delete, Param, Body, HttpCode, HttpStatus, ParseUUIDPipe, Query } from '@nestjs/common';
import { CreateJobDto } from '../../application/dtos/create-job.dto';
import { CreateJobUseCase } from '../../application/use-cases/create-job.use-case';
import { GetJobsUseCase } from '../../application/use-cases/get-jobs.use-case';
import { GetJobDetailsUseCase } from '../../application/use-cases/get-job-details.use-case';
import { CancelJobUseCase } from '../../application/use-cases/cancel-job.use-case';
import { ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JobDetailDto, JobSummaryDto } from '../../application/dtos/job-response.dto';
import { GetJobsQueryDto } from '../../application/dtos/get-jobs-query.dto';

@ApiTags('jobs')
@Controller('api/jobs')
export class JobsController {
	constructor(
		private readonly createJob: CreateJobUseCase,
		private readonly getJobs: GetJobsUseCase,
		private readonly getJobDetails: GetJobDetailsUseCase,
		private readonly cancelJob: CancelJobUseCase
	) {}

	@Post()
	@HttpCode(HttpStatus.CREATED)
	@ApiOperation({ summary: 'Создать задание на проверку URL' })
	@ApiBody({ type: CreateJobDto })
	@ApiResponse({
		status: 201,
		description: 'Задание успешно создано',
		type: JobSummaryDto
	})
	@ApiResponse({ status: 400, description: 'Невалидные URL' })
	async create(@Body() dto: CreateJobDto) {
		const job = await this.createJob.execute(dto.urls);
		return job;
	}

	@Get()
	@ApiOperation({ summary: 'Получить список заданий с фильтрацией по статусу' })
	@ApiQuery({
		name: 'status',
		required: false,
		enum: ['pending', 'in_progress', 'completed', 'cancelled', 'failed'],
		isArray: true,
		description: 'Фильтр по статусам. Пример: ?status=pending&status=in_progress'
	})
	@ApiResponse({ status: 200, type: [JobSummaryDto] })
	async findAll(@Query() query: GetJobsQueryDto): Promise<JobSummaryDto[]> {
		return this.getJobs.execute(query.status);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Получить детальную информацию о задании' })
	@ApiParam({ name: 'id', description: 'UUID задания', type: 'string', format: 'uuid' })
	@ApiResponse({
		status: 200,
		description: 'Детальная информация о задании',
		type: JobDetailDto
	})
	@ApiResponse({ status: 404, description: 'Задание не найдено' })
	async findOne(@Param('id', ParseUUIDPipe) id: string) {
		return this.getJobDetails.execute(id);
	}

	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	@ApiOperation({ summary: 'Отменить задание' })
	@ApiParam({ name: 'id', description: 'UUID задания', type: 'string', format: 'uuid' })
	@ApiResponse({ status: 204, description: 'Задание успешно отменено' })
	@ApiResponse({ status: 404, description: 'Задание не найдено' })
	@ApiResponse({ status: 409, description: 'Задание уже завершено' })
	async cancel(@Param('id', ParseUUIDPipe) id: string) {
		await this.cancelJob.execute(id);
	}
}
