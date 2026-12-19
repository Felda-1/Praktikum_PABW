import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'isBusinessId', async: false })
export class IsBusinessIdConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'number' && Number.isInteger(value) && value > 0;
  }

  defaultMessage(args: ValidationArguments): string {
    const value: unknown = args.value;
    if (value === '' || value === null || value === undefined) {
      return 'Usaha wajib dipilih.';
    }
    return 'Usaha tidak valid.';
  }
}

export function IsBusinessId(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string): void => {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsBusinessIdConstraint,
    });
  };
}

const KEUANGAN_JENIS_VALUES = ['pemasukan', 'pengeluaran'] as const;

@ValidatorConstraint({ name: 'isKeuanganJenis', async: false })
export class IsKeuanganJenisConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return (
      typeof value === 'string' &&
      (KEUANGAN_JENIS_VALUES as readonly string[]).includes(value)
    );
  }

  defaultMessage(args: ValidationArguments): string {
    const value: unknown = args.value;
    if (value === '' || value === null || value === undefined) {
      return 'Jenis transaksi wajib dipilih.';
    }
    return 'Jenis transaksi tidak valid.';
  }
}

export function IsKeuanganJenis(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string): void => {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsKeuanganJenisConstraint,
    });
  };
}

@ValidatorConstraint({ name: 'isDateOnly', async: false })
export class IsDateOnlyConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    );
  }

  defaultMessage(args: ValidationArguments): string {
    const value: unknown = args.value;
    if (value === '' || value === null || value === undefined) {
      return 'Tanggal wajib diisi.';
    }
    return 'Tanggal tidak valid.';
  }
}

export function IsDateOnly(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string): void => {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsDateOnlyConstraint,
    });
  };
}
