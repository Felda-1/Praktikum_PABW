import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
import { bigintTransformer } from '../../common/database/bigint.transformer';

@Entity({ name: 'cache' })
export class Cache {
  @PrimaryColumn({ type: 'varchar', length: 255 })
  key: string;

  @Column({ type: 'mediumtext' })
  value: string;

  @Index('cache_expiration_index')
  @Column({ type: 'bigint', transformer: bigintTransformer })
  expiration: number;
}
