import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { BusinessesController } from './businesses.controller';
import { BusinessesService } from './businesses.service';
import { Business } from './entities/business.entity';
import { BusinessOwnerGuard } from './guards/business-owner.guard';

@Module({
  imports: [TypeOrmModule.forFeature([Business]), AuthModule],
  controllers: [BusinessesController],
  providers: [BusinessesService, BusinessOwnerGuard],
  exports: [BusinessesService],
})
export class BusinessesModule {}
