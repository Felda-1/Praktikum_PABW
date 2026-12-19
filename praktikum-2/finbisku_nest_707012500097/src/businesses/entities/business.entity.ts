import {
  Column,
  Entity,
  Generated,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { bigintTransformer } from '../../common/database/bigint.transformer';
import { TimestampedEntity } from '../../common/database/timestamped.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { User } from '../../users/entities/user.entity';

@Entity({ name: 'businesses' })
@Index('businesses_email_unique', ['email'], { unique: true })
@Index('businesses_user_id_foreign', ['userId'])
export class Business extends TimestampedEntity {
  @PrimaryColumn({
    type: 'bigint',
    unsigned: true,
    transformer: bigintTransformer,
  })
  @Generated('increment')
  id: number;

  @Column({
    name: 'user_id',
    type: 'bigint',
    unsigned: true,
    nullable: true,
    transformer: bigintTransformer,
  })
  userId: number | null;

  @ManyToOne(() => User, (user) => user.businesses, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'user_id' })
  user: User | null;

  @Column({ type: 'varchar', length: 255 })
  nama: string;

  @Column({ type: 'varchar', length: 50 })
  jenis: string;

  @Column({ type: 'varchar', length: 100 })
  kota: string;

  @Column({ type: 'text', nullable: true })
  alamat: string | null;

  @Column({
    name: 'no_telepon',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  noTelepon: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string | null;

  @Column({ type: 'text', nullable: true })
  deskripsi: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  foto: string | null;

  @OneToMany(() => Transaction, (transaction) => transaction.business)
  transactions: Transaction[];

  transactionsCount?: number;
}
