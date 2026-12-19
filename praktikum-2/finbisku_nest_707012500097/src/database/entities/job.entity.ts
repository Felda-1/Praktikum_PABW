import { Column, Entity, Generated, Index, PrimaryColumn } from 'typeorm';
import { bigintTransformer } from '../../common/database/bigint.transformer';

@Entity({ name: 'jobs' })
export class Job {
  @PrimaryColumn({
    type: 'bigint',
    unsigned: true,
    transformer: bigintTransformer,
  })
  @Generated('increment')
  id: number;

  @Index('jobs_queue_index')
  @Column({ type: 'varchar', length: 255 })
  queue: string;

  @Column({ type: 'longtext' })
  payload: string;

  @Column({ type: 'smallint', unsigned: true })
  attempts: number;

  @Column({ name: 'reserved_at', type: 'int', unsigned: true, nullable: true })
  reservedAt: number | null;

  @Column({ name: 'available_at', type: 'int', unsigned: true })
  availableAt: number;

  @Column({ name: 'created_at', type: 'int', unsigned: true })
  createdAt: number;
}
