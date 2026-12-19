import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ALL_ENTITIES } from '../database/entities';

export function buildTypeOrmOptions(
  configService: ConfigService,
): TypeOrmModuleOptions {
  return {
    type: 'mysql',
    host: configService.get<string>('DB_HOST', '127.0.0.1'),
    port: Number(configService.get<string>('DB_PORT', '3306')),
    username: configService.get<string>('DB_USERNAME', 'root'),
    password: configService.get<string>('DB_PASSWORD', ''),
    database: configService.get<string>('DB_DATABASE', 'finbisku'),
    entities: ALL_ENTITIES,
    synchronize: false,
    migrationsRun: false,
    migrationsTableName: 'typeorm_migrations',
    timezone: 'Z',
    charset: 'utf8mb4',
    logging:
      configService.get<string>('DB_LOGGING', 'false') === 'true'
        ? ['error', 'warn']
        : false,
  };
}
