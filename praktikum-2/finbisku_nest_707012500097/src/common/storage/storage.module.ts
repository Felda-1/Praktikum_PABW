import { Global, Module } from '@nestjs/common';
import { StorageService } from './storage.service';
import { UploadValidationService } from '../uploads/upload-validation.service';

@Global()
@Module({
  providers: [StorageService, UploadValidationService],
  exports: [StorageService, UploadValidationService],
})
export class StorageModule {}
