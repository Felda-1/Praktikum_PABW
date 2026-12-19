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
import { Business } from '../entities/business.entity';

type AuthenticatedRequest = Request & { user: AuthenticatedUser };

@Injectable()
export class BusinessOwnerGuard implements CanActivate {
  constructor(
    @InjectRepository(Business)
    private readonly businessesRepository: Repository<Business>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const id = parsePositiveId(request.params.id);

    if (id === null) {
      throw new NotFoundException('Usaha tidak ditemukan.');
    }

    const business = await this.businessesRepository.findOne({
      where: { id },
    });
    if (!business) {
      throw new NotFoundException('Usaha tidak ditemukan.');
    }

    const user = request.user;
    if (user.role !== 'admin' && business.userId !== user.id) {
      const isUpdate = ['PUT', 'PATCH', 'POST'].includes(
        request.method.toUpperCase(),
      );
      throw new ForbiddenException(
        isUpdate
          ? 'This action is unauthorized.'
          : 'Anda tidak berhak mengakses usaha milik pengguna lain.',
      );
    }

    return true;
  }
}
