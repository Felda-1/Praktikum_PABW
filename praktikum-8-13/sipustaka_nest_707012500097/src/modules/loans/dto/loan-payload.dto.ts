import { Transform, Type } from 'class-transformer';
import { IsDateString, IsIn, IsInt, IsOptional, Min } from 'class-validator';

export class LoanPayloadDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  book_id: number;

  @IsDateString()
  tanggal_pinjam: string;

  @Transform(({ value }) => (value === '' || value === undefined ? null : value))
  @IsOptional()
  @IsDateString()
  tanggal_kembali: string | null;

  @IsIn(['Dipinjam', 'Dikembalikan'])
  status: 'Dipinjam' | 'Dikembalikan';
}
