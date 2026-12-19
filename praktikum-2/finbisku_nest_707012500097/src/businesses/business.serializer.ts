import { StorageService } from '../common/storage/storage.service';
import { Business } from './entities/business.entity';

export interface BusinessResponse {
  id: number;
  user_id: number | null;
  nama: string;
  jenis: string;
  kota: string;
  alamat: string | null;
  no_telepon: string | null;
  email: string | null;
  deskripsi: string | null;
  foto: string | null;
  foto_url: string | null;
  transactions_count: number;
  created_at: string | null;
  updated_at: string | null;
}

export function serializeBusiness(
  business: Business,
  storageService: StorageService,
): BusinessResponse {
  return {
    id: Number(business.id),
    user_id: business.userId === null ? null : Number(business.userId),
    nama: business.nama,
    jenis: business.jenis,
    kota: business.kota,
    alamat: business.alamat,
    no_telepon: business.noTelepon,
    email: business.email,
    deskripsi: business.deskripsi,
    foto: business.foto,
    foto_url: storageService.url(business.foto),
    transactions_count: business.transactionsCount ?? 0,
    created_at: business.createdAt ? business.createdAt.toISOString() : null,
    updated_at: business.updatedAt ? business.updatedAt.toISOString() : null,
  };
}
