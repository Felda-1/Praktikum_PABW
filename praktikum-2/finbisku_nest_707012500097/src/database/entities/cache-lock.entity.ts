import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
import { bigintTransformer } from '../../common/database/bigint.transformer';

@Entity({ name: 'cache_locks' })
export class CacheLock {
  @PrimaryColumn({ type: 'varchar', length: 255 })
  key: string;

  @Column({ type: 'varchar', length: 255 })
  owner: string;

  @Index('cache_locks_expiration_index')
  @Column({ type: 'bigint', transformer: bigintTransformer })
  expiration: number;
}
