import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Infrastructure
import { JobOrmEntity } from './infrastructure/persistence/orm-entities/job.orm-entity';
import { UrlCheckOrmEntity } from './infrastructure/persistence/orm-entities/url-check.orm-entity';

// Infrastructure
import { JobRepositoryImpl } from './infrastructure/persistence/repositories/job.repository.impl';
import { UrlCheckRepositoryImpl } from './infrastructure/persistence/repositories/url-check.repository.impl';

// Infrastructure
import { HttpUrlCheckerService } from './infrastructure/services/http-url-checker.service';

// Domain — Tokens
import { JOB_REPOSITORY } from './domain/repositories/job.repository.interface';
import { URL_CHECK_REPOSITORY } from './domain/repositories/url-check.repository.interface';
import { URL_CHECKER } from './domain/services/url-checker.interface';

// Application
import { JobProcessorService } from './application/services/job-processor.service';
import { CreateJobUseCase } from './application/use-cases/create-job.use-case';
import { GetJobsUseCase } from './application/use-cases/get-jobs.use-case';
import { GetJobDetailsUseCase } from './application/use-cases/get-job-details.use-case';
import { CancelJobUseCase } from './application/use-cases/cancel-job.use-case';

// Presentation
import { JobsController } from './presentation/controllers/jobs.controller';

@Module({
	imports: [TypeOrmModule.forFeature([JobOrmEntity, UrlCheckOrmEntity])],
	controllers: [JobsController],
	providers: [
		{
			provide: JOB_REPOSITORY,
			useClass: JobRepositoryImpl
		},
		{
			provide: URL_CHECK_REPOSITORY,
			useClass: UrlCheckRepositoryImpl
		},
		{
			provide: URL_CHECKER,
			useClass: HttpUrlCheckerService
		},

		JobProcessorService,
		CreateJobUseCase,
		GetJobsUseCase,
		GetJobDetailsUseCase,
		CancelJobUseCase
	]
})
export class JobsModule {}
