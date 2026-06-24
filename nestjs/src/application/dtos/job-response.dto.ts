import { ApiProperty } from '@nestjs/swagger';

export class JobSummaryDto {
	@ApiProperty({ description: 'ID задания', format: 'uuid' })
	id!: string;

	@ApiProperty({ description: 'Статус задания', enum: ['pending', 'in_progress', 'completed', 'cancelled', 'failed'] })
	status!: string;

	@ApiProperty({ description: 'Дата создания', format: 'date-time' })
	createdAt!: Date;

	@ApiProperty({ description: 'Общее количество URL' })
	totalUrls!: number;

	@ApiProperty({ description: 'Количество успешных проверок' })
	successCount!: number;

	@ApiProperty({ description: 'Количество проверок с ошибкой' })
	errorCount!: number;

	@ApiProperty({ description: 'Количество обработанных URL' })
	processedCount!: number;
}

export class UrlCheckDetailDto {
	@ApiProperty({ description: 'ID проверки', format: 'uuid' })
	id!: string;

	@ApiProperty({ description: 'URL для проверки' })
	url!: string;

	@ApiProperty({ description: 'Статус проверки', enum: ['pending', 'in_progress', 'success', 'error', 'cancelled'] })
	status!: string;

	@ApiProperty({ description: 'HTTP статус ответа', nullable: true })
	httpStatus!: number | null;

	@ApiProperty({ description: 'Сообщение об ошибке', nullable: true })
	errorMessage!: string | null;

	@ApiProperty({ description: 'Время начала обработки', nullable: true, format: 'date-time' })
	startedAt!: Date | null;

	@ApiProperty({ description: 'Время окончания обработки', nullable: true, format: 'date-time' })
	completedAt!: Date | null;

	@ApiProperty({ description: 'Длительность обработки в мс', nullable: true })
	duration!: number | null;

	@ApiProperty({ description: 'Количество попыток (ретраев)', example: 0 })
	retryCount!: number;
}

export class JobDetailDto extends JobSummaryDto {
	@ApiProperty({ description: 'Список проверок URL', type: [UrlCheckDetailDto] })
	urls!: UrlCheckDetailDto[];
}
