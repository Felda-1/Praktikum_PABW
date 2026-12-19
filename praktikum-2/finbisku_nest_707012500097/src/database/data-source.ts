import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { ALL_ENTITIES } from './entities';
import { InitialFinbiskuSchema1797678226000 } from './migrations/1797678226000-InitialFinbiskuSchema';

export default new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3306),
  username: process.env.DB_USERNAME ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_DATABASE ?? 'finbisku',
  entities: ALL_ENTITIES,
  migrations: [InitialFinbiskuSchema1797678226000],
  migrationsTableName: 'typeorm_migrations',
  synchronize: false,
  timezone: 'Z',
  charset: 'utf8mb4',
});
