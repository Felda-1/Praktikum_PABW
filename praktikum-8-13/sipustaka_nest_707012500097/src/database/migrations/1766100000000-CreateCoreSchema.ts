import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCoreSchema1766100000000 implements MigrationInterface {
  name = 'CreateCoreSchema1766100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`users\` (
        \`id\` int unsigned NOT NULL AUTO_INCREMENT,
        \`name\` varchar(255) NOT NULL,
        \`email\` varchar(255) NOT NULL,
        \`email_verified_at\` timestamp NULL DEFAULT NULL,
        \`password\` varchar(255) NOT NULL,
        \`remember_token\` varchar(100) NULL DEFAULT NULL,
        \`created_at\` timestamp NULL DEFAULT NULL,
        \`updated_at\` timestamp NULL DEFAULT NULL,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`users_email_unique\` (\`email\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`books\` (
        \`id\` int unsigned NOT NULL AUTO_INCREMENT,
        \`judul\` varchar(255) NOT NULL,
        \`penulis\` varchar(255) NOT NULL,
        \`penerbit\` varchar(255) NOT NULL,
        \`tahun_terbit\` smallint unsigned NOT NULL,
        \`stok\` int unsigned NOT NULL DEFAULT 0,
        \`cover\` varchar(255) NULL DEFAULT NULL,
        \`created_at\` timestamp NULL DEFAULT NULL,
        \`updated_at\` timestamp NULL DEFAULT NULL,
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`loans\` (
        \`id\` int unsigned NOT NULL AUTO_INCREMENT,
        \`book_id\` int unsigned NOT NULL,
        \`user_id\` int unsigned NOT NULL,
        \`tanggal_pinjam\` date NOT NULL,
        \`tanggal_kembali\` date NULL DEFAULT NULL,
        \`status\` enum('Dipinjam','Dikembalikan') NOT NULL DEFAULT 'Dipinjam',
        \`created_at\` timestamp NULL DEFAULT NULL,
        \`updated_at\` timestamp NULL DEFAULT NULL,
        PRIMARY KEY (\`id\`),
        KEY \`IDX_loans_book_id\` (\`book_id\`),
        KEY \`IDX_loans_user_id\` (\`user_id\`),
        CONSTRAINT \`FK_loans_book_id\` FOREIGN KEY (\`book_id\`) REFERENCES \`books\` (\`id\`) ON DELETE CASCADE,
        CONSTRAINT \`FK_loans_user_id\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`personal_access_tokens\` (
        \`id\` int unsigned NOT NULL AUTO_INCREMENT,
        \`tokenable_type\` varchar(255) NOT NULL,
        \`tokenable_id\` int unsigned NOT NULL,
        \`name\` text NOT NULL,
        \`token\` varchar(64) NOT NULL,
        \`abilities\` text NULL DEFAULT NULL,
        \`last_used_at\` timestamp NULL DEFAULT NULL,
        \`expires_at\` timestamp NULL DEFAULT NULL,
        \`created_at\` timestamp NULL DEFAULT NULL,
        \`updated_at\` timestamp NULL DEFAULT NULL,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`personal_access_tokens_token_unique\` (\`token\`),
        KEY \`IDX_personal_access_tokens_tokenable\` (\`tokenable_type\`, \`tokenable_id\`),
        KEY \`IDX_personal_access_tokens_expires_at\` (\`expires_at\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS `personal_access_tokens`');
    await queryRunner.query('DROP TABLE IF EXISTS `loans`');
    await queryRunner.query('DROP TABLE IF EXISTS `books`');
    await queryRunner.query('DROP TABLE IF EXISTS `users`');
  }
}
