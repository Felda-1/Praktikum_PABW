import { memoryStorage } from 'multer';

export const MAX_UPLOAD_BYTES = 2048 * 1024;

export const BUSINESS_UPLOAD_OPTIONS = {
  storage: memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
};

export const KEUANGAN_UPLOAD_OPTIONS = {
  storage: memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
};
