import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ValidationFailedException } from '../exceptions/validation-failed.exception';
import { UploadValidationService } from '../uploads/upload-validation.service';

interface LaravelErrorBody {
  message: string;
  errors?: Record<string, string[]>;
}

@Catch()
export class LaravelExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(LaravelExceptionFilter.name);

  constructor(private readonly uploadValidation?: UploadValidationService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let body: LaravelErrorBody = {
      message: 'Terjadi kesalahan pada server.',
    };

    if (exception instanceof Error && exception.name === 'MulterError') {
      const multerError = exception as Error & {
        code?: string;
        field?: string;
      };
      const field = multerError.field ?? 'file';
      let message = 'Berkas yang diunggah tidak valid.';
      if (multerError.code === 'LIMIT_FILE_SIZE') {
        if (field === 'foto') {
          message = 'Ukuran foto maksimal 2 MB.';
        } else if (field === 'bukti') {
          message = 'Ukuran berkas bukti maksimal 2 MB.';
        } else {
          message = 'Ukuran berkas terlalu besar.';
        }
      }
      response.status(422).json({
        message: 'Data yang dikirim tidak valid.',
        errors: { [field]: [message] },
      });
      return;
    }

    if (exception instanceof HttpException && exception.getStatus() === 413) {
      const isKeuangan = request.path.includes('/keuangans');
      const field = isKeuangan ? 'bukti' : 'foto';
      response.status(422).json({
        message: 'Data yang dikirim tidak valid.',
        errors: {
          [field]: [
            isKeuangan
              ? 'Ukuran berkas bukti maksimal 2 MB.'
              : 'Ukuran foto maksimal 2 MB.',
          ],
        },
      });
      return;
    }

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        body = { message: exceptionResponse };
      } else if (exceptionResponse && typeof exceptionResponse === 'object') {
        const responseObject = exceptionResponse as {
          message?: string | string[];
          errors?: Record<string, string[]>;
        };
        const message = Array.isArray(responseObject.message)
          ? responseObject.message.join(', ')
          : responseObject.message;

        body = {
          message: message ?? this.defaultMessage(status),
          ...(responseObject.errors ? { errors: responseObject.errors } : {}),
        };
      }
    } else {
      this.logger.error(
        `Unhandled error on ${request.method} ${request.url}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    if (status === 422) {
      this.mergeUploadErrors(request, body);
    }

    response.status(status).json(body);
  }

  private mergeUploadErrors(request: Request, body: LaravelErrorBody): void {
    if (!this.uploadValidation || request.method !== 'POST') {
      return;
    }

    const isKeuangan = /\/keuangans\/?$/.test(request.path);
    const isBusiness = /\/businesses\/?$/.test(request.path);
    if (!isKeuangan && !isBusiness) {
      return;
    }

    const field = isKeuangan ? 'bukti' : 'foto';
    body.errors ??= {};

    if (body.errors[field]?.length) {
      return;
    }

    if (!request.file) {
      body.errors[field] = [
        isKeuangan
          ? 'Berkas bukti wajib diunggah.'
          : 'Foto usaha wajib diunggah.',
      ];
      return;
    }

    try {
      if (isKeuangan) {
        this.uploadValidation.validateKeuanganBukti(request.file, true);
      } else {
        this.uploadValidation.validateBusinessPhoto(request.file, true);
      }
    } catch (error) {
      if (error instanceof ValidationFailedException) {
        const response = error.getResponse() as {
          errors?: Record<string, string[]>;
        };
        if (response.errors) {
          Object.assign(body.errors, response.errors);
        }
      }
    }
  }

  private defaultMessage(status: number): string {
    if (status === 401) return 'Unauthenticated.';
    if (status === 403) return 'Forbidden.';
    if (status === 404) return 'Not Found.';
    if (status === 422) return 'Data yang dikirim tidak valid.';
    return 'Terjadi kesalahan pada server.';
  }
}
