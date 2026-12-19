import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Request } from 'express';
import { QueryFailedError, Repository } from 'typeorm';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import {
  buildPaginatedResponse,
  PaginatedResponse,
  resolveCurrentPage,
  resolveRequestPath,
} from '../common/pagination/paginate';
import { StorageService } from '../common/storage/storage.service';
import { UploadValidationService } from '../common/uploads/upload-validation.service';
import { ValidationFailedException } from '../common/exceptions/validation-failed.exception';
import { parsePositiveId } from '../common/validation/parse-id';
import { BusinessResponse, serializeBusiness } from './business.serializer';
import { BusinessDto } from './dto/business.dto';
import { Business } from './entities/business.entity';

const PER_PAGE = 10;

@Injectable()
export class BusinessesService {
  constructor(
    @InjectRepository(Business)
    private readonly businessesRepository: Repository<Business>,
    private readonly storageService: StorageService,
    private readonly uploadValidationService: UploadValidationService,
  ) {}

  async index(
    request: Request,
    user: AuthenticatedUser,
  ): Promise<PaginatedResponse<BusinessResponse>> {
    const page = resolveCurrentPage(request);
    const rawQuery = Array.isArray(request.query.q)
      ? request.query.q[0]
      : request.query.q;
    const q = typeof rawQuery === 'string' ? rawQuery.trim() : '';

    const queryBuilder = this.businessesRepository
      .createQueryBuilder('business')
      .loadRelationCountAndMap(
        'business.transactionsCount',
        'business.transactions',
      );

    if (user.role !== 'admin') {
      queryBuilder.where('business.user_id = :userId', { userId: user.id });
    }

    if (q !== '') {
      queryBuilder.andWhere(
        '(business.nama LIKE :q OR business.jenis LIKE :q OR business.kota LIKE :q)',
        { q: `%${q}%` },
      );
    }

    queryBuilder
      .orderBy('business.nama', 'ASC')
      .skip((page - 1) * PER_PAGE)
      .take(PER_PAGE);

    const [businesses, total] = await queryBuilder.getManyAndCount();

    return buildPaginatedResponse({
      data: businesses.map((business) =>
        serializeBusiness(business, this.storageService),
      ),
      total,
      currentPage: page,
      perPage: PER_PAGE,
      path: resolveRequestPath(request),
    });
  }

  async create(
    dto: BusinessDto,
    foto: Express.Multer.File | undefined,
    user: AuthenticatedUser,
  ): Promise<{ message: string; data: BusinessResponse }> {
    const upload = this.uploadValidationService.validateBusinessPhoto(
      foto,
      true,
    );
    if (!upload || !foto) {
      throw new ValidationFailedException({
        foto: ['Foto usaha wajib diunggah.'],
      });
    }

    await this.assertEmailAvailable(dto.email, null);
    const fotoPath = await this.storageService.save(
      foto,
      'businesses',
      upload.extension,
    );

    try {
      const business = this.businessesRepository.create({
        userId: user.id,
        nama: dto.nama,
        jenis: dto.jenis,
        kota: dto.kota,
        alamat: dto.alamat,
        noTelepon: dto.no_telepon,
        email: dto.email,
        deskripsi: dto.deskripsi,
        foto: fotoPath,
      });
      await this.businessesRepository.save(business);
      business.transactionsCount = 0;

      return {
        message: 'Usaha berhasil ditambahkan.',
        data: serializeBusiness(business, this.storageService),
      };
    } catch (error) {
      await this.storageService.delete(fotoPath);
      if (this.isDuplicateEmailError(error)) {
        throw new ValidationFailedException({
          email: ['Email usaha sudah digunakan.'],
        });
      }
      throw error;
    }
  }

  async show(
    rawId: string,
    user: AuthenticatedUser,
  ): Promise<{ message: string; data: BusinessResponse }> {
    const business = await this.findBusinessWithCount(rawId);
    this.assertOwner(business, user, false);

    return {
      message: 'Detail usaha berhasil diambil.',
      data: serializeBusiness(business, this.storageService),
    };
  }

