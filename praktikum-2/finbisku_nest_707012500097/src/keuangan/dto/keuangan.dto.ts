import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  integerStringToNumber,
  trimString,
  trimStringToNull,
} from '../../common/validation/transforms';
import { IsRupiahAmount } from '../../common/validators/is-rupiah-amount.validator';
import {
  IsBusinessId,
  IsDateOnly,
  IsKeuanganJenis,
} from '../../common/validators/keuangan-field.validators';

export class KeuanganDto {
  @Transform(integerStringToNumber)
  @IsBusinessId()
  business_id: number;

  @Transform(trimString)
  @IsKeuanganJenis()
  jenis: string;

  @Transform(trimString)
  @IsString({ message: 'Kategori harus berupa teks.' })
  @IsNotEmpty({ message: 'Kategori wajib diisi.' })
  @MaxLength(50, { message: 'Kategori maksimal 50 karakter.' })
  kategori: string;

  @Transform(integerStringToNumber)
  @IsNotEmpty({ message: 'Jumlah wajib diisi.' })
  @IsRupiahAmount()
  jumlah: number;

  @Transform(trimString)
  @IsDateOnly()
  tanggal: string;

  @Transform(trimStringToNull)
  @IsOptional()
  @IsString({ message: 'Keterangan harus berupa teks.' })
  @MaxLength(150, { message: 'Keterangan maksimal 150 karakter.' })
  keterangan: string | null;
}
