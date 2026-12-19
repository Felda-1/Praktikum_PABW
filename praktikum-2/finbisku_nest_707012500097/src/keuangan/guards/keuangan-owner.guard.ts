import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Request } from 'express';
import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { parsePositiveId } from '../../common/validation/parse-id';
import { Transaction } from '../../transactions/entities/transaction.entity';

type AuthenticatedRequest = Request & { user: AuthenticatedUser };

@Injectable()
export class KeuanganOwnerGuard implements CanActivate {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const id = parsePositiveId(request.params.id);

    if (id === null) {
      throw new NotFoundException('Transaksi keuangan tidak ditemukan.');
    }

    const keuangan = await this.transactionsRepository.findOne({
      where: { id },
      relations: { business: true },
    });
    if (!keuangan) {
      throw new NotFoundException('Transaksi keuangan tidak ditemukan.');
    }

    const user = request.user;
    if (user.role !== 'admin' && keuangan.business?.userId !== user.id) {
      const isUpdate = ['PUT', 'PATCH', 'POST'].includes(
        request.method.toUpperCase(),
      );
      throw new ForbiddenException(
        isUpdate
          ? 'This action is unauthorized.'
          : 'Anda tidak berhak mengakses transaksi milik pengguna lain.',
      );
    }

    return true;
  }
}
