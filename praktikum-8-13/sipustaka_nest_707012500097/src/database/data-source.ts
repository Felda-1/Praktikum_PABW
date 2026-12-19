import 'dotenv/config';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DataSource } from 'typeorm';
import { PersonalAccessToken } from '../modules/auth/entities/personal-access-token.entity.js';
import { Book } from '../modules/books/entities/book.entity.js';
import { Loan } from '../modules/loans/entities/loan.entity.js';
import { User } from '../modules/users/entities/user.entity.js';

const currentDir = dirname(fileURLToPath(import.meta.url));

export default new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3306),
  username: process.env.DB_USERNAME ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_DATABASE ?? 'sipustaka_nest',
  entities: [User, Book, Loan, PersonalAccessToken],
  migrations: [join(currentDir, 'migrations', '*.{ts,js}')],
  synchronize: false,
  charset: 'utf8mb4',
  timezone: 'local',
});
