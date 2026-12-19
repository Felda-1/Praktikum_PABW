import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Business } from '../businesses/entities/business.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { KeuanganOwnerGuard } from './guards/keuangan-owner.guard';
import { KeuanganController } from './keuangan.controller';
import { KeuanganService } from './keuangan.service';

@Module({
  imports: [TypeOrmModule.forFeature([Transaction, Business]), AuthModule],
  controllers: [KeuanganController],
  providers: [KeuanganService, KeuanganOwnerGuard],
  exports: [KeuanganService],
})
export class KeuanganModule {}
