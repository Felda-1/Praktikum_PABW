import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTimestampDefaults1766100000001 implements MigrationInterface {
  name = 'AddTimestampDefaults1766100000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const table of ['users', 'books', 'loans', 'personal_access_tokens']) {
      await queryRunner.query(`
        ALTER TABLE \`${table}\`
          MODIFY \`created_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
          MODIFY \`updated_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      `);
      await queryRunner.query(`
        UPDATE \`${table}\`
        SET \`created_at\` = COALESCE(\`created_at\`, CURRENT_TIMESTAMP),
            \`updated_at\` = COALESCE(\`updated_at\`, CURRENT_TIMESTAMP)
        WHERE \`created_at\` IS NULL OR \`updated_at\` IS NULL
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const table of ['users', 'books', 'loans', 'personal_access_tokens']) {
      await queryRunner.query(`
        ALTER TABLE \`${table}\`
          MODIFY \`created_at\` timestamp NULL DEFAULT NULL,
          MODIFY \`updated_at\` timestamp NULL DEFAULT NULL
      `);
    }
  }
}
