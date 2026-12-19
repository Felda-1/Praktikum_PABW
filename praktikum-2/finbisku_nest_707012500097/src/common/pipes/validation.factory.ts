import { ValidationError } from 'class-validator';
import { ValidationFailedException } from '../exceptions/validation-failed.exception';

function flattenErrors(
  errors: ValidationError[],
  parent = '',
): Record<string, string[]> {
  const result: Record<string, string[]> = {};

  for (const error of errors) {
    const key = parent ? `${parent}.${error.property}` : error.property;

    if (error.constraints) {
      result[key] = [
        ...(result[key] ?? []),
        ...Object.values(error.constraints),
      ];
    }

    if (error.children && error.children.length > 0) {
      Object.assign(result, flattenErrors(error.children, key));
    }
  }

  return result;
}

export function validationExceptionFactory(
  errors: ValidationError[],
): ValidationFailedException {
  return new ValidationFailedException(flattenErrors(errors));
}
