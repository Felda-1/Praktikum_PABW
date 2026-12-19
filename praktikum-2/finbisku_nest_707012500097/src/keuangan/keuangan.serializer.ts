import { StorageService } from '../common/storage/storage.service';
import { Transaction } from '../transactions/entities/transaction.entity';

export interface KeuanganResponse {
  id: number;
  business_id: number;
  business_nama: string | null;
  jenis: string;
  kategori: string;
  jumlah: number;
  tanggal: string | null;
  keterangan: string | null;
  bukti: string | null;
  bukti_url: string | null;
  created_at: string | null;
  updated_at: string | null;
}

function formatTanggal(value: string | Date | null): string | null {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  return value.slice(0, 10);
}

export function serializeKeuangan(
  keuangan: Transaction,
  storageService: StorageService,
): KeuanganResponse {
  return {
    id: Number(keuangan.id),
    business_id: Number(keuangan.businessId),
    business_nama: keuangan.business?.nama ?? null,
    jenis: keuangan.jenis,
    kategori: keuangan.kategori,
    jumlah: Number(keuangan.jumlah),
    tanggal: formatTanggal(keuangan.tanggal),
    keterangan: keuangan.keterangan,
    bukti: keuangan.bukti,
    bukti_url: storageService.url(keuangan.bukti),
    created_at: keuangan.createdAt ? keuangan.createdAt.toISOString() : null,
    updated_at: keuangan.updatedAt ? keuangan.updatedAt.toISOString() : null,
  };
}
