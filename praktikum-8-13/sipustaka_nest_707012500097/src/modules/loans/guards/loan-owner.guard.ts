import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AuthenticatedRequest } from '../../../common/decorators/current-user.decorator.js';
import { Loan } from '../entities/loan.entity.js';

@Injectable()
export class LoanOwnerGuard implements CanActivate {
  constructor(
    @InjectRepository(Loan)
    private readonly loanRepository: Repository<Loan>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const id = Number(request.params?.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new NotFoundException('Peminjaman tidak ditemukan.');
    }

    const loan = await this.loanRepository.findOne({ where: { id } });
    if (!loan) {
      throw new NotFoundException('Peminjaman tidak ditemukan.');
    }

    if (loan.user_id !== request.user.id) {
      throw new ForbiddenException('Anda tidak berhak mengakses peminjaman milik pengguna lain.');
    }

    return true;
  }
}
