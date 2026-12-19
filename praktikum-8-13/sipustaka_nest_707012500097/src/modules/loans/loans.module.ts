import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Book } from '../books/entities/book.entity.js';
import { Loan } from './entities/loan.entity.js';
import { LoanOwnerGuard } from './guards/loan-owner.guard.js';
import { LoansController } from './loans.controller.js';
import { LoansService } from './loans.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Loan, Book]), AuthModule],
  controllers: [LoansController],
  providers: [LoansService, LoanOwnerGuard],
  exports: [TypeOrmModule, LoansService],
})
export class LoansModule {}
