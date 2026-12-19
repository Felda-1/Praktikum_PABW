import { Column, Entity, Generated, Index, PrimaryColumn } from 'typeorm';
import { bigintTransformer } from '../../common/database/bigint.transformer';

@Entity({ name: 'failed_jobs' })
@Index('failed_jobs_uuid_unique', ['uuid'], { unique: true })
@Index('failed_jobs_connection_queue_failed_at_index', [
  'connection',
  'queue',
  'failedAt',
])
export class FailedJob {
  @PrimaryColumn({
    type: 'bigint',
    unsigned: true,
    transformer: bigintTransformer,
  })
  @Generated('increment')
  id: number;

  @Column({ type: 'varchar', length: 255 })
  uuid: string;

  @Column({ type: 'varchar', length: 255 })
  connection: string;

  @Column({ type: 'varchar', length: 255 })
  queue: string;

  @Column({ type: 'longtext' })
  payload: string;

  @Column({ type: 'longtext' })
  exception: string;

  @Column({
    name: 'failed_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  failedAt: Date;
}
