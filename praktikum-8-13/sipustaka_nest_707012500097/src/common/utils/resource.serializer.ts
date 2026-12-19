import type { BookResource, LoanResource, PublicUser } from '../interfaces/api-response.interface.js';
import type { Book } from '../../modules/books/entities/book.entity.js';
import type { Loan } from '../../modules/loans/entities/loan.entity.js';
import type { User } from '../../modules/users/entities/user.entity.js';
import { toDateOnly, toIsoString } from './response.util.js';

export function serializeUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    email_verified_at: toIsoString(user.email_verified_at),
    created_at: toIsoString(user.created_at),
    updated_at: toIsoString(user.updated_at),
  };
}

export function serializeBook(book: Book, baseUrl: string): BookResource {
  return {
    id: book.id,
    judul: book.judul,
    penulis: book.penulis,
    penerbit: book.penerbit,
    tahun_terbit: Number(book.tahun_terbit),
    stok: Number(book.stok),
    cover: book.cover ?? null,
    cover_url: book.cover ? `${baseUrl}/api/books/${book.id}/cover` : null,
    created_at: toIsoString(book.created_at),
    updated_at: toIsoString(book.updated_at),
  };
}

export function serializeLoan(loan: Loan, baseUrl: string): LoanResource {
  const resource: LoanResource = {
    id: loan.id,
    book_id: loan.book_id,
    user_id: loan.user_id,
    tanggal_pinjam: toDateOnly(loan.tanggal_pinjam) ?? '',
    tanggal_kembali: toDateOnly(loan.tanggal_kembali),
    status: loan.status,
    created_at: toIsoString(loan.created_at),
    updated_at: toIsoString(loan.updated_at),
  };

  if (loan.book) {
    resource.book = serializeBook(loan.book, baseUrl);
  }

  return resource;
}
