import { ValidationError } from 'class-validator';
import { ValidationException } from '../exceptions/validation.exception.js';

function flattenValidationErrors(
  errors: ValidationError[],
  parent = '',
  result: Record<string, string[]> = {},
): Record<string, string[]> {
  for (const error of errors) {
    const path = parent ? `${parent}.${error.property}` : error.property;
    if (error.constraints) {
      result[path] = [...(result[path] ?? []), ...Object.values(error.constraints)];
    }
    if (error.children && error.children.length > 0) {
      flattenValidationErrors(error.children, path, result);
    }
  }
  return result;
}

export function validationExceptionFactory(errors: ValidationError[]): ValidationException {
  return new ValidationException(flattenValidationErrors(errors));
}
