import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

export class BookPayloadDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  judul: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  penulis: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  penerbit: string;

  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  tahun_terbit: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  stok: number;
}
