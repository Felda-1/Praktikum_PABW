export interface ApiMessageResponse {
  message: string;
}

export interface ApiResponse<T> extends ApiMessageResponse {
  data: T;
}

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface AuthData {
  user: PublicUser;
  token: string;
  token_type: 'Bearer';
}

export interface BookResource {
  id: number;
  judul: string;
  penulis: string;
  penerbit: string;
  tahun_terbit: number;
  stok: number;
  cover: string | null;
  cover_url: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface LoanResource {
  id: number;
  book_id: number;
  user_id: number;
  tanggal_pinjam: string;
  tanggal_kembali: string | null;
  status: 'Dipinjam' | 'Dikembalikan';
  book?: BookResource;
  created_at: string | null;
  updated_at: string | null;
}

export interface ValidationErrorResponse {
  message: string;
  errors: Record<string, string[]>;
}
