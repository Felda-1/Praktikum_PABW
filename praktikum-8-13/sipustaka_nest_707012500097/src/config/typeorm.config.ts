import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { PersonalAccessToken } from '../modules/auth/entities/personal-access-token.entity.js';
import { Book } from '../modules/books/entities/book.entity.js';
import { Loan } from '../modules/loans/entities/loan.entity.js';
import { User } from '../modules/users/entities/user.entity.js';

export function buildTypeOrmOptions(config: ConfigService): TypeOrmModuleOptions {
  const synchronize = (config.get<string>('DB_SYNCHRONIZE') ?? 'false').toLowerCase() === 'true';

  return {
    type: 'mysql',
    host: config.get<string>('DB_HOST') ?? '127.0.0.1',
    port: Number(config.get<string>('DB_PORT') ?? 3306),
    username: config.get<string>('DB_USERNAME') ?? 'root',
    password: config.get<string>('DB_PASSWORD') ?? '',
    database: config.get<string>('DB_DATABASE') ?? 'sipustaka_nest',
    entities: [User, Book, Loan, PersonalAccessToken],
    synchronize,
    charset: 'utf8mb4',
    timezone: 'local',
  };
}
