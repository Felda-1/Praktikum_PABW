import { UnprocessableEntityException } from '@nestjs/common';

export class ValidationFailedException extends UnprocessableEntityException {
  constructor(errors: Record<string, string[]>) {
    super({
      message: 'Data yang dikirim tidak valid.',
      errors,
    });
  }
}
