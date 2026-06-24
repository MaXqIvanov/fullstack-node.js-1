import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { DomainExceptionFilter } from './presentation/filters/domain-exception.filter';

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
	const configService = app.get(ConfigService);

	app.enableCors({
		origin: configService.get<string>('CORS_ORIGIN', 'http://localhost:8020').split(','),
		methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
		credentials: true
	});

	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			forbidNonWhitelisted: true,
			transform: true
		})
	);

	app.useGlobalFilters(new DomainExceptionFilter());

	const swaggerConfig = new DocumentBuilder()
		.setTitle('URL Checker API')
		.setDescription('API для асинхронной проверки списка URL')
		.setVersion('1.0')
		.addTag('jobs', 'Операции с заданиями проверки URL')
		.addBearerAuth(
			{
				type: 'http',
				scheme: 'bearer',
				bearerFormat: 'JWT',
				description: 'Введите JWT токен'
			},
			'access-token'
		)
		.build();

	const document = SwaggerModule.createDocument(app, swaggerConfig);
	SwaggerModule.setup('api/docs', app, document, {
		swaggerOptions: {
			persistAuthorization: true,
			tagsSorter: 'alpha',
			operationsSorter: 'alpha'
		},
		customSiteTitle: 'URL Checker API Documentation'
	});

	const port = configService.get<number>('PORT', 3020);
	await app.listen(port);

	console.log(`Application is running on: http://localhost:${port}`);
	console.log(
		`Database: ${configService.get<string>('DATABASE_NAME')} on port ${configService.get<number>('DATABASE_PORT')}`
	);
}

bootstrap();
