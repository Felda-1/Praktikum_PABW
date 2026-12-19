import { Transform, TransformFnParams } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

const trimString = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class LoginDto {
  @Transform(trimString)
  @IsString({ message: 'Email harus berupa teks.' })
  @IsNotEmpty({ message: 'Email wajib diisi.' })
  @IsEmail({}, { message: 'Format email tidak valid.' })
  email: string;

  @IsString({ message: 'Kata sandi harus berupa teks.' })
  @IsNotEmpty({ message: 'Kata sandi wajib diisi.' })
  password: string;
}
