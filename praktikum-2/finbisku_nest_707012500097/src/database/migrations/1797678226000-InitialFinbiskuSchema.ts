import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Baseline schema yang kompatibel dengan database Laravel FINBISKU.
 *
 * Semua CREATE TABLE memakai IF NOT EXISTS supaya migration aman dijalankan
 * terhadap database lama yang sudah berisi data. Migration Laravel lama tetap
 * berada di tabel `migrations`; TypeORM memakai `typeorm_migrations`.
 */
export class InitialFinbiskuSchema1797678226000 implements MigrationInterface {
  name = 'InitialFinbiskuSchema1797678226000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const statements: string[] = [
      `CREATE TABLE IF NOT EXISTS \`users\` (
        \`id\` bigint unsigned NOT NULL AUTO_INCREMENT,
        \`name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`email\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`role\` enum('admin','user') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user',
        \`email_verified_at\` timestamp NULL DEFAULT NULL,
        \`password\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`remember_token\` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
        \`created_at\` timestamp NULL DEFAULT NULL,
        \`updated_at\` timestamp NULL DEFAULT NULL,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`users_email_unique\` (\`email\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS \`password_reset_tokens\` (
        \`email\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`token\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`created_at\` timestamp NULL DEFAULT NULL,
        PRIMARY KEY (\`email\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS \`sessions\` (
        \`id\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`user_id\` bigint unsigned DEFAULT NULL,
        \`ip_address\` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
        \`user_agent\` text COLLATE utf8mb4_unicode_ci,
        \`payload\` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
        \`last_activity\` int NOT NULL,
        PRIMARY KEY (\`id\`),
        KEY \`sessions_user_id_index\` (\`user_id\`),
        KEY \`sessions_last_activity_index\` (\`last_activity\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS \`cache\` (
        \`key\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`value\` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
        \`expiration\` bigint NOT NULL,
        PRIMARY KEY (\`key\`),
        KEY \`cache_expiration_index\` (\`expiration\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS \`cache_locks\` (
        \`key\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`owner\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`expiration\` bigint NOT NULL,
        PRIMARY KEY (\`key\`),
        KEY \`cache_locks_expiration_index\` (\`expiration\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS \`jobs\` (
        \`id\` bigint unsigned NOT NULL AUTO_INCREMENT,
        \`queue\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`payload\` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
        \`attempts\` smallint unsigned NOT NULL,
        \`reserved_at\` int unsigned DEFAULT NULL,
        \`available_at\` int unsigned NOT NULL,
        \`created_at\` int unsigned NOT NULL,
        PRIMARY KEY (\`id\`),
        KEY \`jobs_queue_index\` (\`queue\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS \`job_batches\` (
        \`id\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`total_jobs\` int NOT NULL,
        \`pending_jobs\` int NOT NULL,
        \`failed_jobs\` int NOT NULL,
        \`failed_job_ids\` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
        \`options\` mediumtext COLLATE utf8mb4_unicode_ci,
        \`cancelled_at\` int DEFAULT NULL,
        \`created_at\` int NOT NULL,
        \`finished_at\` int DEFAULT NULL,
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS \`failed_jobs\` (
        \`id\` bigint unsigned NOT NULL AUTO_INCREMENT,
        \`uuid\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`connection\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`queue\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`payload\` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
        \`exception\` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
        \`failed_at\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`failed_jobs_uuid_unique\` (\`uuid\`),
        KEY \`failed_jobs_connection_queue_failed_at_index\` (\`connection\`,\`queue\`,\`failed_at\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS \`businesses\` (
        \`id\` bigint unsigned NOT NULL AUTO_INCREMENT,
        \`user_id\` bigint unsigned DEFAULT NULL,
        \`nama\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`jenis\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`kota\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`alamat\` text COLLATE utf8mb4_unicode_ci,
        \`no_telepon\` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
        \`email\` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
        \`deskripsi\` text COLLATE utf8mb4_unicode_ci,
        \`foto\` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
        \`created_at\` timestamp NULL DEFAULT NULL,
        \`updated_at\` timestamp NULL DEFAULT NULL,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`businesses_email_unique\` (\`email\`),
        KEY \`businesses_user_id_foreign\` (\`user_id\`),
        CONSTRAINT \`businesses_user_id_foreign\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS \`transactions\` (
        \`id\` bigint unsigned NOT NULL AUTO_INCREMENT,
        \`business_id\` bigint unsigned NOT NULL,
        \`jenis\` enum('pemasukan','pengeluaran') COLLATE utf8mb4_unicode_ci NOT NULL,
        \`kategori\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`jumlah\` bigint unsigned NOT NULL,
        \`tanggal\` date NOT NULL,
        \`keterangan\` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
        \`bukti\` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
        \`created_at\` timestamp NULL DEFAULT NULL,
        \`updated_at\` timestamp NULL DEFAULT NULL,
        PRIMARY KEY (\`id\`),
        KEY \`transactions_business_id_foreign\` (\`business_id\`),
        KEY \`transactions_tanggal_index\` (\`tanggal\`),
        CONSTRAINT \`transactions_business_id_foreign\` FOREIGN KEY (\`business_id\`) REFERENCES \`businesses\` (\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS \`personal_access_tokens\` (
        \`id\` bigint unsigned NOT NULL AUTO_INCREMENT,
        \`tokenable_type\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`tokenable_id\` bigint unsigned NOT NULL,
        \`name\` text COLLATE utf8mb4_unicode_ci NOT NULL,
        \`token\` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
        \`abilities\` text COLLATE utf8mb4_unicode_ci,
        \`last_used_at\` timestamp NULL DEFAULT NULL,
        \`expires_at\` timestamp NULL DEFAULT NULL,
        \`created_at\` timestamp NULL DEFAULT NULL,
        \`updated_at\` timestamp NULL DEFAULT NULL,
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`personal_access_tokens_token_unique\` (\`token\`),
        KEY \`personal_access_tokens_tokenable_type_tokenable_id_index\` (\`tokenable_type\`,\`tokenable_id\`),
        KEY \`personal_access_tokens_expires_at_index\` (\`expires_at\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    ];

    for (const statement of statements) {
      await queryRunner.query(statement);
    }
  }

  public down(): Promise<void> {
    throw new Error(
      'Rollback InitialFinbiskuSchema dinonaktifkan untuk melindungi data FINBISKU yang sudah ada.',
    );
  }
}
