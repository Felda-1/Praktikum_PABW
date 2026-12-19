import {
  Column,
  Entity,
  Generated,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { Business } from '../../businesses/entities/business.entity';
import { bigintTransformer } from '../../common/database/bigint.transformer';
import { TimestampedEntity } from '../../common/database/timestamped.entity';

export type TransactionType = 'pemasukan' | 'pengeluaran';

@Entity({ name: 'transactions' })
@Index('transactions_business_id_foreign', ['businessId'])
@Index('transactions_tanggal_index', ['tanggal'])
export class Transaction extends TimestampedEntity {
  @PrimaryColumn({
    type: 'bigint',
    unsigned: true,
    transformer: bigintTransformer,
  })
  @Generated('increment')
  id: number;

  @Column({
    name: 'business_id',
    type: 'bigint',
    unsigned: true,
    transformer: bigintTransformer,
  })
  businessId: number;

  @ManyToOne(() => Business, (business) => business.transactions, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'business_id' })
  business: Business;

  @Column({ type: 'enum', enum: ['pemasukan', 'pengeluaran'] })
  jenis: TransactionType;

  @Column({ type: 'varchar', length: 50 })
  kategori: string;

  @Column({
    type: 'bigint',
    unsigned: true,
    transformer: bigintTransformer,
  })
  jumlah: number;

  @Column({ type: 'date' })
  tanggal: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  keterangan: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  bukti: string | null;
}
