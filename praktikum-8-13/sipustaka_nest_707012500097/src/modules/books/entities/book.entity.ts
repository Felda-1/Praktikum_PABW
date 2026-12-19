import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import type { Loan } from '../../loans/entities/loan.entity.js';

@Entity({ name: 'books' })
export class Book {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  judul: string;

  @Column({ type: 'varchar', length: 255 })
  penulis: string;

  @Column({ type: 'varchar', length: 255 })
  penerbit: string;

  @Column({ type: 'smallint', unsigned: true })
  tahun_terbit: number;

  @Column({ type: 'int', unsigned: true, default: 0 })
  stok: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cover: string | null;

  @CreateDateColumn({ type: 'timestamp', nullable: true })
  created_at: Date | null;

  @UpdateDateColumn({ type: 'timestamp', nullable: true })
  updated_at: Date | null;

  @OneToMany('Loan', 'book')
  loans: Relation<Loan>[];
}
