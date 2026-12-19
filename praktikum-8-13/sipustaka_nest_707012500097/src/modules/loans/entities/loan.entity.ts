import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import type { Book } from '../../books/entities/book.entity.js';
import type { User } from '../../users/entities/user.entity.js';

export type LoanStatus = 'Dipinjam' | 'Dikembalikan';

@Entity({ name: 'loans' })
export class Loan {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ type: 'int', unsigned: true })
  book_id: number;

  @Index()
  @Column({ type: 'int', unsigned: true })
  user_id: number;

  @Column({ type: 'date' })
  tanggal_pinjam: string;

  @Column({ type: 'date', nullable: true })
  tanggal_kembali: string | null;

  @Column({
    type: 'enum',
    enum: ['Dipinjam', 'Dikembalikan'],
    default: 'Dipinjam',
  })
  status: LoanStatus;

  @CreateDateColumn({ type: 'timestamp', nullable: true })
  created_at: Date | null;

  @UpdateDateColumn({ type: 'timestamp', nullable: true })
  updated_at: Date | null;

  @ManyToOne('Book', 'loans', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'book_id' })
  book: Relation<Book>;

  @ManyToOne('User', 'loans', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>;
}
