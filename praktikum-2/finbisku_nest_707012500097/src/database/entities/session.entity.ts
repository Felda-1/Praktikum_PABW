import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
import { bigintTransformer } from '../../common/database/bigint.transformer';

@Entity({ name: 'sessions' })
export class Session {
  @PrimaryColumn({ type: 'varchar', length: 255 })
  id: string;

  @Index('sessions_user_id_index')
  @Column({
    name: 'user_id',
    type: 'bigint',
    unsigned: true,
    nullable: true,
    transformer: bigintTransformer,
  })
  userId: number | null;

  @Column({
    name: 'ip_address',
    type: 'varchar',
    length: 45,
    nullable: true,
  })
  ipAddress: string | null;

  @Column({ name: 'user_agent', type: 'text', nullable: true })
  userAgent: string | null;

  @Column({ type: 'longtext' })
  payload: string;

  @Index('sessions_last_activity_index')
  @Column({ name: 'last_activity', type: 'int' })
  lastActivity: number;
}
