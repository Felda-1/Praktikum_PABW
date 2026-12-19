import { HttpException } from '@nestjs/common';

export class ValidationException extends HttpException {
  readonly errors: Record<string, string[]>;

  constructor(errors: Record<string, string[]>, message = 'The given data was invalid.') {
    super({ message, errors }, 422);
    this.errors = errors;
  }
}
