import { DataSource } from 'typeorm';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { JobOrmEntity } from './src/infrastructure/persistence/orm-entities/job.orm-entity';
import { UrlCheckOrmEntity } from './src/infrastructure/persistence/orm-entities/url-check.orm-entity';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

export default new DataSource({
	type: 'postgres',
	host: process.env.DATABASE_HOST || 'localhost',
	port: parseInt(process.env.DATABASE_PORT || '5434', 10),
	username: process.env.DATABASE_USER || 'postgres',
	password: process.env.DATABASE_PASSWORD || 'postgres',
	database: process.env.DATABASE_NAME || 'url_checker',

	entities: [JobOrmEntity, UrlCheckOrmEntity],
	migrations: ['src/migrations/*.ts'],

	synchronize: false,
	logging: true
});
