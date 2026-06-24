import { IsArray, IsString, IsUrl, ArrayMinSize, Validate } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class ValidUrlsConstraint {
	validate(urls: string[]): boolean {
		if (!Array.isArray(urls)) return false;
		try {
			urls.forEach((u) => new URL(u));
			return true;
		} catch {
			return false;
		}
	}

	defaultMessage(): string {
		return 'Each item must be a valid URL';
	}
}

export class CreateJobDto {
	@ApiProperty({
		description: 'Список URL для проверки',
		type: [String],
		example: ['https://example.com', 'https://google.com'],
		minItems: 1
	})
	@IsArray()
	@ArrayMinSize(1, { message: 'At least one URL is required' })
	@IsString({ each: true })
	@Transform(({ value }) => (Array.isArray(value) ? value.map((v: string) => v.trim()).filter(Boolean) : value))
	@Validate(ValidUrlsConstraint)
	urls!: string[];
}
