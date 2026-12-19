import { Transform, TransformFnParams } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { IsConfirmed } from '../../common/validators/is-confirmed.validator';

const trimString = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class RegisterDto {
  @Transform(trimString)
  @IsString({ message: 'Nama lengkap harus berupa teks.' })
  @IsNotEmpty({ message: 'Nama lengkap wajib diisi.' })
  @MaxLength(100, { message: 'Nama maksimal 100 karakter.' })
  name: string;

  @Transform(trimString)
  @IsString({ message: 'Email harus berupa teks.' })
  @IsNotEmpty({ message: 'Email wajib diisi.' })
  @IsEmail({}, { message: 'Format email tidak valid.' })
  @MaxLength(255, { message: 'Email maksimal 255 karakter.' })
  email: string;

  @IsString({ message: 'Kata sandi harus berupa teks.' })
  @IsNotEmpty({ message: 'Kata sandi wajib diisi.' })
  @MinLength(8, { message: 'Kata sandi minimal 8 karakter.' })
  @IsConfirmed('password_confirmation', {
    message: 'Konfirmasi kata sandi tidak sama.',
  })
  password: string;

  @IsOptional()
  password_confirmation?: string;
}
