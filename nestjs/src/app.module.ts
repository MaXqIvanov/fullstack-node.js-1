import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { JobsModule } from './jobs.module';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			envFilePath: '.env'
		}),

		TypeOrmModule.forRootAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: (config: ConfigService) => ({
				type: 'postgres',
				host: config.get<string>('DATABASE_HOST', 'localhost'),
				port: config.get<number>('DATABASE_PORT', 5434),
				username: config.get<string>('DATABASE_USER', 'postgres'),
				password: config.get<string>('DATABASE_PASSWORD', 'postgres'),
				database: config.get<string>('DATABASE_NAME', 'url_checker'),

				autoLoadEntities: true,

				migrations: ['dist/migrations/*.js'],
				migrationsRun: config.get<string>('NODE_ENV') === 'production',

				synchronize: config.get<string>('NODE_ENV') !== 'production',
				logging: config.get<string>('NODE_ENV') === 'development'
			})
		}),
		JobsModule
	]
})
export class AppModule {}
