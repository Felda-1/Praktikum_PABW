import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'isRupiahAmount', async: false })
export class IsRupiahAmountConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (value === null || value === undefined || value === '') {
      return true;
    }

    if (typeof value !== 'number' || !Number.isInteger(value)) {
      return false;
    }

    return value >= 1 && value <= 1000000000000;
  }

  defaultMessage(args: ValidationArguments): string {
    const value: unknown = args.value;

    if (typeof value !== 'number' || !Number.isInteger(value)) {
      return 'Jumlah harus berupa angka bulat.';
    }

    if (value < 1) {
      return 'Jumlah minimal Rp 1.';
    }

    return 'Jumlah maksimal Rp 1.000.000.000.000.';
  }
}

export function IsRupiahAmount(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string): void => {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsRupiahAmountConstraint,
    });
  };
}
