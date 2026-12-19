import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { PersonalAccessToken } from './entities/personal-access-token.entity.js';
import { AuthGuard } from './guards/auth.guard.js';

@Module({
  imports: [UsersModule, TypeOrmModule.forFeature([PersonalAccessToken])],
  controllers: [AuthController],
  providers: [AuthService, AuthGuard],
  exports: [AuthService, AuthGuard],
})
export class AuthModule {}
