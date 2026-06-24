import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1782313860156 implements MigrationInterface {
    name = 'InitialSchema1782313860156'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "url_checks" ("id" uuid NOT NULL, "job_id" uuid NOT NULL, "url" text NOT NULL, "status" character varying(20) NOT NULL, "http_status" integer, "error_message" text, "started_at" TIMESTAMP WITH TIME ZONE, "completed_at" TIMESTAMP WITH TIME ZONE, "duration" integer, "retry_count" integer NOT NULL DEFAULT '0', "order" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_5c572fdbff1ed3ecba8a4c39a34" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_c7712be6a57b53b360c0bb6301" ON "url_checks"  ("job_id") `);
        await queryRunner.query(`CREATE TABLE "jobs" ("id" uuid NOT NULL, "status" character varying(20) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_cf0a6c42b72fcc7f7c237def345" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "url_checks" ADD CONSTRAINT "FK_c7712be6a57b53b360c0bb63018" FOREIGN KEY ("job_id") REFERENCES "jobs"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "url_checks" DROP CONSTRAINT "FK_c7712be6a57b53b360c0bb63018"`);
        await queryRunner.query(`DROP TABLE "jobs"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_c7712be6a57b53b360c0bb6301"`);
        await queryRunner.query(`DROP TABLE "url_checks"`);
    }

}