  async update(
    rawId: string,
    dto: BusinessDto,
    foto: Express.Multer.File | undefined,
    user: AuthenticatedUser,
  ): Promise<{ message: string; data: BusinessResponse }> {
    const id = parsePositiveId(rawId);
    if (id === null) {
      throw new NotFoundException('Usaha tidak ditemukan.');
    }

    const business = await this.businessesRepository.findOne({
      where: { id },
    });
    if (!business) {
      throw new NotFoundException('Usaha tidak ditemukan.');
    }
    this.assertOwner(business, user, true);

    const upload = this.uploadValidationService.validateBusinessPhoto(
      foto,
      false,
    );
    await this.assertEmailAvailable(dto.email, id);

    let newFotoPath: string | null = null;
    if (upload && foto) {
      newFotoPath = await this.storageService.save(
        foto,
        'businesses',
        upload.extension,
      );
    }

    const oldFoto = business.foto;

    try {
      business.nama = dto.nama;
      business.jenis = dto.jenis;
      business.kota = dto.kota;
      business.alamat = dto.alamat;
      business.noTelepon = dto.no_telepon;
      business.email = dto.email;
      business.deskripsi = dto.deskripsi;
      if (newFotoPath) {
        business.foto = newFotoPath;
      }

      await this.businessesRepository.save(business);
    } catch (error) {
      if (newFotoPath) {
        await this.storageService.delete(newFotoPath);
      }
      if (this.isDuplicateEmailError(error)) {
        throw new ValidationFailedException({
          email: ['Email usaha sudah digunakan.'],
        });
      }
      throw error;
    }

    if (newFotoPath && oldFoto) {
      await this.storageService.delete(oldFoto);
    }

    const updated = await this.findBusinessWithCount(String(id));
    return {
      message: 'Usaha berhasil diperbarui.',
      data: serializeBusiness(updated ?? business, this.storageService),
    };
  }

  async destroy(
    rawId: string,
    user: AuthenticatedUser,
  ): Promise<{ message: string }> {
    const id = parsePositiveId(rawId);
    if (id === null) {
      throw new NotFoundException('Usaha tidak ditemukan.');
    }

    const business = await this.businessesRepository.findOne({
      where: { id },
      relations: { transactions: true },
    });
    if (!business) {
      throw new NotFoundException('Usaha tidak ditemukan.');
    }
    this.assertOwner(business, user, false);

    const filePaths: Array<string | null> = [business.foto];
    for (const transaction of business.transactions) {
      filePaths.push(transaction.bukti);
    }

    await this.businessesRepository.delete({ id });
    await this.storageService.deleteMany(filePaths);

    return { message: 'Usaha berhasil dihapus.' };
  }

  private async findBusinessWithCount(rawId: string): Promise<Business> {
    const id = parsePositiveId(rawId);
    if (id === null) {
      throw new NotFoundException('Usaha tidak ditemukan.');
    }

    const business = await this.businessesRepository
      .createQueryBuilder('business')
      .loadRelationCountAndMap(
        'business.transactionsCount',
        'business.transactions',
      )
      .where('business.id = :id', { id })
      .getOne();

    if (!business) {
      throw new NotFoundException('Usaha tidak ditemukan.');
    }

    return business;
  }

  private assertOwner(
    business: Business,
    user: AuthenticatedUser,
    isUpdate: boolean,
  ): void {
    if (user.role === 'admin' || business.userId === user.id) {
      return;
    }

    throw new ForbiddenException(
      isUpdate
        ? 'This action is unauthorized.'
        : 'Anda tidak berhak mengakses usaha milik pengguna lain.',
    );
  }

  private async assertEmailAvailable(
    email: string | null,
    ignoreId: number | null,
  ): Promise<void> {
    if (!email) {
      return;
    }

    const queryBuilder = this.businessesRepository
      .createQueryBuilder('business')
      .where('business.email = :email', { email });

    if (ignoreId !== null) {
      queryBuilder.andWhere('business.id != :ignoreId', { ignoreId });
    }

    const existing = await queryBuilder.getOne();
    if (existing) {
      throw new ValidationFailedException({
        email: ['Email usaha sudah digunakan.'],
      });
    }
  }

  private isDuplicateEmailError(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) {
      return false;
    }
    const driverError = error.driverError as { code?: string } | undefined;
    return driverError?.code === 'ER_DUP_ENTRY';
  }
}
