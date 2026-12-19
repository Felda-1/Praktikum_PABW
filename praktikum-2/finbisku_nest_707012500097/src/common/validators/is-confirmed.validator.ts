import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'isConfirmed', async: false })
export class IsConfirmedConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args: ValidationArguments): boolean {
    if (typeof value !== 'string' || value.length === 0) {
      return true;
    }

    const [confirmationField] = args.constraints as [string];
    const object = args.object as Record<string, unknown>;
    const confirmation = object[confirmationField];

    return typeof confirmation === 'string' && value === confirmation;
  }

  defaultMessage(): string {
    return 'Konfirmasi kata sandi tidak sama.';
  }
}

export function IsConfirmed(
  confirmationField: string,
  validationOptions?: ValidationOptions,
) {
  return (object: object, propertyName: string): void => {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [confirmationField],
      validator: IsConfirmedConstraint,
    });
  };
}
