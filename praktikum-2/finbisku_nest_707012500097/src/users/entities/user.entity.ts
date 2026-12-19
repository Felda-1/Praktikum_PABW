import {
  Column,
  Entity,
  Generated,
  Index,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { bigintTransformer } from '../../common/database/bigint.transformer';
import { TimestampedEntity } from '../../common/database/timestamped.entity';
import { Business } from '../../businesses/entities/business.entity';

export type UserRole = 'admin' | 'user';

@Entity({ name: 'users' })
export class User extends TimestampedEntity {
  @PrimaryColumn({
    type: 'bigint',
    unsigned: true,
    transformer: bigintTransformer,
  })
  @Generated('increment')
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Index('users_email_unique', { unique: true })
  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'enum', enum: ['admin', 'user'], default: 'user' })
  role: UserRole;

  @Column({ name: 'email_verified_at', type: 'timestamp', nullable: true })
  emailVerifiedAt: Date | null;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({
    name: 'remember_token',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  rememberToken: string | null;

  @OneToMany(() => Business, (business) => business.user)
  businesses: Business[];
}
