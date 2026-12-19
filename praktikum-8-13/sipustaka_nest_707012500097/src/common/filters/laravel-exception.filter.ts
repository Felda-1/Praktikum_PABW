import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ValidationException } from '../exceptions/validation.exception.js';

@Catch()
export class LaravelExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const request = host.switchToHttp().getRequest<Request>();

    if (exception instanceof ValidationException) {
      response.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
        message: 'The given data was invalid.',
        errors: exception.errors,
      });
      return;
    }

    const multerError = exception as { code?: string; cause?: { code?: string } } | null;
    if (multerError?.code === 'LIMIT_FILE_SIZE' || multerError?.cause?.code === 'LIMIT_FILE_SIZE') {
      response.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
        message: 'The given data was invalid.',
        errors: { cover: ['Ukuran cover maksimal 2 MB.'] },
      });
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const payload = exception.getResponse();

      if (typeof payload === 'string') {
        response.status(status).json({ message: payload });
        return;
      }

      if (payload && typeof payload === 'object') {
        const body = payload as Record<string, unknown>;
        const message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
        const normalized: Record<string, unknown> = {
          message: typeof message === 'string' ? message : exception.message,
        };
        if (body.errors && typeof body.errors === 'object') {
          normalized.errors = body.errors;
        }
        response.status(status).json(normalized);
        return;
      }

      response.status(status).json({ message: exception.message });
      return;
    }

    console.error(`[${request.method} ${request.url}]`, exception);
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      message: 'Terjadi kesalahan pada server.',
    });
  }
}
