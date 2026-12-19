import { Injectable } from '@nestjs/common';
import { ValidationFailedException } from '../exceptions/validation-failed.exception';
import { MAX_UPLOAD_BYTES } from './upload.constants';

type UploadExtension = 'jpg' | 'png' | 'pdf';

export interface ValidatedUpload {
  extension: UploadExtension;
}

function detectUploadExtension(buffer: Buffer): UploadExtension | null {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return 'jpg';
  }

  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }

  if (
    buffer.length >= 5 &&
    buffer.subarray(0, 5).toString('ascii') === '%PDF-'
  ) {
    return 'pdf';
  }

  return null;
}

function looksLikeOtherImage(buffer: Buffer): boolean {
  if (
    buffer.length >= 6 &&
    (buffer.subarray(0, 6).toString('ascii') === 'GIF87a' ||
      buffer.subarray(0, 6).toString('ascii') === 'GIF89a')
  ) {
    return true;
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true;
  }

  return buffer.length >= 2 && buffer[0] === 0x42 && buffer[1] === 0x4d;
}

@Injectable()
export class UploadValidationService {
  validateBusinessPhoto(
    file: Express.Multer.File | undefined,
    required: boolean,
  ): ValidatedUpload | null {
    if (!file) {
      if (required) {
        throw new ValidationFailedException({
          foto: ['Foto usaha wajib diunggah.'],
        });
      }
      return null;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      throw new ValidationFailedException({
        foto: ['Ukuran foto maksimal 2 MB.'],
      });
    }

    const extension = detectUploadExtension(file.buffer);
    if (extension === 'jpg' || extension === 'png') {
      return { extension };
    }

    if (extension === 'pdf') {
      throw new ValidationFailedException({
        foto: ['File yang diunggah harus berupa gambar.'],
      });
    }

    if (file.mimetype.startsWith('image/')) {
      if (looksLikeOtherImage(file.buffer)) {
        throw new ValidationFailedException({
          foto: ['Foto harus berformat JPG, JPEG, atau PNG.'],
        });
      }
      throw new ValidationFailedException({
        foto: ['File yang diunggah harus berupa gambar.'],
      });
    }

    throw new ValidationFailedException({
      foto: ['File yang diunggah harus berupa gambar.'],
    });
  }

  validateKeuanganBukti(
    file: Express.Multer.File | undefined,
    required: boolean,
  ): ValidatedUpload | null {
    if (!file) {
      if (required) {
        throw new ValidationFailedException({
          bukti: ['Berkas bukti wajib diunggah.'],
        });
      }
      return null;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      throw new ValidationFailedException({
        bukti: ['Ukuran berkas bukti maksimal 2 MB.'],
      });
    }

    const extension = detectUploadExtension(file.buffer);
    if (extension) {
      return { extension };
    }

    throw new ValidationFailedException({
      bukti: ['Berkas bukti harus berformat JPG, JPEG, PNG, atau PDF.'],
    });
  }
}
