import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { LaravelExceptionFilter } from './common/filters/laravel-exception.filter';
import { validationExceptionFactory } from './common/pipes/validation.factory';
import { StorageService } from './common/storage/storage.service';
import { UploadValidationService } from './common/uploads/upload-validation.service';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);
  const storageService = app.get(StorageService);
  const uploadValidationService = app.get(UploadValidationService);

  app.setGlobalPrefix('api');
  app.useStaticAssets(storageService.getRoot(), { prefix: '/storage/' });

  const origins = (
    configService.get<string>('CORS_ORIGINS') ??
    'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: origins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: '*',
    credentials: false,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
      exceptionFactory: validationExceptionFactory,
    }),
  );
  app.useGlobalFilters(new LaravelExceptionFilter(uploadValidationService));
  app.enableShutdownHooks();

  const port = Number(configService.get<string>('PORT', '8000'));
  await app.listen(port);
}

void bootstrap();
