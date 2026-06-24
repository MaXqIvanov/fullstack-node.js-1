export class DomainException extends Error {
	constructor(
		message: string,
		public readonly code: string
	) {
		super(message);
		this.name = 'DomainException';
	}
}

export class JobNotFoundException extends DomainException {
	constructor(jobId: string) {
		super(`Job with id "${jobId}" not found`, 'JOB_NOT_FOUND');
		this.name = 'JobNotFoundException';
	}
}

export class JobAlreadyTerminalException extends DomainException {
	constructor(jobId: string) {
		super(`Job "${jobId}" is already in terminal state`, 'JOB_ALREADY_TERMINAL');
		this.name = 'JobAlreadyTerminalException';
	}
}

export class InvalidUrlsException extends DomainException {
	constructor() {
		super('URLs array must contain at least one valid URL', 'INVALID_URLS');
		this.name = 'InvalidUrlsException';
	}
}
