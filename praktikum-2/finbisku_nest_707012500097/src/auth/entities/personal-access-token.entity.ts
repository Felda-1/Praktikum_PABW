import { Column, Entity, Generated, Index, PrimaryColumn } from 'typeorm';
import { bigintTransformer } from '../../common/database/bigint.transformer';
import { TimestampedEntity } from '../../common/database/timestamped.entity';

@Entity({ name: 'personal_access_tokens' })
@Index('personal_access_tokens_token_unique', ['token'], { unique: true })
@Index('personal_access_tokens_tokenable_type_tokenable_id_index', [
  'tokenableType',
  'tokenableId',
])
@Index('personal_access_tokens_expires_at_index', ['expiresAt'])
export class PersonalAccessToken extends TimestampedEntity {
  @PrimaryColumn({
    type: 'bigint',
    unsigned: true,
    transformer: bigintTransformer,
  })
  @Generated('increment')
  id: number;

  @Column({ name: 'tokenable_type', type: 'varchar', length: 255 })
  tokenableType: string;

  @Column({
    name: 'tokenable_id',
    type: 'bigint',
    unsigned: true,
    transformer: bigintTransformer,
  })
  tokenableId: number;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'varchar', length: 64 })
  token: string;

  @Column({ type: 'text', nullable: true })
  abilities: string | null;

  @Column({ name: 'last_used_at', type: 'timestamp', nullable: true })
  lastUsedAt: Date | null;

  @Column({ name: 'expires_at', type: 'timestamp', nullable: true })
  expiresAt: Date | null;
}
