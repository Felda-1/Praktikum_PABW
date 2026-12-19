import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import {
  trimString,
  trimStringToNull,
} from '../../common/validation/transforms';

export const BUSINESS_JENIS = [
  'Kuliner',
  'Minuman',
  'Fashion',
  'Jasa',
  'Lainnya',
] as const;

export class BusinessDto {
  @Transform(trimString)
  @IsString({ message: 'Nama usaha harus berupa teks.' })
  @IsNotEmpty({ message: 'Nama usaha wajib diisi.' })
  @MaxLength(255, { message: 'Nama usaha maksimal 255 karakter.' })
  nama: string;

  @Transform(trimString)
  @IsString({ message: 'Jenis usaha harus berupa teks.' })
  @IsNotEmpty({ message: 'Jenis usaha wajib dipilih.' })
  @IsIn(BUSINESS_JENIS, { message: 'Jenis usaha tidak valid.' })
  jenis: string;

  @Transform(trimString)
  @IsString({ message: 'Kota harus berupa teks.' })
  @IsNotEmpty({ message: 'Kota wajib diisi.' })
  @MaxLength(100, { message: 'Kota maksimal 100 karakter.' })
  kota: string;

  @Transform(trimStringToNull)
  @IsOptional()
  @IsString({ message: 'Alamat harus berupa teks.' })
  @MaxLength(500, { message: 'Alamat maksimal 500 karakter.' })
  alamat: string | null;

  @Transform(trimStringToNull)
  @IsOptional()
  @IsString({ message: 'Nomor telepon harus berupa teks.' })
  @MaxLength(30, { message: 'Nomor telepon maksimal 30 karakter.' })
  no_telepon: string | null;

  @Transform(trimStringToNull)
  @IsOptional()
  @IsEmail({}, { message: 'Format email tidak valid.' })
  @MaxLength(255, { message: 'Email maksimal 255 karakter.' })
  email: string | null;

  @Transform(trimStringToNull)
  @IsOptional()
  @IsString({ message: 'Deskripsi harus berupa teks.' })
  @MaxLength(1000, { message: 'Deskripsi maksimal 1000 karakter.' })
  deskripsi: string | null;
}
