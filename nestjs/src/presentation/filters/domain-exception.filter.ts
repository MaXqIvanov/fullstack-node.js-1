import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import {
	DomainException,
	JobNotFoundException,
	JobAlreadyTerminalException,
	InvalidUrlsException
} from '../../domain/exceptions/domain.exception';

@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
	catch(exception: DomainException, host: ArgumentsHost): void {
		const ctx = host.switchToHttp();
		const response = ctx.getResponse<Response>();

		let status: HttpStatus;

		switch (true) {
			case exception instanceof JobNotFoundException:
				status = HttpStatus.NOT_FOUND;
				break;
			case exception instanceof JobAlreadyTerminalException:
				status = HttpStatus.CONFLICT;
				break;
			case exception instanceof InvalidUrlsException:
				status = HttpStatus.BAD_REQUEST;
				break;
			default:
				status = HttpStatus.INTERNAL_SERVER_ERROR;
		}

		response.status(status).json({
			statusCode: status,
			error: exception.code,
			message: exception.message,
			timestamp: new Date().toISOString()
		});
	}
}
